import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";


import {
    getUserById,
    updateUser,
    activateUser,
    deactivateUser,
    deleteUser,
    resendVerification,
} from "../../../api/userApi";

import { useAuth } from "../../auth/context/AuthContext";
import useUsersList from "../hook/useUsersList";
import useSchools from "../../school/hooks/useSchools";
import useClasses from "../../classes/hooks/useClasses";
import useDebouncedValue from "../../../hooks/useDebouncedValue";

import UserActions from "../components/UserActions";
import UserProfileModal from "../components/UserProfileModal";
import EditUserModal from "../components/EditUserModal";
import DeleteUserModal from "../components/DeleteUserModal";
import ReassignTeacherModal from "../components/ReassignTeacherModal";
import Pagination from "../../../components/common/Pagination";
import Loader from "../../../components/common/Loader";

import styles from "./Users.module.css";

const PAGE_SIZE = 10;

function Users() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [searchParams] = useSearchParams();

    const initialRole = ["admin", "teacher", "student"].includes(
        searchParams.get("role")
    )
        ? searchParams.get("role")
        : "";

    const isSuperAdmin = user?.role === "super_admin";
    const isAdmin = user?.role === "admin";
    const isTeacher = user?.role === "teacher";

    // ---------- filters ----------
    const [searchInput, setSearchInput] = useState("");
    const search = useDebouncedValue(searchInput.trim(), 400);
    const [roleFilter, setRoleFilter] = useState(initialRole);
    const [statusFilter, setStatusFilter] = useState("");
    const [schoolFilter, setSchoolFilter] = useState("");
    const [classFilter, setClassFilter] = useState(
        searchParams.get("classId") || ""
    );
    const [page, setPage] = useState(1);

    // ---------- modals / menu ----------
    const [openMenuId, setOpenMenuId] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);
    const [profileLoading, setProfileLoading] = useState(false);
    const [editUser, setEditUser] = useState(null);
    const [editLoading, setEditLoading] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [reassignTarget, setReassignTarget] = useState(null);

    // ---------- data ----------
    const { schools = [] } = useSchools({ enabled: isSuperAdmin });
    const { classes = [] } = useClasses();

    const params = useMemo(() => {
        const result = { page, limit: PAGE_SIZE };

        if (search) result.search = search;
        if (roleFilter) result.role = roleFilter;
        if (statusFilter) result.status = statusFilter;
        if (isSuperAdmin && schoolFilter) result.schoolId = schoolFilter;
        if (classFilter) result.classId = classFilter;

        return result;
    }, [
        page,
        search,
        roleFilter,
        statusFilter,
        schoolFilter,
        classFilter,
        isSuperAdmin,
    ]);

    const { data, isPending, isError, error, isFetching, refetch } =
        useUsersList(params);

    const rows = data?.data || [];
    const pagination = data?.pagination;
    const summary = data?.summary;

    // Super Admin ke liye class filter tab, jab school chuna ho
    const classOptions = classes.filter(
        (item) =>
            !isSuperAdmin || (schoolFilter && item.schoolId === schoolFilter)
    );

    const showClassFilter = !isSuperAdmin || Boolean(schoolFilter);

    const hasFilters = Boolean(
        searchInput || roleFilter || statusFilter || schoolFilter || classFilter
    );

    const refresh = () =>
        queryClient.invalidateQueries({ queryKey: ["users"] });

    // ---------- filter handlers (page 1 par wapas) ----------
    const changeFilter = (setter) => (event) => {
        setter(event.target.value);
        setPage(1);
    };

    const changeSchool = (event) => {
        setSchoolFilter(event.target.value);
        setClassFilter("");
        setPage(1);
    };

    const clearFilters = () => {
        setSearchInput("");
        setRoleFilter("");
        setStatusFilter("");
        setSchoolFilter("");
        setClassFilter("");
        setPage(1);
    };

    // ---------- actions ----------
    const handleViewProfile = async (id) => {
        try {
            setProfileLoading(true);

            const response = await getUserById(id);

            setSelectedUser(response.data);
        } catch (err) {
            toast.error(
                err.response?.data?.message || "Failed to load user profile."
            );
        } finally {
            setProfileLoading(false);
        }
    };

    const handleUpdateUser = async (formData) => {
        try {
            setEditLoading(true);

            const response = await updateUser(editUser.id, formData);

            toast.success(response.message || "User updated successfully.");

            setEditUser(null);

            // Class badli ho to class aur enrollments ki cached lists bhi purani hain
            queryClient.invalidateQueries({ queryKey: ["classes"] });
            await refresh();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to update user.");
        } finally {
            setEditLoading(false);
        }
    };

    const handleToggleStatus = async (item) => {
        const action = item.isActive ? "deactivate" : "activate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} ${item.firstName} ${item.lastName}?`
        );

        if (!confirmed) return;

        try {
            setOpenMenuId(null);

            const response = item.isActive
                ? await deactivateUser(item.id)
                : await activateUser(item.id);

            toast.success(response.message || `User ${action}d successfully.`);

            await refresh();
        } catch (err) {
            // Teacher ke active assignments hain: pehle reassign karwana hai
            if (
                err.response?.data?.code === "TEACHER_HAS_ACTIVE_ASSIGNMENTS"
            ) {
                setReassignTarget(item);
                return;
            }

            toast.error(err.response?.data?.message || `Failed to ${action} user.`);
        }
    };


    const handleResendVerification = async (item) => {
        try {
            setOpenMenuId(null);

            const response = await resendVerification(item.id);

            toast.success(response.message || "Verification email sent.");
        } catch (err) {
            toast.error(
                err.response?.data?.message || "Failed to resend verification email."
            );
        }
    };
    const confirmDeleteUser = async () => {
        try {
            setDeleteLoading(true);

            const response = await deleteUser(deleteTarget.id);

            toast.success(response.message || "User deleted successfully.");

            setDeleteTarget(null);

            await refresh();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to delete user.");
        } finally {
            setDeleteLoading(false);
        }
    };

    // ---------- helpers ----------
    const getInitials = (item) =>
        `${item.firstName?.charAt(0) || ""}${item.lastName?.charAt(0) || ""}`.toUpperCase();

    const getRoleClass = (role) => {
        switch (role) {
            case "admin":
                return styles.roleAdmin;
            case "teacher":
                return styles.roleTeacher;
            case "student":
                return styles.roleStudent;
            case "super_admin":
                return styles.roleSuperAdmin;
            default:
                return "";
        }
    };

    const getAddUserButtonText = () => {
        switch (user?.role) {
            case "super_admin":
                return "Add Admin";
            case "admin":
                return "Add Teacher / Student";
            case "teacher":
                return "Add Student";
            default:
                return "Add User";
        }
    };

    // ---------- states ----------
    if (isPending) return <Loader />;

    if (isError) {
        return (
            <div className={styles.errorState}>
                {error.response?.data?.message || "Failed to load users."}

                <div style={{ marginTop: 12 }}>
                    <button
                        type="button"
                        className={styles.addUserButton}
                        onClick={() => refetch()}
                    >
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.usersPage}>
            {/* HEADER */}
            <div className={styles.usersHeader}>
                <div className={styles.headerContent}>
                    <h1>Users</h1>

                    <p>
                        {isSuperAdmin
                            ? "Manage all users across every school."
                            : isTeacher
                                ? "Students of your classes."
                                : "Manage users in your school."}
                    </p>
                </div>

                <button
                    className={styles.addUserButton}
                    onClick={() => navigate("/users/add")}
                >
                    + {getAddUserButtonText()}
                </button>
            </div>

            {/* STATS (database se, sirf current page se nahi) */}
            <div className={styles.usersStats}>
                <div className={styles.statCard}>
                    <h3>{isTeacher ? "My Students" : "Total Users"}</h3>
                    <strong>{summary?.total ?? 0}</strong>
                </div>

                {!isTeacher && (
                    <>
                        <div className={styles.statCard}>
                            <h3>Students</h3>
                            <strong>{summary?.students ?? 0}</strong>
                        </div>

                        <div className={styles.statCard}>
                            <h3>Teachers</h3>
                            <strong>{summary?.teachers ?? 0}</strong>
                        </div>
                    </>
                )}

                {isSuperAdmin && (
                    <div className={styles.statCard}>
                        <h3>Admins</h3>
                        <strong>{summary?.admins ?? 0}</strong>
                    </div>
                )}
            </div>

            {/* FILTERS (role ke hisab se) */}
            <div className={styles.usersFilters}>
                <input
                    type="text"
                    className={styles.searchInput}
                    placeholder="Search name or email..."
                    value={searchInput}
                    onChange={(event) => {
                        setSearchInput(event.target.value);
                        setPage(1);
                    }}
                />

                {isSuperAdmin && (
                    <select
                        className={styles.roleSelect}
                        value={schoolFilter}
                        onChange={changeSchool}
                    >
                        <option value="">All Schools</option>

                        {schools.map((school) => (
                            <option key={school.id} value={school.id}>
                                {school.name}
                            </option>
                        ))}
                    </select>
                )}

                {!isTeacher && (
                    <select
                        className={styles.roleSelect}
                        value={roleFilter}
                        onChange={changeFilter(setRoleFilter)}
                    >
                        <option value="">All Roles</option>
                        {isSuperAdmin && <option value="admin">Admins</option>}
                        <option value="teacher">Teachers</option>
                        <option value="student">Students</option>
                    </select>
                )}

                {showClassFilter && (
                    <select
                        className={styles.roleSelect}
                        value={classFilter}
                        onChange={changeFilter(setClassFilter)}
                    >
                        <option value="">All Classes</option>

                        {classOptions.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.name}
                            </option>
                        ))}
                    </select>
                )}

                <select
                    className={styles.roleSelect}
                    value={statusFilter}
                    onChange={changeFilter(setStatusFilter)}
                >
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>

                {hasFilters && (
                    <button
                        type="button"
                        className={styles.clearButton}
                        onClick={clearFilters}
                    >
                        Clear
                    </button>
                )}
            </div>

            {/* TABLE */}
            <div className={styles.usersTable}>
                <div className={styles.tableHeader}>
                    <h2>Users Records</h2>

                    {isFetching && <span className={styles.updating}>Updating...</span>}
                </div>

                {rows.length === 0 ? (
                    <div className={styles.emptyState}>
                        <p className={styles.emptyStateTitle}>No users found</p>

                        <p className={styles.emptyStateText}>
                            {hasFilters
                                ? "No user matches these filters. Try changing or clearing them."
                                : isTeacher
                                    ? "You have no students yet. Students appear here once you are a class teacher or teach a subject in a class."
                                    : "There are no users yet."}
                        </p>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table>
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    {!isTeacher && !isAdmin && <th>School</th>}
                                    <th>Class</th>
                                    <th>Status</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {rows.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <div className={styles.userName}>
                                                <div className={styles.avatar}>{getInitials(item)}</div>

                                                <div className={styles.userNameText}>
                                                    <span className={styles.userFullName}>
                                                        {item.firstName} {item.lastName}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>{item.email}</td>

                                        <td>
                                            <span
                                                className={`${styles.roleBadge} ${getRoleClass(
                                                    item.role
                                                )}`}
                                            >
                                                {item.role === "super_admin"
                                                    ? "Super Admin"
                                                    : item.role}
                                            </span>
                                        </td>

                                        {!isTeacher && !isAdmin && (
                                            <td>{item.school?.name || "—"}</td>
                                        )}

                                        <td>{item.class?.name || "—"}</td>

                                        <td>
                                            <span
                                                className={`${styles.statusBadge} ${item.isActive
                                                    ? styles.statusActive
                                                    : styles.statusInactive
                                                    }`}
                                            >
                                                <span className={styles.statusDot} />
                                                {item.isActive ? "Active" : "Inactive"}
                                            </span>
                                            {!item.isVerified && (
                                                <span
                                                    className={styles.pendingBadge}
                                                    title="This user has not verified the email yet"
                                                >
                                                    Pending verification
                                                </span>
                                            )}
                                        </td>

                                        <td>
                                            {item.createdAt
                                                ? new Date(item.createdAt).toLocaleDateString()
                                                : "—"}
                                        </td>

                                        <td>
                                            <UserActions
                                                user={item}
                                                currentUser={user}
                                                isOpen={openMenuId === item.id}
                                                onToggle={() =>
                                                    setOpenMenuId(openMenuId === item.id ? null : item.id)
                                                }
                                                onView={() => {
                                                    setOpenMenuId(null);
                                                    handleViewProfile(item.id);
                                                }}
                                                onViewSubjects={() => {
                                                    setOpenMenuId(null);
                                                    navigate(`/dashboard/students/${item.id}/subjects`);
                                                }}
                                                onEdit={() => {
                                                    setOpenMenuId(null);
                                                    setEditUser(item);
                                                }}
                                                onToggleStatus={() => handleToggleStatus(item)}
                                                onDelete={() => {
                                                    setOpenMenuId(null);
                                                    setDeleteTarget(item);
                                                }}
                                                onResendVerification={() => handleResendVerification(item)}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <Pagination pagination={pagination} onChange={setPage} />
            </div>

            {/* MODALS */}
            {profileLoading && (
                <div className={styles.modalOverlay}>
                    <Loader />
                </div>
            )}

            {!profileLoading && selectedUser && (
                <UserProfileModal
                    user={selectedUser}
                    onClose={() => setSelectedUser(null)}
                />
            )}

            {editUser && (
                <EditUserModal
                    user={editUser}
                    currentUser={user}
                    loading={editLoading}
                    onClose={() => setEditUser(null)}
                    onSave={handleUpdateUser}
                />
            )}

            {deleteTarget && (
                <DeleteUserModal
                    user={deleteTarget}
                    loading={deleteLoading}
                    onClose={() => setDeleteTarget(null)}
                    onConfirm={confirmDeleteUser}
                />
            )}

            {reassignTarget && (
                <ReassignTeacherModal
                    teacher={reassignTarget}
                    onClose={() => setReassignTarget(null)}
                    onDone={() => {
                        setReassignTarget(null);
                        queryClient.invalidateQueries({ queryKey: ["classes"] });
                        refresh();
                    }}
                />
            )}
        </div>
    );
}

export default Users;


// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";

// import {
//     getUsers,
//     getUserById,
//     updateUser,
//     activateUser,
//     deactivateUser,
//     deleteUser,
// } from "../../../api/userApi";

// import { useAuth } from "../../auth/context/AuthContext";

// import { toast } from "react-toastify";

// import UserActions from "../components/UserActions";
// import UserProfileModal from "../components/UserProfileModal";
// import EditUserModal from "../components/EditUserModal";
// import DeleteUserModal from "../components/DeleteUserModal";

// import styles from "./Users.module.css";
// import Loader from "../../../components/common/Loader";

// function Users() {
//     const { user } = useAuth();
//     const navigate = useNavigate();
//     const [schoolFilter, setSchoolFilter] =
//         useState("all");

//     const [users, setUsers] = useState([]);

//     const [loading, setLoading] = useState(true);

//     const [error, setError] = useState("");

//     const [search, setSearch] = useState("");

//     const [roleFilter, setRoleFilter] =
//         useState("all");

//     // Which 3-dot menu is open
//     const [openMenuId, setOpenMenuId] =
//         useState(null);

//     // Profile modal
//     const [selectedUser, setSelectedUser] =
//         useState(null);

//     const [profileLoading, setProfileLoading] =
//         useState(false);

//     // Edit modal
//     const [editUser, setEditUser] =
//         useState(null);

//     const [editLoading, setEditLoading] =
//         useState(false);

//     // Delete modal
//     const [deleteTarget, setDeleteTarget] =
//         useState(null);

//     const [deleteLoading, setDeleteLoading] =
//         useState(false);

//     // =====================================================
//     // GET USERS
//     // =====================================================

//     const fetchUsers = async () => {
//         try {
//             setLoading(true);
//             setError("");

//             const response = await getUsers();
//             console.log("FIRST USER:", response.data?.[0]);
//             console.log("SCHOOL:", response.data?.[0]?.school);
//             setUsers(response.data || []);

//         } catch (error) {
//             console.error(error);

//             setError(
//                 error.response?.data?.message ||
//                 "Failed to load users."
//             );
//         } finally {
//             setLoading(false);
//         }
//     };

//     useEffect(() => {
//         fetchUsers();
//     }, []);

//     useEffect(() => {
//     const handleClickOutside = (event) => {
//         if (
//             !event.target.closest(`.${styles.actionWrapper}`)
//         ) {
//             setOpenMenuId(null);
//         }
//     };

//     document.addEventListener(
//         "mousedown",
//         handleClickOutside
//     );

//     return () => {
//         document.removeEventListener(
//             "mousedown",
//             handleClickOutside
//         );
//     };
// }, []);

//     // =====================================================
//     // VIEW PROFILE
//     // =====================================================

//     const handleViewProfile = async (id) => {
//         try {
//             setProfileLoading(true);

//             const response =
//                 await getUserById(id);

//             setSelectedUser(response.data);

//         } catch (error) {
//             console.error(error);

//             toast.error(
//                 error.response?.data?.message ||
//                 "Failed to load user profile."
//             );
//         } finally {
//             setProfileLoading(false);
//         }
//     };

//     // =====================================================
//     // EDIT USER
//     // =====================================================

//     const handleEditUser = (item) => {
//         setEditUser(item);
//     };

//     const handleUpdateUser = async (formData) => {
//         try {
//             setEditLoading(true);

//             const response = await updateUser(
//                 editUser.id,
//                 formData
//             );

//             toast.success(
//                 response.message ||
//                 "User updated successfully."
//             );

//             setEditUser(null);

//             // Refresh table
//             await fetchUsers();

//         } catch (error) {
//             console.error(error);

//             toast.error(
//                 error.response?.data?.message ||
//                 "Failed to update user."
//             );
//         } finally {
//             setEditLoading(false);
//         }
//     };

//     // =====================================================
//     // ACTIVATE / DEACTIVATE
//     // =====================================================

//     const handleToggleStatus = async (item) => {
//         const action = item.isActive
//             ? "deactivate"
//             : "activate";

//         const confirmed = window.confirm(
//             `Are you sure you want to ${action} ${item.firstName} ${item.lastName}?`
//         );

//         if (!confirmed) return;

//         try {
//             setOpenMenuId(null);

//             let response;

//             if (item.isActive) {
//                 response =
//                     await deactivateUser(item.id);
//             } else {
//                 response =
//                     await activateUser(item.id);
//             }

//             toast.success(
//                 response.message ||
//                 `User ${action}d successfully.`
//             );

//             // Refresh table
//             await fetchUsers();

//         } catch (error) {
//             console.error(error);

//             toast.error(
//                 error.response?.data?.message ||
//                 `Failed to ${action} user.`
//             );
//         }
//     };

//     // =====================================================
//     // DELETE USER
//     // =====================================================

//     const handleDeleteUser = (item) => {
//         setDeleteTarget(item);
//     };

//     const confirmDeleteUser = async () => {
//         try {
//             setDeleteLoading(true);

//             const response =
//                 await deleteUser(deleteTarget.id);

//             toast.success(
//                 response.message ||
//                 "User deleted successfully."
//             );

//             setDeleteTarget(null);

//             // Refresh table
//             await fetchUsers();

//         } catch (error) {
//             console.error(error);

//             toast.error(
//                 error.response?.data?.message ||
//                 "Failed to delete user."
//             );
//         } finally {
//             setDeleteLoading(false);
//         }
//     };

//     // =====================================================
//     // FILTER
//     // =====================================================

//     const filteredUsers = users.filter((item) => {
//         // =========================
//         // SEARCH
//         // =========================

//         const fullName =
//             `${item.firstName || ""} ${item.lastName || ""}`
//                 .toLowerCase();

//         const email =
//             (item.email || "").toLowerCase();

//         const searchValue =
//             search.trim().toLowerCase();

//         const matchesSearch =
//             fullName.includes(searchValue) ||
//             email.includes(searchValue);


//         // =========================
//         // ROLE
//         // =========================

//         const matchesRole =
//             roleFilter === "all" ||
//             item.role === roleFilter;


//         // =========================
//         // SCHOOL
//         // =========================

//         const userSchoolId =
//             item.school?.id ?? item.schoolId;

//         const matchesSchool =
//             schoolFilter === "all" ||
//             String(userSchoolId) === String(schoolFilter);


//         // =========================
//         // ALL FILTERS MUST MATCH
//         // =========================

//         return (
//             matchesSearch &&
//             matchesRole &&
//             matchesSchool
//         );
//     });

//     // =====================================================
//     // STATS
//     // =====================================================

//     const totalUsers = users.length;

//     const totalStudents = users.filter(
//         (item) =>
//             item.role === "student"
//     ).length;

//     const totalTeachers = users.filter(
//         (item) =>
//             item.role === "teacher"
//     ).length;

//     const totalAdmins = users.filter(
//         (item) =>
//             item.role === "admin"
//     ).length;
//     // =====================================================
//     // SCHOOL FILTER OPTIONS
//     // =====================================================

//     const schools = Array.from(
//         new Map(
//             users
//                 .map((item) => item.school)
//                 .filter((school) => school?.id != null)
//                 .map((school) => [
//                     String(school.id),
//                     school,
//                 ])
//         ).values()
//     );

//     // =====================================================
//     // HELPERS
//     // =====================================================

//     const getInitials = (item) => {
//         const first =
//             item.firstName?.charAt(0) || "";

//         const last =
//             item.lastName?.charAt(0) || "";

//         return `${first}${last}`.toUpperCase();
//     };

//     const getRoleClass = (role) => {
//         switch (role) {
//             case "admin":
//                 return styles.roleAdmin;

//             case "teacher":
//                 return styles.roleTeacher;

//             case "student":
//                 return styles.roleStudent;

//             case "super_admin":
//                 return styles.roleSuperAdmin;

//             default:
//                 return "";
//         }
//     };
//     const getAddUserButtonText = () => {
//         switch (user?.role) {
//             case "super_admin":
//                 return "Add Admin";

//             case "admin":
//                 return "Add Teacher / Student";

//             case "teacher":
//                 return "Add Student";

//             default:
//                 return "Add User";
//         }
//     };

//     // =====================================================
//     // LOADING
//     // =====================================================

//     if (loading) {
//         return <Loader/>
//     }

//     // =====================================================
//     // ERROR
//     // =====================================================

//     if (error) {
//         return (
//             <div className={styles.errorState}>
//                 {error}
//             </div>
//         );
//     }

//     // =====================================================
//     // UI
//     // =====================================================

//     return (
//         <div className={styles.usersPage}>

//             {/* HEADER */}

//             <div className={styles.usersHeader}>

//                 <div className={styles.headerContent}>
//                     <h1>Users</h1>

//                     <p>
//                         {user?.role === "super_admin"
//                             ? "Manage all users across every tenant."
//                             : "Manage users in your school."}
//                     </p>
//                 </div>

//                 <button
//                     className={styles.addUserButton}
//                     onClick={() => navigate("/users/add")}
//                 >
//                     + {getAddUserButtonText()}
//                 </button>

//             </div>

//             {/* STATS */}

//             <div className={styles.usersStats}>

//                 <div className={styles.statCard}>
//                     <h3>Total Users</h3>
//                     <strong>{totalUsers}</strong>
//                 </div>

//                 <div className={styles.statCard}>
//                     <h3>Students</h3>
//                     <strong>
//                         {totalStudents}
//                     </strong>
//                 </div>

//                 <div className={styles.statCard}>
//                     <h3>Teachers</h3>
//                     <strong>
//                         {totalTeachers}
//                     </strong>
//                 </div>

//                 <div className={styles.statCard}>
//                     <h3>Admins</h3>
//                     <strong>
//                         {totalAdmins}
//                     </strong>
//                 </div>

//             </div>

//             {/* FILTERS */}

//             {/* FILTERS */}

//             <div className={styles.usersFilters}>

//                 {/* SEARCH */}

//                 <input
//                     type="text"
//                     className={styles.searchInput}
//                     placeholder="Search name or email..."
//                     value={search}
//                     onChange={(e) =>
//                         setSearch(e.target.value)
//                     }
//                 />

//                 {/* ROLE FILTER */}

//                 <select
//                     className={styles.roleSelect}
//                     value={roleFilter}
//                     onChange={(e) =>
//                         setRoleFilter(e.target.value)
//                     }
//                 >
//                     <option value="all">
//                         All Roles
//                     </option>

//                     {user?.role === "super_admin" && (
//                         <option value="admin">
//                             Admins
//                         </option>
//                     )}

//                     {(user?.role === "super_admin" ||
//                         user?.role === "admin") && (
//                             <option value="teacher">
//                                 Teachers
//                             </option>
//                         )}

//                     <option value="student">
//                         Students
//                     </option>
//                 </select>


//                 {/* SCHOOL FILTER */}

//                 {user?.role === "super_admin" && (
//                     <select
//                         className={styles.roleSelect}
//                         value={schoolFilter}
//                         onChange={(e) =>
//                             setSchoolFilter(e.target.value)
//                         }
//                     >
//                         <option value="all">
//                             All Schools
//                         </option>

//                         {schools.map((school) => (
//                             <option
//                                 key={school.id}
//                                 value={school.id}
//                             >
//                                 {school.name}
//                             </option>
//                         ))}
//                     </select>
//                 )}

//             </div>

//             {/* TABLE */}

//             <div className={styles.usersTable}>

//                 <div className={styles.tableHeader}>
//                     <h2>Users Records</h2>

//                     {/* <button
//                         className={styles.addUserButton}
//                     >
//                         + Add User
//                     </button> */}
//                 </div>

//                 {filteredUsers.length === 0 ? (

//                     <div className={styles.emptyState}>
//                         <p
//                             className={
//                                 styles.emptyStateTitle
//                             }
//                         >
//                             No users found
//                         </p>

//                         <p
//                             className={
//                                 styles.emptyStateText
//                             }
//                         >
//                             Try changing your search or
//                             role filter.
//                         </p>
//                     </div>

//                 ) : (

//                     <div className={styles.tableWrapper}>

//                         <table>

//                             <thead>
//                                 <tr>
//                                     <th>User</th>
//                                     <th>Email</th>
//                                     <th>Role</th>
//                                     <th>School</th>
//                                     <th>Status</th>
//                                     <th>Created</th>
//                                     <th>Actions</th>
//                                 </tr>
//                             </thead>

//                             <tbody>

//                                 {filteredUsers.map(
//                                     (item) => (

//                                         <tr key={item.id}>

//                                             <td>
//                                                 <div
//                                                     className={
//                                                         styles.userName
//                                                     }
//                                                 >

//                                                     <div
//                                                         className={
//                                                             styles.avatar
//                                                         }
//                                                     >
//                                                         {getInitials(item)}
//                                                     </div>

//                                                     <div
//                                                         className={
//                                                             styles.userNameText
//                                                         }
//                                                     >
//                                                         <span
//                                                             className={
//                                                                 styles.userFullName
//                                                             }
//                                                         >
//                                                             {item.firstName}{" "}
//                                                             {item.lastName}
//                                                         </span>
//                                                     </div>

//                                                 </div>
//                                             </td>

//                                             <td>
//                                                 {item.email}
//                                             </td>

//                                             <td>
//                                                 <span
//                                                     className={`${styles.roleBadge} ${getRoleClass(
//                                                         item.role
//                                                     )}`}
//                                                 >
//                                                     {item.role ===
//                                                         "super_admin"
//                                                         ? "Super Admin"
//                                                         : item.role}
//                                                 </span>
//                                             </td>

//                                             <td>
//                                                 {item.school?.name ||
//                                                     "—"}
//                                             </td>

//                                             <td>
//                                                 <span
//                                                     className={`${styles.statusBadge} ${item.isActive
//                                                         ? styles.statusActive
//                                                         : styles.statusInactive
//                                                         }`}
//                                                 >
//                                                     <span
//                                                         className={
//                                                             styles.statusDot
//                                                         }
//                                                     />

//                                                     {item.isActive
//                                                         ? "Active"
//                                                         : "Inactive"}
//                                                 </span>
//                                             </td>

//                                             <td>
//                                                 {item.createdAt
//                                                     ? new Date(
//                                                         item.createdAt
//                                                     ).toLocaleDateString()
//                                                     : "—"}
//                                             </td>

//                                             <td>

//                                                 <UserActions
//                                                     user={item}
//                                                     currentUser={user}
//                                                     isOpen={
//                                                         openMenuId ===
//                                                         item.id
//                                                     }
//                                                     onToggle={() =>
//                                                         setOpenMenuId(
//                                                             openMenuId ===
//                                                                 item.id
//                                                                 ? null
//                                                                 : item.id
//                                                         )
//                                                     }
//                                                     onView={() => {
//                                                         setOpenMenuId(
//                                                             null
//                                                         );

//                                                         handleViewProfile(
//                                                             item.id
//                                                         );
//                                                     }}
//                                                     onViewSubjects={() => {
//                                                         setOpenMenuId(null);

//                                                         navigate(
//                                                             `/dashboard/students/${item.id}/subjects`
//                                                         );
//                                                     }}
//                                                     onEdit={() => {
//                                                         setOpenMenuId(
//                                                             null
//                                                         );

//                                                         handleEditUser(
//                                                             item
//                                                         );
//                                                     }}
//                                                     onToggleStatus={() =>
//                                                         handleToggleStatus(
//                                                             item
//                                                         )
//                                                     }
//                                                     onDelete={() => {
//                                                         setOpenMenuId(
//                                                             null
//                                                         );

//                                                         handleDeleteUser(
//                                                             item
//                                                         );
//                                                     }}
//                                                 />

//                                             </td>

//                                         </tr>

//                                     )
//                                 )}

//                             </tbody>

//                         </table>

//                     </div>

//                 )}

//             </div>

//             {/* PROFILE */}

//             {profileLoading && (
//                 <div
//                     className={
//                         styles.modalOverlay
//                     }
//                 >
//                     <Loader/>
//                 </div>
//             )}

//             {!profileLoading &&
//                 selectedUser && (
//                     <UserProfileModal
//                         user={selectedUser}
//                         onClose={() =>
//                             setSelectedUser(null)
//                         }
//                     />
//                 )}

//             {/* EDIT */}

//             {editUser && (
//                 <EditUserModal
//                     user={editUser}
//                     currentUser={user}
//                     loading={editLoading}
//                     onClose={() =>
//                         setEditUser(null)
//                     }
//                     onSave={handleUpdateUser}
//                 />
//             )}

//             {/* DELETE */}

//             {deleteTarget && (
//                 <DeleteUserModal
//                     user={deleteTarget}
//                     loading={deleteLoading}
//                     onClose={() =>
//                         setDeleteTarget(null)
//                     }
//                     onConfirm={
//                         confirmDeleteUser
//                     }
//                 />
//             )}

//         </div>
//     );
// }

// export default Users;