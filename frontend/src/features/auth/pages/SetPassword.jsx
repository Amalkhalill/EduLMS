
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import AuthInput from "../components/AuthInput";
import AuthLayout from "../components/AuthLayout";

import {
  setPassword,
  resendPasswordSetupEmail,
} from "../../../api/authApi";

import { FaLock } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

import { toast } from "react-toastify";

import styles from "./Login.module.css";

function SetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  // Password state
  const [password, setPasswordValue] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Loading state
  const [loading, setLoading] = useState(false);

  // Expired link state
  const [expired, setExpired] = useState(false);

  // Resend email state
  const [email, setEmail] = useState("");
  const [resending, setResending] = useState(false);

  // Handle password submission
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await setPassword(token, password);

      toast.success(
        "Password created successfully. You can now login."
      );

      navigate("/login");
    } catch (error) {
      console.error("SET PASSWORD ERROR:", error);

      const errorCode = error.response?.data?.code;

      if (errorCode === "PASSWORD_SETUP_TOKEN_EXPIRED") {
        setExpired(true);
        return;
      }

      toast.error(
        error.response?.data?.message ||
          "Failed to create password."
      );
    } finally {
      setLoading(false);
    }
  };

  // Resend password setup email
  const handleResend = async (event) => {
    event.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email.");
      return;
    }

    try {
      setResending(true);

      const response = await resendPasswordSetupEmail(email);

      toast.success(response.message);

      setEmail("");
    } catch (error) {
      console.error("RESEND PASSWORD SETUP ERROR:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to resend password setup email."
      );
    } finally {
      setResending(false);
    }
  };

  // Expired password setup link
  if (expired) {
    return (
      <AuthLayout
        icon={<MdEmail />}
        title="Password Setup Link Expired"
        subtitle="Your password setup link has expired. Enter your email below to receive a new password setup link."
      >
        <form
          className={styles.form}
          onSubmit={handleResend}
        >
          <AuthInput
            type="email"
            name="email"
            placeholder="Email"
            icon={<MdEmail />}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <button
            type="submit"
            className={styles.loginButton}
            disabled={resending}
          >
            {resending
              ? "Sending..."
              : "Send New Password Setup Link"}
          </button>
        </form>
      </AuthLayout>
    );
  }

  // Create password page
  return (
    <AuthLayout
      icon={<FaLock />}
      title="Create Your Password"
      subtitle="Create a secure password for your LMS account."
    >
      <form
        className={styles.form}
        onSubmit={handleSubmit}
      >
        <AuthInput
          type="password"
          name="password"
          placeholder="Password"
          icon={<FaLock />}
          value={password}
          onChange={(event) =>
            setPasswordValue(event.target.value)
          }
        />

        <AuthInput
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          icon={<FaLock />}
          value={confirmPassword}
          onChange={(event) =>
            setConfirmPassword(event.target.value)
          }
        />

        <button
          type="submit"
          className={styles.loginButton}
          disabled={loading}
        >
          {loading ? "Creating..." : "Create Password"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default SetPassword;
