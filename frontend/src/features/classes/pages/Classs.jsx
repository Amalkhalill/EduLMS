
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { useAuth } from "../../auth/context/AuthContext";
import useClasses from "../hooks/useClasses";
import useClassesList from "../hooks/useClassesList";
import useSchools from "../../school/hooks/useSchools";
import useDebouncedValue from "../../../hooks/useDebouncedValue";

import ClassTable from "../components/ClassTable";
import ListToolbar from "../../../components/common/ListToolbar";
import Pagination from "../../../components/common/Pagination";
import Loader from "../../../components/common/Loader";

import styles from "./Classes.module.css";

const PAGE_SIZE = 10;

function Classes() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const role = user?.role;
  const isSuperAdmin = role === "super_admin";
  const canManage = isSuperAdmin || role === "admin";
  const isStudent = role === "student";

  // sirf mutations (list nahi), list neeche useClassesList se aati hai
  const { remove, activate, deactivate } = useClasses({ enabled: false });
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

  const { data, isPending, isError, error, isFetching, refetch } =
    useClassesList(params);

  const classes = data?.data || [];
  const pagination = data?.pagination;
  const summary = data?.summary;

  const hasFilters = Boolean(searchInput || statusFilter || schoolFilter);

  const run = async (action, fallbackMessage) => {
    try {
      const response = await action();

      toast.success(response?.message || fallbackMessage);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong.");
    }
  };

  const handleDeactivate = (record) => {
    const confirmed = window.confirm(
      `Deactivate class "${record.name}"?\n\nIts active subject assignments will be deactivated too. Student enrollments and history are kept.`
    );

    if (confirmed) run(() => deactivate(record.id), "Class deactivated.");
  };

  if (isPending) return <Loader />;

  if (isError) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>
          {error.response?.data?.message || "Failed to load classes."}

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
          <h1 className={styles.title}>
            {isStudent
              ? "My Class"
              : canManage
              ? "Classes & Sections"
              : "My Classes"}
          </h1>

          <p className={styles.subtitle}>
            {canManage
              ? "Manage classes, class teachers, and class status."
              : isStudent
              ? "Your class and class teacher."
              : "Classes where you are the class teacher or teach a subject."}
          </p>

          {canManage && summary && (
            <p className={styles.total}>
              Total: <strong>{summary.total}</strong> · Active:{" "}
              <strong>{summary.active}</strong> · Inactive:{" "}
              <strong>{summary.inactive}</strong>
            </p>
          )}
        </div>

        {canManage && (
          <button
            className={styles.addButton}
            type="button"
            onClick={() => navigate("/dashboard/classes/create")}
          >
            + Add Class
          </button>
        )}
      </div>

      {!isStudent && (
        <ListToolbar
          search={searchInput}
          onSearchChange={(value) => {
            setSearchInput(value);
            setPage(1);
          }}
          placeholder="Search by class name or code..."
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
          fetching={isFetching}
        />
      )}

      <div className={styles.tableSection}>
        {classes.length === 0 && hasFilters ? (
          <div className={styles.error} style={{ color: "inherit" }}>
            No class matches these filters.
          </div>
        ) : (
          <ClassTable
            classes={classes}
            canManage={canManage}
            showActions={!isStudent}
            showSchool={isSuperAdmin}
            onEdit={(record) =>
              navigate(`/dashboard/classes/${record.id}/edit`)
            }
            onAssignTeacher={(record) =>
              navigate(`/dashboard/classes/${record.id}/assign-teacher`)
            }
            onAssignSubject={(record) =>
              navigate(`/dashboard/classes/${record.id}/assign-subject`)
            }
            onViewStudents={(record) =>
              navigate(`/dashboard/users?classId=${record.id}`)
            }
            onRemoveTeacher={(record) =>
              run(() => remove(record.id), "Class teacher removed.")
            }
            onActivate={(record) =>
              run(() => activate(record.id), "Class activated.")
            }
            onDeactivate={handleDeactivate}
          />
        )}

        <Pagination pagination={pagination} onChange={setPage} />
      </div>
    </div>
  );
}

