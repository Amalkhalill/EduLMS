
import { useState } from "react";
import { Link } from "react-router-dom";

import AuthInput from "../components/AuthInput";
import AuthLayout from "../components/AuthLayout";

import { validateForgotPassword } from "../services/validation";
import { forgotPassword } from "../../../api/authApi";

import { MdEmail } from "react-icons/md";
import { toast } from "react-toastify";

import styles from "./ForgotPassword.module.css";

function ForgotPassword() {
  const [formData, setFormData] = useState({
    email: "",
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

    const validationErrors =
      validateForgotPassword(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);

      const firstError =
        Object.values(validationErrors)[0];

      toast.error(firstError);

      return;
    }

    setErrors({});

    try {
      const response = await forgotPassword(
        formData.email
      );

      toast.success(response.message);
    } catch (error) {
      console.error("FORGOT PASSWORD ERROR:", error);

      toast.error(
        error.response?.data?.message ||
          "Something went wrong."
      );
    }
  }

  return (
    <AuthLayout
      title="Forgot Password"
      subtitle="Enter your email to receive a password reset link."
      icon={<MdEmail />}
      footer={
        <Link
          to="/login"
          className={styles.backLink}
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
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          icon={<MdEmail />}
        />

        <button
          type="submit"
          className={styles.resetButton}
        >
          Send Reset Link
        </button>
      </form>
    </AuthLayout>
  );
}

export default ForgotPassword;
