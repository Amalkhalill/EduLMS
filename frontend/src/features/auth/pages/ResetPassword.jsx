import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Link } from "react-router-dom";

import AuthInput from "../components/AuthInput";
import AuthLayout from "../components/AuthLayout";
import { checkPassword, checkPasswordMatch } from "../../../utils/validators";

import { resetPassword } from "../../../api/authApi";

import { FaLock } from "react-icons/fa";
import { toast } from "react-toastify";

import styles from "./ResetPassword.module.css";

function ResetPassword() {
  const navigate = useNavigate();
  const { token } = useParams();

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const newErrors = {};
    const passwordError = checkPassword(formData.password);

    if (passwordError) {
      newErrors.password = passwordError;
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = "Confirm password is required";
    } else if (!passwordError) {
      const matchError = checkPasswordMatch(
        formData.password,
        formData.confirmPassword
      );

      if (matchError) newErrors.confirmPassword = matchError;
    }

    // if (!formData.password.trim()) {
    //   newErrors.password = "Password is required";
    // } else if (formData.password.length < 8) {
    //   newErrors.password =
    //     "Password must be at least 8 characters";
    // }

    // if (!formData.confirmPassword.trim()) {
    //   newErrors.confirmPassword =
    //     "Confirm password is required";
    // } else if (
    //   formData.password !== formData.confirmPassword
    // ) {
    //   newErrors.confirmPassword =
    //     "Passwords do not match";
    // }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);

      const firstError = Object.values(newErrors)[0];
      toast.error(firstError);

      return;
    }

    try {
      const response = await resetPassword(
        token,
        formData.password
      );

      toast.success(response.message);

      navigate("/login");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Password reset failed."
      );
    }
  }

  return (
    <AuthLayout
      title="Reset Password"
      subtitle="Create a new password for your LMS account."
      icon={<FaLock />}
      footer={
        <Link
          to="/login"
          className={styles.backButton}
        >
          Back to Login
        </Link>
      }
    >
      <form
        className={styles.form}
        onSubmit={handleSubmit}
      >
        <AuthInput
          type="password"
          name="password"
          placeholder="New Password"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          icon={<FaLock />}
        />

        <AuthInput
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          value={formData.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          icon={<FaLock />}
        />

        <button
          type="submit"
          className={styles.resetButton}
        >
          Reset Password
        </button>
      </form>
    </AuthLayout>
  );
}

export default ResetPassword;
