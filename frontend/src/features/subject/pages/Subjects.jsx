import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { useAuth } from "../../auth/context/AuthContext";
import useSubjects from "../hook/useSubjects";
import useSchools from "../../school/hooks/useSchools";
import useDebouncedValue from "../../../hooks/useDebouncedValue";

import SubjectTable from "../components/SubjectTable";
import ListToolbar from "../../../components/common/ListToolbar";
import Pagination from "../../../components/common/Pagination";
import Loader from "../../../components/common/Loader";

import styles from "./Subjects.module.css";

const PAGE_SIZE = 10;

function Subjects() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const isSuperAdmin = user?.role === "super_admin";
  const canManage = isSuperAdmin || user?.role === "admin";

  const { schools = [] } = useSchools({ enabled: isSuperAdmin });

  const [searchInput, setSearchInput] = useState("");
  const search = useDebouncedValue(searchInput.trim(), 400);
  const [statusFilter, setStatusFilter] = useState("");
  const [schoolFilter, setSchoolFilter] = useState("");
  const [page, setPage] = useState(1);

  const params = useMemo(() => {
    const result = { page, limit: PAGE_SIZE };

    if (search) result.search = search;
    if (canManage && statusFilter) result.status = statusFilter;
    if (isSuperAdmin && schoolFilter) result.schoolId = schoolFilter;

    return result;
  }, [page, search, statusFilter, schoolFilter, canManage, isSuperAdmin]);

  const {
    subjects,
    pagination,
    summary,
    loading,
    fetching,
    error,
    refetch,
    activate,
    deactivate,
  } = useSubjects(params);

  const hasFilters = Boolean(searchInput || statusFilter || schoolFilter);

  const handleActivate = async (id) => {
    try {
      await activate(id);
      toast.success("Subject activated successfully.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to activate subject.");
    }
  };

  const handleDeactivate = async (id) => {
    const confirmed = window.confirm(
      "Deactivate this subject?\n\nIts active class assignments will be deactivated too. Student enrollments and history are kept."
    );

    if (!confirmed) return;

    try {
      const response = await deactivate(id);
      const count = response?.data?.deactivatedClassSubjects || 0;

      toast.success(
        count > 0
          ? `Subject deactivated. ${count} class assignment(s) were deactivated too.`
          : "Subject deactivated successfully."
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to deactivate subject."
      );
    }
  };

  if (loading) return <Loader />;

  if (error) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>
          {error}

          <div style={{ marginTop: 12 }}>
            <button
              type="button"
              className={styles.addButton}
              onClick={() => refetch()}
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>Subjects</h1>

          <p className={styles.subtitle}>
            {canManage
              ? "Manage subjects and their status."
              : "Subjects of your school."}
          </p>

          <p className={styles.total}>
            Total Subjects: <strong>{pagination?.total ?? 0}</strong>
            {canManage && summary && (
              <>
                {" "}
                · Active: <strong>{summary.active}</strong> · Inactive:{" "}
                <strong>{summary.inactive}</strong>
              </>
            )}
          </p>
        </div>

        {canManage && (
          <button
            className={styles.addButton}
            type="button"
            onClick={() => navigate("/dashboard/subjects/create")}
          >
            + Add Subject
          </button>
        )}
      </div>

      <ListToolbar
        search={searchInput}
        onSearchChange={(value) => {
          setSearchInput(value);
          setPage(1);
        }}
        placeholder="Search by subject name or code..."
        filters={[
          {
            key: "school",
            value: schoolFilter,
            placeholder: "All Schools",
            hidden: !isSuperAdmin,
            options: schools.map((school) => ({
              value: school.id,
              label: school.name,
            })),
            onChange: (value) => {
              setSchoolFilter(value);
              setPage(1);
            },
          },
          {
            key: "status",
            value: statusFilter,
            placeholder: "All Status",
            hidden: !canManage,
            options: [
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ],
            onChange: (value) => {
              setStatusFilter(value);
              setPage(1);
            },
          },
        ]}
        hasFilters={hasFilters}
        onClear={() => {
          setSearchInput("");
          setStatusFilter("");
          setSchoolFilter("");
          setPage(1);
        }}
        fetching={fetching}
      />

      <div className={styles.tableSection}>
        {subjects.length === 0 && hasFilters ? (
          <div className={styles.error} style={{ color: "inherit" }}>
            No subject matches these filters.
          </div>
        ) : (
          <SubjectTable
            subjects={subjects}
            canManage={canManage}
            showSchool={isSuperAdmin}
            onEdit={(subject) =>
              navigate(`/dashboard/subjects/${subject.id}/edit`)
            }
            onActivate={handleActivate}
            onDeactivate={handleDeactivate}
          />
        )}

        <Pagination pagination={pagination} onChange={setPage} />
      </div>
    </div>
  );
}

export default Subjects;



// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";

// import useSubjects from "../hook/useSubjects";
// import SubjectTable from "../components/SubjectTable";

// import styles from "./Subjects.module.css";
// import Loader from "../../../components/common/Loader";

// function Subjects() {
// const navigate = useNavigate();

// const {
// subjects,
// loading,
// error,
// activate,
// deactivate,
// } = useSubjects();

// // ============================================
// // CREATE SUBJECT
// // ============================================

// const handleCreate = () => {
// navigate("/dashboard/subjects/create");
// };

// // ============================================
// // EDIT SUBJECT
// // ============================================

// const handleEdit = (subject) => {
// navigate(
// `/dashboard/subjects/${subject.id}/edit`
// );
// };

// // ============================================
// // ACTIVATE SUBJECT
// // ============================================

// const handleActivate = async (id) => {
// try {
// await activate(id);


//   toast.success(
//     "Subject activated successfully."
//   );
// } catch (error) {
//   toast.error(
//     error.response?.data?.message ||
//       "Failed to activate subject."
//   );
// }


// };

// // ============================================
// // DEACTIVATE SUBJECT
// // ============================================

// const handleDeactivate = async (id) => {
// try {
// await deactivate(id);


//   toast.success(
//     "Subject deactivated successfully."
//   );
// } catch (error) {
//   toast.error(
//     error.response?.data?.message ||
//       "Failed to deactivate subject."
//   );
// }


// };

// // ============================================
// // LOADING
// // ============================================

// if (loading) {

// return <Loader/>

// // //  <div className={styles.loading}>
// // // Loading subjects... </div>
// }

// // ============================================
// // ERROR
// // ============================================

// if (error) {
// return ( <div className={styles.page}> <div className={styles.error}>
// {error} </div> </div>
// );
// }

// // ============================================
// // PAGE
// // ============================================

// return ( <div className={styles.page}>
// {/* ========================================
// PAGE HEADER
// ======================================== */}


//   <div className={styles.header}>
//     <div className={styles.headerContent}>
//       <h1 className={styles.title}>
//         Subjects
//       </h1>

//       <p className={styles.subtitle}>
//         Manage subjects and their status.
//       </p>

//       <p className={styles.total}>
//         Total Subjects:{" "}
//         <strong>{subjects.length}</strong>
//       </p>
//     </div>

//     <button
//       className={styles.addButton}
//       type="button"
//       onClick={handleCreate}
//     >
//       + Add Subject
//     </button>
//   </div>

//   {/* ========================================
//       SUBJECT TABLE
//   ======================================== */}

//   <div className={styles.tableSection}>
//     <SubjectTable
//       subjects={subjects}
//       onEdit={handleEdit}
//       onActivate={handleActivate}
//       onDeactivate={handleDeactivate}
//     />
//   </div>
// </div>


// );
// }

// export default Subjects;
