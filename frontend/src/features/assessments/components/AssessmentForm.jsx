import { useMemo, useState } from "react";

import styles from "./AssessmentForm.module.css";

import { useAuth } from "../../auth/context/AuthContext";

import {
  ASSESSMENT_TYPES,
  MODES_WITH_FILES,
  MODES_WITH_QUESTIONS,
  RESULT_RELEASE_MODES,
  RETAKE_TYPES,
  SUBMISSION_MODES,
  TYPE_LABELS,
} from "../constants/assessmentConstants";

import {
  classSubjectLabel,
  fromInputDateTime,
  toInputDateTime,
} from "../utils/assessmentFormat";
import ClassSubjectPicker from "./ClassSubjectPicker";

// =====================================================
// DEFAULT VALUES
// =====================================================

const defaultModeFor = (type) =>
  type === "quiz" || type === "exam" ? "questions" : "file";

const emptyValues = {
  classSubjectId: "",
  type: "quiz",
  title: "",
  description: "",
  instructions: "",
  submissionMode: "questions",
  startAt: "",
  dueAt: "",
  closeAt: "",
  allowLateSubmission: false,
  latePenaltyPercent: "0",
  durationMinutes: "",
  maxAttempts: "1",
  allowResubmission: false,
  shuffleQuestions: false,
  shuffleOptions: false,
  totalMarks: "",
  passingMarks: "",
  weightage: "",
  maxFiles: "1",
  groupMinSize: "",
  groupMaxSize: "",
  resultReleaseMode: "manual",
  showCorrectAnswers: false,
  showExplanations: false,
  timerEnabled: false,
  dashboardLockEnabled: false,
};

const toText = (value) =>
  value === null || value === undefined ? "" : String(value);

const fromAssessment = (a) => ({
  classSubjectId: a.classSubjectId || "",
  type: a.type || "quiz",
  title: a.title || "",
  description: a.description || "",
  instructions: a.instructions || "",
  submissionMode: a.submissionMode || "questions",
  startAt: toInputDateTime(a.startAt),
  dueAt: toInputDateTime(a.dueAt),
  closeAt: toInputDateTime(a.closeAt),
  allowLateSubmission: Boolean(a.allowLateSubmission),
  latePenaltyPercent: toText(Number(a.latePenaltyPercent || 0)),
  durationMinutes: toText(a.durationMinutes),
  maxAttempts: toText(a.maxAttempts ?? 1),
  allowResubmission: Boolean(a.allowResubmission),
  shuffleQuestions: Boolean(a.shuffleQuestions),
  shuffleOptions: Boolean(a.shuffleOptions),
  totalMarks: a.totalMarks != null ? toText(Number(a.totalMarks)) : "",
  passingMarks: a.passingMarks != null ? toText(Number(a.passingMarks)) : "",
  weightage: a.weightage != null ? toText(Number(a.weightage)) : "",
  maxFiles: toText(a.maxFiles ?? 1),
  groupMinSize: toText(a.groupMinSize),
  groupMaxSize: toText(a.groupMaxSize),
  resultReleaseMode: a.resultReleaseMode || "manual",
  showCorrectAnswers: Boolean(a.showCorrectAnswers),
  showExplanations: Boolean(a.showExplanations),
  timerEnabled: a.durationMinutes != null || a.type === "exam",
  dashboardLockEnabled: Boolean(a.dashboardLockEnabled),
});

// =====================================================
// VALIDATION (backend ke rules ke mutabiq)
// =====================================================

const isBlank = (value) => String(value ?? "").trim() === "";

const inRange = (value, min, max) => {
  const number = Number(value);

  return Number.isFinite(number) && number >= min && number <= max;
};

const isWhole = (value) => Number.isInteger(Number(value));

