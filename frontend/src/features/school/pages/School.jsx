
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import useSchools from "../hooks/useSchools";
import useSchoolsList from "../hooks/useSchoolsList";
import useDebouncedValue from "../../../hooks/useDebouncedValue";

import SchoolTable from "../components/SchoolTable";
import Pagination from "../../../components/common/Pagination";
import Loader from "../../../components/common/Loader";

import styles from "./School.module.css";

const PAGE_SIZE = 10;

function School() {
  const navigate = useNavigate();

  // activate / deactivate pehle wale hook se (cache khud refresh hota hai)
  const { activate, deactivate } = useSchools({ enabled: false });

  const [searchInput, setSearchInput] = useState("");
  const search = useDebouncedValue(searchInput.trim(), 400);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const params = useMemo(() => {
    const result = { page, limit: PAGE_SIZE };

    if (search) result.search = search;
    if (statusFilter) result.status = statusFilter;

    return result;
  }, [page, search, statusFilter]);

  const { data, isPending, isError, error, isFetching, refetch } =
    useSchoolsList(params);

  const schools = data?.data || [];
  const pagination = data?.pagination;
  const summary = data?.summary;

  const hasFilters = Boolean(searchInput || statusFilter);

  const handleActivate = async (id) => {
    try {
      await activate(id);
      toast.success("School activated successfully.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to activate school.");
    }
  };

  const handleDeactivate = async (id) => {
    try {
      await deactivate(id);
      toast.success("School deactivated successfully.");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to deactivate school."
      );
    }
  };

  if (isPending) return <Loader />;

  if (isError) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.error}>
          {error.response?.data?.message || "Failed to load schools."}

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
          <span className={styles.eyebrow}>School Management</span>

          <h1 className={styles.title}>Schools</h1>

          <p className={styles.subtitle}>
            Manage schools, their information, and account status.
          </p>

          <div className={styles.stats}>
            <div className={styles.stat}>
              <span>Total</span>
              <strong>{summary?.total ?? 0}</strong>
            </div>

            <div className={styles.stat}>
              <span>Active</span>
              <strong>{summary?.active ?? 0}</strong>
            </div>

            <div className={styles.stat}>
              <span>Pending</span>
              <strong>{summary?.pending ?? 0}</strong>
            </div>

            <div className={styles.stat}>
              <span>Inactive</span>
              <strong>{summary?.inactive ?? 0}</strong>
            </div>
          </div>
        </div>

        <button
          className={styles.addButton}
          type="button"
          onClick={() => navigate("/dashboard/schools/create")}
        >
          <span className={styles.addIcon}>+</span>
          Add School
        </button>
      </div>

      <div className={styles.toolbar}>
        <input
          type="text"
          className={styles.search}
          placeholder="Search by name, code or email..."
          value={searchInput}
          onChange={(event) => {
            setSearchInput(event.target.value);
            setPage(1);
          }}
        />

        <select
          className={styles.filterSelect}
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="inactive">Inactive</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            className={styles.clearButton}
            onClick={() => {
              setSearchInput("");
              setStatusFilter("");
              setPage(1);
            }}
          >
            Clear
          </button>
        )}

        {isFetching && <span className={styles.updating}>Updating...</span>}
      </div>

      <div className={styles.tableSection}>
        {schools.length === 0 && hasFilters ? (
          <div className={styles.noMatch}>
            No school matches these filters.
          </div>
        ) : (
          <SchoolTable
            schools={schools}
            onEdit={(school) =>
              navigate(`/dashboard/schools/${school.id}/edit`)
            }
            onView={(school) => navigate(`/dashboard/schools/${school.id}`)}
            onActivate={handleActivate}
            onDeactivate={handleDeactivate}
          />
        )}

        <Pagination pagination={pagination} onChange={setPage} />
      </div>
    </div>
  );
}

export default School;
// import { useNavigate } from "react-router-dom";

// import { toast } from "react-toastify";

// import useSchools from "../hooks/useSchools";

// import SchoolTable from "../components/SchoolTable";

// import styles from "./School.module.css";
// import Loader from "../../../components/common/Loader";

// function School() {
//   const navigate = useNavigate();

//   const {
//     schools,
//     loading,
//     error,
//     activate,
//     deactivate,
//   } = useSchools();

//   // ============================================
//   // CREATE
//   // ============================================

//   const handleCreate = () => {
//     navigate("/dashboard/schools/create");
//   };

//   // ============================================
//   // EDIT
//   // ============================================

//   const handleEdit = (school) => {
//     navigate(
//       `/dashboard/schools/${school.id}/edit`
//     );
//   };

//   // ============================================
//   // VIEW
//   // ============================================

//   const handleView = (school) => {
//     navigate(
//       `/dashboard/schools/${school.id}`
//     );
//   };

//   // ============================================
//   // ACTIVATE SCHOOL
//   // ============================================

//   const handleActivate = async (id) => {
//     try {
//       await activate(id);

//       toast.success(
//         "School activated successfully."
//       );
//     } catch (error) {
//       console.error(
//         "Activate school error:",
//         error
//       );

//       toast.error(
//         error.response?.data?.message ||
//           "Failed to activate school."
//       );
//     }
//   };

//   // ============================================
//   // DEACTIVATE SCHOOL
//   // ============================================

//   const handleDeactivate = async (id) => {
//     try {
//       await deactivate(id);

//       toast.success(
//         "School deactivated successfully."
//       );
//     } catch (error) {
//       console.error(
//         "Deactivate school error:",
//         error
//       );

//       toast.error(
//         error.response?.data?.message ||
//           "Failed to deactivate school."
//       );
//     }
//   };

//   // ============================================
//   // LOADING
//   // ============================================

//  if (loading) {
//   return <Loader />;
// }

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

//   return (
//     <div className={styles.page}>

//       {/* ========================================
//           PAGE HEADER
//       ======================================== */}

//       <div className={styles.header}>

//         <div className={styles.headerContent}>

//           <span className={styles.eyebrow}>
//             School Management
//           </span>

//           <h1 className={styles.title}>
//             Schools
//           </h1>

//           <p className={styles.subtitle}>
//             Manage schools, their information,
//             and account status.
//           </p>

//           <div className={styles.total}>

//             <span>
//               Total Schools
//             </span>

//             <strong>
//               {schools.length}
//             </strong>

//           </div>

//         </div>

//         <button
//           className={styles.addButton}
//           type="button"
//           onClick={handleCreate}
//         >
//           <span className={styles.addIcon}>
//             +
//           </span>

//           Add School
//         </button>

//       </div>

//       {/* ========================================
//           TABLE
//       ======================================== */}

//       <div className={styles.tableSection}>

//         {/* <div className={styles.tableHeader}>

//           <div>

//             <h2 className={styles.tableTitle}>
//               All Schools
//             </h2>

//             <p className={styles.tableSubtitle}>
//               View and manage registered schools.
//             </p>

//           </div>

//         </div> */}

//         <SchoolTable
//           schools={schools}
//           onEdit={handleEdit}
//           onView={handleView}
//           onActivate={handleActivate}
//           onDeactivate={handleDeactivate}
//         />

//       </div>

//     </div>
//   );
// }

// export default School;


