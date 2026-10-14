
import { useNavigate } from "react-router-dom";

import { toast } from "react-toastify";

import useDemoRequests from "../hook/UsedemoRequest";

import DemoRequestTable from "../components/demoRequestTable";

import styles from "./DemoRequests.module.css";

import Loader from "../../../components/common/Loader";

function DemoRequests() {
  const navigate = useNavigate();

  const {
    demoRequests,
    loading,
    error,
    updateStatus,
  } = useDemoRequests();

  // ============================================
  // VIEW
  // ============================================

  const handleView = (demoRequest) => {
    navigate(
      `/dashboard/demo-requests/${demoRequest.id}`
    );
  };

  // ============================================
  // UPDATE STATUS
  // ============================================

  const handleStatusChange = async (
    id,
    status
  ) => {
    try {
      await updateStatus(id, status);

      toast.success(
        "Demo request status updated successfully."
      );
    } catch (error) {
      console.error(
        "Update demo request status error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to update demo request status."
      );
    }
  };

  // ============================================
  // LOADING
  // ============================================

  if (loading) {
    return <Loader />;
  }

  // ============================================
  // ERROR
  // ============================================

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.error}>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>

      {/* ========================================
          PAGE HEADER
      ======================================== */}

      <div className={styles.header}>

        <div className={styles.headerContent}>

          <span className={styles.eyebrow}>
            Demo Management
          </span>

          <h1 className={styles.title}>
            Demo Requests
          </h1>

          <p className={styles.subtitle}>
            Manage demo requests submitted by
            schools and institutions.
          </p>

          <div className={styles.total}>

            <span>
              Total Requests
            </span>

            <strong>
              {demoRequests.length}
            </strong>

          </div>

        </div>

      </div>

      {/* ========================================
          TABLE
      ======================================== */}

      <div className={styles.tableSection}>

        <DemoRequestTable
          demoRequests={demoRequests}
          onView={handleView}
          onStatusChange={handleStatusChange}
        />

      </div>

    </div>
  );
}

export default DemoRequests;

