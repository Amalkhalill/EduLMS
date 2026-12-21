import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";

import useClasses from "../hooks/useClasses";
import useClass from "../hooks/useClass";
import { getUsers } from "../../../api/userApi";

import Loader from "../../../components/common/Loader";

import styles from "./AssignTeacher.module.css";

function AssignTeacher() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    classRecord,
    loading: classLoading,
    error: classError,
  } = useClass(id);

  const { assign, classes, loading: classesLoading } = useClasses();

  // Active verified teachers of THIS class's school
  const teachersQuery = useQuery({
    queryKey: ["users", "teacher-options", classRecord?.schoolId],
    queryFn: () =>
      getUsers({
        page: 1,
        limit: 100,
        role: "teacher",
        status: "active",
        schoolId: classRecord.schoolId,
      }),
    enabled: Boolean(classRecord?.schoolId),
  });

  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [assigning, setAssigning] = useState(false);

  const teachers = useMemo(
    () => (teachersQuery.data?.data || []).filter((item) => item.isVerified),
    [teachersQuery.data]
  );

  // teacherId -> the other active class he is already class teacher of
  const busyByTeacher = useMemo(() => {
    const map = new Map();

    classes.forEach((item) => {
      if (
        item.status === "active" &&
        item.teacherId &&
        String(item.id) !== String(id)
      ) {
        map.set(String(item.teacherId), item);
      }
    });

    return map;
  }, [classes, id]);

  const availableCount = teachers.filter(
    (teacher) => !busyByTeacher.has(String(teacher.id))
  ).length;

  useEffect(() => {
    if (classRecord) setSelectedTeacher(classRecord.teacherId || "");
  }, [classRecord]);

  const handleAssign = async (event) => {
    event.preventDefault();

    if (!selectedTeacher) {
      toast.error("Please select a teacher.");
      return;
    }

    const busy = busyByTeacher.get(String(selectedTeacher));

    if (busy) {
      toast.error(
        `This teacher is already the class teacher of "${busy.name}" (${busy.code}).`
      );
      return;
    }

    try {
      setAssigning(true);

      await assign(id, selectedTeacher);

      toast.success("Teacher assigned successfully.");

      navigate("/dashboard/classes");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to assign teacher."
      );
    } finally {
      setAssigning(false);
    }
  };

  const handleCancel = () => navigate("/dashboard/classes");

  if (classLoading || classesLoading || teachersQuery.isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.stateCard}>
          <Loader />
        </div>
      </div>
    );
  }

  const loadError =
    classError ||
    (teachersQuery.isError
      ? teachersQuery.error.response?.data?.message ||
        "Failed to load teachers."
      : null);

  if (loadError || !classRecord) {
    return (
      <div className={styles.page}>
        <div className={styles.errorCard}>
          <h2>Unable to load class</h2>

          <p>{loadError || "The requested class could not be found."}</p>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={handleCancel}
          >
            ← Back to Classes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button
          type="button"
          className={styles.backButton}
          onClick={handleCancel}
        >
          ← Back to Classes
        </button>

        <h1 className={styles.title}>Assign Class Teacher</h1>

        <p className={styles.subtitle}>
          The class teacher is the overall in-charge of this class. A teacher
          can be the class teacher of only one active class. Subject teachers
          are assigned separately from "Assign Subject".
        </p>
      </div>

      <div className={styles.card}>
        <div className={styles.classInfo}>
          <span className={styles.infoLabel}>Class</span>

          <h2 className={styles.className}>{classRecord.name}</h2>

          <span className={styles.classCode}>Code: {classRecord.code}</span>
        </div>

        <form className={styles.form} onSubmit={handleAssign}>
          <div className={styles.field}>
            <label htmlFor="teacher" className={styles.label}>
              Teacher
            </label>

            <select
              id="teacher"
              className={styles.select}
              value={selectedTeacher}
              onChange={(event) => setSelectedTeacher(event.target.value)}
              disabled={assigning}
            >
              <option value="">Select Teacher</option>

              {teachers.map((teacher) => {
                const busy = busyByTeacher.get(String(teacher.id));

                return (
                  <option
                    key={teacher.id}
                    value={teacher.id}
                    disabled={Boolean(busy)}
                  >
                    {teacher.firstName} {teacher.lastName}
                    {busy
                      ? ` (class teacher of ${busy.name} - ${busy.code})`
                      : ""}
                  </option>
                );
              })}
            </select>

            {teachers.length === 0 && (
              <p className={styles.helperText}>
                No active and verified teachers are available.
              </p>
            )}

            {teachers.length > 0 && availableCount === 0 && (
              <p className={styles.helperText}>
                Every teacher is already a class teacher of another class.
                Remove one of them from their class first.
              </p>
            )}
          </div>

          <div className={styles.actions}>
            <button
              type="submit"
              className={styles.primaryButton}
              disabled={assigning || availableCount === 0}
            >
              {assigning ? "Assigning..." : "Assign Teacher"}
            </button>

            <button
              type="button"
              className={styles.secondaryButton}
              onClick={handleCancel}
              disabled={assigning}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AssignTeacher;


// import { useEffect, useState } from "react";
// import {
//   useNavigate,
//   useParams,
// } from "react-router-dom";
// import { toast } from "react-toastify";

// import useClasses from "../hooks/useClasses";
// import useClass from "../hooks/useClass";
// import useUsers from "../../users/hook/useUsers";

// import Loader from "../../../components/common/Loader";

// import styles from "./AssignTeacher.module.css";

// function AssignTeacher() {
//   const { id } = useParams();
//   const navigate = useNavigate();

//   // ============================================
//   // GET SINGLE CLASS
//   // ============================================

//   const {
//     classRecord,
//     loading: classLoading,
//     error: classError,
//   } = useClass(id);

//   // ============================================
//   // GET USERS
//   // ============================================

//   const {
//     users,
//     loading: usersLoading,
//     error: usersError,
//   } = useUsers();

//   // ============================================
//   // ASSIGN TEACHER
//   // ============================================

//   const { assign } = useClasses();

//   // ============================================
//   // FORM STATE
//   // ============================================

//   const [selectedTeacher, setSelectedTeacher] =
//     useState("");

//   const [assigning, setAssigning] =
//     useState(false);

//   // ============================================
//   // FILTER TEACHERS
//   // ============================================

//    const teachers = users.filter(
//     (candidate) =>
//       candidate.role === "teacher" &&
//       candidate.isActive === true &&
//       candidate.isVerified === true &&
//       String(candidate.schoolId) === String(classRecord?.schoolId)
//   );

//   // ============================================
//   // SET CURRENT TEACHER
//   // ============================================

//   useEffect(() => {
//     if (classRecord) {
//       setSelectedTeacher(
//         classRecord.teacherId || ""
//       );
//     }
//   }, [classRecord]);

//   // ============================================
//   // ASSIGN TEACHER
//   // ============================================

//   const handleAssign = async (event) => {
//     event.preventDefault();

//     if (!selectedTeacher) {
//       toast.error("Please select a teacher.");
//       return;
//     }

//     try {
//       setAssigning(true);

//       await assign(id, selectedTeacher);

//       toast.success(
//         "Teacher assigned successfully."
//       );

//       navigate("/dashboard/classes");
//     } catch (error) {
//       toast.error(
//         error.response?.data?.message ||
//           "Failed to assign teacher."
//       );
//     } finally {
//       setAssigning(false);
//     }
//   };

//   // ============================================
//   // CANCEL
//   // ============================================

//   const handleCancel = () => {
//     navigate("/dashboard/classes");
//   };

//   // ============================================
//   // LOADING
//   // ============================================

//   if (classLoading || usersLoading) {
//     return (
//       <div className={styles.page}>
//         <div className={styles.stateCard}>
//           <Loader />
//         </div>
//       </div>
//     );
//   }

//   // ============================================
//   // ERROR
//   // ============================================

//   if (
//     classError ||
//     usersError ||
//     !classRecord
//   ) {
//     return (
//       <div className={styles.page}>
//         <div className={styles.errorCard}>
//           <h2>
//             Unable to load class
//           </h2>

//           <p>
//             {classError ||
//               usersError ||
//               "The requested class could not be found."}
//           </p>

//           <button
//             type="button"
//             className={styles.secondaryButton}
//             onClick={handleCancel}
//           >
//             ← Back to Classes
//           </button>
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
//           HEADER
//       ======================================== */}

//       <div className={styles.header}>
//         <button
//           type="button"
//           className={styles.backButton}
//           onClick={handleCancel}
//         >
//           ← Back to Classes
//         </button>

//         <h1 className={styles.title}>
//          Assign Class Teacher
//         </h1>

//         <p className={styles.subtitle}>
//           The class teacher is the overall in-charge of this class. Subject teachers are assigned separately from "Assign Subject".
//         </p>
//       </div>

//       {/* ========================================
//           ASSIGN CARD
//       ======================================== */}

//       <div className={styles.card}>

//         <div className={styles.classInfo}>
//           <span className={styles.infoLabel}>
//             Class
//           </span>

//           <h2 className={styles.className}>
//             {classRecord.name}
//           </h2>

//           <span className={styles.classCode}>
//             Code: {classRecord.code}
//           </span>
//         </div>

//         <form
//           className={styles.form}
//           onSubmit={handleAssign}
//         >
//           <div className={styles.field}>

//             <label
//               htmlFor="teacher"
//               className={styles.label}
//             >
//               Teacher
//             </label>

//             <select
//               id="teacher"
//               className={styles.select}
//               value={selectedTeacher}
//               onChange={(event) =>
//                 setSelectedTeacher(
//                   event.target.value
//                 )
//               }
//               disabled={assigning}
//             >
//               <option value="">
//                 Select Teacher
//               </option>

//               {teachers.map((teacher) => (
//                 <option
//                   key={teacher.id}
//                   value={teacher.id}
//                 >
//                   {teacher.firstName}{" "}
//                   {teacher.lastName}
//                 </option>
//               ))}
//             </select>

//             {teachers.length === 0 && (
//               <p className={styles.helperText}>
//                 No active and verified teachers
//                 are available.
//               </p>
//             )}

//           </div>

//           <div className={styles.actions}>

//             <button
//               type="submit"
//               className={styles.primaryButton}
//               disabled={
//                 assigning ||
//                 teachers.length === 0
//               }
//             >
//               {assigning
//                 ? "Assigning..."
//                 : "Assign Teacher"}
//             </button>

//             <button
//               type="button"
//               className={styles.secondaryButton}
//               onClick={handleCancel}
//               disabled={assigning}
//             >
//               Cancel
//             </button>

//           </div>
//         </form>

//       </div>
//     </div>
//   );
// }

// export default AssignTeacher;