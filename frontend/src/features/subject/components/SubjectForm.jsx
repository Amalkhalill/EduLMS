import { useEffect, useState } from "react";

import { useAuth } from "../../auth/context/AuthContext";

import styles from "./SubjectForm.module.css";

function SubjectForm({
subject,
schools = [],
loadingSchools = false,
onSubmit,
onCancel,
}) {
const { user } = useAuth();

const [formData, setFormData] = useState({
name: "",
code: "",
description: "",
schoolId: "",
});

const [submitting, setSubmitting] =
useState(false);

// ============================================
// SET FORM DATA
// ============================================

useEffect(() => {
if (subject) {
setFormData({
name: subject.name || "",
code: subject.code || "",
description:
subject.description || "",
schoolId:
subject.schoolId || "",
});
} else {
setFormData({
name: "",
code: "",
description: "",
schoolId: "",
});
}
}, [subject]);

// ============================================
// HANDLE INPUT CHANGE
// ============================================

const handleChange = (event) => {
const { name, value } = event.target;


setFormData((previous) => ({
  ...previous,
  [name]: value,
}));


};

// ============================================
// HANDLE SUBMIT
// ============================================

const handleSubmit = async (event) => {
event.preventDefault();


try {
  setSubmitting(true);

  /*
   * Super Admin → schoolId required
   * Admin → backend gets schoolId from req.user
   */

  const payload = {
    name: formData.name,
    code: formData.code,
    description: formData.description,
  };

  if (user?.role === "super_admin") {
    payload.schoolId =
      formData.schoolId;
  }

  await onSubmit(payload);
} finally {
  setSubmitting(false);
}


};

return ( <form
   className={styles.form}
   onSubmit={handleSubmit}
 >
{/* ========================================
SCHOOL
======================================== */}


  {user?.role === "super_admin" && (
    <div className={styles.field}>
      <label className={styles.label}>
        School
      </label>

      <select
        className={styles.input}
        name="schoolId"
        value={formData.schoolId}
        onChange={handleChange}
        required
        disabled={
          submitting || loadingSchools
        }
      >
        <option value="">
          {loadingSchools
            ? "Loading schools..."
            : "Select School"}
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
    </div>
  )}

  {/* ========================================
      SUBJECT NAME
  ======================================== */}

  <div className={styles.field}>
    <label className={styles.label}>
      Subject Name
    </label>

    <input
      className={styles.input}
      type="text"
      name="name"
      value={formData.name}
      onChange={handleChange}
      placeholder="Enter subject name"
      required
      disabled={submitting}
    />
  </div>

  {/* ========================================
      SUBJECT CODE
  ======================================== */}

  <div className={styles.field}>
    <label className={styles.label}>
      Subject Code
    </label>

    <input
      className={styles.input}
      type="text"
      name="code"
      value={formData.code}
      onChange={handleChange}
      placeholder="Enter subject code"
      required
      disabled={submitting}
    />
  </div>

  {/* ========================================
      DESCRIPTION
  ======================================== */}

  <div className={styles.field}>
    <label className={styles.label}>
      Description
    </label>

    <textarea
      className={styles.textarea}
      name="description"
      value={formData.description}
      onChange={handleChange}
      placeholder="Enter subject description"
      rows="4"
      disabled={submitting}
    />
  </div>

  {/* ========================================
      ACTIONS
  ======================================== */}

  <div className={styles.actions}>
    <button
      className={`${styles.button} ${styles.submitButton}`}
      type="submit"
      disabled={
        submitting || loadingSchools
      }
    >
      {submitting
        ? "Saving..."
        : subject
        ? "Update Subject"
        : "Create Subject"}
    </button>

    {subject && (
      <button
        className={`${styles.button} ${styles.cancelButton}`}
        type="button"
        onClick={onCancel}
        disabled={submitting}
      >
        Cancel
      </button>
    )}
  </div>
</form>


);
}

export default SubjectForm;

// import { useEffect, useState } from "react";

// import { useAuth } from "../../auth/context/AuthContext";
// import { getSchools } from "../../../api/schoolApi";

// import styles from "./SubjectForm.module.css";

// function SubjectForm({
//   subject,
//   schools=[],
//   loadingSchools,
//   onSubmit,
//   onCancel,
// }) {
//   const { user } = useAuth();

