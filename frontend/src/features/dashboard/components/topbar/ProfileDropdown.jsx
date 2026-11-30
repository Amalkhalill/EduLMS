import { useState, useRef, useEffect } from "react";

import {
  FaUser,
  FaCog,
  FaLock,
  FaQuestionCircle,
  FaSignOutAlt,
  FaChevronDown,
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";
import styles from "./ProfileDropdown.module.css";

import { useAuth } from "../../../auth/context/AuthContext";

export default function ProfileDropdown() {
  const [open, setOpen] = useState(false);

  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const { logout, user } = useAuth();

  const userInitial =
    user?.firstName?.charAt(0).toUpperCase() || "U";

  // Close dropdown when clicking outside it.
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // Logout ke baad user ko usi portal par bhejo jahan se wo aaya tha.
  // Pehle navigate, phir logout: is tarah ProtectedRoute ka apna
  // "/login" redirect hamare redirect se takrata nahi.
  const handleLogout = async () => {
    const loginPath =
      user?.role === "super_admin"
        ? "/super-admin/login"
        : "/login";

    setOpen(false);
    navigate(loginPath, { replace: true });

    await logout();
  };

  const roleLabel = user?.role
    ?.replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <div className={styles.userContainer} ref={dropdownRef}>
      {/* Profile button */}
      <button
        type="button"
        className={styles.profileButton}
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open profile menu"
        aria-expanded={open}
        aria-haspopup="true"
      >
        <span className={styles.avatar}>{userInitial}</span>

        <span className={styles.userDetails}>
          <span className={styles.userName}>
            {user?.firstName || "User"}
          </span>

          <span className={styles.userRole}>
            {roleLabel || "User"}
          </span>
        </span>

        <FaChevronDown
          className={`${styles.chevron} ${
            open ? styles.chevronOpen : ""
          }`}
        />
      </button>

      {/* Dropdown menu */}
      {open && (
        <div className={styles.dropdown}>
          {/* Profile header */}
          <div className={styles.profileHeader}>
            <div className={styles.profileAvatar}>
              {userInitial}
            </div>

            <div className={styles.profileInfo}>
              <h4>
                {user?.firstName} {user?.lastName}
              </h4>

              <p>{roleLabel || "User"}</p>
            </div>
          </div>

          <div className={styles.divider} />

          {/* Menu items */}
          <div className={styles.menu}>
            <button
              type="button"
              className={styles.dropdownItem}
              onClick={() => {
                setOpen(false);
                navigate("/profile-settings");
              }}
            >
              <FaUser />
              <span>My Profile</span>
            </button>

            <button
              type="button"
              className={styles.dropdownItem}
              onClick={() => setOpen(false)}
            >
              <FaCog />
              <span>Account Settings</span>
            </button>

            <button
              type="button"
              className={styles.dropdownItem}
              onClick={() => setOpen(false)}
            >
              <FaLock />
              <span>Change Password</span>
            </button>

            <button
              type="button"
              className={styles.dropdownItem}
              onClick={() => setOpen(false)}
            >
              <FaQuestionCircle />
              <span>Help &amp; Support</span>
            </button>
          </div>

          <div className={styles.divider} />

          {/* Logout */}
          <button
            type="button"
            className={`${styles.dropdownItem} ${styles.logout}`}
            onClick={handleLogout}
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}
// import { useState, useRef, useEffect } from "react";

// import {
//   FaUser,
//   FaCog,
//   FaLock,
//   FaQuestionCircle,
//   FaSignOutAlt,
//   FaChevronDown,
// } from "react-icons/fa";

// import { useNavigate } from "react-router-dom";
// import styles from "./ProfileDropdown.module.css";

// import { useAuth } from "../../../auth/context/AuthContext";

// export default function ProfileDropdown() {
//   const [open, setOpen] = useState(false);

//   const dropdownRef = useRef(null);
//   const navigate = useNavigate();

//   const { logout, user } = useAuth();

//   const userInitial =
//     user?.firstName?.charAt(0).toUpperCase() || "U";

//   // Close dropdown when clicking outside it.
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (
//         dropdownRef.current &&
//         !dropdownRef.current.contains(event.target)
//       ) {
//         setOpen(false);
//       }
//     };

//     document.addEventListener("mousedown", handleClickOutside);

//     return () => {
//       document.removeEventListener(
//         "mousedown",
//         handleClickOutside
//       );
//     };
//   }, []);

//   // Preserve existing logout behavior.
//   const handleLogout = async () => {
//     await logout();
//     navigate("/login");
//   };

//   const roleLabel = user?.role
//     ?.replace(/_/g, " ")
//     .replace(/\b\w/g, (char) => char.toUpperCase());

//   return (
//     <div className={styles.userContainer} ref={dropdownRef}>
//       {/* Profile button */}
//       <button
//         type="button"
//         className={styles.profileButton}
//         onClick={() => setOpen((prev) => !prev)}
//         aria-label="Open profile menu"
//         aria-expanded={open}
//         aria-haspopup="true"
//       >
//         <span className={styles.avatar}>{userInitial}</span>

//         <span className={styles.userDetails}>
//           <span className={styles.userName}>
//             {user?.firstName || "User"}
//           </span>

//           <span className={styles.userRole}>
//             {roleLabel || "User"}
//           </span>
//         </span>

//         <FaChevronDown
//           className={`${styles.chevron} ${
//             open ? styles.chevronOpen : ""
//           }`}
//         />
//       </button>

//       {/* Dropdown menu */}
//       {open && (
//         <div className={styles.dropdown}>
//           {/* Profile header */}
//           <div className={styles.profileHeader}>
//             <div className={styles.profileAvatar}>
//               {userInitial}
//             </div>

//             <div className={styles.profileInfo}>
//               <h4>
//                 {user?.firstName} {user?.lastName}
//               </h4>

//               <p>{roleLabel || "User"}</p>
//             </div>
//           </div>

//           <div className={styles.divider} />

//           {/* Menu items */}
//           <div className={styles.menu}>
//             <button
//               type="button"
//               className={styles.dropdownItem}
//               onClick={() => {
//                 setOpen(false);
//                 navigate("/profile-settings");
//               }}
//             >
//               <FaUser />
//               <span>My Profile</span>
//             </button>

//             <button
//               type="button"
//               className={styles.dropdownItem}
//               onClick={() => setOpen(false)}
//             >
//               <FaCog />
//               <span>Account Settings</span>
//             </button>

//             <button
//               type="button"
//               className={styles.dropdownItem}
//               onClick={() => setOpen(false)}
//             >
//               <FaLock />
//               <span>Change Password</span>
//             </button>

//             <button
//               type="button"
//               className={styles.dropdownItem}
//               onClick={() => setOpen(false)}
//             >
//               <FaQuestionCircle />
//               <span>Help &amp; Support</span>
//             </button>
//           </div>

//           <div className={styles.divider} />

//           {/* Logout */}
//           <button
//             type="button"
//             className={`${styles.dropdownItem} ${styles.logout}`}
//             onClick={handleLogout}
//           >
//             <FaSignOutAlt />
//             <span>Logout</span>
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }


// import { useState, useRef, useEffect } from "react";

// import {
//   FaUser,
//   FaCog,
//   FaLock,
//   FaQuestionCircle,
//   FaSignOutAlt,
//   FaChevronDown,
// } from "react-icons/fa";

// import styles from "./ProfileDropdown.module.css";

// import { useNavigate } from "react-router-dom";
// import { useAuth } from "../../../auth/context/AuthContext";

// export default function ProfileDropdown() {
//   const [open, setOpen] = useState(false);

//   const dropdownRef = useRef(null);

//   const navigate = useNavigate();

//   const { logout, user } = useAuth();

//   const userInitial =
//     user?.firstName?.charAt(0).toUpperCase() || "U";


//   /* ============================================
//      CLOSE WHEN CLICKING OUTSIDE
//   ============================================ */

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (
//         dropdownRef.current &&
//         !dropdownRef.current.contains(event.target)
//       ) {
//         setOpen(false);
//       }
//     };

//     document.addEventListener("mousedown", handleClickOutside);

//     return () => {
//       document.removeEventListener(
//         "mousedown",
//         handleClickOutside
//       );
//     };
//   }, []);


//   /* ============================================
//      LOGOUT
//   ============================================ */

//   const handleLogout = async () => {
//     await logout();

//     navigate("/login");
//   };


//   /* ============================================
//      ROLE LABEL
//   ============================================ */

//   const roleLabel = user?.role
//     ?.replace(/_/g, " ")
//     .replace(/\b\w/g, (char) => char.toUpperCase());


//   return (
//     <div
//       className={styles.userContainer}
//       ref={dropdownRef}
//     >

//       {/* ========================================
//           PROFILE BUTTON
//       ======================================== */}

//       <button
//         type="button"
//         className={styles.profileButton}
//         onClick={() => setOpen((prev) => !prev)}
//         aria-label="Open profile menu"
//         aria-expanded={open}
//       >

//         <span className={styles.avatar}>
//           {userInitial}
//         </span>

//         <span className={styles.userDetails}>

//           <span className={styles.userName}>
//             {user?.firstName || "User"}
//           </span>

//           <span className={styles.userRole}>
//             {roleLabel || "User"}
//           </span>

//         </span>

//         <FaChevronDown
//           className={`${styles.chevron} ${
//             open ? styles.chevronOpen : ""
//           }`}
//         />

//       </button>


//       {/* ========================================
//           DROPDOWN
//       ======================================== */}

//       {open && (
//         <div className={styles.dropdown}>

//           {/* PROFILE HEADER */}

//           <div className={styles.profileHeader}>

//             <div className={styles.profileAvatar}>
//               {userInitial}
//             </div>

//             <div className={styles.profileInfo}>

//               <h4>
//                 {user?.firstName} {user?.lastName}
//               </h4>

//               <p>
//                 {roleLabel || "User"}
//               </p>

//             </div>

//           </div>


//           <div className={styles.divider}></div>


//           {/* MENU ITEMS */}

//           <div className={styles.menu}>

//             <button
//               type="button"
//               className={styles.dropdownItem}
//               onClick={() => navigate('/profile-settings')}
//             >
//               <FaUser />

//               <span>
//                 My Profile
//               </span>
//             </button>


//             <button
//               type="button"
//               className={styles.dropdownItem}
//             >
//               <FaCog />

//               <span>
//                 Account Settings
//               </span>
//             </button>


//             <button
//               type="button"
//               className={styles.dropdownItem}
//             >
//               <FaLock />

//               <span>
//                 Change Password
//               </span>
//             </button>


//             <button
//               type="button"
//               className={styles.dropdownItem}
//             >
//               <FaQuestionCircle />

//               <span>
//                 Help & Support
//               </span>
//             </button>

//           </div>


//           <div className={styles.divider}></div>


//           {/* LOGOUT */}

//           <button
//             type="button"
//             className={`${styles.dropdownItem} ${styles.logout}`}
//             onClick={handleLogout}
//           >
//             <FaSignOutAlt />

//             <span>
//               Logout
//             </span>
//           </button>

//         </div>
//       )}

//     </div>
//   );
// }
