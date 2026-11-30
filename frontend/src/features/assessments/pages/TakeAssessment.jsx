import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import styles from "./TakeAssessment.module.css";

import { useAuth } from "../../auth/context/AuthContext";
import Loader from "../../../components/common/Loader";
import AttemptTimer from "../components/AttemptTimer";
import ConfirmModal from "../components/ConfirmModal";
import QuestionInput, { FileSlot } from "../components/QuestionInput";

import {
  deleteSubmissionFile,
  downloadAttachment,
  downloadSubmissionFile,
  getAttempt,
  saveAnswers,
  saveContributions,
  startAttempt,
  submitAttempt,
  uploadSubmissionFiles,
} from "../../../api/assessmentApi";

import { assessmentKeys } from "../hooks/useAssessmentQueries";

import {
  CHOICE_TYPES,
  MODES_WITH_FILES,
  TYPE_LABELS,
} from "../constants/assessmentConstants";

import {
  fullName,
  getErrorCode,
  getErrorMessage,
} from "../utils/assessmentFormat";

const AUTOSAVE_DELAY_MS = 1500;
const GRACE_WAIT_MS = 6500;

// Yeh codes batate hain ke server ne attempt khatam kar diya
const EXPIRY_CODES = [
  "ATTEMPT_EXPIRED",
  "NO_ATTEMPT_IN_PROGRESS",
  "ASSESSMENT_CLOSED",
];

