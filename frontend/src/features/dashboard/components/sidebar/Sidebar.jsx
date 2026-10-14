
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import styles from "./Sidebar.module.css";

import {
  MdMenuBook,
  MdDashboard,
  MdSchool,
  MdPayments,
  MdPeople,
  MdSettings,
  MdHistory,
  MdGroups,
  MdClass,
  MdCalendarMonth,
  MdFactCheck,
  MdCampaign,
  MdAssessment,
  MdAssignment,
  MdClose,
  MdChevronLeft,
  MdChevronRight,
  MdExpandMore,
} from "react-icons/md";


/* ============================================
   ICON MAP
============================================ */

const iconMap = {
  dashboard: MdDashboard,
  school: MdSchool,
  subjects: MdMenuBook,
  classSubjects: MdMenuBook,
  billing: MdPayments,
  users: MdPeople,
  settings: MdSettings,
  logs: MdHistory,

  students: MdGroups,
  teachers: MdPeople,
  classes: MdClass,
  timetable: MdCalendarMonth,
  attendance: MdFactCheck,
  fees: MdPayments,
  reports: MdAssessment,
  announcement: MdCampaign,
  assignments: MdAssignment,
};


/* ============================================
   SIDEBAR
============================================ */

function Sidebar({
  menu,
  role,
  isOpen,
  isCollapsed,
  onClose,
  onToggleCollapse,
}) {
  const location = useLocation();

  /*
    openMenus:
    Controls which submenu is currently open.

    selectedMenu:
    Controls which submenu parent should visually
    look active/blue.
  */

  const [openMenus, setOpenMenus] = useState({});
  const [selectedMenu, setSelectedMenu] = useState(null);


  /* ============================================
     CHECK ACTIVE CHILD
  ============================================ */

  const isChildActive = (item) => {
    if (!item.children) return false;

    return item.children.some(
      (child) => location.pathname === child.path
    );
  };


  /* ============================================
     SYNC SUBMENU WITH CURRENT ROUTE
  ============================================ */

  useEffect(() => {
    const activeParent = menu.find((item) =>
      isChildActive(item)
    );

    if (activeParent) {
      /*
        We are currently on a submenu route.

        Example:
        /dashboard/subjects
        /dashboard/class-subjects

        Therefore Subjects parent must remain
        selected and submenu must remain open.
      */

      setSelectedMenu(activeParent.id);

      setOpenMenus({
        [activeParent.id]: true,
      });
    } else {
      /*
        We are on a normal main-menu route.

        Therefore no submenu parent should remain
        selected/open.
      */

      setSelectedMenu(null);
      setOpenMenus({});
    }
  }, [location.pathname, menu]);


  /* ============================================
     SUBMENU PARENT CLICK
  ============================================ */

  const handleSubmenuToggle = (id) => {
    setOpenMenus((prev) => {
      const isCurrentlyOpen = Boolean(prev[id]);

      /*
        If already open:
        close it and remove its selected state.
      */

      if (isCurrentlyOpen) {
        setSelectedMenu(null);

        return {};
      }

      /*
        If opening this submenu:
        close any other submenu and select this one.
      */

      setSelectedMenu(id);

      return {
        [id]: true,
      };
    });
  };


  /* ============================================
     NORMAL MAIN MENU CLICK
  ============================================ */

  const handleNormalMenuClick = () => {
    /*
      When user selects any normal menu:

      Subjects becomes white.
      Subjects submenu closes.
      Selected parent is cleared.
    */

    setSelectedMenu(null);
    setOpenMenus({});

    onClose();
  };


  /* ============================================
     SUBMENU CHILD CLICK
  ============================================ */

  const handleSubmenuChildClick = (parentId) => {
    /*
      Keep the parent selected when a child is clicked.

      Example:

      Subjects
        ├── Subjects
        └── Class Subjects

      If either child is selected,
      Subjects parent remains blue.
    */

    setSelectedMenu(parentId);

    setOpenMenus({
      [parentId]: true,
    });

    onClose();
  };


  return (
    <>
      {/* ========================================
          MOBILE OVERLAY
      ======================================== */}

      {isOpen && (
        <div
          className={styles.overlay}
          onClick={onClose}
        />
      )}


      <aside
        className={`${styles.sidebar} ${
          isOpen ? styles.sidebarOpen : ""
        } ${
          isCollapsed ? styles.sidebarCollapsed : ""
        }`}
      >

        {/* ========================================
            LOGO / BRAND
        ======================================== */}

        <div className={styles.sidebarLogo}>

          <div className={styles.brandContent}>

            <h2>EduSphere</h2>

            <p>{role}</p>

          </div>


          {/* ======================================
              DESKTOP COLLAPSE BUTTON
          ====================================== */}

          <button
            type="button"
            className={styles.collapseButton}
            onClick={onToggleCollapse}
            aria-label={
              isCollapsed
                ? "Expand navigation"
                : "Collapse navigation"
            }
          >
            {isCollapsed ? (
              <MdChevronRight />
            ) : (
              <MdChevronLeft />
            )}
          </button>


          {/* ======================================
              MOBILE CLOSE BUTTON
          ====================================== */}

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close navigation"
          >
            <MdClose />
          </button>

        </div>


        {/* ========================================
            NAVIGATION
        ======================================== */}

        <nav className={styles.sidebarMenu}>

          {menu.map((item) => {

            const Icon = iconMap[item.icon];


            /* ======================================
               SUBMENU ITEM
            ====================================== */

            if (item.children) {

              const isOpenMenu =
                Boolean(openMenus[item.id]);

              const hasActiveChild =
                isChildActive(item);

              /*
                Parent is blue when:

                1. User manually selected/opened it

                OR

                2. One of its children is currently
                   the active route.
              */

              const isParentActive =
                selectedMenu === item.id ||
                hasActiveChild;


              return (
                <div
                  key={item.id}
                  className={styles.menuGroup}
                >

                  {/* ==================================
                      PARENT BUTTON
                  ================================== */}

                  <button
                    type="button"
                    className={`${styles.sidebarLink} ${
                      isParentActive
                        ? styles.parentActive
                        : ""
                    }`}
                    onClick={() =>
                      handleSubmenuToggle(item.id)
                    }
                    title={
                      isCollapsed
                        ? item.title
                        : undefined
                    }
                  >

                    {Icon && (
                      <Icon
                        className={styles.sidebarIcon}
                      />
                    )}

                    <span
                      className={styles.sidebarTitle}
                    >
                      {item.title}
                    </span>


                    {!isCollapsed && (
                      <MdExpandMore
                        className={`${styles.submenuArrow} ${
                          isOpenMenu
                            ? styles.submenuArrowOpen
                            : ""
                        }`}
                      />
                    )}

                  </button>


                  {/* ==================================
                      CHILDREN
                  ================================== */}

                  {!isCollapsed && isOpenMenu && (
                    <div
                      className={styles.submenu}
                    >

                      {item.children.map(
                        (child) => {

                          const ChildIcon =
                            iconMap[child.icon];

                          return (
                            <NavLink
                              key={child.id}
                              to={child.path}
                              onClick={() =>
                                handleSubmenuChildClick(
                                  item.id
                                )
                              }
                              className={({ isActive }) =>
                                isActive
                                  ? `${styles.submenuLink} ${styles.submenuActive}`
                                  : styles.submenuLink
                              }
                            >

                              {ChildIcon && (
                                <ChildIcon
                                  className={
                                    styles.submenuIcon
                                  }
                                />
                              )}

                              <span>
                                {child.title}
                              </span>

                            </NavLink>
                          );
                        }
                      )}

                    </div>
                  )}

                </div>
              );
            }


            /* ======================================
               NORMAL MENU ITEM
            ====================================== */

            return (
              <NavLink
                key={item.id}
                to={item.path}
                onClick={handleNormalMenuClick}
                end={item.path === "/dashboard"}
                title={
                  isCollapsed
                    ? item.title
                    : undefined
                }
                className={({ isActive }) =>
                  isActive
                    ? `${styles.sidebarLink} ${styles.active}`
                    : styles.sidebarLink
                }
              >

                {Icon && (
                  <Icon
                    className={styles.sidebarIcon}
                  />
                )}

                <span
                  className={styles.sidebarTitle}
                >
                  {item.title}
                </span>

              </NavLink>
            );

          })}

        </nav>

      </aside>
    </>
  );
}

