// =====================================================
// ASSESSMENT + TARGET + PROJECT GROUP VALIDATORS
// =====================================================
// Each schema function receives the raw request data and
// returns CLEAN data (only allowed fields). Use them with
// validate(...) from validationHelpers.js.
//
// Fields the client can never set: createdBy, status,
// publishedAt, closedAt, archivedAt, resultsReleased...
// Those are changed only by the services.
// =====================================================

const { Validator } = require("./validationHelpers");

const ASSESSMENT_TYPES = ["assignment", "quiz", "exam", "project"];
const ASSESSMENT_STATUSES = [
  "draft",
  "scheduled",
  "published",
  "closed",
  "archived",
];
const AUDIENCE_TYPES = ["class_subject", "students", "groups"];
const SUBMISSION_MODES = ["questions", "file", "questions_and_file"];
const RESULT_RELEASE_MODES = ["manual", "auto"];

// =====================================================
// SHARED ASSESSMENT FIELDS
// =====================================================

const readSharedFields = (v) => {

  v.string("description", { nullable: true, min: 1, max: 10000 });
  v.string("instructions", { nullable: true, min: 1, max: 20000 });
  v.enumOf("submissionMode", SUBMISSION_MODES);

  v.date("publishAt", { nullable: true });
  v.date("startAt", { nullable: true });
  v.date("dueAt", { nullable: true });
  v.date("closeAt", { nullable: true });

  v.boolean("allowLateSubmission");
  v.boolean("dashboardLockEnabled");
  v.number("latePenaltyPercent", { min: 0, max: 100 });

  v.int("durationMinutes", { nullable: true, min: 1, max: 1440 });
  v.int("maxAttempts", { min: 1, max: 20 });
  v.boolean("allowResubmission");
  v.boolean("shuffleQuestions");
  v.boolean("shuffleOptions");

  v.number("totalMarks", { min: 0, max: 99999.99 });
  v.number("passingMarks", { nullable: true, min: 0, max: 99999.99 });
  v.number("weightage", { nullable: true, min: 0, max: 100 });

  v.int("maxFiles", { min: 1, max: 5 });

  v.boolean("isGroupSubmission");
  v.int("groupMinSize", { nullable: true, min: 1, max: 50 });
  v.int("groupMaxSize", { nullable: true, min: 1, max: 50 });

  v.enumOf("resultReleaseMode", RESULT_RELEASE_MODES);
  v.boolean("showCorrectAnswers");
  v.boolean("showExplanations");
};

const readAudience = (v) => {
  v.enumOf("audienceType", AUDIENCE_TYPES);
  v.uuidArray("studentIds", { min: 0, max: 500 });
  v.uuidArray("groupIds", { min: 0, max: 100 });
};

// Checks that only need the fields the client sent.
// For an update, the service must check again against
// the saved record (the model validators also do it).
const crossChecks = (v, { type = null, isCreate = false } = {}) => {
  const o = v.out;
  const time = (key) => (o[key] instanceof Date ? o[key].getTime() : null);

  const startAt = time("startAt");
  const dueAt = time("dueAt");
  const closeAt = time("closeAt");
  const publishAt = time("publishAt");

  if (startAt !== null && dueAt !== null && dueAt <= startAt) {
    v.fail("dueAt", "must be after startAt.");
  }

  if (dueAt !== null && closeAt !== null && closeAt < dueAt) {
    v.fail("closeAt", "cannot be before dueAt.");
  }

  if (startAt !== null && closeAt !== null && closeAt <= startAt) {
    v.fail("closeAt", "must be after startAt.");
  }

  if (publishAt !== null && startAt !== null && startAt < publishAt) {
    v.fail("startAt", "cannot be before publishAt.");
  }

  // ---------- late submission ----------
  const lateOff =
    o.allowLateSubmission === false ||
    (isCreate && o.allowLateSubmission === undefined);

  if (lateOff && Number(o.latePenaltyPercent) > 0) {
    v.fail("latePenaltyPercent", "needs allowLateSubmission to be true.");
  }

  if (isCreate && o.allowLateSubmission === true && !o.closeAt) {
    v.fail("closeAt", "is required when late submission is allowed.");
  }

  // ---------- marks ----------
  if (
    typeof o.totalMarks === "number" &&
    typeof o.passingMarks === "number" &&
    o.passingMarks > o.totalMarks
  ) {
    v.fail("passingMarks", "cannot be greater than totalMarks.");
  }

  // ---------- resubmission ----------
  const attempts = o.maxAttempts !== undefined ? o.maxAttempts : isCreate ? 1 : null;

  if (o.allowResubmission === true && attempts !== null && attempts < 2) {
    v.fail("maxAttempts", "must be at least 2 when resubmission is allowed.");
  }

  // ---------- groups ----------
  if (type) {
    if (o.isGroupSubmission === true && type !== "project") {
      v.fail("isGroupSubmission", "is only allowed for project assessments.");
    }

    if (o.audienceType === "groups" && type !== "project") {
      v.fail("audienceType", "groups can only be used with project assessments.");
    }
  }

  if (o.audienceType === "groups" && o.isGroupSubmission === false) {
    v.fail("isGroupSubmission", "must be true when the audience is groups.");
  }

  if (
    o.isGroupSubmission === true &&
    o.audienceType !== undefined &&
    o.audienceType !== "groups"
  ) {
    v.fail("audienceType", "must be groups for a group submission.");
  }

  if (
    typeof o.groupMinSize === "number" &&
    typeof o.groupMaxSize === "number" &&
    o.groupMinSize > o.groupMaxSize
  ) {
    v.fail("groupMinSize", "cannot be greater than groupMaxSize.");
  }

  if (
    isCreate &&
    o.isGroupSubmission !== true &&
    (o.groupMinSize || o.groupMaxSize)
  ) {
    v.fail("groupMinSize", "and groupMaxSize need a group submission.");
  }
};

