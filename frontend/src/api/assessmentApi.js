import axiosInstance from "./axios";

// =====================================================
// ASSESSMENT API
// Har function API ka response body wapas karta hai:
// { success, message, data, pagination? }
// =====================================================

const BASE = "/assessments";

const unwrap = (request) => request.then((response) => response.data);

// -----------------------------------------------------
// FormData banane ka helper (file upload ke liye)
// -----------------------------------------------------
const buildFormData = (fields = {}, files = []) => {
  const formData = new FormData();

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      formData.append(key, value);
    }
  });

  // Backend ka field name hamesha "files" hai
  Array.from(files).forEach((file) => formData.append("files", file));

  return formData;
};

// -----------------------------------------------------
// Token ke saath file download
// (simple link kaam nahi karta, kyunke token header mein jata hai)
// -----------------------------------------------------
const downloadBlob = async (path, fileName = "file") => {
  try {
    const response = await axiosInstance.get(path, {
      responseType: "blob",
    });

    const url = URL.createObjectURL(response.data);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  } catch (error) {
    // Error ka body blob hota hai, usay JSON bana dete hain
    if (error.response?.data instanceof Blob) {
      try {
        error.response.data = JSON.parse(await error.response.data.text());
      } catch {
        // ignore
      }
    }

    throw error;
  }
};

// =====================================================
// LOOKUPS (form ke dropdowns ke liye)
// =====================================================

export const getMyClassSubjects = () =>
  unwrap(axiosInstance.get("/class-subjects"));

export const getUsersList = () => unwrap(axiosInstance.get("/users"));

// =====================================================
// ASSESSMENTS
// =====================================================

export const listAssessments = (params = {}) =>
  unwrap(axiosInstance.get(BASE, { params }));

export const getAssessment = (id) => unwrap(axiosInstance.get(`${BASE}/${id}`));

export const createAssessment = (body) =>
  unwrap(axiosInstance.post(BASE, body));

export const updateAssessment = (id, body) =>
  unwrap(axiosInstance.put(`${BASE}/${id}`, body));

export const deleteAssessment = (id) =>
  unwrap(axiosInstance.delete(`${BASE}/${id}`));

// body: {} = abhi publish, { publishAt } = schedule
export const publishAssessment = (id, body = {}) =>
  unwrap(axiosInstance.patch(`${BASE}/${id}/publish`, body));

export const unscheduleAssessment = (id) =>
  unwrap(axiosInstance.patch(`${BASE}/${id}/unschedule`));

export const closeAssessment = (id) =>
  unwrap(axiosInstance.patch(`${BASE}/${id}/close`));

export const archiveAssessment = (id) =>
  unwrap(axiosInstance.patch(`${BASE}/${id}/archive`));

export const restoreAssessment = (id) =>
  unwrap(axiosInstance.patch(`${BASE}/${id}/restore`));

// body: { audienceType, studentIds?, groupIds? }
export const updateTargets = (id, body) =>
  unwrap(axiosInstance.put(`${BASE}/${id}/targets`, body));

// =====================================================
// QUESTIONS (teacher / admin)
// =====================================================

export const listQuestions = (id) =>
  unwrap(axiosInstance.get(`${BASE}/${id}/questions`));

export const createQuestion = (id, body) =>
  unwrap(axiosInstance.post(`${BASE}/${id}/questions`, body));

export const updateQuestion = (questionId, body) =>
  unwrap(axiosInstance.put(`${BASE}/questions/${questionId}`, body));

export const deleteQuestion = (questionId) =>
  unwrap(axiosInstance.delete(`${BASE}/questions/${questionId}`));

// questionIds: sab questions ki IDs nayi tarteeb mein
export const reorderQuestions = (id, questionIds) =>
  unwrap(axiosInstance.put(`${BASE}/${id}/questions/order`, { questionIds }));

// =====================================================
// ATTACHMENTS (teacher files)
// =====================================================

// fields: { kind: "resource" | "instruction" | "question", questionId? }
export const uploadAttachments = (id, fields, files) =>
  unwrap(
    axiosInstance.post(
      `${BASE}/${id}/attachments`,
      buildFormData(fields, files)
    )
  );

export const deleteAttachment = (attachmentId) =>
  unwrap(axiosInstance.delete(`${BASE}/attachments/${attachmentId}`));

export const downloadAttachment = (attachmentId, fileName) =>
  downloadBlob(`${BASE}/attachments/${attachmentId}/download`, fileName);