export default Sidebar;


// import { NavLink } from "react-router-dom";

// import styles from "./Sidebar.module.css";

// import {
//   MdMenuBook,
//   MdDashboard,
//   MdSchool,
//   MdPayments,
//   MdPeople,
//   MdSettings,
//   MdHistory,
//   MdGroups,
//   MdClass,
//   MdCalendarMonth,
//   MdFactCheck,
//   MdCampaign,
//   MdAssessment,
//   MdAssignment,
//   MdClose,
//   MdChevronLeft,
//   MdChevronRight,
// } from "react-icons/md";


// /* ============================================
//    ICON MAP
// ============================================ */

// const iconMap = {
//   dashboard: MdDashboard,
//   school: MdSchool,
//   subjects: MdMenuBook,
// classSubjects: MdMenuBook,
//   billing: MdPayments,
//   users: MdPeople,
//   settings: MdSettings,
//   logs: MdHistory,

//   students: MdGroups,
//   teachers: MdPeople,
//   classes: MdClass,
//   timetable: MdCalendarMonth,
//   attendance: MdFactCheck,
//   fees: MdPayments,
//   reports: MdAssessment,
//   announcement: MdCampaign,
//   assignments: MdAssignment,
// };


// /* ============================================
//    SIDEBAR
// ============================================ */

