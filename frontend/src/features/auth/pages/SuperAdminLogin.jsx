import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthInput from "../components/AuthInput";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";

import { loginSuperAdmin } from "../../../api/authApi";
import { getPublicPlatformBranding } from "../../../api/brandingApi";
import { validateLogin } from "../services/validation";
import { API_ORIGIN } from "../../../config/env";

import { MdEmail } from "react-icons/md";
import { FaLock } from "react-icons/fa";
import { toast } from "react-toastify";

// School login page ki hi CSS use ho rahi hai (same design).
import styles from "./Login.module.css";

function SuperAdminLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [branding, setBranding] = useState(null);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // =====================================================
  // PLATFORM BRANDING (public, bina login ke)
  // =====================================================

  useEffect(() => {
    let cancelled = false;

    async function loadPlatformBranding() {
      try {
        const response = await getPublicPlatformBranding();
        const platform = response?.data ?? response;

        if (!cancelled && platform) {
          setBranding(platform);
        }
      } catch (error) {
        // Branding load na ho to default look ke saath login chalne do.
        console.error("PLATFORM BRANDING ERROR:", error);
      }
    }

    loadPlatformBranding();

    return () => {
      cancelled = true;
    };
  }, []);

  const platformName = branding?.platformName || "EduLMS";

  const logoUrl = branding?.logoUrl
    ? branding.logoUrl.startsWith("http")
      ? branding.logoUrl
      : `${API_ORIGIN}${branding.logoUrl}`
    : null;

  const themeStyle = {
    "--school-primary": branding?.primaryColor || "#2563EB",
    "--school-secondary": branding?.secondaryColor || "#0F172A",
  };

  // =====================================================
  // HANDLERS
  // =====================================================

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    const validationErrors = validateLogin(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);

      Object.values(validationErrors).forEach((message) => {
        toast.error(message);
      });

      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const response = await loginSuperAdmin(formData);

      const loginData = response.data?.data ?? response.data;

      if (!loginData?.accessToken) {
        throw new Error("Access token was not received.");
      }

      // Extra safety. Asli enforcement backend karta hai.
      if (loginData.role !== "super_admin") {
        throw new Error("This portal is only for the Super Admin.");
      }

      const user = {
        id: loginData.id,
        firstName: loginData.firstName,
        lastName: loginData.lastName,
        email: loginData.email,
        phone: loginData.phone,
        address: loginData.address,
        role: loginData.role,
        schoolId: loginData.schoolId,
        themePreference: loginData.themePreference,
      };

      // AuthContext.login() socket bhi connect karta hai.
      login(user, loginData.accessToken);

      toast.success("Login successful.");
      navigate("/dashboard");
    } catch (error) {
      console.error("SUPER ADMIN LOGIN ERROR:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Login failed."
      );
    } finally {
      setLoading(false);
    }
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className={styles.schoolTheme} style={themeStyle}>
      <AuthLayout
        isSchoolBranding
        // title="Super Admin Login"
        subtitle={`Sign in to manage ${platformName}`}
        icon={
          logoUrl ? (
            <img
              src={logoUrl}
              alt={`${platformName} logo`}
              className={styles.headerLogo}
            />
          ) : (
            <div className={styles.headerLogoPlaceholder}>
              {platformName.charAt(0).toUpperCase()}
            </div>
          )
        }
      >
        <form className={styles.form} onSubmit={handleSubmit}>
          <AuthInput
            type="email"
            name="email"
            placeholder="Email"
            icon={<MdEmail />}
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
          />

          <AuthInput
            type="password"
            name="password"
            placeholder="Password"
            icon={<FaLock />}
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
          />

          <div className={styles.forgotWrapper}>
            <Link
              to="/forgot-password"
              className={styles.forgotPassword}
            >
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            className={styles.loginButton}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </AuthLayout>
    </div>
  );
}

export default SuperAdminLogin;