// studentIds / groupIds must match the audience type
const checkAudienceLists = (v) => {
  const o = v.out;

  if (o.audienceType === "students") {
    if (!o.studentIds || o.studentIds.length === 0) {
      v.fail("studentIds", "are required when the audience is selected students.");
    }
    if (o.groupIds && o.groupIds.length > 0) {
      v.fail("groupIds", "can only be used when the audience is groups.");
    }
  } else if (o.audienceType === "groups") {
    if (!o.groupIds || o.groupIds.length === 0) {
      v.fail("groupIds", "are required when the audience is groups.");
    }
    if (o.studentIds && o.studentIds.length > 0) {
      v.fail("studentIds", "can only be used when the audience is selected students.");
    }
  } else {
    if (o.studentIds && o.studentIds.length > 0) {
      v.fail("studentIds", "can only be used when the audience is selected students.");
    }
    if (o.groupIds && o.groupIds.length > 0) {
      v.fail("groupIds", "can only be used when the audience is groups.");
    }
  }
};

// =====================================================
// CREATE ASSESSMENT (always saved as a draft)
// =====================================================

const createAssessmentSchema = (body, req) => {
  const v = new Validator(body);

  // Only a Super Admin chooses the school.
  // For other roles the school comes from the user.
  if (req?.user?.role === "super_admin") {
    v.uuid("schoolId", { required: true });
  }

  v.uuid("classSubjectId", { required: true });

  const type = v.enumOf("type", ASSESSMENT_TYPES, { required: true });

  v.string("title", { required: true, min: 3, max: 255 });

  readAudience(v);
  readSharedFields(v);

  const o = v.out;

  // ---------- defaults ----------
  if (o.audienceType === undefined) {
    o.audienceType = "class_subject";
  }

  if (o.submissionMode === undefined && type) {
    o.submissionMode =
      type === "quiz" || type === "exam" ? "questions" : "file";
  }

  // Group audience means a group submission, but only
  // projects can use it (other types get a clear error below).
  if (
    type === "project" &&
    o.audienceType === "groups" &&
    o.isGroupSubmission === undefined
  ) {
    o.isGroupSubmission = true;
  }

  crossChecks(v, { type, isCreate: true });
  // ---------- timer / dashboard lock rules by type ----------
  if (type === "project") {
    if (typeof o.durationMinutes === "number") {
      v.fail("durationMinutes", "is not allowed for projects.");
    }
    if (o.dashboardLockEnabled === true) {
      v.fail("dashboardLockEnabled", "is not allowed for projects.");
    }
  }

  if (type === "exam" && !(o.durationMinutes > 0)) {
    v.fail("durationMinutes", "is required for an exam.");
  }
  checkAudienceLists(v);

  if (o.submissionMode === "file" && !(o.totalMarks > 0)) {
    v.fail("totalMarks", "is required for assessments with file submission only.");
  }

  return v.done();
};