const validate = (v, isCreate) => {
  const e = {};
  const hasQuestions = MODES_WITH_QUESTIONS.includes(v.submissionMode);
  const hasFiles = MODES_WITH_FILES.includes(v.submissionMode);
  const needsTotal = v.submissionMode !== "questions";

  if (!v.classSubjectId) {
    e.classSubjectId = "Please choose a class and subject.";
  }

  const title = v.title.trim();

  if (title.length < 3 || title.length > 255) {
    e.title = "Title must be between 3 and 255 characters.";
  }

  // ---------- dates ----------
  const time = (value) => (value ? new Date(value).getTime() : null);
  const start = time(v.startAt);
  const due = time(v.dueAt);
  const close = time(v.closeAt);

  if (start !== null && due !== null && due <= start) {
    e.dueAt = "Due date must be after the start date.";
  }

  if (due !== null && close !== null && close < due) {
    e.closeAt = "Close date cannot be before the due date.";
  }

  if (start !== null && close !== null && close <= start) {
    e.closeAt = "Close date must be after the start date.";
  }

  // ---------- late submission ----------
  if (v.allowLateSubmission && !v.closeAt) {
    e.closeAt = "A close date is required when late submission is allowed.";
  }

  if (!isBlank(v.latePenaltyPercent) && !inRange(v.latePenaltyPercent, 0, 100)) {
    e.latePenaltyPercent = "Penalty must be between 0 and 100.";
  }

  // ---------- timer and attempts ----------
  const timerOn = v.type === "exam" || (v.type !== "project" && v.timerEnabled);

  if (timerOn) {
    if (isBlank(v.durationMinutes) || !isWhole(v.durationMinutes) || !inRange(v.durationMinutes, 1, 1440)) {
      e.durationMinutes =
        v.type === "exam"
          ? "An exam needs a time limit (1 to 1440 minutes)."
          : "Enter the time limit (1 to 1440 minutes).";
    }
  }

  if (!isWhole(v.maxAttempts) || !inRange(v.maxAttempts, 1, 20)) {
    e.maxAttempts = "Attempts must be a whole number from 1 to 20.";
  } else if (v.allowResubmission && Number(v.maxAttempts) < 2) {
    e.maxAttempts = "Use at least 2 when resubmission is allowed.";
  }

  // ---------- marks ----------
  if (needsTotal) {
    if (isBlank(v.totalMarks) || !inRange(v.totalMarks, 0.01, 99999.99)) {
      e.totalMarks = "Total marks must be greater than 0.";
    }
  }

  if (!isBlank(v.passingMarks)) {
    if (!inRange(v.passingMarks, 0, 99999.99)) {
      e.passingMarks = "Passing marks must be a valid number.";
    } else if (
      needsTotal &&
      !isBlank(v.totalMarks) &&
      Number(v.passingMarks) > Number(v.totalMarks)
    ) {
      e.passingMarks = "Passing marks cannot be more than total marks.";
    }
  }

  if (!isBlank(v.weightage) && !inRange(v.weightage, 0, 100)) {
    e.weightage = "Weightage must be between 0 and 100.";
  }

  // ---------- files ----------
  if (hasFiles && (!isWhole(v.maxFiles) || !inRange(v.maxFiles, 1, 5))) {
    e.maxFiles = "Files per student must be from 1 to 5.";
  }

  // ---------- groups (edit, project only) ----------
  if (!isBlank(v.groupMinSize) && !inRange(v.groupMinSize, 1, 50)) {
    e.groupMinSize = "Minimum group size must be from 1 to 50.";
  }

  if (!isBlank(v.groupMaxSize) && !inRange(v.groupMaxSize, 1, 50)) {
    e.groupMaxSize = "Maximum group size must be from 1 to 50.";
  }

  if (
    !isBlank(v.groupMinSize) &&
    !isBlank(v.groupMaxSize) &&
    Number(v.groupMinSize) > Number(v.groupMaxSize)
  ) {
    e.groupMinSize = "Minimum cannot be more than maximum.";
  }

  return { errors: e, hasQuestions, hasFiles };
};

// =====================================================
// PAYLOAD (backend ko bhejne wali body)
// Create: khali optional fields chhod dete hain.
// Edit: khali field ko null bhej kar saaf kar dete hain.
// =====================================================

