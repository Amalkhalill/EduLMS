
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import AuthLayout from "../components/AuthLayout";

import {
  verifyEmail,
  resendVerificationEmail,
} from "../../../api/authApi";

import { MdEmail } from "react-icons/md";
import { toast } from "react-toastify";

import Loader from "../../../components/common/Loader";

import styles from "./VerifyEmail.module.css";

function VerifyEmail() {
  const { token } = useParams();

  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [expired, setExpired] = useState(false);
  const [reason, setReason] = useState("expired");

  const [email, setEmail] = useState("");
  const [resending, setResending] = useState(false);

  // VERIFY EMAIL
  useEffect(() => {
    const verifyUserEmail = async () => {
      try {
        setLoading(true);

        await verifyEmail(token);

        setVerified(true);

        toast.success(
          "Email verified successfully. Please check your inbox for the password setup email."
        );
      } catch (error) {
        console.error(
          "EMAIL VERIFICATION ERROR:",
          error
        );

        const errorCode = error.response?.data?.code;

        const isExpired = errorCode === "VERIFICATION_TOKEN_EXPIRED";

        setReason(isExpired ? "expired" : "invalid");

        if (!isExpired) {
          toast.error(
            error.response?.data?.message || "Email verification failed."
          );
        }

        // Recovery form for expired, invalid and already used links
        setExpired(true);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      verifyUserEmail();
    }
  }, [token]);

  // RESEND VERIFICATION EMAIL
  const handleResend = async (event) => {
    event.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email.");
      return;
    }

    try {
      setResending(true);

      const response = await resendVerificationEmail(email);

      toast.success(response.message);

      setEmail("");
    } catch (error) {
      console.error(
        "RESEND VERIFICATION ERROR:",
        error
      );

      toast.error(
        error.response?.data?.message ||
        "Failed to resend verification email."
      );
    } finally {
      setResending(false);
    }
  };

  // LOADING
  if (loading) {
    return (
      <AuthLayout
        title="Verifying Your Email"
        subtitle="Please wait while we verify your email address..."
      >
        <Loader />
      </AuthLayout>
    );
  }

  // EXPIRED
  if (expired) {
    return (
      <AuthLayout
        icon={<MdEmail />}
        title={
          reason === "expired"
            ? "Verification Link Expired"
            : "Verification Link Not Valid"
        }
        subtitle={
          reason === "expired"
            ? "Your verification link has expired. Enter your email below to receive a new verification link."
            : "This link is not valid or was already used. If you already verified your email, go to login. Otherwise enter your email to get a new link."
        }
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
          onSubmit={handleResend}
        >
          <div className={styles.inputWrapper}>
            <MdEmail className={styles.inputIcon} />

            <input
              className={styles.input}
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              disabled={resending}
              required
            />
          </div>

          <button
            type="submit"
            className={styles.primaryButton}
            disabled={resending}
          >
            {resending
              ? "Sending..."
              : "Send New Verification Link"}
          </button>
        </form>
      </AuthLayout>
    );
  }

  // SUCCESS
  if (verified) {
    return (
      <AuthLayout
        title="Email Verified Successfully"
        subtitle="Your email has been verified successfully."
      >
        <div className={styles.successIcon}>
          ✓
        </div>

        <div className={styles.messageBox}>
          <p>
            We have sent you another email to create
            your LMS password.
          </p>
        </div>

        <Link
          to="/login"
          className={styles.primaryButton}
        >
          Go to Login
        </Link>
      </AuthLayout>
    );
  }

  return null;
}

export default VerifyEmail;
