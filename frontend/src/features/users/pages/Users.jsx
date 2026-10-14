import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    getUsers,
    getUserById,
    updateUser,
    activateUser,
    deactivateUser,
    deleteUser,
} from "../../../api/userApi";

import { useAuth } from "../../auth/context/AuthContext";

import { toast } from "react-toastify";

import UserActions from "../components/UserActions";
import UserProfileModal from "../components/UserProfileModal";
import EditUserModal from "../components/EditUserModal";
import DeleteUserModal from "../components/DeleteUserModal";

import styles from "./Users.module.css";
import Loader from "../../../components/common/Loader";

function Users() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [schoolFilter, setSchoolFilter] =
        useState("all");

    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [roleFilter, setRoleFilter] =
        useState("all");

    // Which 3-dot menu is open
    const [openMenuId, setOpenMenuId] =
        useState(null);

    // Profile modal
    const [selectedUser, setSelectedUser] =
        useState(null);

    const [profileLoading, setProfileLoading] =
        useState(false);

    // Edit modal
    const [editUser, setEditUser] =
        useState(null);

    const [editLoading, setEditLoading] =
        useState(false);

    // Delete modal
    const [deleteTarget, setDeleteTarget] =
        useState(null);

    const [deleteLoading, setDeleteLoading] =
        useState(false);

    // =====================================================
    // GET USERS
    // =====================================================

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getUsers();
            console.log("FIRST USER:", response.data?.[0]);
            console.log("SCHOOL:", response.data?.[0]?.school);
            setUsers(response.data || []);

        } catch (error) {
            console.error(error);

            setError(
                error.response?.data?.message ||
                "Failed to load users."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
    const handleClickOutside = (event) => {
        if (
            !event.target.closest(`.${styles.actionWrapper}`)
        ) {
            setOpenMenuId(null);
        }
    };

    document.addEventListener(
        "mousedown",
        handleClickOutside
    );

    return () => {
        document.removeEventListener(
            "mousedown",
            handleClickOutside
        );
    };
}, []);

    // =====================================================
    // VIEW PROFILE
    // =====================================================

    const handleViewProfile = async (id) => {
        try {
            setProfileLoading(true);

            const response =
                await getUserById(id);

            setSelectedUser(response.data);

        } catch (error) {
            console.error(error);

            toast.error(
                error.response?.data?.message ||
                "Failed to load user profile."
            );
        } finally {
            setProfileLoading(false);
        }
    };

    // =====================================================
    // EDIT USER
    // =====================================================

    const handleEditUser = (item) => {
        setEditUser(item);
    };

    const handleUpdateUser = async (formData) => {
        try {
            setEditLoading(true);

            const response = await updateUser(
                editUser.id,
                formData
            );

            toast.success(
                response.message ||
                "User updated successfully."
            );

            setEditUser(null);

            // Refresh table
            await fetchUsers();

        } catch (error) {
            console.error(error);

            toast.error(
                error.response?.data?.message ||
                "Failed to update user."
            );
        } finally {
            setEditLoading(false);
        }
    };

    // =====================================================
    // ACTIVATE / DEACTIVATE
    // =====================================================

    const handleToggleStatus = async (item) => {
        const action = item.isActive
            ? "deactivate"
            : "activate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} ${item.firstName} ${item.lastName}?`
        );

        if (!confirmed) return;

        try {
            setOpenMenuId(null);

            let response;

            if (item.isActive) {
                response =
                    await deactivateUser(item.id);
            } else {
                response =
                    await activateUser(item.id);
            }

            toast.success(
                response.message ||
                `User ${action}d successfully.`
            );

            // Refresh table
            await fetchUsers();

        } catch (error) {
            console.error(error);

            toast.error(
                error.response?.data?.message ||
                `Failed to ${action} user.`
            );
        }
    };

    // =====================================================
    // DELETE USER
    // =====================================================

    const handleDeleteUser = (item) => {
        setDeleteTarget(item);
    };

    const confirmDeleteUser = async () => {
        try {
            setDeleteLoading(true);

            const response =
                await deleteUser(deleteTarget.id);

            toast.success(
                response.message ||
                "User deleted successfully."
            );

            setDeleteTarget(null);

            // Refresh table
            await fetchUsers();

        } catch (error) {
            console.error(error);

            toast.error(
                error.response?.data?.message ||
                "Failed to delete user."
            );
        } finally {
            setDeleteLoading(false);
        }
    };

    // =====================================================
    // FILTER
    // =====================================================

    const filteredUsers = users.filter((item) => {
        // =========================
        // SEARCH
        // =========================

        const fullName =
            `${item.firstName || ""} ${item.lastName || ""}`
                .toLowerCase();

        const email =
            (item.email || "").toLowerCase();

        const searchValue =
            search.trim().toLowerCase();

        const matchesSearch =
            fullName.includes(searchValue) ||
            email.includes(searchValue);


        // =========================
        // ROLE
        // =========================

        const matchesRole =
            roleFilter === "all" ||
            item.role === roleFilter;


        // =========================
        // SCHOOL
        // =========================

        const userSchoolId =
            item.school?.id ?? item.schoolId;

        const matchesSchool =
            schoolFilter === "all" ||
            String(userSchoolId) === String(schoolFilter);


        // =========================
        // ALL FILTERS MUST MATCH
        // =========================

        return (
            matchesSearch &&
            matchesRole &&
            matchesSchool
        );
    });

    // =====================================================
    // STATS
    // =====================================================

    const totalUsers = users.length;

    const totalStudents = users.filter(
        (item) =>
            item.role === "student"
    ).length;

    const totalTeachers = users.filter(
        (item) =>
            item.role === "teacher"
    ).length;

    const totalAdmins = users.filter(
        (item) =>
            item.role === "admin"
    ).length;
    // =====================================================
    // SCHOOL FILTER OPTIONS
    // =====================================================

    const schools = Array.from(
        new Map(
            users
                .map((item) => item.school)
                .filter((school) => school?.id != null)
                .map((school) => [
                    String(school.id),
                    school,
                ])
        ).values()
    );

    // =====================================================
    // HELPERS
    // =====================================================

    const getInitials = (item) => {
        const first =
            item.firstName?.charAt(0) || "";

        const last =
            item.lastName?.charAt(0) || "";

        return `${first}${last}`.toUpperCase();
    };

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

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return <Loader/>
    }

    // =====================================================
    // ERROR
    // =====================================================

    if (error) {
        return (
            <div className={styles.errorState}>
                {error}
            </div>
        );
    }

    // =====================================================
    // UI
    // =====================================================

    return (
        <div className={styles.usersPage}>

            {/* HEADER */}

            <div className={styles.usersHeader}>

                <div className={styles.headerContent}>
                    <h1>Users</h1>

                    <p>
                        {user?.role === "super_admin"
                            ? "Manage all users across every tenant."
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

            {/* STATS */}

            <div className={styles.usersStats}>

                <div className={styles.statCard}>
                    <h3>Total Users</h3>
                    <strong>{totalUsers}</strong>
                </div>

                <div className={styles.statCard}>
                    <h3>Students</h3>
                    <strong>
                        {totalStudents}
                    </strong>
                </div>

                <div className={styles.statCard}>
                    <h3>Teachers</h3>
                    <strong>
                        {totalTeachers}
                    </strong>
                </div>

                <div className={styles.statCard}>
                    <h3>Admins</h3>
                    <strong>
                        {totalAdmins}
                    </strong>
                </div>

            </div>

            {/* FILTERS */}

            {/* FILTERS */}

            <div className={styles.usersFilters}>

                {/* SEARCH */}

                <input
                    type="text"
                    className={styles.searchInput}
                    placeholder="Search name or email..."
                    value={search}
                    onChange={(e) =>
                        setSearch(e.target.value)
                    }
                />

                {/* ROLE FILTER */}

                <select
                    className={styles.roleSelect}
                    value={roleFilter}
                    onChange={(e) =>
                        setRoleFilter(e.target.value)
                    }
                >
                    <option value="all">
                        All Roles
                    </option>

                    {user?.role === "super_admin" && (
                        <option value="admin">
                            Admins
                        </option>
                    )}

                    {(user?.role === "super_admin" ||
                        user?.role === "admin") && (
                            <option value="teacher">
                                Teachers
                            </option>
                        )}

                    <option value="student">
                        Students
                    </option>
                </select>


                {/* SCHOOL FILTER */}

                {user?.role === "super_admin" && (
                    <select
                        className={styles.roleSelect}
                        value={schoolFilter}
                        onChange={(e) =>
                            setSchoolFilter(e.target.value)
                        }
                    >
                        <option value="all">
                            All Schools
                        </option>

                        {schools.map((school) => (
                            <option
                                key={school.id}
                                value={school.id}
                            >
                                {school.name}
                            </option>
                        ))}
                    </select>
                )}

            </div>

            {/* TABLE */}

            <div className={styles.usersTable}>

                <div className={styles.tableHeader}>
                    <h2>Users Records</h2>

                    {/* <button
                        className={styles.addUserButton}
                    >
                        + Add User
                    </button> */}
                </div>

                {filteredUsers.length === 0 ? (

                    <div className={styles.emptyState}>
                        <p
                            className={
                                styles.emptyStateTitle
                            }
                        >
                            No users found
                        </p>

                        <p
                            className={
                                styles.emptyStateText
                            }
                        >
                            Try changing your search or
                            role filter.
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
                                    <th>School</th>
                                    <th>Status</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredUsers.map(
                                    (item) => (

                                        <tr key={item.id}>

                                            <td>
                                                <div
                                                    className={
                                                        styles.userName
                                                    }
                                                >

                                                    <div
                                                        className={
                                                            styles.avatar
                                                        }
                                                    >
                                                        {getInitials(item)}
                                                    </div>

                                                    <div
                                                        className={
                                                            styles.userNameText
                                                        }
                                                    >
                                                        <span
                                                            className={
                                                                styles.userFullName
                                                            }
                                                        >
                                                            {item.firstName}{" "}
                                                            {item.lastName}
                                                        </span>
                                                    </div>

                                                </div>
                                            </td>

                                            <td>
                                                {item.email}
                                            </td>

                                            <td>
                                                <span
                                                    className={`${styles.roleBadge} ${getRoleClass(
                                                        item.role
                                                    )}`}
                                                >
                                                    {item.role ===
                                                        "super_admin"
                                                        ? "Super Admin"
                                                        : item.role}
                                                </span>
                                            </td>

                                            <td>
                                                {item.school?.name ||
                                                    "—"}
                                            </td>

                                            <td>
                                                <span
                                                    className={`${styles.statusBadge} ${item.isActive
                                                        ? styles.statusActive
                                                        : styles.statusInactive
                                                        }`}
                                                >
                                                    <span
                                                        className={
                                                            styles.statusDot
                                                        }
                                                    />

                                                    {item.isActive
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>
                                            </td>

                                            <td>
                                                {item.createdAt
                                                    ? new Date(
                                                        item.createdAt
                                                    ).toLocaleDateString()
                                                    : "—"}
                                            </td>

                                            <td>

                                                <UserActions
                                                    user={item}
                                                    currentUser={user}
                                                    isOpen={
                                                        openMenuId ===
                                                        item.id
                                                    }
                                                    onToggle={() =>
                                                        setOpenMenuId(
                                                            openMenuId ===
                                                                item.id
                                                                ? null
                                                                : item.id
                                                        )
                                                    }
                                                    onView={() => {
                                                        setOpenMenuId(
                                                            null
                                                        );

                                                        handleViewProfile(
                                                            item.id
                                                        );
                                                    }}
                                                    onViewSubjects={() => {
                                                        setOpenMenuId(null);

                                                        navigate(
                                                            `/dashboard/students/${item.id}/subjects`
                                                        );
                                                    }}
                                                    onEdit={() => {
                                                        setOpenMenuId(
                                                            null
                                                        );

                                                        handleEditUser(
                                                            item
                                                        );
                                                    }}
                                                    onToggleStatus={() =>
                                                        handleToggleStatus(
                                                            item
                                                        )
                                                    }
                                                    onDelete={() => {
                                                        setOpenMenuId(
                                                            null
                                                        );

                                                        handleDeleteUser(
                                                            item
                                                        );
                                                    }}
                                                />

                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {/* PROFILE */}

            {profileLoading && (
                <div
                    className={
                        styles.modalOverlay
                    }
                >
                    <Loader/>
                </div>
            )}

            {!profileLoading &&
                selectedUser && (
                    <UserProfileModal
                        user={selectedUser}
                        onClose={() =>
                            setSelectedUser(null)
                        }
                    />
                )}

            {/* EDIT */}

            {editUser && (
                <EditUserModal
                    user={editUser}
                    currentUser={user}
                    loading={editLoading}
                    onClose={() =>
                        setEditUser(null)
                    }
                    onSave={handleUpdateUser}
                />
            )}

            {/* DELETE */}

            {deleteTarget && (
                <DeleteUserModal
                    user={deleteTarget}
                    loading={deleteLoading}
                    onClose={() =>
                        setDeleteTarget(null)
                    }
                    onConfirm={
                        confirmDeleteUser
                    }
                />
            )}

        </div>
    );
}

export default Users;