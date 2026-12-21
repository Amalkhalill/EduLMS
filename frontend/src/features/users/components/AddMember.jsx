import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import useSchools from "../../school/hooks/useSchools";

import { createUser } from "../../../api/userApi";
import { getClasses } from "../../../api/classApi";
import { useAuth } from "../../auth/context/AuthContext";
import styles from "./AddMember.module.css";
import {
  checkLength,
  checkOptionalLength,
  checkEmail,
  checkPhone,
  firstError,
} from "../../../utils/validators";

function AddMember() {
  const navigate = useNavigate();

  const { user } = useAuth();
  const { schools = [] } = useSchools({ enabled: user.role === "super_admin" });

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    role: "",
    schoolCode: "",
    classId: "",
  });

  const [classes, setClasses] = useState([]);
  const [classesLoading, setClassesLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  // =====================================================
  // FETCH CLASSES
  // =====================================================

  useEffect(() => {
    const fetchClasses = async () => {
      // Classes are only needed when
      // current user can create students.
      if (
        user.role !== "admin" &&
        user.role !== "teacher"
      ) {
        return;
      }

      try {
        setClassesLoading(true);

        const response = await getClasses();

        const all = response.data || [];

        // Teacher sirf unhi classes mein student bana sakta hai jahan wo subject parhata hai
        setClasses(
          all.filter(
            (item) =>
              item.status === "active" &&
              (user.role !== "teacher" || item.myRole !== "class_teacher")
          )
        );
      } catch (error) {
        console.error(
          "Fetch classes error:",
          error
        );

        toast.error(
          error.response?.data?.message ||
          "Failed to load classes."
        );
      } finally {
        setClassesLoading(false);
      }
    };

    fetchClasses();
  }, [user.role]);

  // =====================================================
  // HANDLE CHANGE
  // =====================================================

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // If role is changed from student to
    // another role, clear class selection.
    if (name === "role" && value !== "student") {
      setFormData((prev) => ({
        ...prev,
        role: value,
        classId: "",
      }));
    }
  }

  // =====================================================
  // HANDLE SUBMIT
  // =====================================================

  async function handleSubmit(event) {
    event.preventDefault();
    const validationError = firstError(
      checkLength(formData.firstName, "First name", 1, 100),
      checkLength(formData.lastName, "Last name", 1, 100),
      checkEmail(formData.email),
      checkPhone(formData.phone),
      checkOptionalLength(formData.address, "Address", 255)
    );

    if (validationError) {
      toast.error(validationError);
      return;
    }

    try {
      setLoading(true);

      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        role: formData.role,
      };

      // =================================================
      // SUPER ADMIN → SCHOOL
      // =================================================

      if (user.role === "super_admin") {
        payload.schoolCode = formData.schoolCode;
      }

      // =================================================
      // STUDENT → CLASS
      // =================================================

      if (formData.role === "student") {
        payload.classId = formData.classId;
      }

      // console.log("Sending:", payload);

      const response = await createUser(payload);

      // console.log("Response:", response);

      toast.success(
        response.message ||
        "User created successfully."
      );

      navigate("/dashboard");
    } catch (error) {
      console.error(
        "Create user error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
        "Failed to create user."
      );
    } finally {
      setLoading(false);
    }
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className={styles.addMemberPage}>
      <div className={styles.addMemberCard}>

        <h1>Add New Member</h1>

        <p>
          Create a user and send them an
          invitation to set their password.
        </p>

        <form
          className={styles.addMemberForm}
          onSubmit={handleSubmit}
        >

          {/* =========================================
              FIRST NAME
          ========================================= */}

          <div className={styles.formGroup}>
            <label>First Name</label>

            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="Enter first name"
              required
              disabled={loading}
            />
          </div>

          {/* =========================================
              LAST NAME
          ========================================= */}

          <div className={styles.formGroup}>
            <label>Last Name</label>

            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Enter last name"
              required
              disabled={loading}
            />
          </div>

          {/* =========================================
              EMAIL
          ========================================= */}

          <div className={styles.formGroup}>
            <label>Email</label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email"
              required
              disabled={loading}
            />
          </div>

          {/* =========================================
              PHONE
          ========================================= */}

          <div className={styles.formGroup}>
            <label>Phone</label>

            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter phone number"
              disabled={loading}
            />
          </div>

          {/* =========================================
              ADDRESS
          ========================================= */}

          <div className={styles.formGroup}>
            <label>Address</label>

            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter address"
              disabled={loading}
            />
          </div>

          {/* =========================================
              ROLE
          ========================================= */}

          <div className={styles.formGroup}>
            <label>Role</label>

            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
              disabled={loading}
            >
              <option value="">
                Select role
              </option>

              {/* SUPER ADMIN */}

              {user.role === "super_admin" && (
                <option value="admin">
                  Admin
                </option>
              )}

              {/* ADMIN */}

              {user.role === "admin" && (
                <>
                  <option value="teacher">
                    Teacher
                  </option>

                  <option value="student">
                    Student
                  </option>
                </>
              )}

              {/* TEACHER */}

              {user.role === "teacher" && (
                <option value="student">
                  Student
                </option>
              )}
            </select>
          </div>

          {/* =========================================
              SCHOOL CODE
              SUPER ADMIN ONLY
          ========================================= */}

          {user.role === "super_admin" && (
            <div className={styles.formGroup}>
              <label>School</label>

              <select
                name="schoolCode"
                value={formData.schoolCode}
                onChange={handleChange}
                required
                disabled={loading}
              >
                <option value="">Select school</option>

                {schools
                  .filter((school) => school.status === "active")
                  .map((school) => (
                    <option key={school.id} value={school.code}>
                      {school.name} ({school.code})
                    </option>
                  ))}
              </select>
            </div>
          )}
          {/* {user.role === "super_admin" && (
            <div className={styles.formGroup}>

              <label>School Code</label>

              <input
                type="text"
                name="schoolCode"
                value={formData.schoolCode}
                onChange={handleChange}
                placeholder="Enter school code"
                required
                disabled={loading}
              />

            </div>
          )} */}

          {/* =========================================
              CLASS
              STUDENT ONLY
          ========================================= */}

          {formData.role === "student" && (
            <div className={styles.formGroup}>

              <label>Class</label>

              <select
                name="classId"
                value={formData.classId}
                onChange={handleChange}
                required
                disabled={
                  loading || classesLoading
                }
              >
                <option value="">
                  {classesLoading
                    ? "Loading classes..."
                    : "Select Class"}
                </option>

                {classes.map((classItem) => (
                  <option
                    key={classItem.id}
                    value={classItem.id}
                  >
                    {classItem.name}
                  </option>
                ))}
              </select>

            </div>
          )}

          {/* =========================================
              SUBMIT
          ========================================= */}

          <button
            type="submit"
            className={styles.submitButton}
            disabled={
              loading ||
              (formData.role === "student" &&
                classesLoading)
            }
          >
            {loading
              ? "Creating..."
              : "Create Member"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default AddMember;

// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";

// import { createUser } from "../../../api/userApi";
// import { useAuth } from "../../auth/context/AuthContext";

// import styles from "./AddMember.module.css";

// function AddMember() {
//   const navigate = useNavigate();

//   const { user } = useAuth();

//   const [formData, setFormData] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     phone: "",
//     address: "",
//     role: "",
//     schoolCode: "",
//     classId: "",
//   });

//   const [loading, setLoading] = useState(false);

//   function handleChange(event) {
//     const { name, value } = event.target;

//     setFormData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   }

//   async function handleSubmit(event) {
//     event.preventDefault();

//     try {
//       setLoading(true);

//       const payload = {
//         firstName: formData.firstName,
//         lastName: formData.lastName,
//         email: formData.email,
//         phone: formData.phone,
//         address: formData.address,
//         role: formData.role,
//       };

//       // Super Admin must select a school
//       if (user.role === "super_admin") {
//         payload.schoolCode = formData.schoolCode;
//       }

//       console.log("Sending:", payload);

//       const response = await createUser(payload);

//       console.log("Response:", response);

//       toast.success(
//         response.message ||
//         "User created successfully."
//       );

//       navigate("/dashboard");

//     } catch (error) {
//       console.error(
//         "Create user error:",
//         error
//       );

//       toast.error(
//         error.response?.data?.message ||
//         "Failed to create user."
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className={styles.addMemberPage}>

//       <div className={styles.addMemberCard}>

//         <h1>Add New Member</h1>

//         <p>
//           Create a user and send them an
//           invitation to set their password.
//         </p>

//         <form
//           className={styles.addMemberForm}
//           onSubmit={handleSubmit}
//         >

//           {/* FIRST NAME */}

//           <div className={styles.formGroup}>
//             <label>First Name</label>

//             <input
//               type="text"
//               name="firstName"
//               value={formData.firstName}
//               onChange={handleChange}
//               placeholder="Enter first name"
//               required
//             />
//           </div>


//           {/* LAST NAME */}

//           <div className={styles.formGroup}>
//             <label>Last Name</label>

//             <input
//               type="text"
//               name="lastName"
//               value={formData.lastName}
//               onChange={handleChange}
//               placeholder="Enter last name"
//               required
//             />
//           </div>


//           {/* EMAIL */}

//           <div className={styles.formGroup}>
//             <label>Email</label>

//             <input
//               type="email"
//               name="email"
//               value={formData.email}
//               onChange={handleChange}
//               placeholder="Enter email"
//               required
//             />
//           </div>


//           {/* PHONE */}

//           <div className={styles.formGroup}>
//             <label>Phone</label>

//             <input
//               type="text"
//               name="phone"
//               value={formData.phone}
//               onChange={handleChange}
//               placeholder="Enter phone number"
//             />
//           </div>


//           {/* ADDRESS */}

//           <div className={styles.formGroup}>
//             <label>Address</label>

//             <input
//               type="text"
//               name="address"
//               value={formData.address}
//               onChange={handleChange}
//               placeholder="Enter address"
//             />
//           </div>


//           {/* ROLE */}

//           <div className={styles.formGroup}>
//             <label>Role</label>

//             <select
//               name="role"
//               value={formData.role}
//               onChange={handleChange}
//               required
//             >
//               <option value="">
//                 Select role
//               </option>

//               {user.role === "super_admin" && (
//                 <option value="admin">
//                   Admin
//                 </option>
//               )}

//               {user.role === "admin" && (
//                 <>
//                   <option value="teacher">
//                     Teacher
//                   </option>

//                   <option value="student">
//                     Student
//                   </option>
//                 </>
//               )}

//               {user.role === "teacher" && (
//                 <option value="student">
//                   Student
//                 </option>
//               )}
//             </select>
//           </div>


//           {/* SCHOOL */}

//           {user.role === "super_admin" && (
//             <div className={styles.formGroup}>

//               <label>School Code</label>

//               <input
//                 type="text"
//                 name="schoolCode"
//                 value={formData.schoolCode}
//                 onChange={handleChange}
//                 placeholder="Enter school code"
//                 required
//               />

//             </div>
//           )}

//           {formData.role === "student" && (
//             <div className={styles.formGroup}>
//               <label>Class</label>

//               <select
//                 name="classId"
//                 value={formData.classId}
//                 onChange={handleChange}
//                 required
//               >
//                 <option value="">Select Class</option>

//                 {classes.map((classItem) => (
//                   <option
//                     key={classItem.id}
//                     value={classItem.id}
//                   >
//                     {classItem.name}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           )}


//           {/* SUBMIT */}

//           <button
//             type="submit"
//             className={styles.submitButton}
//             disabled={loading}
//           >
//             {loading
//               ? "Creating..."
//               : "Create Member"}
//           </button>

//         </form>

//       </div>

//     </div>
//   );
// }

// export default AddMember;