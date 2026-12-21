
import { useEffect, useRef, useState } from "react";

import styles from "../pages/Users.module.css";

function UserActions({
    user,
    currentUser,
    isOpen,
    onToggle,
    onView,
    onViewSubjects,
    onEdit,
    onToggleStatus,
    onDelete,
    onResendVerification,
}) {
    const menuRef = useRef(null);
    const buttonRef = useRef(null);

    const [menuPosition, setMenuPosition] = useState({
        top: 0,
        left: 0,
        openUpward: false,
    });

    const canManageUser = () => {
        if (!currentUser) return false;

        // Super Admin can manage users
        if (currentUser.role === "super_admin") {
            return true;
        }

        // School Admin can manage users in their school
        if (currentUser.role === "admin") {
            return (
                currentUser.schoolId === user.schoolId &&
                user.role !== "super_admin"
            );
        }

        // Teacher can manage students in their school
        if (currentUser.role === "teacher") {
            return (
                currentUser.schoolId === user.schoolId &&
                user.role === "student"
            );
        }

        return false;
    };

    const canManage = canManageUser();
    // Same rule as the backend: admins resend for teachers/students, super admin for all.
    const canResendVerification =
        !user.isVerified &&
        user.isActive &&
        user.role !== "super_admin" &&
        (currentUser?.role === "super_admin" ||
            (currentUser?.role === "admin" && user.role !== "admin"));

    // =====================================================
    // POSITION ACTION MENU
    // =====================================================

    useEffect(() => {
        if (!isOpen) return;

        const updateMenuPosition = () => {
            if (!buttonRef.current || !menuRef.current) {
                return;
            }

            const buttonRect =
                buttonRef.current.getBoundingClientRect();

            const menuRect =
                menuRef.current.getBoundingClientRect();

            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;

            const gap = 6;
            const padding = 8;

            // Space available below and above button
            const spaceBelow =
                viewportHeight - buttonRect.bottom;

            const spaceAbove =
                buttonRect.top;

            // If menu doesn't fit below but fits better above,
            // open upward.
            const openUpward =
                spaceBelow < menuRect.height + gap &&
                spaceAbove > spaceBelow;

            let top;

            if (openUpward) {
                top =
                    buttonRect.top -
                    menuRect.height -
                    gap;
            } else {
                top =
                    buttonRect.bottom +
                    gap;
            }

            // Keep menu inside viewport horizontally
            let left =
                buttonRect.right -
                menuRect.width;

            if (left < padding) {
                left = padding;
            }

            if (
                left + menuRect.width >
                viewportWidth - padding
            ) {
                left =
                    viewportWidth -
                    menuRect.width -
                    padding;
            }

            // Extra safety: don't allow menu
            // outside viewport vertically.
            if (top < padding) {
                top = padding;
            }

            if (
                top + menuRect.height >
                viewportHeight - padding
            ) {
                top =
                    viewportHeight -
                    menuRect.height -
                    padding;
            }

            setMenuPosition({
                top,
                left,
                openUpward,
            });
        };

        // First calculation after menu is rendered
        requestAnimationFrame(updateMenuPosition);

        // Recalculate if window size or scroll changes
        window.addEventListener(
            "resize",
            updateMenuPosition
        );

        window.addEventListener(
            "scroll",
            updateMenuPosition,
            true
        );

        return () => {
            window.removeEventListener(
                "resize",
                updateMenuPosition
            );

            window.removeEventListener(
                "scroll",
                updateMenuPosition,
                true
            );
        };
    }, [isOpen]);

    return (
        <div className={styles.actionWrapper}>
            <button
                ref={buttonRef}
                type="button"
                className={styles.actionButton}
                title="Actions"
                onClick={onToggle}
            >
                ⋮
            </button>

            {isOpen && (
                <div
                    ref={menuRef}
                    className={`${styles.actionMenu} ${menuPosition.openUpward
                        ? styles.actionMenuUp
                        : ""
                        }`}
                    style={{
                        top: `${menuPosition.top}px`,
                        left: `${menuPosition.left}px`,
                    }}
                >
                    {/* VIEW PROFILE */}

                    <button
                        type="button"
                        onClick={onView}
                    >
                        View Profile
                    </button>

                    {/* VIEW SUBJECTS */}

                    {user.role === "student" && (
                        <button
                            type="button"
                            onClick={onViewSubjects}
                        >
                            View Subjects
                        </button>
                    )}

                    {canResendVerification && (
                        <button type="button" onClick={onResendVerification}>
                            Resend verification email
                        </button>
                    )}

                    {/* MANAGEMENT ACTIONS */}

                    {canManage && (
                        <>
                            <button
                                type="button"
                                onClick={onEdit}
                            >
                                Edit User
                            </button>

                            {user.id !== currentUser.id && (
                                <button type="button" onClick={onToggleStatus}>
                                    {user.isActive ? "Deactivate" : "Activate"}
                                </button>
                            )}

                            {/* <button
                                type="button"
                                onClick={onToggleStatus}
                            >
                                {user.isActive
                                    ? "Deactivate"
                                    : "Activate"}
                            </button> */}

                            {currentUser.role ===
                                "super_admin" && (
                                    <button
                                        type="button"
                                        className={
                                            styles.deleteAction
                                        }
                                        onClick={onDelete}
                                    >
                                        Delete User
                                    </button>
                                )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

export default UserActions;

