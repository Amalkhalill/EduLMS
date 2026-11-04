import { useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import styles from "./ManageAssessment.module.css";
import SubmissionsTab from "../components/SubmissionsTab";

import { useAuth } from "../../auth/context/AuthContext";
import Loader from "../../../components/common/Loader";
import AssessmentForm from "../components/AssessmentForm";
import StatusBadge from "../components/StatusBadge";
import QuestionsTab from "../components/QuestionsTab";
import AttachmentsTab from "../components/AttachmentsTab";
import AudienceTab from "../components/AudienceTab";
import PublishPanel from "../components/PublishPanel";

import { updateAssessment } from "../../../api/assessmentApi";

import {
  useAssessmentAction,
  useAssessmentDetail,
} from "../hooks/useAssessmentQueries";

import {
  MODES_WITH_QUESTIONS,
  TYPE_LABELS,
  isManager,
} from "../constants/assessmentConstants";
import ResultsTab from "../components/ResultsTab";

import {
  classSubjectLabel,
  formatDateTime,
  formatMarks,
  getErrorMessage,
} from "../utils/assessmentFormat";

// =====================================================
// TAB COMPONENTS
// Baad ke parts yahan apni tabs jodenge, jaise:
//   questions: QuestionsTab, files: AttachmentsTab ...
// Jis tab ka component yahan nahi, uska placeholder dikhta hai.
// =====================================================
const TAB_COMPONENTS = {
  questions: QuestionsTab,
  files: AttachmentsTab,
  audience: AudienceTab,
  publish: PublishPanel,
  submissions: SubmissionsTab,
  results: ResultsTab,
};

const PLACEHOLDER_PART = {
  questions: 4,
  files: 4,
  audience: 4,
  publish: 4,
  submissions: 6,
  results: 7,
};

// Jab tak submissions aa sakti hain
const SUBMISSION_STATUSES = ["published", "closed", "archived"];

const buildTabs = (assessment) => {
  const tabs = [{ key: "details", label: "Details" }];

  if (MODES_WITH_QUESTIONS.includes(assessment.submissionMode)) {
    tabs.push({
      key: "questions",
      label: `Questions (${assessment.questions?.length ?? 0})`,
    });
  }

  tabs.push(
    { key: "files", label: `Files (${assessment.attachments?.length ?? 0})` },
    { key: "audience", label: "Audience" },
    { key: "publish", label: "Publish & status" }
  );

  if (SUBMISSION_STATUSES.includes(assessment.status)) {
    tabs.push(
      {
        key: "submissions",
        label: `Submissions (${assessment.submissionCount ?? 0})`,
      },
      { key: "results", label: "Results" }
    );
  }

  return tabs;
};

// =====================================================
// DETAILS TAB (settings form, edit mode)
// =====================================================

function DetailsTab({ assessment }) {
  const update = useAssessmentAction((body) =>
    updateAssessment(assessment.id, body)
  );

  if (["closed", "archived"].includes(assessment.status)) {
    return (
      <div className={styles.notice}>
        This assessment is {assessment.status}, so its settings can no longer
        be edited.
      </div>
    );
  }

  return (
    <>
      {assessment.status === "published" && (
        <div className={styles.notice}>
          This assessment is live. Once students have started, settings such as
          marks, time limit and attempts are locked.
        </div>
      )}

      <AssessmentForm
        key={assessment.updatedAt}
        mode="edit"
        assessment={assessment}
        submitting={update.isPending}
        onSubmit={update.mutate}
      />
    </>
  );
}

// =====================================================
// PAGE
// =====================================================

function ManageAssessment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const manager = isManager(user?.role);

  const { data, isPending, isError, error } = useAssessmentDetail(id);

  const assessment = data?.data;

  // Student galti se manage URL khole to apne page par bhej do
  useEffect(() => {
    if (user && !manager) {
      navigate(`/dashboard/assessments/${id}`, { replace: true });
    }
  }, [user, manager, id, navigate]);

  if (!manager) return <Loader />;
  if (isPending) return <Loader />;

  if (isError || !assessment) {
    return (
      <div className={styles.page}>
        <button
          type="button"
          className={styles.back}
          onClick={() => navigate("/dashboard/assessments")}
        >
          ← Back to assessments
        </button>

        <div className={styles.errorBox}>
          {getErrorMessage(error, "Assessment could not be loaded.")}
        </div>
      </div>
    );
  }

  const tabs = buildTabs(assessment);
  const requested = searchParams.get("tab");
  const activeKey = tabs.some((tab) => tab.key === requested)
    ? requested
    : "details";

  const ActiveComponent = TAB_COMPONENTS[activeKey];

  const selectTab = (key) => setSearchParams({ tab: key }, { replace: true });

  return (
    <div className={styles.page}>
      <button
        type="button"
        className={styles.back}
        onClick={() => navigate("/dashboard/assessments")}
      >
        ← Back to assessments
      </button>

      {/* ================= HEADER ================= */}
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h1>{assessment.title}</h1>

          <StatusBadge value={assessment.effectiveStatus || assessment.status} />
        </div>

        <div className={styles.meta}>
          <span className={styles.typeChip}>
            {TYPE_LABELS[assessment.type] || assessment.type}
          </span>

          <span>{classSubjectLabel(assessment.classSubject)}</span>
          <span>Marks: {formatMarks(assessment.totalMarks)}</span>
          <span>Due: {formatDateTime(assessment.dueAt)}</span>

          {assessment.status === "scheduled" && (
            <span>Publishes: {formatDateTime(assessment.publishAt)}</span>
          )}
        </div>
      </div>

      {/* ================= TABS ================= */}
      <div className={styles.tabs} role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={tab.key === activeKey}
            className={`${styles.tab} ${
              tab.key === activeKey ? styles.tabActive : ""
            }`}
            onClick={() => selectTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ================= ACTIVE TAB ================= */}
      <div className={styles.tabBody}>
        {activeKey === "details" ? (
          <DetailsTab assessment={assessment} />
        ) : ActiveComponent ? (
          <ActiveComponent assessment={assessment} />
        ) : (
          <div className={styles.placeholder}>
            This tab is added in Part {PLACEHOLDER_PART[activeKey]}.
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageAssessment;