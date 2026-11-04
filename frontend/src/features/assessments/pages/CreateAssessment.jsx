import { Navigate, useNavigate } from "react-router-dom";

import styles from "./CreateAssessment.module.css";

import { useAuth } from "../../auth/context/AuthContext";
import Loader from "../../../components/common/Loader";
import AssessmentForm from "../components/AssessmentForm";

import { createAssessment } from "../../../api/assessmentApi";

import {
  useAssessmentAction,
  useMyClassSubjects,
} from "../hooks/useAssessmentQueries";

import { isManager } from "../constants/assessmentConstants";
import { getErrorMessage } from "../utils/assessmentFormat";

function CreateAssessment() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const manager = isManager(user?.role);

  const { data, isPending, isError, error } = useMyClassSubjects(manager);

  const create = useAssessmentAction(createAssessment, {
    onSuccess: (response) => {
      navigate(`/dashboard/assessments/${response.data.id}/manage`);
    },
  });

  // Students assessment nahi bana sakte
  if (!manager) {
    return <Navigate to="/dashboard/assessments" replace />;
  }

  if (isPending) return <Loader />;

  const classSubjects = data?.data || [];
  const activeCount = classSubjects.filter(
    (item) => item.status === "active"
  ).length;

  return (
    <div className={styles.page}>
      <button
        type="button"
        className={styles.back}
        onClick={() => navigate("/dashboard/assessments")}
      >
        ← Back to assessments
      </button>

      <div className={styles.header}>
        <h1>New assessment</h1>

        <p>
          It is saved as a draft. Next you add questions, files and the
          audience, then publish.
        </p>
      </div>

      {isError && (
        <div className={styles.errorBox}>{getErrorMessage(error)}</div>
      )}

      {!isError && activeCount === 0 ? (
        <div className={styles.empty}>
          <h3>No class and subject available</h3>

          <p>
            You need an active class-subject assignment before you can create
            an assessment. A school admin can assign it from the Class Subjects
            page.
          </p>
        </div>
      ) : (
        !isError && (
          <AssessmentForm
            mode="create"
            classSubjects={classSubjects}
            submitting={create.isPending}
            onSubmit={create.mutate}
            onCancel={() => navigate("/dashboard/assessments")}
          />
        )
      )}
    </div>
  );
}

export default CreateAssessment;