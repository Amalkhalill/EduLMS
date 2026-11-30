// =====================================================
// ASSESSMENT TIME HELPERS
// =====================================================
// All time decisions are made on the SERVER.
// Never trust a time or a "time left" value sent
// by the browser.
// =====================================================

// Small allowance for network delay when a student
// presses Submit exactly at the end of the timer.
const SUBMIT_GRACE_SECONDS = 5;

const toDate = (value) => (value ? new Date(value) : null);

// =====================================================
// HARD DEADLINE
// =====================================================
// After this moment nothing is accepted.
//
// Late submission allowed → closeAt
//   (null means: open until a teacher closes it)
// Late submission not allowed → dueAt, or closeAt
//   when there is no dueAt
// =====================================================

const getHardDeadline = (assessment) => {
  const dueAt = toDate(assessment.dueAt);
  const closeAt = toDate(assessment.closeAt);

  if (assessment.allowLateSubmission) {
    return closeAt;
  }

  return dueAt || closeAt;
};

// =====================================================
// EFFECTIVE STATUS
// =====================================================
// The saved status can be old. For example a
// "scheduled" assessment becomes published when
// publishAt passes, and a published assessment is
// closed when its hard deadline passes.
// =====================================================

const getEffectiveStatus = (assessment, now = new Date()) => {
  const status = assessment.status;

  if (status === "draft" || status === "archived") {
    return status;
  }

  if (status === "closed") {
    return "closed";
  }

  if (status === "scheduled") {
    const publishAt = toDate(assessment.publishAt);

    if (!publishAt || publishAt > now) {
      return "scheduled";
    }
  }

  const hardDeadline = getHardDeadline(assessment);

  if (hardDeadline && now > hardDeadline) {
    return "closed";
  }

  return "published";
};

// =====================================================
// WINDOW STATE (what can a student do right now?)
// =====================================================
// not_published → draft / scheduled / archived
// not_started   → published, but startAt is in the future
// open          → normal time
// late          → after dueAt, before hard deadline
// closed        → nothing is accepted
// =====================================================

const getWindowState = (assessment, now = new Date()) => {
  const effective = getEffectiveStatus(assessment, now);

  if (
    effective === "draft" ||
    effective === "scheduled" ||
    effective === "archived"
  ) {
    return "not_published";
  }

  if (effective === "closed") {
    return "closed";
  }

  const startAt = toDate(assessment.startAt);

  if (startAt && now < startAt) {
    return "not_started";
  }

  const dueAt = toDate(assessment.dueAt);

  if (dueAt && now > dueAt) {
    return "late";
  }

  return "open";
};

const canAcceptWork = (windowState) =>
  windowState === "open" || windowState === "late";

// =====================================================
// TIMER
// =====================================================
// Timed assessment: expiry = startedAt + duration,
// but never later than the hard deadline.
// Untimed assessment: null (the window state decides).
// =====================================================

const computeExpiresAt = (assessment, startedAt = new Date()) => {
  if (assessment.type === "project") return null;

  const duration = Number(assessment.durationMinutes);

  if (!duration || duration <= 0) {
    return null;
  }

  let expiresAt = new Date(
    new Date(startedAt).getTime() + duration * 60 * 1000
  );

  const hardDeadline = getHardDeadline(assessment);

  if (hardDeadline && hardDeadline < expiresAt) {
    expiresAt = hardDeadline;
  }

  return expiresAt;
};

const isSubmissionExpired = (submission, now = new Date()) => {
  if (!submission.expiresAt) {
    return false;
  }

  const limit =
    new Date(submission.expiresAt).getTime() +
    SUBMIT_GRACE_SECONDS * 1000;

  return now.getTime() > limit;
};

const getRemainingSeconds = (submission, now = new Date()) => {
  if (!submission.expiresAt) {
    return null;
  }

  const diff = Math.floor(
    (new Date(submission.expiresAt).getTime() - now.getTime()) / 1000
  );

  return Math.max(0, diff);
};

// =====================================================
// LATE CHECK
// =====================================================

const isLateSubmission = (assessment, submittedAt = new Date()) => {
  const dueAt = toDate(assessment.dueAt);

  if (!dueAt) {
    return false;
  }

  return new Date(submittedAt) > dueAt;
};

module.exports = {
  SUBMIT_GRACE_SECONDS,
  getHardDeadline,
  getEffectiveStatus,
  getWindowState,
  canAcceptWork,
  computeExpiresAt,
  isSubmissionExpired,
  getRemainingSeconds,
  isLateSubmission,
};