// =====================================================
// STUDENT: ATTEMPT
// =====================================================

export const startAttempt = (id) =>
  unwrap(axiosInstance.post(`${BASE}/${id}/attempt/start`));

export const getAttempt = (id) =>
  unwrap(axiosInstance.get(`${BASE}/${id}/attempt`));

// body: { answers: [{ questionId, selectedOptionIds?, answerText? }], textResponse? }
export const saveAnswers = (id, body) =>
  unwrap(axiosInstance.put(`${BASE}/${id}/attempt/answers`, body));

export const submitAttempt = (id, body = {}) =>
  unwrap(axiosInstance.post(`${BASE}/${id}/attempt/submit`, body));

// fields: { questionId? }
export const uploadSubmissionFiles = (id, fields, files) =>
  unwrap(
    axiosInstance.post(
      `${BASE}/${id}/attempt/files`,
      buildFormData(fields, files)
    )
  );

export const deleteSubmissionFile = (fileId) =>
  unwrap(axiosInstance.delete(`${BASE}/submission-files/${fileId}`));

export const downloadSubmissionFile = (fileId, fileName) =>
  downloadBlob(`${BASE}/submission-files/${fileId}/download`, fileName);

// body: { contributions: [{ studentId, description, contributionPercent? }] }
export const saveContributions = (id, body) =>
  unwrap(axiosInstance.put(`${BASE}/${id}/attempt/contributions`, body));

export const getMySubmission = (id, submissionId = null) =>
  unwrap(
    axiosInstance.get(
      submissionId
        ? `${BASE}/${id}/my-submission/${submissionId}`
        : `${BASE}/${id}/my-submission`
    )
  );

export const getMyResults = (params = {}) =>
  unwrap(axiosInstance.get(`${BASE}/my-results`, { params }));

// =====================================================
// TEACHER: GRADING AND RESULTS
// =====================================================

export const getGradingOverview = (id) =>
  unwrap(axiosInstance.get(`${BASE}/${id}/grading/overview`));

export const listSubmissions = (id, params = {}) =>
  unwrap(axiosInstance.get(`${BASE}/${id}/submissions`, { params }));

export const getSubmissionForGrading = (id, submissionId) =>
  unwrap(axiosInstance.get(`${BASE}/${id}/submissions/${submissionId}`));

// body: { answers: [{ questionId, marksAwarded, feedback? }] }
export const gradeAnswers = (id, submissionId, body) =>
  unwrap(
    axiosInstance.put(`${BASE}/${id}/submissions/${submissionId}/answers`, body)
  );

// body: { results: [{ studentId, manualMarks?, feedback?, grade? }] }
export const finalizeSubmission = (id, submissionId, body = {}) =>
  unwrap(
    axiosInstance.patch(
      `${BASE}/${id}/submissions/${submissionId}/finalize`,
      body
    )
  );

export const getAssessmentResults = (id, params = {}) =>
  unwrap(axiosInstance.get(`${BASE}/${id}/results`, { params }));

// body: {} = sab, { studentIds } = chune hue
export const releaseResults = (id, body = {}) =>
  unwrap(axiosInstance.post(`${BASE}/${id}/results/release`, body));

export const withdrawResults = (id, body = {}) =>
  unwrap(axiosInstance.post(`${BASE}/${id}/results/withdraw`, body));

// =====================================================
// PROJECT GROUPS
// =====================================================

export const listGroups = (params = {}) =>
  unwrap(axiosInstance.get("/project-groups", { params }));

export const getGroup = (id) =>
  unwrap(axiosInstance.get(`/project-groups/${id}`));

// body: { classSubjectId, name, studentIds, leaderId?, schoolId? (super admin) }
export const createGroup = (body) =>
  unwrap(axiosInstance.post("/project-groups", body));

// body: { name?, status?, leaderId? }
export const updateGroup = (id, body) =>
  unwrap(axiosInstance.put(`/project-groups/${id}`, body));

export const addGroupMembers = (id, studentIds) =>
  unwrap(axiosInstance.post(`/project-groups/${id}/members`, { studentIds }));

export const removeGroupMember = (id, studentId) =>
  unwrap(axiosInstance.delete(`/project-groups/${id}/members/${studentId}`));

export const getDashboardLock = () => unwrap(axiosInstance.get(`${BASE}/dashboard-lock`));

export const listEnrolledStudents = (classSubjectId) =>
  unwrap(axiosInstance.get(`${BASE}/class-subjects/${classSubjectId}/students`));