function TakeAssessment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [phase, setPhase] = useState("loading"); // loading | error | working | done
  const [loadError, setLoadError] = useState("");
  const [data, setData] = useState(null);

  const [answers, setAnswers] = useState({});
  const [files, setFiles] = useState([]);
  const [notes, setNotes] = useState({});
  const [textResponse, setTextResponse] = useState("");

  const [saveState, setSaveState] = useState("idle"); // idle|dirty|saving|saved|error
  const [savedAt, setSavedAt] = useState(null);

  const [remaining, setRemaining] = useState(null);
  const [timerKey, setTimerKey] = useState(0);
  const [expired, setExpired] = useState(false);

  const [missing, setMissing] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [doneInfo, setDoneInfo] = useState(null);

  // ---------- refs (save logic ke liye) ----------
  const startedRef = useRef(false);
  const answersRef = useRef({});
  const questionsRef = useRef(new Map());
  const dirtyRef = useRef(new Map()); // questionId -> version
  const versionRef = useRef(0);
  const timerRef = useRef(null);
  const chainRef = useRef(Promise.resolve(true));
  const resolveExpiryRef = useRef(null);
  const flushRef = useRef(null);

  const assessment = data?.assessment;
  const attempt = data?.attempt;
  const questions = useMemo(() => data?.questions || [], [data]);
  const members = data?.members || [];

  const usesFiles = MODES_WITH_FILES.includes(assessment?.submissionMode);
  const isGroup = Boolean(attempt?.isGroup);

  const locked = expired || submitting;

  // =====================================================
  // SERVER DATA -> STATE
  // =====================================================

  const applyView = useCallback((view) => {
    setData(view);

    const answerMap = {};

    (view.answers || []).forEach((item) => {
      answerMap[item.questionId] = {
        selectedOptionIds: item.selectedOptionIds || [],
        answerText: item.answerText || "",
      };
    });

    answersRef.current = answerMap;
    setAnswers(answerMap);

    questionsRef.current = new Map(
      (view.questions || []).map((question) => [question.id, question])
    );

    dirtyRef.current = new Map();

    setFiles(view.files || []);

    const noteMap = {};

    (view.contributions || []).forEach((item) => {
      noteMap[item.studentId] = {
        description: item.description || "",
        percent:
          item.contributionPercent != null
            ? String(Number(item.contributionPercent))
            : "",
      };
    });

    setNotes(noteMap);
    setTextResponse(view.attempt?.textResponse || "");

    setRemaining(view.timer?.remainingSeconds ?? null);
    setTimerKey((key) => key + 1);
  }, []);

  // =====================================================
  // START / RESUME (page khulte hi, sirf ek baar)
  // =====================================================

  useEffect(() => {
    if (!user) return;

    if (user.role !== "student") {
      navigate("/dashboard/assessments", { replace: true });
      return;
    }

    if (startedRef.current) return;

    startedRef.current = true;

    (async () => {
      try {
        const response = await startAttempt(id);

        applyView(response.data);
        setPhase("working");
      } catch (error) {
        setLoadError(getErrorMessage(error, "Could not start the attempt."));
        setPhase("error");
      }
    })();
  }, [user, id, navigate, applyView]);

  // =====================================================
  // FINISH (submit ho gaya, khud ya server se)
  // =====================================================

  const finish = useCallback(
    (message, auto = false) => {
      // Tell the lock guard right now, so it cannot bounce the student back
      queryClient.setQueryData(assessmentKeys.lock, {
        success: true,
        data: { locked: false },
      });

      queryClient.invalidateQueries({ queryKey: assessmentKeys.all });

      setDoneInfo({ message, auto });
      setPhase("done");
    },
    [queryClient]
  );

  // Waqt khatam: server se pooch kar dekhna ke kya hua
  const resolveExpiry = async (tries = 0) => {
    try {
      const response = await getAttempt(id);
      const result = response.data;

      if (result?.autoSubmitted) {
        finish(
          result.message ||
          "Time is over. Your saved answers were submitted automatically.",
          true
        );
        return;
      }

      // Attempt abhi chal raha hai: timer server ke mutabiq dobara lagao
      if (result?.timer && result.timer.remainingSeconds > 0) {
        setRemaining(result.timer.remainingSeconds);
        setTimerKey((key) => key + 1);
        setExpired(false);
        return;
      }

      if (tries < 3) {
        setTimeout(() => resolveExpiryRef.current?.(tries + 1), 3000);
        return;
      }

      finish(
        "Time is over. Please open the assessment page to check your submission."
      );
    } catch (error) {
      finish(
        getErrorMessage(
          error,
          "Your attempt is no longer running. Open the assessment page to check."
        ),
        true
      );
    }
  };

  useEffect(() => {
    resolveExpiryRef.current = resolveExpiry;
  });

  // =====================================================
  // AUTO-SAVE
  // =====================================================

  const buildAnswerPayload = (questionId) => {
    const question = questionsRef.current.get(questionId);

    if (!question) return null;

    const answer = answersRef.current[questionId] || {};

    if (CHOICE_TYPES.includes(question.type)) {
      return {
        questionId,
        selectedOptionIds: answer.selectedOptionIds || [],
      };
    }

    if (question.type === "short_answer" || question.type === "long_answer") {
      return { questionId, answerText: answer.answerText || "" };
    }

    return null; // file_upload ke jawab file se aate hain
  };

  // Resolve: true (save ho gaya) | false (fail) | "expired"
  const flush = useCallback(() => {
    clearTimeout(timerRef.current);

    chainRef.current = chainRef.current.then(async () => {
      if (dirtyRef.current.size === 0) return true;

      const sent = new Map(dirtyRef.current);

      const payload = [...sent.keys()]
        .map(buildAnswerPayload)
        .filter(Boolean);

      if (payload.length === 0) {
        dirtyRef.current.clear();
        return true;
      }

      setSaveState("saving");

      try {
        await saveAnswers(id, { answers: payload });

        sent.forEach((version, questionId) => {
          if (dirtyRef.current.get(questionId) === version) {
            dirtyRef.current.delete(questionId);
          }
        });

        setSaveState(dirtyRef.current.size > 0 ? "dirty" : "saved");
        setSavedAt(new Date());

        return true;
      } catch (error) {
        setSaveState("error");

        if (EXPIRY_CODES.includes(getErrorCode(error))) {
          setExpired(true);
          resolveExpiryRef.current?.(0);
          return "expired";
        }

        return false;
      }
    });

    return chainRef.current;
  }, [id]);

  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);

  const queueSave = () => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => flushRef.current?.(), AUTOSAVE_DELAY_MS);
  };

  // Page chhorte waqt jo baqi hai wo bhej do
  useEffect(
    () => () => {
      flushRef.current?.();
    },
    []
  );

  // Browser band / refresh se pehle chetawani
  useEffect(() => {
    if (phase !== "working") return undefined;

    const warn = (event) => {
      if (dirtyRef.current.size > 0) {
        event.preventDefault();
        event.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", warn);

    return () => window.removeEventListener("beforeunload", warn);
  }, [phase]);

  // =====================================================
  // ANSWER CHANGE
  // =====================================================

  const changeAnswer = (questionId, patch) => {
    const next = {
      ...answersRef.current,
      [questionId]: { ...(answersRef.current[questionId] || {}), ...patch },
    };

    answersRef.current = next;
    setAnswers(next);

    versionRef.current += 1;
    dirtyRef.current.set(questionId, versionRef.current);

    setSaveState("dirty");
    setMissing((previous) => previous.filter((qid) => qid !== questionId));
    queueSave();
  };

  // =====================================================
  // FILES
  // =====================================================

  const handleUpload = async (questionId, picked) => {
    try {
      const response = await uploadSubmissionFiles(
        id,
        { questionId: questionId || undefined },
        picked
      );

      setFiles((previous) => [...previous, ...(response.data || [])]);
      setMissing((previous) => previous.filter((qid) => qid !== questionId));

      toast.success("Files uploaded.");

      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, "Upload failed."));

      if (EXPIRY_CODES.includes(getErrorCode(error))) {
        setExpired(true);
        resolveExpiry(0);
      }

      return false;
    }
  };

  const handleDeleteFile = async (file) => {
    try {
      await deleteSubmissionFile(file.id);

      setFiles((previous) => previous.filter((item) => item.id !== file.id));
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not delete the file."));
    }
  };

  const handleDownloadFile = async (file) => {
    try {
      await downloadSubmissionFile(file.id, file.originalName);
    } catch (error) {
      toast.error(getErrorMessage(error, "Download failed."));
    }
  };

  const handleDownloadAttachment = async (file) => {
    try {
      await downloadAttachment(file.id, file.originalName);
    } catch (error) {
      toast.error(getErrorMessage(error, "Download failed."));
    }
  };

  // =====================================================
  // GROUP NOTES
  // =====================================================

  const changeNote = (studentId, patch) =>
    setNotes((previous) => ({
      ...previous,
      [studentId]: {
        description: "",
        percent: "",
        ...(previous[studentId] || {}),
        ...patch,
      },
    }));

  // Notes ko API ki body mein badalta hai; galti ho to message deta hai
  const buildContributions = () => {
    let total = 0;
    const list = [];

    for (const member of members) {
      const note = notes[member.studentId] || {};
      const description = (note.description || "").trim();

      if (!description) {
        return {
          error: `Write what ${fullName(member.student)} did (a note is needed for every member).`,
        };
      }

      const item = { studentId: member.studentId, description };

      if (String(note.percent ?? "").trim() !== "") {
        const percent = Number(note.percent);

        if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
          return { error: "Contribution percent must be between 0 and 100." };
        }

        item.contributionPercent = percent;
        total += percent;
      }

      list.push(item);
    }

    if (total > 100.0001) {
      return { error: "The contribution percentages add up to more than 100." };
    }

    return { list };
  };

  const handleSaveNotes = async () => {
    const built = buildContributions();

    if (built.error) {
      toast.error(built.error);
      return;
    }

    try {
      await saveContributions(id, { contributions: built.list });
      toast.success("Contribution notes saved.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  // =====================================================
  // SUBMIT
  // =====================================================

  const hasContent = (question) => {
    if (question.type === "file_upload") {
      return files.some((file) => String(file.questionId) === String(question.id));
    }

    const answer = answers[question.id] || {};

    return (
      (answer.selectedOptionIds || []).length > 0 ||
      (typeof answer.answerText === "string" && answer.answerText.trim() !== "")
    );
  };

  const generalFiles = files.filter((file) => !file.questionId);

  // Submit button dabane par pehle check (server phir bhi dobara check karta hai)
  const handleSubmitClick = () => {
    const missingIds = questions
      .filter((question) => question.isRequired && !hasContent(question))
      .map((question) => question.id);

    setMissing(missingIds);

    if (missingIds.length > 0) {
      toast.error(`Please answer the ${missingIds.length} required question(s).`);

      document
        .getElementById(`question-${missingIds[0]}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });

      return;
    }

    if (usesFiles && generalFiles.length === 0 && !textResponse.trim()) {
      toast.error("Upload at least one file or write a response first.");
      return;
    }

    if (isGroup) {
      const built = buildContributions();

      if (built.error) {
        toast.error(built.error);
        return;
      }
    }

    setConfirmOpen(true);
  };

  const doSubmit = async () => {
    setSubmitting(true);

    try {
      const saved = await flush();

      if (saved === "expired") return;

      if (!saved) {
        toast.error(
          "Your answers could not be saved. Check your connection and try again."
        );
        return;
      }

      if (isGroup) {
        const built = buildContributions();

        if (built.error) {
          toast.error(built.error);
          return;
        }

        await saveContributions(id, { contributions: built.list });
      }

      // textResponse sirf file wale modes mein bhejna jaiz hai
      const body = usesFiles ? { textResponse } : {};

      const response = await submitAttempt(id, body);

      finish(
        response.message || "Submitted successfully.",
        Boolean(response.data?.autoSubmitted)
      );
    } catch (error) {
      toast.error(getErrorMessage(error));

      if (EXPIRY_CODES.includes(getErrorCode(error))) {
        setExpired(true);
        resolveExpiry(0);
      }
    } finally {
      setSubmitting(false);
      setConfirmOpen(false);
    }
  };

  // Timer 0 par: jawab save karo, grace ke baad server se pucho
  const handleTimerExpire = () => {
    setExpired(true);
    flushRef.current?.();

    setTimeout(() => resolveExpiryRef.current?.(0), GRACE_WAIT_MS);
  };

  // =====================================================
  // RENDER
  // =====================================================

  if (phase === "loading" || !user) return <Loader />;

  if (phase === "error") {
    return (
      <div className={styles.page}>
        <div className={styles.messageCard}>
          <h2>Cannot open the attempt</h2>

          <p>{loadError}</p>

          <button
            type="button"
            className={styles.primary}
            onClick={() => navigate(`/dashboard/assessments/${id}`)}
          >
            Back to assessment
          </button>
        </div>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <div className={styles.page}>
        <div className={styles.messageCard}>
          <h2>{doneInfo?.auto ? "Time is over" : "Submitted"}</h2>

          <p>{doneInfo?.message}</p>

          <div className={styles.buttonRow}>
            <button
              type="button"
              className={styles.secondary}
              onClick={() => navigate(`/dashboard/assessments/${id}`)}
            >
              Back to assessment
            </button>

            <button
              type="button"
              className={styles.primary}
              onClick={() => navigate(`/dashboard/assessments/${id}/submission`)}
            >
              View my submission
            </button>
          </div>
        </div>
      </div>
    );
  }

  const saveText =
    saveState === "saving"
      ? "Saving..."
      : saveState === "saved" && savedAt
        ? `Saved at ${savedAt.toLocaleTimeString()}`
        : saveState === "dirty"
          ? "Unsaved changes"
          : saveState === "error"
            ? "Not saved. Will retry"
            : "";

  return (
    <div className={styles.page}>
      {/* ================= STICKY BAR ================= */}
      <div className={styles.bar}>
        <div className={styles.barTitle}>
          <strong>{assessment.title}</strong>

          <span className={styles.muted}>
            {TYPE_LABELS[assessment.type] || assessment.type} · Attempt{" "}
            {attempt.attemptNumber}
          </span>
        </div>

        <div className={styles.barRight}>
          <span
            className={`${styles.saveState} ${saveState === "error" ? styles.saveError : ""
              }`}
          >
            {saveText}
          </span>

          <AttemptTimer
            key={timerKey}
            remainingSeconds={remaining}
            onExpire={handleTimerExpire}
          />

          <button
            type="button"
            className={styles.primary}
            onClick={handleSubmitClick}
            disabled={locked}
          >
            Submit
          </button>
        </div>
      </div>

      {expired && (
        <div className={styles.expired}>
          Time is over. Your saved answers are being submitted. Please wait...
        </div>
      )}

      {/* ================= INSTRUCTIONS ================= */}
      {assessment.instructions && (
        <div className={styles.card}>
          <h3>Instructions</h3>

          <p className={styles.pre}>{assessment.instructions}</p>
        </div>
      )}

      {isGroup && (
        <div className={styles.info}>
          This is group work. The whole group has one submission, and any
          member can work on it. Every member gets their own result.
        </div>
      )}

      {/* ================= QUESTIONS ================= */}
      {questions.map((question, index) => (
        <QuestionInput
          key={question.id}
          question={question}
          index={index}
          answer={answers[question.id]}
          files={files.filter(
            (file) => String(file.questionId) === String(question.id)
          )}
          maxFiles={Number(assessment.maxFiles) || 1}
          disabled={locked}
          error={missing.includes(question.id)}
          onChange={(patch) => changeAnswer(question.id, patch)}
          onUpload={handleUpload}
          onDeleteFile={handleDeleteFile}
          onDownloadFile={handleDownloadFile}
          onDownloadAttachment={handleDownloadAttachment}
        />
      ))}

      {/* ================= MAIN FILES / WRITTEN RESPONSE ================= */}
      {usesFiles && (
        <div className={styles.card}>
          <h3>Your work</h3>

          <p className={styles.muted}>
            Upload up to {assessment.maxFiles} file(s). You may also write a
            response. At least one of the two is needed.
          </p>

          <FileSlot
            files={generalFiles}
            maxFiles={Number(assessment.maxFiles) || 1}
            disabled={locked}
            onUpload={(picked) => handleUpload(null, picked)}
            onDelete={handleDeleteFile}
            onDownload={handleDownloadFile}
          />

          <label className={styles.label}>Written response (optional)</label>

          <textarea
            className={styles.textarea}
            rows={6}
            maxLength={50000}
            value={textResponse}
            disabled={locked}
            onChange={(event) => setTextResponse(event.target.value)}
          />

          <span className={styles.muted}>
            The written response is saved when you press Submit. It is not
            auto-saved, so do not refresh the page before submitting.
          </span>
        </div>
      )}

      {/* ================= GROUP NOTES ================= */}
      {isGroup && (
        <div className={styles.card}>
          <h3>Who did what</h3>

          <p className={styles.muted}>
            Write a short note for every member. The percent is optional, and
            the total cannot be more than 100.
          </p>

          {members.map((member) => {
            const note = notes[member.studentId] || {};

            return (
              <div key={member.studentId} className={styles.noteRow}>
                <strong>
                  {fullName(member.student)}
                  {member.role === "leader" ? " (leader)" : ""}
                </strong>

                <textarea
                  className={styles.textarea}
                  rows={2}
                  value={note.description || ""}
                  disabled={locked}
                  placeholder="What did this member do?"
                  onChange={(event) =>
                    changeNote(member.studentId, {
                      description: event.target.value,
                    })
                  }
                />

                <input
                  className={styles.percent}
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  placeholder="Percent"
                  value={note.percent ?? ""}
                  disabled={locked}
                  onChange={(event) =>
                    changeNote(member.studentId, { percent: event.target.value })
                  }
                />
              </div>
            );
          })}

          <div>
            <button
              type="button"
              className={styles.secondary}
              onClick={handleSaveNotes}
              disabled={locked}
            >
              Save notes
            </button>
          </div>
        </div>
      )}

      <div className={styles.bottom}>
        <button
          type="button"
          className={styles.primary}
          onClick={handleSubmitClick}
          disabled={locked}
        >
          Submit
        </button>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Submit your work?"
        message={
          (Number(assessment.maxAttempts) > 1
            ? "You may have more attempts, but "
            : "") +
          "After you submit you cannot change this attempt."
        }
        confirmText="Submit"
        loading={submitting}
        onConfirm={doSubmit}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

export default TakeAssessment;