const buildPayload = (v, { isCreate, isSuperAdmin, classSubjects }) => {
  const hasQuestions = MODES_WITH_QUESTIONS.includes(v.submissionMode);
  const hasFiles = MODES_WITH_FILES.includes(v.submissionMode);
  const needsTotal = v.submissionMode !== "questions";

  const payload = {
    title: v.title.trim(),
    submissionMode: v.submissionMode,
    allowLateSubmission: v.allowLateSubmission,
    latePenaltyPercent: v.allowLateSubmission
      ? Number(v.latePenaltyPercent || 0)
      : 0,
    maxAttempts: Number(v.maxAttempts),
    allowResubmission: v.allowResubmission,
    shuffleQuestions: hasQuestions ? v.shuffleQuestions : false,
    shuffleOptions: hasQuestions ? v.shuffleOptions : false,
    resultReleaseMode: v.resultReleaseMode,
    showCorrectAnswers: hasQuestions ? v.showCorrectAnswers : false,
    showExplanations: hasQuestions ? v.showExplanations : false,
  };

  if (hasFiles) payload.maxFiles = Number(v.maxFiles);

  // total marks sirf file / questions_and_file mein
  if (needsTotal) payload.totalMarks = Number(v.totalMarks);

  // Optional fields
  const optional = {
    description: v.description.trim() || null,
    instructions: v.instructions.trim() || null,
    startAt: fromInputDateTime(v.startAt),
    dueAt: fromInputDateTime(v.dueAt),
    closeAt: fromInputDateTime(v.closeAt),
    durationMinutes:
      v.type === "exam" || (v.type !== "project" && v.timerEnabled)
        ? Number(v.durationMinutes)
        : null,
    passingMarks: isBlank(v.passingMarks) ? null : Number(v.passingMarks),
    weightage: isBlank(v.weightage) ? null : Number(v.weightage),
  };

  if (v.type === "project" && !isCreate) {
    optional.groupMinSize = isBlank(v.groupMinSize)
      ? null
      : Number(v.groupMinSize);
    optional.groupMaxSize = isBlank(v.groupMaxSize)
      ? null
      : Number(v.groupMaxSize);
  }

  Object.entries(optional).forEach(([key, value]) => {
    if (isCreate && value === null) return;

    payload[key] = value;
  });
  payload.dashboardLockEnabled = v.type !== "project" && v.dashboardLockEnabled;

  if (isCreate) {
    payload.classSubjectId = v.classSubjectId;
    payload.type = v.type;

    // Super admin ko schoolId bhejna parta hai (selected class-subject se)
    if (isSuperAdmin) {
      const selected = classSubjects.find(
        (item) => item.id === v.classSubjectId
      );

      payload.schoolId = selected?.class?.schoolId;
    }
  }

  return payload;
};

// =====================================================
// SMALL UI HELPERS
// =====================================================

function Field({ label, error, hint, required, children }) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>
        {label}
        {required && <span className={styles.required}> *</span>}
      </label>

      {children}

      {hint && !error && <span className={styles.hint}>{hint}</span>}
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}

function Checkbox({ label, hint, checked, onChange, disabled }) {
  return (
    <label className={styles.checkbox}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
      />

      <span>
        <strong>{label}</strong>
        {hint && <small>{hint}</small>}
      </span>
    </label>
  );
}

// =====================================================
// FORM
// =====================================================
// mode: "create" | "edit"
// assessment: edit mode mein maujooda assessment
// classSubjects: create mode ke dropdown ke liye
// onSubmit(payload): parent API call karta hai
// =====================================================

