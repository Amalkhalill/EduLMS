import { useEffect, useState } from "react";

import useClasses from "../../classes/hooks/useClasses";

import styles from "../pages/Users.module.css";
import { toast } from "react-toastify";
import {
  checkLength,
  checkOptionalLength,
  checkEmail,
  checkPhone,
  firstError,
} from "../../../utils/validators";

function EditUserModal({ user, currentUser, loading, onClose, onSave }) {
  const { classes = [] } = useClasses();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    classId: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
        classId: user.classId || "",
      });
    }
  }, [user]);

  if (!user) return null;

  const canEditAccount =
    currentUser?.role === "super_admin" || currentUser?.role === "admin";

  const isStudent = user.role === "student";

  // Student ke apne school ki active classes
  const classOptions = classes.filter(
    (item) =>
      item.status === "active" &&
      String(item.schoolId) === String(user.schoolId)
  );

  const classChanged =
    canEditAccount &&
    isStudent &&
    formData.classId &&
    formData.classId !== (user.classId || "");

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationError = firstError(
      checkLength(formData.firstName, "First name", 1, 100),
      checkLength(formData.lastName, "Last name", 1, 100),
      canEditAccount ? checkEmail(formData.email) : "",
      checkPhone(formData.phone),
      checkOptionalLength(formData.address, "Address", 255)
    );

    if (validationError) {
      toast.error(validationError);
      return;
    }

    const payload = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      phone: formData.phone,
      address: formData.address,
    };

    if (canEditAccount && formData.email.trim() !== user.email) {
      payload.email = formData.email;
    }

    if (classChanged) {
      payload.classId = formData.classId;
    }

    onSave(payload);
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.profileModal}>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
        >
          ×
        </button>

        <h2>Edit User</h2>

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label>First Name</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Last Name</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              disabled={!canEditAccount}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Phone</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Address</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Role</label>
            <input
              type="text"
              value={user.role === "super_admin" ? "Super Admin" : user.role}
              disabled
            />
          </div>

          {isStudent && canEditAccount && (
            <div className={styles.formGroup}>
              <label>Class</label>

              <select
                name="classId"
                value={formData.classId}
                onChange={handleChange}
              >
                {classOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.code})
                  </option>
                ))}
              </select>

              {classChanged && (
                <span className={styles.hintText}>
                  Changing the class deactivates this student's enrollments in
                  the old class subjects. The records are kept as history.
                </span>
              )}
            </div>
          )}

          <div className={styles.modalActions}>
            <button type="button" onClick={onClose} disabled={loading}>
              Cancel
            </button>

            <button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditUserModal;




// import { useEffect, useState } from "react";
// import styles from "../pages/Users.module.css";

// function EditUserModal({
//   user,
//   currentUser,
//   loading,
//   onClose,
//   onSave,
// }) {
//   const [formData, setFormData] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     phone: "",
//     address: "",
//     role: "",
//   });

//   useEffect(() => {
//     if (user) {
//       setFormData({
//         firstName: user.firstName || "",
//         lastName: user.lastName || "",
//         email: user.email || "",
//         phone: user.phone || "",
//         address: user.address || "",
//         role: user.role || "",
//       });
//     }
//   }, [user]);

//   if (!user) return null;

//   const handleChange = (e) => {
//     setFormData((prev) => ({
//       ...prev,
//       [e.target.name]: e.target.value,
//     }));
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();

//     onSave(formData);
//   };

//   return (
//     <div className={styles.modalOverlay}>
//       <div className={styles.profileModal}>

//         <button
//           type="button"
//           className={styles.closeButton}
//           onClick={onClose}
//         >
//           ×
//         </button>

//         <h2>Edit User</h2>

//         <form onSubmit={handleSubmit}>

//           <div className={styles.formGroup}>
//             <label>First Name</label>

//             <input
//               type="text"
//               name="firstName"
//               value={formData.firstName}
//               onChange={handleChange}
//               required
//             />
//           </div>

//           <div className={styles.formGroup}>
//             <label>Last Name</label>

//             <input
//               type="text"
//               name="lastName"
//               value={formData.lastName}
//               onChange={handleChange}
//               required
//             />
//           </div>

//           <div className={styles.formGroup}>
//             <label>Email</label>

//             <input
//               type="email"
//               name="email"
//               value={formData.email}
//               onChange={handleChange}
//               required
//             />
//           </div>

//           <div className={styles.formGroup}>
//             <label>Phone</label>

//             <input
//               type="text"
//               name="phone"
//               value={formData.phone}
//               onChange={handleChange}
//             />
//           </div>

//           <div className={styles.formGroup}>
//             <label>Address</label>

//             <input
//               type="text"
//               name="address"
//               value={formData.address}
//               onChange={handleChange}
//             />
//           </div>

//           {currentUser?.role === "super_admin" && (
//             <div className={styles.formGroup}>
//               <label>Role</label>

//               <select
//                 name="role"
//                 value={formData.role}
//                 onChange={handleChange}
//               >
//                 <option value="admin">
//                   Admin
//                 </option>

//                 <option value="teacher">
//                   Teacher
//                 </option>

//                 <option value="student">
//                   Student
//                 </option>
//               </select>
//             </div>
//           )}

//           <div className={styles.modalActions}>

//             <button
//               type="button"
//               onClick={onClose}
//               disabled={loading}
//             >
//               Cancel
//             </button>

//             <button
//               type="submit"
//               disabled={loading}
//             >
//               {loading
//                 ? "Saving..."
//                 : "Save Changes"}
//             </button>

//           </div>

//         </form>

//       </div>
//     </div>
//   );
// }

// export default EditUserModal;