// function Sidebar({
//   menu,
//   role,
//   isOpen,
//   isCollapsed,
//   onClose,
//   onToggleCollapse,
// }) {
//   return (
//     <>
//       {/* ========================================
//           MOBILE OVERLAY
//       ======================================== */}

//       {isOpen && (
//         <div
//           className={styles.overlay}
//           onClick={onClose}
//         />
//       )}


//       <aside
//         className={`${styles.sidebar} ${
//           isOpen ? styles.sidebarOpen : ""
//         } ${
//           isCollapsed ? styles.sidebarCollapsed : ""
//         }`}
//       >

//         {/* ========================================
//             LOGO / BRAND
//         ======================================== */}

//         <div className={styles.sidebarLogo}>

//           <div className={styles.brandContent}>

//             <h2>
//               EduSphere
//             </h2>

//             <p>
//               {role}
//             </p>

//           </div>


//           {/* ========================================
//               DESKTOP COLLAPSE BUTTON
//           ======================================== */}

//           <button
//             type="button"
//             className={styles.collapseButton}
//             onClick={onToggleCollapse}
//             aria-label={
//               isCollapsed
//                 ? "Expand navigation"
//                 : "Collapse navigation"
//             }
//           >
//             {isCollapsed ? (
//               <MdChevronRight />
//             ) : (
//               <MdChevronLeft />
//             )}
//           </button>


//           {/* ========================================
//               MOBILE CLOSE BUTTON
//           ======================================== */}

//           <button
//             type="button"
//             className={styles.closeButton}
//             onClick={onClose}
//             aria-label="Close navigation"
//           >
//             <MdClose />
//           </button>

//         </div>


//         {/* ========================================
//             NAVIGATION
//         ======================================== */}

//         <nav className={styles.sidebarMenu}>

//           {menu.map((item) => {

//             const Icon = iconMap[item.icon];

//             return (
//               <NavLink
//                 key={item.id}
//                 to={item.path}
//                 onClick={onClose}
//                  end={item.path === "/dashboard"}
//                 title={isCollapsed ? item.title : undefined}
//                 className={({ isActive }) =>
//                   isActive
//                     ? `${styles.sidebarLink} ${styles.active}`
//                     : styles.sidebarLink
//                 }
//               >

//                 {Icon && (
//                   <Icon
//                     className={styles.sidebarIcon}
//                   />
//                 )}

//                 <span className={styles.sidebarTitle}>
//                   {item.title}
//                 </span>

//               </NavLink>
//             );
//           })}

//         </nav>

//       </aside>
//     </>
//   );
// }

// export default Sidebar;