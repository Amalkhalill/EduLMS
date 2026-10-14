import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import useDemoRequests from "../hook/UsedemoRequest";
import Loader from "../../../components/common/Loader";

import styles from "./DemoRequestDetails.module.css";

// ============================================
// STATUS TRANSITIONS
// ============================================

const STATUS_TRANSITIONS = {
  pending: ["contacted", "rejected"],

  contacted: ["demo_scheduled", "rejected"],

  demo_scheduled: ["converted", "rejected"],

  converted: [],

  rejected: [],
};

// ============================================
// STATUS LABELS
// ============================================

const STATUS_LABELS = {
  pending: "Pending",
  contacted: "Contacted",
  demo_scheduled: "Demo Scheduled",
  converted: "Converted",
  rejected: "Rejected",
};

// ============================================
// LIFECYCLE
// ============================================

const LIFECYCLE = [
  {
    key: "pending",
    label: "Request Submitted",
  },
  {
    key: "contacted",
    label: "Contacted",
  },
  {
    key: "demo_scheduled",
    label: "Demo Scheduled",
  },
  {
    key: "converted",
    label: "Converted",
  },
];

// ============================================
// COMPONENT
// ============================================

function DemoRequestDetails() {
  const navigate = useNavigate();

  const { id } = useParams();

  const {
    demoRequest,
    detailLoading,
    error,
    updateStatus,
  } = useDemoRequests(id);

  // ============================================
  // BACK
  // ============================================

  const handleBack = () => {
    navigate("/dashboard/demo-requests");
  };

  // ============================================
  // STATUS CHANGE
  // ============================================

  const handleStatusChange = async (event) => {
    const nextStatus = event.target.value;

    if (!nextStatus) {
      return;
    }

    const nextLabel =
      STATUS_LABELS[nextStatus];

    if (nextStatus === "rejected") {
      const confirmed = window.confirm(
        "Are you sure you want to reject this demo request?"
      );

      if (!confirmed) {
        return;
      }
    }

    if (nextStatus === "converted") {
      const confirmed = window.confirm(
        "Are you sure you want to mark this demo request as converted?"
      );

      if (!confirmed) {
        return;
      }
    }

    try {
      await updateStatus(
        demoRequest.id,
        nextStatus
      );

      toast.success(
        `Demo request moved to ${nextLabel}.`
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

  if (detailLoading) {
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

  // ============================================
  // NOT FOUND
  // ============================================

  if (!demoRequest) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.error}>
          Demo request not found.
        </div>
      </div>
    );
  }

  // ============================================
  // DATA
  // ============================================

  const currentStatus =
    demoRequest.status;

  const currentStatusLabel =
    STATUS_LABELS[currentStatus];

  const allowedNextStatuses =
    STATUS_TRANSITIONS[currentStatus] || [];

  const currentLifecycleIndex =
    LIFECYCLE.findIndex(
      (item) => item.key === currentStatus
    );

  const createdDate = new Date(
    demoRequest.createdAt
  ).toLocaleString();

  const updatedDate = new Date(
    demoRequest.updatedAt
  ).toLocaleString();

  const website =
    demoRequest.website?.trim();

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className={styles.page}>
      {/* =========================================
          HEADER
      ========================================== */}

      <div className={styles.header}>
        <div className={styles.headerTop}>
          <button
            type="button"
            className={styles.backButton}
            onClick={handleBack}
          >
            <span className={styles.backIcon}>
              ←
            </span>

            Demo Requests
          </button>
        </div>

        <div className={styles.hero}>
          <div className={styles.heroMain}>
            <div className={styles.avatar}>
              {demoRequest.fullName
                ?.charAt(0)
                ?.toUpperCase()}
            </div>

            <div className={styles.identity}>
              <div className={styles.identityTop}>
                <h1 className={styles.title}>
                  {demoRequest.fullName}
                </h1>

                <span
                  className={`${styles.statusBadge} ${
                    styles[
                      `status_${currentStatus}`
                    ]
                  }`}
                >
                  <span
                    className={styles.statusDot}
                  />

                  {currentStatusLabel}
                </span>
              </div>

              <p className={styles.role}>
                {demoRequest.designation}
                <span className={styles.separator}>
                  •
                </span>
                {demoRequest.instituteName}
              </p>

              <p className={styles.location}>
                {demoRequest.city},{" "}
                {demoRequest.country}
              </p>
            </div>
          </div>

          <div className={styles.submitted}>
            <span className={styles.submittedLabel}>
              Submitted
            </span>

            <span className={styles.submittedDate}>
              {new Date(
                demoRequest.createdAt
              ).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      {/* =========================================
          OVERVIEW STATS
      ========================================== */}

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>
            Schools
          </span>

          <strong className={styles.statValue}>
            {demoRequest.numberOfSchools}
          </strong>

          <span className={styles.statHint}>
            {demoRequest.schoolSetup ===
            "single-school"
              ? "Single school setup"
              : "Multiple school setup"}
          </span>
        </div>

        <div className={styles.statCard}>
          <span className={styles.statLabel}>
            Students
          </span>

          <strong className={styles.statValue}>
            {demoRequest.numberOfStudents}
          </strong>

          <span className={styles.statHint}>
            Estimated student count
          </span>
        </div>

        <div className={styles.statCard}>
          <span className={styles.statLabel}>
            Setup
          </span>

          <strong className={styles.statValueSmall}>
            {demoRequest.schoolSetup ===
            "single-school"
              ? "Single School"
              : "Multiple Schools"}
          </strong>

          <span className={styles.statHint}>
            Institution structure
          </span>
        </div>

        <div className={styles.statCard}>
          <span className={styles.statLabel}>
            Location
          </span>

          <strong className={styles.statValueSmall}>
            {demoRequest.city}
          </strong>

          <span className={styles.statHint}>
            {demoRequest.country}
          </span>
        </div>
      </div>

      {/* =========================================
          MAIN CONTENT
      ========================================== */}

      <div className={styles.contentGrid}>
        {/* =======================================
            LEFT
        ======================================== */}

        <div className={styles.mainColumn}>
          {/* CONTACT */}

          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>
                  Contact
                </h2>

                <p className={styles.cardSubtitle}>
                  Direct contact information for
                  this request.
                </p>
              </div>
            </div>

            <div className={styles.contactGrid}>
              <div className={styles.contactItem}>
                <span className={styles.contactIcon}>
                  @
                </span>

                <div>
                  <span
                    className={
                      styles.contactLabel
                    }
                  >
                    Email
                  </span>

                  <span
                    className={
                      styles.contactValue
                    }
                  >
                    {demoRequest.email}
                  </span>
                </div>
              </div>

              <div className={styles.contactItem}>
                <span className={styles.contactIcon}>
                  #
                </span>

                <div>
                  <span
                    className={
                      styles.contactLabel
                    }
                  >
                    Phone
                  </span>

                  <span
                    className={
                      styles.contactValue
                    }
                  >
                    {demoRequest.phone}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* INSTITUTION */}

          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>
                  Institution
                </h2>

                <p className={styles.cardSubtitle}>
                  Information about the school
                  or institution.
                </p>
              </div>
            </div>

            <div className={styles.institutionBody}>
              <div className={styles.institutionMain}>
                <span className={styles.institutionLabel}>
                  Institute Name
                </span>

                <strong
                  className={
                    styles.institutionName
                  }
                >
                  {demoRequest.instituteName}
                </strong>
              </div>

              <div className={styles.institutionDetails}>
                <div>
                  <span
                    className={
                      styles.detailLabel
                    }
                  >
                    City
                  </span>

                  <span
                    className={
                      styles.detailValue
                    }
                  >
                    {demoRequest.city}
                  </span>
                </div>

                <div>
                  <span
                    className={
                      styles.detailLabel
                    }
                  >
                    Country
                  </span>

                  <span
                    className={
                      styles.detailValue
                    }
                  >
                    {demoRequest.country}
                  </span>
                </div>

                <div>
                  <span
                    className={
                      styles.detailLabel
                    }
                  >
                    Website
                  </span>

                  {website ? (
                    <a
                      href={website}
                      target="_blank"
                      rel="noreferrer"
                      className={
                        styles.website
                      }
                    >
                      Visit website ↗
                    </a>
                  ) : (
                    <span
                      className={
                        styles.detailValueMuted
                      }
                    >
                      Not provided
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* REQUEST META */}

          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>
                  Request Information
                </h2>

                <p className={styles.cardSubtitle}>
                  Submission metadata for this
                  request.
                </p>
              </div>
            </div>

            <div className={styles.metaGrid}>
              <div>
                <span className={styles.metaLabel}>
                  Request ID
                </span>

                <span className={styles.metaValue}>
                  {demoRequest.id}
                </span>
              </div>

              <div>
                <span className={styles.metaLabel}>
                  Submitted
                </span>

                <span className={styles.metaValue}>
                  {createdDate}
                </span>
              </div>

              <div>
                <span className={styles.metaLabel}>
                  Last Updated
                </span>

                <span className={styles.metaValue}>
                  {updatedDate}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* =======================================
            RIGHT
        ======================================== */}

        <aside className={styles.sideColumn}>
          {/* STATUS ACTIONS */}

          <section className={styles.actionCard}>
            <div className={styles.actionHeader}>
              <span className={styles.actionEyebrow}>
                Request Status
              </span>

              <h2 className={styles.actionTitle}>
                Manage Request
              </h2>

              <p className={styles.actionSubtitle}>
                Move this request through its
                available lifecycle stages.
              </p>
            </div>

            <div className={styles.currentStatus}>
              <span
                className={styles.currentStatusLabel}
              >
                Current status
              </span>

              <span
                className={`${styles.currentStatusValue} ${
                  styles[
                    `status_${currentStatus}`
                  ]
                }`}
              >
                {currentStatusLabel}
              </span>
            </div>

            {allowedNextStatuses.length >
            0 ? (
              <div className={styles.statusAction}>
                <label
                  htmlFor="demo-request-status"
                  className={
                    styles.statusActionLabel
                  }
                >
                  Move to
                </label>

                <select
                  id="demo-request-status"
                  value=""
                  onChange={handleStatusChange}
                  className={styles.statusSelect}
                >
                  <option
                    value=""
                    disabled
                  >
                    Select next status
                  </option>

                  {allowedNextStatuses.map(
                    (status) => (
                      <option
                        key={status}
                        value={status}
                      >
                        {STATUS_LABELS[status]}
                      </option>
                    )
                  )}
                </select>
              </div>
            ) : (
              <div
                className={
                  styles.terminalMessage
                }
              >
                <span
                  className={
                    styles.terminalIcon
                  }
                >
                  ✓
                </span>

                <div>
                  <strong>
                    Request closed
                  </strong>

                  <p>
                    No further status changes
                    are available.
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* LIFECYCLE */}

          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>
                  Request Lifecycle
                </h2>

                <p className={styles.cardSubtitle}>
                  Current position in the demo
                  process.
                </p>
              </div>
            </div>

            <div className={styles.lifecycle}>
              {LIFECYCLE.map(
                (item, index) => {
                  const isCompleted =
                    currentLifecycleIndex >=
                    index;

                  const isCurrent =
                    item.key ===
                    currentStatus;

                  const isRejected =
                    currentStatus ===
                      "rejected" &&
                    index ===
                      currentLifecycleIndex;

                  return (
                    <div
                      key={item.key}
                      className={
                        styles.lifecycleItem
                      }
                    >
                      <div
                        className={
                          styles.lifecycleMarkerColumn
                        }
                      >
                        <span
                          className={`
                            ${styles.lifecycleMarker}
                            ${
                              isCompleted
                                ? styles.lifecycleCompleted
                                : ""
                            }
                            ${
                              isCurrent
                                ? styles.lifecycleCurrent
                                : ""
                            }
                            ${
                              isRejected
                                ? styles.lifecycleRejected
                                : ""
                            }
                          `}
                        >
                          {isCompleted
                            ? "✓"
                            : ""}
                        </span>

                        {index <
                          LIFECYCLE.length -
                            1 && (
                          <span
                            className={`
                              ${styles.lifecycleLine}
                              ${
                                currentLifecycleIndex >
                                index
                                  ? styles.lifecycleLineActive
                                  : ""
                              }
                            `}
                          />
                        )}
                      </div>

                      <div
                        className={
                          styles.lifecycleContent
                        }
                      >
                        <span
                          className={
                            styles.lifecycleLabel
                          }
                        >
                          {item.label}
                        </span>

                        {isCurrent && (
                          <span
                            className={
                              styles.lifecycleCurrentText
                            }
                          >
                            Current stage
                          </span>
                        )}
                      </div>
                    </div>
                  );
                }
              )}

              {currentStatus ===
                "rejected" && (
                <div
                  className={
                    styles.rejectedNote
                  }
                >
                  This request was rejected and
                  is no longer active.
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default DemoRequestDetails;


// import { useNavigate, useParams } from "react-router-dom";
// import { toast } from "react-toastify";

// import useDemoRequests from "../hook/UsedemoRequest";
// import Loader from "../../../components/common/Loader";

// import styles from "./DemoRequestDetails.module.css";

// function DemoRequestDetails() {
//   const navigate = useNavigate();

//   const { id } = useParams();

//   const {
//     demoRequest,
//     detailLoading,
//     error,
//   } = useDemoRequests(id);

//   // ============================================
//   // BACK
//   // ============================================

//   const handleBack = () => {
//     navigate("/dashboard/demo-requests");
//   };

//   // ============================================
//   // LOADING
//   // ============================================

//   if (detailLoading) {
//     return <Loader />;
//   }

//   // ============================================
//   // ERROR
//   // ============================================

//   if (error) {
//     return (
//       <div className={styles.errorContainer}>
//         <div className={styles.error}>
//           {error}
//         </div>
//       </div>
//     );
//   }

//   // ============================================
//   // NOT FOUND
//   // ============================================

//   if (!demoRequest) {
//     return (
//       <div className={styles.errorContainer}>
//         <div className={styles.error}>
//           Demo request not found.
//         </div>
//       </div>
//     );
//   }

//   // ============================================
//   // DATA
//   // ============================================

//   const createdDate = new Date(
//     demoRequest.createdAt
//   ).toLocaleString();

//   const updatedDate = new Date(
//     demoRequest.updatedAt
//   ).toLocaleString();

//   const statusLabel = {
//     pending: "Pending",
//     contacted: "Contacted",
//     demo_scheduled: "Demo Scheduled",
//     converted: "Converted",
//     rejected: "Rejected",
//   };

//   // ============================================
//   // RENDER
//   // ============================================

//   return (
//     <div className={styles.page}>

//       {/* ========================================
//           HEADER
//       ======================================== */}

//       <div className={styles.header}>

//         <div className={styles.headerLeft}>

//           <button
//             type="button"
//             className={styles.backButton}
//             onClick={handleBack}
//           >
//             ← Back to Demo Requests
//           </button>

//           <span className={styles.eyebrow}>
//             Demo Management
//           </span>

//           <h1 className={styles.title}>
//             Demo Request Details
//           </h1>

//           <p className={styles.subtitle}>
//             Review the information submitted by
//             this school or institution.
//           </p>

//         </div>

//         <div className={styles.statusWrapper}>
//           <span className={styles.statusLabel}>
//             Status
//           </span>

//           <span className={styles.statusBadge}>
//             {statusLabel[demoRequest.status]}
//           </span>
//         </div>

//       </div>

//       {/* ========================================
//           CONTENT
//       ======================================== */}

//       <div className={styles.content}>

//         {/* ======================================
//             APPLICANT
//         ====================================== */}

//         <section className={styles.card}>

//           <div className={styles.cardHeader}>
//             <div>
//               <h2 className={styles.cardTitle}>
//                 Applicant Information
//               </h2>

//               <p className={styles.cardSubtitle}>
//                 Contact details of the person
//                 requesting the demo.
//               </p>
//             </div>
//           </div>

//           <div className={styles.grid}>

//             <div className={styles.field}>
//               <span className={styles.fieldLabel}>
//                 Full Name
//               </span>

//               <span className={styles.fieldValue}>
//                 {demoRequest.fullName}
//               </span>
//             </div>

//             <div className={styles.field}>
//               <span className={styles.fieldLabel}>
//                 Designation
//               </span>

//               <span className={styles.fieldValue}>
//                 {demoRequest.designation}
//               </span>
//             </div>

//             <div className={styles.field}>
//               <span className={styles.fieldLabel}>
//                 Email
//               </span>

//               <span className={styles.fieldValue}>
//                 {demoRequest.email}
//               </span>
//             </div>

//             <div className={styles.field}>
//               <span className={styles.fieldLabel}>
//                 Phone
//               </span>

//               <span className={styles.fieldValue}>
//                 {demoRequest.phone}
//               </span>
//             </div>

//           </div>

//         </section>

//         {/* ======================================
//             INSTITUTION
//         ====================================== */}

//         <section className={styles.card}>

//           <div className={styles.cardHeader}>
//             <div>
//               <h2 className={styles.cardTitle}>
//                 Institution Information
//               </h2>

//               <p className={styles.cardSubtitle}>
//                 Details about the school or
//                 institution.
//               </p>
//             </div>
//           </div>

//           <div className={styles.grid}>

//             <div className={styles.field}>
//               <span className={styles.fieldLabel}>
//                 Institute Name
//               </span>

//               <span className={styles.fieldValue}>
//                 {demoRequest.instituteName}
//               </span>
//             </div>

//             <div className={styles.field}>
//               <span className={styles.fieldLabel}>
//                 School Setup
//               </span>

//               <span className={styles.fieldValue}>
//                 {demoRequest.schoolSetup ===
//                 "single-school"
//                   ? "Single School"
//                   : "Multiple Schools"}
//               </span>
//             </div>

//             <div className={styles.field}>
//               <span className={styles.fieldLabel}>
//                 Number of Schools
//               </span>

//               <span className={styles.fieldValue}>
//                 {demoRequest.numberOfSchools}
//               </span>
//             </div>

//             <div className={styles.field}>
//               <span className={styles.fieldLabel}>
//                 Number of Students
//               </span>

//               <span className={styles.fieldValue}>
//                 {demoRequest.numberOfStudents}
//               </span>
//             </div>

//           </div>

//         </section>

//         {/* ======================================
//             LOCATION
//         ====================================== */}

//         <section className={styles.card}>

//           <div className={styles.cardHeader}>
//             <div>
//               <h2 className={styles.cardTitle}>
//                 Location & Website
//               </h2>

//               <p className={styles.cardSubtitle}>
//                 Location and online presence of
//                 the institution.
//               </p>
//             </div>
//           </div>

//           <div className={styles.grid}>

//             <div className={styles.field}>
//               <span className={styles.fieldLabel}>
//                 City
//               </span>

//               <span className={styles.fieldValue}>
//                 {demoRequest.city}
//               </span>
//             </div>

//             <div className={styles.field}>
//               <span className={styles.fieldLabel}>
//                 Country
//               </span>

//               <span className={styles.fieldValue}>
//                 {demoRequest.country}
//               </span>
//             </div>

//             <div className={styles.field}>
//               <span className={styles.fieldLabel}>
//                 Website
//               </span>

//               <span className={styles.fieldValue}>
//                 {demoRequest.website || "Not provided"}
//               </span>
//             </div>

//           </div>

//         </section>

//         {/* ======================================
//             REQUEST INFORMATION
//         ====================================== */}

//         <section className={styles.card}>

//           <div className={styles.cardHeader}>
//             <div>
//               <h2 className={styles.cardTitle}>
//                 Request Information
//               </h2>

//               <p className={styles.cardSubtitle}>
//                 Submission and update information.
//               </p>
//             </div>
//           </div>

//           <div className={styles.grid}>

//             <div className={styles.field}>
//               <span className={styles.fieldLabel}>
//                 Current Status
//               </span>

//               <span className={styles.fieldValue}>
//                 {statusLabel[demoRequest.status]}
//               </span>
//             </div>

//             <div className={styles.field}>
//               <span className={styles.fieldLabel}>
//                 Submitted
//               </span>

//               <span className={styles.fieldValue}>
//                 {createdDate}
//               </span>
//             </div>

//             <div className={styles.field}>
//               <span className={styles.fieldLabel}>
//                 Last Updated
//               </span>

//               <span className={styles.fieldValue}>
//                 {updatedDate}
//               </span>
//             </div>

//           </div>

//         </section>

//       </div>

//     </div>
//   );
// }

// export default DemoRequestDetails;

