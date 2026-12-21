import { useEffect, useState } from "react";
import styles from "./ClassForm.module.css";
import { toast } from "react-toastify";
import { checkLength, firstError } from "../../../utils/validators";

function ClassForm({
  classRecord,
  showSchool = false,
  schools = [],
  loadingSchools = false,
  onSubmit,
  onCancel,
}) {
  const [formData, setFormData] = useState({ name: "", code: "", schoolId: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setFormData({
      name: classRecord?.name || "",
      code: classRecord?.code || "",
      schoolId: "",
    });
  }, [classRecord]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationError = firstError(
      !classRecord && showSchool && !formData.schoolId
        ? "Please select a school."
        : "",
      checkLength(formData.name, "Class name", 1, 100),
      checkLength(formData.code, "Class code", 1, 100)
    );

    if (validationError) {
      toast.error(validationError);
      return;
    }

    const payload = { name: formData.name, code: formData.code };

    if (!classRecord && showSchool) payload.schoolId = formData.schoolId;

    try {
      setSubmitting(true);
      await onSubmit(payload);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {!classRecord && showSchool && (
        <div className={styles.field}>
          <label className={styles.label}>School</label>

          <select
            className={styles.input}
            name="schoolId"
            value={formData.schoolId}
            onChange={handleChange}
            required
            disabled={submitting || loadingSchools}
          >
            <option value="">
              {loadingSchools ? "Loading schools..." : "Select School"}
            </option>

            {schools.map((school) => (
              <option key={school.id} value={school.id}>
                {school.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className={styles.field}>
        <label className={styles.label}>Class Name</label>
        <input
          className={styles.input}
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          maxLength={100}
          required
          disabled={submitting}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Class Code</label>
        <input
          className={styles.input}
          type="text"
          name="code"
          value={formData.code}
          onChange={handleChange}
          maxLength={100}
          required
          disabled={submitting}
        />
      </div>

      <div className={styles.actions}>
        <button
          className={`${styles.button} ${styles.submitButton}`}
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? "Saving..."
            : classRecord
              ? "Update Class"
              : "Create Class"}
        </button>

        {classRecord && (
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

export default ClassForm;



// import { useEffect, useState } from "react";
// import styles from "./ClassForm.module.css";

// function ClassForm({
//   classRecord,
//   onSubmit,
//   onCancel,
// }) {
//   const [formData, setFormData] = useState({
//     name: "",
//     code: "",
//   });

//   const [submitting, setSubmitting] = useState(false);

//   useEffect(() => {
//     if (classRecord) {
//       setFormData({
//         name: classRecord.name || "",
//         code: classRecord.code || "",
//       });
//     } else {
//       setFormData({
//         name: "",
//         code: "",
//       });
//     }
//   }, [classRecord]);

//   const handleChange = (event) => {
//     const { name, value } = event.target;

//     setFormData((previous) => ({
//       ...previous,
//       [name]: value,
//     }));
//   };

//   const handleSubmit = async (event) => {
//     event.preventDefault();

//     try {
//       setSubmitting(true);

//       await onSubmit(formData);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <form
//       className={styles.form}
//       onSubmit={handleSubmit}
//     >
//       {/* <h2 className={styles.title}>
//         {classRecord
//           ? "Edit Class"
//           : "Create Class"}
//       </h2> */}

//       <div className={styles.field}>
//         <label className={styles.label}>
//           Class Name
//         </label>

//         <input
//           className={styles.input}
//           type="text"
//           name="name"
//           value={formData.name}
//           onChange={handleChange}
//           required
//           disabled={submitting}
//         />
//       </div>

//       <div className={styles.field}>
//         <label className={styles.label}>
//           Class Code
//         </label>

//         <input
//           className={styles.input}
//           type="text"
//           name="code"
//           value={formData.code}
//           onChange={handleChange}
//           required
//           disabled={submitting}
//         />
//       </div>

//       <div className={styles.actions}>
//         <button
//           className={`${styles.button} ${styles.submitButton}`}
//           type="submit"
//           disabled={submitting}
//         >
//           {submitting
//             ? "Saving..."
//             : classRecord
//             ? "Update Class"
//             : "Create Class"}
//         </button>

//         {classRecord && (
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

// export default ClassForm;

