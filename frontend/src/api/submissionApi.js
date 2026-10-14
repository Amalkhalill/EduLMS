import axiosInstance from "./axios";

// CREATE SUBMISSION
export const createSubmission = async (
  assignmentId,
  formData
) => {
  const response = await axiosInstance.post(
    `/assignments/${assignmentId}/submissions`,
    formData
  );

  return response.data;
};

// GET MY SUBMISSION
export const getMySubmission = async (
  assignmentId
) => {
  const response = await axiosInstance.get(
    `/assignments/${assignmentId}/submissions/my`
  );

  return response.data;
};

// GET ALL SUBMISSIONS
export const getAssignmentSubmissions = async (
  assignmentId
) => {
  const response = await axiosInstance.get(
    `/assignments/${assignmentId}/submissions`
  );

  return response.data;
};

// GRADE SUBMISSION
export const gradeSubmission = async (
  assignmentId,
  submissionId,
  data
) => {
  const response = await axiosInstance.put(
    `/assignments/${assignmentId}/submissions/${submissionId}/grade`,
    data
  );

  return response.data;
};