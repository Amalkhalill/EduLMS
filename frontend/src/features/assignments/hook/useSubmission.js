import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createSubmission,
  getMySubmission,
  getAssignmentSubmissions,
  gradeSubmission,
} from "../../../api/submissionApi";


import { useAuth } from "../../auth/context/AuthContext";
// =====================================================
// QUERY KEYS
// =====================================================

export const SUBMISSION_QUERY_KEY = [
  "submissions",
];

// =====================================================
// HOOK
// =====================================================

function useSubmission(assignmentId) {
  const queryClient = useQueryClient();

  const { user } = useAuth();

  const isStudent =
    user?.role === "student";

  const isManager = [
    "super_admin",
    "admin",
    "teacher",
  ].includes(user?.role);

  // =====================================================
  // GET MY SUBMISSION
  // =====================================================

  const {
    data: mySubmissionResponse,
    isLoading: mySubmissionLoading,
    error: mySubmissionError,
  } = useQuery({
    queryKey: [
      ...SUBMISSION_QUERY_KEY,
      "my",
      assignmentId,
    ],

    queryFn: async () => {
      try {
        return await getMySubmission(
          assignmentId
        );
      } catch (error) {
        // 404 simply means the student
        // has not submitted yet.
        if (error.response?.status === 404) {
          return {
            success: true,
            data: null,
          };
        }

        throw error;
      }
    },

    enabled: Boolean(
      assignmentId && isStudent
    ),
  });

  // =====================================================
  // CREATE SUBMISSION
  // =====================================================

  const createMutation = useMutation({
    mutationFn: (formData) =>
      createSubmission(
        assignmentId,
        formData
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          ...SUBMISSION_QUERY_KEY,
          "my",
          assignmentId,
        ],
      });
    },
  });

  // =====================================================
  // GET ALL SUBMISSIONS
  // =====================================================

  const {
    data: submissionsResponse,
    isLoading: submissionsLoading,
    error: submissionsError,
  } = useQuery({
    queryKey: [
      ...SUBMISSION_QUERY_KEY,
      "assignment",
      assignmentId,
    ],

    queryFn: () =>
      getAssignmentSubmissions(
        assignmentId
      ),

    enabled: Boolean(
      assignmentId && isManager
    ),
  });

  // =====================================================
  // GRADE SUBMISSION
  // =====================================================

  const gradeMutation = useMutation({
    mutationFn: ({
      submissionId,
      data,
    }) =>
      gradeSubmission(
        assignmentId,
        submissionId,
        data
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          ...SUBMISSION_QUERY_KEY,
          "assignment",
          assignmentId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          ...SUBMISSION_QUERY_KEY,
          "my",
          assignmentId,
        ],
      });
    },
  });

  // =====================================================
  // RETURN
  // =====================================================

  return {
    // ===================================================
    // MY SUBMISSION
    // ===================================================

    mySubmission:
      mySubmissionResponse?.data || null,

    mySubmissionLoading,

    mySubmissionError:
      mySubmissionError
        ? mySubmissionError.response?.data?.message ||
          "Failed to load submission."
        : null,

    // ===================================================
    // CREATE SUBMISSION
    // ===================================================

    submitAssignment:
      createMutation.mutateAsync,

    submitting:
      createMutation.isPending,

    submitError:
      createMutation.error
        ? createMutation.error.response?.data?.message ||
          "Failed to submit assignment."
        : null,

    // ===================================================
    // ALL SUBMISSIONS
    // ===================================================

    submissions:
      submissionsResponse?.data || [],

    submissionsLoading,

    submissionsError:
      submissionsError
        ? submissionsError.response?.data?.message ||
          "Failed to load submissions."
        : null,

    // ===================================================
    // GRADE
    // ===================================================

    gradeSubmission:
      gradeMutation.mutateAsync,

    grading:
      gradeMutation.isPending,

    gradeError:
      gradeMutation.error
        ? gradeMutation.error.response?.data?.message ||
          "Failed to grade submission."
        : null,
  };
}

export default useSubmission;