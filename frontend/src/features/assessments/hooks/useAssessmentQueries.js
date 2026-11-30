import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "react-toastify";

import {
  getAssessment,
  getAssessmentResults,
  getGradingOverview,
  getMyClassSubjects,
  getMyResults,
  getSubmissionForGrading,
  getUsersList,
  listAssessments,
  listGroups,
  listQuestions,
  listSubmissions,
  getDashboardLock,
  listEnrolledStudents,
} from "../../../api/assessmentApi";

import { getErrorMessage } from "../utils/assessmentFormat";

// =====================================================
// QUERY KEYS
// "all" se invalidate karne par saari assessment queries
// dobara load hoti hain.
// =====================================================

export const assessmentKeys = {
  all: ["assessments"],
  list: (params) => ["assessments", "list", params],
  detail: (id) => ["assessments", "detail", id],
  questions: (id) => ["assessments", "questions", id],
  overview: (id) => ["assessments", "overview", id],
  submissions: (id, params) => ["assessments", "submissions", id, params],
  submission: (id, submissionId) => [
    "assessments",
    "submission",
    id,
    submissionId,
  ],
  results: (id, params) => ["assessments", "results", id, params],
  myResults: (params) => ["assessments", "my-results", params],
  groups: (params) => ["assessments", "groups", params],
  classSubjects: ["assessments", "class-subjects"],
  students: ["assessments", "students"],
  lock: ["assessments", "lock"],
   enrolledStudents: (id) => ["assessments", "enrolled-students", id],
};

// =====================================================
// READ HOOKS
// =====================================================
export const useDashboardLock = (enabled) =>
  useQuery({
    queryKey: assessmentKeys.lock,
    queryFn: getDashboardLock,
    enabled,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchInterval: (query) => (query.state.data?.data?.locked ? 20000 : false),
  });

export const useEnrolledStudents = (classSubjectId, enabled = true) =>
  useQuery({
    queryKey: assessmentKeys.enrolledStudents(classSubjectId),
    queryFn: () => listEnrolledStudents(classSubjectId),
    enabled: Boolean(classSubjectId) && enabled,
  });

export const useAssessmentList = (params = {}) =>
  useQuery({
    queryKey: assessmentKeys.list(params),
    queryFn: () => listAssessments(params),
    placeholderData: (previous) => previous,
  });

export const useAssessmentDetail = (id) =>
  useQuery({
    queryKey: assessmentKeys.detail(id),
    queryFn: () => getAssessment(id),
    enabled: Boolean(id),
  });

export const useAssessmentQuestions = (id, enabled = true) =>
  useQuery({
    queryKey: assessmentKeys.questions(id),
    queryFn: () => listQuestions(id),
    enabled: Boolean(id) && enabled,
  });

export const useGradingOverview = (id) =>
  useQuery({
    queryKey: assessmentKeys.overview(id),
    queryFn: () => getGradingOverview(id),
    enabled: Boolean(id),
  });

export const useSubmissionList = (id, params = {}) =>
  useQuery({
    queryKey: assessmentKeys.submissions(id, params),
    queryFn: () => listSubmissions(id, params),
    enabled: Boolean(id),
    placeholderData: (previous) => previous,
  });

export const useSubmissionForGrading = (id, submissionId) =>
  useQuery({
    queryKey: assessmentKeys.submission(id, submissionId),
    queryFn: () => getSubmissionForGrading(id, submissionId),
    enabled: Boolean(id) && Boolean(submissionId),
  });

export const useAssessmentResults = (id, params = {}) =>
  useQuery({
    queryKey: assessmentKeys.results(id, params),
    queryFn: () => getAssessmentResults(id, params),
    enabled: Boolean(id),
    placeholderData: (previous) => previous,
  });

export const useMyResults = (params = {}) =>
  useQuery({
    queryKey: assessmentKeys.myResults(params),
    queryFn: () => getMyResults(params),
    placeholderData: (previous) => previous,
  });

export const useGroups = (params = {}, enabled = true) =>
  useQuery({
    queryKey: assessmentKeys.groups(params),
    queryFn: () => listGroups(params),
    enabled,
  });

// Form ke dropdown: teacher ke apne class-subjects
// Form ke dropdown: teacher ke apne class-subjects
// enabled=false student ke liye (unka API 403 deta hai)
export const useMyClassSubjects = (enabled = true) =>
  useQuery({
    queryKey: assessmentKeys.classSubjects,
    queryFn: getMyClassSubjects,
    enabled,
    staleTime: 5 * 60 * 1000,
  });

// Audience / group ke liye students ki list
export const useStudentsList = (enabled = true) =>
  useQuery({
    queryKey: assessmentKeys.students,
    queryFn: async () => {
      const response = await getUsersList();

      return (response.data || []).filter((user) => user.role === "student");
    },
    enabled,
    staleTime: 2 * 60 * 1000,
  });

// =====================================================
// MUTATION HELPER
// Ek hi pattern: chalao -> toast dikhao -> lists refresh karo.
//
// const publish = useAssessmentAction(
//   (body) => publishAssessment(id, body),
//   { successMessage: "Published!" }
// );
// publish.mutate({});
// =====================================================

export const useAssessmentAction = (
  mutationFn,
  { successMessage, onSuccess, silentError = false } = {}
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,

    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: assessmentKeys.all });

      if (successMessage !== false) {
        toast.success(successMessage || data?.message || "Done.");
      }

      onSuccess?.(data, variables);
    },

    onError: (error) => {
      if (!silentError) {
        toast.error(getErrorMessage(error));
      }
    },
  });
};