function AssessmentForm({
  mode = "create",
  assessment = null,
  classSubjects = [],
  submitting = false,
  submitLabel,
  onSubmit,
  onCancel,
}) {
  const { user } = useAuth();

  const isCreate = mode === "create";
  const isSuperAdmin = user?.role === "super_admin";

  const [values, setValues] = useState(() =>
    isCreate ? emptyValues : fromAssessment(assessment || {})
  );

  const [errors, setErrors] = useState({});

  const hasQuestions = MODES_WITH_QUESTIONS.includes(values.submissionMode);
  const hasFiles = MODES_WITH_FILES.includes(values.submissionMode);
  const needsTotal = values.submissionMode !== "questions";
  const isRetakeType = RETAKE_TYPES.includes(values.type);

  const activeClassSubjects = useMemo(
    () => classSubjects.filter((item) => item.status === "active"),
    [classSubjects]
  );

  const setField = (name, value) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const handleTypeChange = (type) => {
    setValues((previous) => ({
      ...previous,
      type,
      submissionMode: defaultModeFor(type),
      allowResubmission: false,
      maxAttempts: "1",
      timerEnabled: type === "exam",
      dashboardLockEnabled: false,
      durationMinutes: type === "project" ? "" : previous.durationMinutes,
    }));
  };

  const handleResubmissionChange = (checked) => {
    setValues((previous) => ({
      ...previous,
      allowResubmission: checked,
      maxAttempts:
        checked && Number(previous.maxAttempts) < 2
          ? "2"
          : previous.maxAttempts,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const { errors: found } = validate(values, isCreate);

    setErrors(found);

    if (Object.keys(found).length > 0) return;

    // onSubmit?.(
    //   buildPayload(values, { isCreate, isSuperAdmin, classSubjects })
    // );
    const payload = buildPayload(values, { isCreate, isSuperAdmin, classSubjects });

    // Edit: send the new class subject only when it really changed
    if (!isCreate && values.classSubjectId !== assessment.classSubjectId) {
      payload.classSubjectId = values.classSubjectId;

      if (isSuperAdmin) {
        payload.schoolId = classSubjects.find(
          (item) => item.id === values.classSubjectId
        )?.class?.schoolId;
      }
    }

    onSubmit?.(payload);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {/* ================= BASIC ================= */}
      <section className={styles.section}>
        <h3>Basic information</h3>

        <div className={styles.grid}>
          <div className={styles.grid}>
          {isCreate || assessment?.status === "draft" ? (
            <ClassSubjectPicker
              Field={Field}
              classSubjects={classSubjects}
              role={user?.role}
              value={values.classSubjectId}
              error={errors.classSubjectId}
              initial={
                isCreate
                  ? undefined
                  : {
                    schoolId: assessment.schoolId,
                    classId: assessment.classSubject?.class?.id,
                  }
              }
              onChange={(id) => setField("classSubjectId", id)}
            />
          ) : (
            <Field label="Class and subject">
              <input
                className={styles.input}
                value={classSubjectLabel(assessment?.classSubject)}
                disabled
              />
            </Field>
          )}
       </div>
       
          
          {/* {isCreate ? (
            <ClassSubjectPicker
              Field={Field}
              classSubjects={classSubjects}
              role={user?.role}
              value={values.classSubjectId}
              error={errors.classSubjectId}
              onChange={(id) => setField("classSubjectId", id)}
            />
          ) : (
            <Field label="Class and subject">
              <input
                className={styles.input}
                value={classSubjectLabel(assessment?.classSubject)}
                disabled
              />
            </Field>
          )} */}

          <Field label="Type" required>
            {isCreate ? (
              <select
                className={styles.input}
                value={values.type}
                onChange={(event) => handleTypeChange(event.target.value)}
              >
                {ASSESSMENT_TYPES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                className={styles.input}
                value={TYPE_LABELS[values.type] || values.type}
                disabled
              />
            )}
          </Field>
        </div>
        {!isCreate && values.classSubjectId !== assessment?.classSubjectId && (
            <div className={styles.note}>
              Changing the class or subject clears the selected students or groups
              (audience), because they belong to the old class.
            </div>
          )}
        

        <Field label="Title" required error={errors.title}>
          <input
            className={styles.input}
            value={values.title}
            onChange={(event) => setField("title", event.target.value)}
            placeholder="e.g. Chapter 1 Quiz"
            maxLength={255}
          />
        </Field>

        <Field label="Description">
          <textarea
            className={styles.textarea}
            rows={3}
            value={values.description}
            onChange={(event) => setField("description", event.target.value)}
          />
        </Field>

        <Field label="Instructions for students">
          <textarea
            className={styles.textarea}
            rows={4}
            value={values.instructions}
            onChange={(event) => setField("instructions", event.target.value)}
          />
        </Field>
      </section>

      {/* ================= SUBMISSION ================= */}
      <section className={styles.section}>
        <h3>How students submit</h3>

        <div className={styles.grid}>
          <Field label="Submission mode" required>
            <select
              className={styles.input}
              value={values.submissionMode}
              onChange={(event) =>
                setField("submissionMode", event.target.value)
              }
            >
              {SUBMISSION_MODES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>

          {hasFiles && (
            <Field
              label="Files per student"
              error={errors.maxFiles}
              hint="Between 1 and 5."
            >
              <input
                className={styles.input}
                type="number"
                min="1"
                max="5"
                value={values.maxFiles}
                onChange={(event) => setField("maxFiles", event.target.value)}
              />
            </Field>
          )}
        </div>
      </section>

      {/* ================= MARKS ================= */}
      <section className={styles.section}>
        <h3>Marks</h3>

        <div className={styles.grid}>
          {needsTotal ? (
            <Field
              label="Total marks"
              required
              error={errors.totalMarks}
              hint={
                values.submissionMode === "questions_and_file"
                  ? "Must be at least the total of all question marks."
                  : undefined
              }
            >
              <input
                className={styles.input}
                type="number"
                min="0"
                step="0.01"
                value={values.totalMarks}
                onChange={(event) => setField("totalMarks", event.target.value)}
              />
            </Field>
          ) : (
            <Field label="Total marks">
              <input
                className={styles.input}
                value="Calculated from questions"
                disabled
              />
            </Field>
          )}

          <Field label="Passing marks" error={errors.passingMarks}>
            <input
              className={styles.input}
              type="number"
              min="0"
              step="0.01"
              value={values.passingMarks}
              onChange={(event) => setField("passingMarks", event.target.value)}
            />
          </Field>

          <Field
            label="Weightage (%)"
            error={errors.weightage}
            hint="Share in the final subject grade. All assessments of a subject cannot add up to more than 100%."
          >
            <input
              className={styles.input}
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={values.weightage}
              onChange={(event) => setField("weightage", event.target.value)}
            />
          </Field>
        </div>
      </section>

      {/* ================= SCHEDULE ================= */}
      <section className={styles.section}>
        <h3>Schedule</h3>

        <p className={styles.note}>
          You choose to publish now or schedule later on the next screen.
        </p>

        <div className={styles.grid}>
          <Field
            label="Start (students may begin)"
            error={errors.startAt}
            hint="Leave empty to allow starting as soon as it is published."
          >
            <input
              className={styles.input}
              type="datetime-local"
              value={values.startAt}
              onChange={(event) => setField("startAt", event.target.value)}
            />
          </Field>

          <Field
            label="Due date"
            error={errors.dueAt}
            hint="Required before publishing."
          >
            <input
              className={styles.input}
              type="datetime-local"
              value={values.dueAt}
              onChange={(event) => setField("dueAt", event.target.value)}
            />
          </Field>
        </div>

        <Checkbox
          label="Allow late submission"
          hint="Students can still submit between the due date and the close date."
          checked={values.allowLateSubmission}
          onChange={(checked) => setField("allowLateSubmission", checked)}
        />

        {values.allowLateSubmission && (
          <div className={styles.grid}>
            <Field
              label="Close date (hard stop)"
              required
              error={errors.closeAt}
            >
              <input
                className={styles.input}
                type="datetime-local"
                value={values.closeAt}
                onChange={(event) => setField("closeAt", event.target.value)}
              />
            </Field>

            <Field
              label="Late penalty (%)"
              error={errors.latePenaltyPercent}
              hint="Taken off the marks of late work."
            >
              <input
                className={styles.input}
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={values.latePenaltyPercent}
                onChange={(event) =>
                  setField("latePenaltyPercent", event.target.value)
                }
              />
            </Field>
          </div>
        )}
      </section>

      {/* ================= TIMER + ATTEMPTS ================= */}
      <section className={styles.section}>
        <h3>Timer and attempts</h3>
        {values.type === "project" ? (
          <div className={styles.note}>
            Projects have no timer and no Dashboard Lock.
          </div>
        ) : (
          <>
            {values.type !== "exam" && (
              <Checkbox
                label="Enable timer"
                hint="Students get a countdown once they start."
                checked={values.timerEnabled}
                onChange={(checked) => setField("timerEnabled", checked)}
              />
            )}

            {(values.type === "exam" || values.timerEnabled) && (
              <Field
                label="Time limit (minutes)"
                required={values.type === "exam"}
                error={errors.durationMinutes}
                hint="The server checks the time, not the browser."
              >
                <input
                  className={styles.input}
                  type="number"
                  min="1"
                  max="1440"
                  value={values.durationMinutes}
                  onChange={(event) => setField("durationMinutes", event.target.value)}
                />
              </Field>
            )}

            <Checkbox
              label="Dashboard Lock"
              hint="While a student works on this, the rest of the dashboard stays locked until they submit or the time ends."
              checked={values.dashboardLockEnabled}
              onChange={(checked) => setField("dashboardLockEnabled", checked)}
            />
          </>
        )}

        <div className={styles.grid}>

          {(isRetakeType || values.allowResubmission) && (
            <Field
              label={isRetakeType ? "Maximum attempts" : "Maximum submissions"}
              error={errors.maxAttempts}
            >
              <input
                className={styles.input}
                type="number"
                min="1"
                max="20"
                value={values.maxAttempts}
                onChange={(event) => setField("maxAttempts", event.target.value)}
              />
            </Field>
          )}
        </div>

        {!isRetakeType && (
          <Checkbox
            label="Allow resubmission"
            hint="Students can replace their submission before the deadline."
            checked={values.allowResubmission}
            onChange={handleResubmissionChange}
          />
        )}

        {hasQuestions && (
          <>
            <Checkbox
              label="Shuffle question order"
              checked={values.shuffleQuestions}
              onChange={(checked) => setField("shuffleQuestions", checked)}
            />

            <Checkbox
              label="Shuffle answer options"
              checked={values.shuffleOptions}
              onChange={(checked) => setField("shuffleOptions", checked)}
            />
          </>
        )}
      </section>

      {/* ================= GROUP SIZE (edit + project) ================= */}
      {!isCreate && values.type === "project" && (
        <section className={styles.section}>
          <h3>Group size</h3>

          <p className={styles.note}>
            To make this a group project, choose "Project groups" in the
            Audience tab.
          </p>

          <div className={styles.grid}>
            <Field label="Minimum members" error={errors.groupMinSize}>
              <input
                className={styles.input}
                type="number"
                min="1"
                max="50"
                value={values.groupMinSize}
                onChange={(event) =>
                  setField("groupMinSize", event.target.value)
                }
              />
            </Field>

            <Field label="Maximum members" error={errors.groupMaxSize}>
              <input
                className={styles.input}
                type="number"
                min="1"
                max="50"
                value={values.groupMaxSize}
                onChange={(event) =>
                  setField("groupMaxSize", event.target.value)
                }
              />
            </Field>
          </div>
        </section>
      )}

      {/* ================= RESULTS ================= */}
      <section className={styles.section}>
        <h3>Results</h3>

        <Field label="Result release">
          <select
            className={styles.input}
            value={values.resultReleaseMode}
            onChange={(event) =>
              setField("resultReleaseMode", event.target.value)
            }
          >
            {RESULT_RELEASE_MODES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </Field>

        {hasQuestions && (
          <>
            <Checkbox
              label="Show correct answers after result release"
              checked={values.showCorrectAnswers}
              onChange={(checked) => setField("showCorrectAnswers", checked)}
            />

            <Checkbox
              label="Show explanations after result release"
              checked={values.showExplanations}
              onChange={(checked) => setField("showExplanations", checked)}
            />
          </>
        )}
      </section>

      {/* ================= ACTIONS ================= */}
      <div className={styles.actions}>
        {onCancel && (
          <button
            type="button"
            className={styles.cancel}
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        )}

        <button type="submit" className={styles.submit} disabled={submitting}>
          {submitting
            ? "Saving..."
            : submitLabel || (isCreate ? "Create as draft" : "Save changes")}
        </button>
      </div>
    </form>
  );
}

export default AssessmentForm;