// =====================================================
// UPDATE ASSESSMENT (partial)
// =====================================================
// type and school cannot be changed.
// classSubjectId can only be changed for draft assessments.
// Audience is reset when an assessment is moved.
// Status is changed with publish / close / archive.
// =====================================================

// const updateAssessmentSchema = (body) => {
//   const v = new Validator(body);

//   v.string("title", { min: 3, max: 255 });
//   v.uuid("classSubjectId");
//   readSharedFields(v);

//   crossChecks(v, { isCreate: false });

//   if (Object.keys(v.out).length === 0) {
//     v.fail("body", "has no valid fields to update.");
//   }

//   return v.done();
// };
const updateAssessmentSchema = (body, req) => {
  const v = new Validator(body);

  v.string("title", { min: 3, max: 255 });
  v.uuid("classSubjectId");

  if (req?.user?.role === "super_admin") {
    v.uuid("schoolId");
  }

  readSharedFields(v);
  crossChecks(v, { isCreate: false });

  if (Object.keys(v.out).length === 0) {
    v.fail("body", "has no valid fields to update.");
  }

  return v.done();
};

// =====================================================
// PUBLISH (optional publishAt = schedule for later)
// =====================================================

const publishAssessmentSchema = (body) => {
  const v = new Validator(body);

  const publishAt = v.date("publishAt", { nullable: true });

  if (publishAt instanceof Date && publishAt.getTime() <= Date.now()) {
    v.fail("publishAt", "must be in the future.");
  }

  return v.done();
};

// =====================================================
// CHANGE AUDIENCE (replaces the whole target list)
// =====================================================

const updateTargetsSchema = (body) => {
  const v = new Validator(body);

  v.enumOf("audienceType", AUDIENCE_TYPES, { required: true });
  v.uuidArray("studentIds", { min: 0, max: 500 });
  v.uuidArray("groupIds", { min: 0, max: 100 });

  checkAudienceLists(v);

  return v.done();
};

// =====================================================
// LIST ASSESSMENTS (query string)
// =====================================================

const listAssessmentsQuerySchema = (query) => {
  const v = new Validator(query);

  v.int("page", { min: 1, max: 100000 });
  v.int("limit", { min: 1, max: 100 });
  v.enumOf("status", ASSESSMENT_STATUSES);
  v.enumOf("type", ASSESSMENT_TYPES);
  v.uuid("classSubjectId");
  v.uuid("schoolId");
  v.string("search", { min: 1, max: 100 });
  v.uuid("classId");


  if (v.out.page === undefined) v.out.page = 1;
  if (v.out.limit === undefined) v.out.limit = 20;

  return v.done();
};

// =====================================================
// PROJECT GROUPS
// =====================================================

const createGroupSchema = (body, req) => {
  const v = new Validator(body);

  if (req?.user?.role === "super_admin") {
    v.uuid("schoolId", { required: true });
  }

  v.uuid("classSubjectId", { required: true });
  v.string("name", { required: true, min: 2, max: 100 });

  const studentIds = v.uuidArray("studentIds", {
    required: true,
    min: 1,
    max: 50,
  });

  const leaderId = v.uuid("leaderId");

  if (leaderId && studentIds && !studentIds.includes(leaderId)) {
    v.fail("leaderId", "must be one of the group members.");
  }

  return v.done();
};

const updateGroupSchema = (body) => {
  const v = new Validator(body);

  v.string("name", { min: 2, max: 100 });
  v.enumOf("status", ["active", "inactive"]);
  v.uuid("leaderId", { nullable: true });

  if (Object.keys(v.out).length === 0) {
    v.fail("body", "has no valid fields to update.");
  }

  return v.done();
};

const addGroupMembersSchema = (body) => {
  const v = new Validator(body);

  v.uuidArray("studentIds", { required: true, min: 1, max: 50 });

  return v.done();
};

const listGroupsQuerySchema = (query) => {
  const v = new Validator(query);

  v.uuid("classSubjectId");
  v.uuid("schoolId");
  v.enumOf("status", ["active", "inactive"]);

  return v.done();
};

module.exports = {
  ASSESSMENT_TYPES,
  ASSESSMENT_STATUSES,
  AUDIENCE_TYPES,
  SUBMISSION_MODES,
  RESULT_RELEASE_MODES,
  createAssessmentSchema,
  updateAssessmentSchema,
  publishAssessmentSchema,
  updateTargetsSchema,
  listAssessmentsQuerySchema,
  createGroupSchema,
  updateGroupSchema,
  addGroupMembersSchema,
  listGroupsQuerySchema,
};