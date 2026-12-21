import React, { useEffect, useState } from "react";
import styles from "./ProfileSettings.module.css";
import { useAuth } from "../../auth/context/AuthContext";
import { updateUser } from "../../../api/userApi";
import { toast } from "react-toastify";
import {
  checkLength,
  checkOptionalLength,
  checkPhone,
  firstError,
} from "../../../utils/validators";

export default function ProfileSettings() {
  const { user, updateProfileLocally } = useAuth();


  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
  });

  // ============================================
  // LOAD AUTHENTICATED USER DATA
  // ============================================

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
      });
    }
  }, [user]);

  // ============================================
  // HANDLE INPUT CHANGE
  // ============================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = firstError(
      checkLength(formData.firstName, "First name", 1, 100),
      checkLength(formData.lastName, "Last name", 1, 100),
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

    try {
      const response = await updateUser(user.id, payload);

      updateProfileLocally(payload);

      toast.success(response.message || "Profile updated successfully.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile.");
    }
  };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();

  //   try {
  //     const response = await updateUser(
  //       user.id,
  //       formData
  //     );

  //     toast.success(
  //       response.message ||
  //       "Profile updated successfully."
  //     );

  //   } catch (error) {
  //     console.error(error);

  //     toast.error(
  //       error.response?.data?.message ||
  //       "Failed to update profile."
  //     );
  //   }
  // };
  // ============================================
  // GET USER INITIALS
  // Amal Khalil → AK
  // ============================================

  const getInitials = () => {
    const firstInitial =
      user?.firstName?.charAt(0)?.toUpperCase() || "";

    const lastInitial =
      user?.lastName?.charAt(0)?.toUpperCase() || "";

    return `${firstInitial}${lastInitial}`;
  };

  return (
    <div className={styles.container}>

      {/* ========================================
          PROFILE HEADER
      ======================================== */}

      <div className={styles.bannerSection}>

        <div className={styles.banner}>
          <div className={styles.bannerOverlay}>
            <p>Profile Settings</p>
            <span>Manage your personal information</span>
          </div>
        </div>

        {/* ========================================
            PROFILE AVATAR
        ======================================== */}

        <div className={styles.avatarContainer}>
          <div className={styles.avatar}>
            {getInitials()}
          </div>
        </div>

      </div>


      {/* ========================================
          USER INFORMATION
      ======================================== */}

      <div className={styles.profileInfo}>

        <h2>
          {user?.firstName} {user?.lastName}
        </h2>

        <p>
          {user?.role?.replace("_", " ")}
        </p>

      </div>


      {/* ========================================
          FORM
      ======================================== */}

      <form
        className={styles.form}
        onSubmit={handleSubmit}
      >

        {/* ========================================
            FIRST + LAST NAME
        ======================================== */}

        <div className={styles.row}>

          <div className={styles.formGroup}>
            <label htmlFor="firstName">
              First Name
            </label>

            <input
              type="text"
              id="firstName"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
            />
          </div>


          <div className={styles.formGroup}>
            <label htmlFor="lastName">
              Last Name
            </label>

            <input
              type="text"
              id="lastName"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
            />
          </div>

        </div>


        {/* ========================================
            EMAIL + PHONE
        ======================================== */}

        <div className={styles.row}>

          <div className={styles.formGroup}>
            <label htmlFor="email">
              Email Address
            </label>

            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              disabled
            />
            <small>Email can only be changed by your school admin.</small>
          </div>


          <div className={styles.formGroup}>
            <label htmlFor="phone">
              Phone Number
            </label>

            <input
              type="tel"
              id="phone"
              name="phone"
              placeholder="Enter phone number"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

        </div>


        {/* ========================================
            ADDRESS
        ======================================== */}

        <div className={styles.row}>

          <div className={styles.formGroupFull}>
            <label htmlFor="address">
              Address
            </label>

            <input
              type="text"
              id="address"
              name="address"
              placeholder="Enter your address"
              value={formData.address}
              onChange={handleChange}
            />
          </div>

        </div>


        {/* ========================================
            ROLE
        ======================================== */}

        <div className={styles.row}>

          <div className={styles.formGroupFull}>

            <label>
              Role
            </label>

            <div className={styles.roleBadge}>
              {user?.role?.replace("_", " ")}
            </div>

          </div>

        </div>


        {/* ========================================
            BUTTON
        ======================================== */}

        <div className={styles.buttonContainer}>

          <button
            type="submit"
            className={styles.saveButton}
          >
            Save Changes
          </button>

        </div>

      </form>

    </div>
  );
}