//   const [formData, setFormData] = useState({
//     name: "",
//     code: "",
//     description: "",
//     schoolId: "",
//   });

//   const [submitting, setSubmitting] =
//     useState(false);

//   // ============================================
//   // SET FORM DATA
//   // ============================================

//   useEffect(() => {
//     if (subject) {
//       setFormData({
//         name: subject.name || "",
//         code: subject.code || "",
//         description: subject.description || "",
//         schoolId: subject.schoolId || "",
//       });
//     } else {
//       setFormData({
//         name: "",
//         code: "",
//         description: "",
//         schoolId: "",
//       });
//     }
//   }, [subject]);

//   // ============================================
//   // HANDLE INPUT CHANGE
//   // ============================================

//   const handleChange = (event) => {
//     const { name, value } = event.target;

//     setFormData((previous) => ({
//       ...previous,
//       [name]: value,
//     }));
//   };

//   // ============================================
//   // HANDLE SUBMIT
//   // ============================================

//   const handleSubmit = async (event) => {
//     event.preventDefault();

//     try {
//       setSubmitting(true);

//       /*
//        * Super Admin → schoolId required
//        * Admin → backend gets schoolId from req.user
//        */

//       const payload = {
//         name: formData.name,
//         code: formData.code,
//         description: formData.description,
//       };

//       if (user?.role === "super_admin") {
//         payload.schoolId = formData.schoolId;
//       }

//       await onSubmit(payload);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <form
//       className={styles.form}
//       onSubmit={handleSubmit}
//     >
//       {/* ========================================
//           SCHOOL
//       ======================================== */}

//       {user?.role === "super_admin" && (
//         <div className={styles.field}>
//           <label className={styles.label}>
//             School
//           </label>

//           <select
//             className={styles.input}
//             name="schoolId"
//             value={formData.schoolId}
//             onChange={handleChange}
//             required
//             disabled={
//               submitting || loadingSchools
//             }
//           >
//             <option value="">
//               {loadingSchools
//                 ? "Loading schools..."
//                 : "Select School"}
//             </option>

//             {schools.map((school) => (
//               <option
//                 key={school.id}
//                 value={school.id}
//               >
//                 {school.name}
//               </option>
//             ))}
//           </select>
//         </div>
//       )}

//       {/* ========================================
//           SUBJECT NAME
//       ======================================== */}

//       <div className={styles.field}>
//         <label className={styles.label}>
//           Subject Name
//         </label>

//         <input
//           className={styles.input}
//           type="text"
//           name="name"
//           value={formData.name}
//           onChange={handleChange}
//           placeholder="Enter subject name"
//           required
//           disabled={submitting}
//         />
//       </div>

//       {/* ========================================
//           SUBJECT CODE
//       ======================================== */}

//       <div className={styles.field}>
//         <label className={styles.label}>
//           Subject Code
//         </label>

//         <input
//           className={styles.input}
//           type="text"
//           name="code"
//           value={formData.code}
//           onChange={handleChange}
//           placeholder="Enter subject code"
//           required
//           disabled={submitting}
//         />
//       </div>

//       {/* ========================================
//           DESCRIPTION
//       ======================================== */}

//       <div className={styles.field}>
//         <label className={styles.label}>
//           Description
//         </label>

//         <textarea
//           className={styles.textarea}
//           name="description"
//           value={formData.description}
//           onChange={handleChange}
//           placeholder="Enter subject description"
//           rows="4"
//           disabled={submitting}
//         />
//       </div>

//       {/* ========================================
//           ACTIONS
//       ======================================== */}

//       <div className={styles.actions}>
//         <button
//           className={`${styles.button} ${styles.submitButton}`}
//           type="submit"
//           disabled={
//             submitting || loadingSchools
//           }
//         >
//           {submitting
//             ? "Saving..."
//             : subject
//             ? "Update Subject"
//             : "Create Subject"}
//         </button>

//         {subject && (
//           <button
//             className={`${styles.button} ${styles.cancelButton}`}
//             type="button"
//             onClick={onCancel}
//             disabled={submitting}
//           >
//             Cancel
//           </button>
//         )}
//       </div>
//     </form>
//   );
// }

// export default SubjectForm;

