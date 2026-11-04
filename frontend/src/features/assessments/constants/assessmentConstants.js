// =====================================================
// ASSESSMENT CONSTANTS
// Values backend ke enums se bilkul match karti hain.
// =====================================================

export const ASSESSMENT_TYPES = [
  { value: "assignment", label: "Assignment" },
  { value: "quiz", label: "Quiz" },
  { value: "exam", label: "Exam" },
  { value: "project", label: "Project" },
];

export const TYPE_LABELS = Object.fromEntries(
  ASSESSMENT_TYPES.map((item) => [item.value, item.label])
);

// Quiz aur exam dobara attempt (retake) ho sakte hain
export const RETAKE_TYPES = ["quiz", "exam"];

export const STATUS_LABELS = {
  draft: "Draft",
  scheduled: "Scheduled",
  published: "Published",
  closed: "Closed",
  archived: "Archived",
};

export const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(
  ([value, label]) => ({ value, label })
);

// Student ke liye: abhi kya kar sakta hai
export const WINDOW_LABELS = {
  not_published: "Not published",
  not_started: "Not started yet",
  open: "Open",
  late: "Late period",
  closed: "Closed",
};

export const SUBMISSION_MODES = [
  { value: "questions", label: "Questions only" },
  { value: "file", label: "File upload only" },
  { value: "questions_and_file", label: "Questions + file" },
];

export const MODES_WITH_QUESTIONS = ["questions", "questions_and_file"];
export const MODES_WITH_FILES = ["file", "questions_and_file"];

export const AUDIENCE_TYPES = [
  { value: "class_subject", label: "Whole class (all enrolled students)" },
  { value: "students", label: "Selected students" },
  { value: "groups", label: "Project groups" },
];

export const RESULT_RELEASE_MODES = [
  { value: "manual", label: "Teacher releases manually" },
  { value: "auto", label: "Release automatically after grading" },
];

export const QUESTION_TYPES = [
  { value: "mcq_single", label: "MCQ (single answer)" },
  { value: "mcq_multiple", label: "MCQ (multiple answers)" },
  { value: "true_false", label: "True / False" },
  { value: "short_answer", label: "Short answer" },
  { value: "long_answer", label: "Long answer" },
  { value: "file_upload", label: "File upload" },
];

export const QUESTION_TYPE_LABELS = Object.fromEntries(
  QUESTION_TYPES.map((item) => [item.value, item.label])
);

export const CHOICE_TYPES = ["mcq_single", "mcq_multiple", "true_false"];
export const NEGATIVE_MARK_TYPES = CHOICE_TYPES;

export const ATTACHMENT_KINDS = [
  { value: "resource", label: "Reading material" },
  { value: "instruction", label: "Instruction sheet / rubric" },
  { value: "question", label: "File for a question" },
];

export const GRADING_STATUS_LABELS = {
  pending: "Waiting for grading",
  partially_graded: "Partially graded",
  graded: "Graded",
};

export const SUBMISSION_STATUS_LABELS = {
  in_progress: "In progress",
  submitted: "Submitted",
  superseded: "Replaced by newer attempt",
};

// Backend ke multer limits ke mutabiq
export const UPLOAD_LIMITS = {
  maxFiles: 5,
  maxFileSizeMB: 10,
  accept: ".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.ppt,.pptx,.xls,.xlsx",
};

// Managers = jo assessments banate/grade karte hain
export const MANAGER_ROLES = ["super_admin", "admin", "teacher"];

export const isManager = (role) => MANAGER_ROLES.includes(role);