export default Classes;


// import { useNavigate } from "react-router-dom";

// import useClasses from "../hooks/useClasses";
// import ClassTable from "../components/ClassTable";

// import { toast } from "react-toastify";

// import styles from "./Classes.module.css";
// import Loader from "../../../components/common/Loader";
// function Classes() {
//   const navigate = useNavigate();

//   const {
//     classes,
//     loading,
//     error,
//     remove,
//     activate,
//     deactivate,
//   } = useClasses();

//   // ============================================
//   // CREATE CLASS
//   // ============================================

//   const handleCreate = () => {
//     navigate("/dashboard/classes/create");
//   };

//   // ============================================
//   // EDIT CLASS
//   // ============================================

//   const handleEdit = (classRecord) => {
//     navigate(
//       `/dashboard/classes/${classRecord.id}/edit`
//     );
//   };

//   // ============================================
//   // ASSIGN TEACHER
//   // ============================================

//   const handleAssignTeacher = (classRecord) => {
//     navigate(
//       `/dashboard/classes/${classRecord.id}/assign-teacher`
//     );
//   };

//   // ============================================
//   // REMOVE TEACHER
//   // ============================================

//   const handleRemoveTeacher = async (id) => {
//     try {
//       await remove(id);

//       toast.success(
//         "Teacher removed from class successfully."
//       );
//     } catch (error) {
//       toast.error(
//         error.response?.data?.message ||
//           "Failed to remove teacher."
//       );
//     }
//   };

//   // ============================================
//   // ACTIVATE CLASS
//   // ============================================

//   const handleActivate = async (id) => {
//     try {
//       await activate(id);

//       toast.success(
//         "Class activated successfully."
//       );
//     } catch (error) {
//       toast.error(
//         error.response?.data?.message ||
//           "Failed to activate class."
//       );
//     }
//   };

//   // ============================================
//   // DEACTIVATE CLASS
//   // ============================================

//   const handleDeactivate = async (id) => {
//     try {
//       await deactivate(id);

//       toast.success(
//         "Class deactivated successfully."
//       );
//     } catch (error) {
//       toast.error(
//         error.response?.data?.message ||
//           "Failed to deactivate class."
//       );
//     }
//   };

//   // ============================================
//   // LOADING
//   // ============================================

//   if (loading) {
//   return (
//     <div className={styles.loading}>
//       <Loader />
//     </div>
//   );
// }

//   // ============================================
//   // ERROR
//   // ============================================

//   if (error) {
//     return (
//       <div className={styles.page}>
//         <div className={styles.error}>
//           {error}
//         </div>
//       </div>
//     );
//   }

//   // ============================================
//   // PAGE
//   // ============================================

//   return (
//     <div className={styles.page}>
//       {/* ========================================
//           PAGE HEADER
//       ======================================== */}

//       <div className={styles.header}>
//         <div className={styles.headerContent}>
//           <h1 className={styles.title}>
//             Classes & Sections
//           </h1>

//           <p className={styles.subtitle}>
//             Manage classes, teachers, and class
//             status.
//           </p>

//           <p className={styles.total}>
//             Total Classes:{" "}
//             <strong>{classes.length}</strong>
//           </p>
//         </div>

//         <button
//           className={styles.addButton}
//           type="button"
//           onClick={handleCreate}
//         >
//           + Add Class
//         </button>
//       </div>

//       {/* ========================================
//           CLASS TABLE
//       ======================================== */}

//       <div className={styles.tableSection}>
//         <ClassTable
//           classes={classes}
//           onEdit={handleEdit}
//           onAssignTeacher={handleAssignTeacher}
//           onRemoveTeacher={handleRemoveTeacher}
//           onActivate={handleActivate}
//           onDeactivate={handleDeactivate}
//         />
//       </div>
//     </div>
//   );
// }

// export default Classes;
