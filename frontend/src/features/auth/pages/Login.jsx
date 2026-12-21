
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthInput from "../components/AuthInput";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";

import { loginUser } from "../../../api/authApi";
import { getPublicSchoolBranding } from "../../../api/brandingApi";
import { validateLogin } from "../services/validation";
import { API_ORIGIN } from "../../../config/env";

import { MdEmail } from "react-icons/md";
import { FaLock, FaSchool } from "react-icons/fa";
import { toast } from "react-toastify";


import styles from "./Login.module.css";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step, setStep] = useState("school");
  const [schoolCode, setSchoolCode] = useState("");
  const [branding, setBranding] = useState(null);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const logoUrl = branding?.logoUrl
    ? branding.logoUrl.startsWith("http")
      ? branding.logoUrl
      : `${API_ORIGIN}${branding.logoUrl}`
    : null;

  const themeStyle = {
    "--school-primary": branding?.primaryColor || "#2563EB",
    "--school-secondary": branding?.secondaryColor || "#0F172A",
  };

  async function handleSchoolSubmit(event) {
    event.preventDefault();

    const code = schoolCode.trim();

    if (!code) {
      toast.error("Please enter your school code.");
      return;
    }

    setLoading(true);

    try {
      const response = await getPublicSchoolBranding(code);
      const school = response?.data ?? response;

      if (!school?.schoolId || !school?.schoolName) {
        throw new Error("Invalid school branding response.");
      }

      setBranding(school);
      setSchoolCode(school.schoolCode || code);
      setStep("login");

      toast.success(`Welcome to ${school.schoolName}`);
    } catch (error) {
      console.error("SCHOOL BRANDING ERROR:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "School not found or not active."
      );

      setBranding(null);
    } finally {
      setLoading(false);
    }
  }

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

    if (!branding) {
      toast.error("Please verify your school code first.");
      setStep("school");
      return;
    }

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
      const response = await loginUser({
        ...formData,
        schoolCode: branding.schoolCode || schoolCode.trim(),
      });

      const loginData = response.data?.data ?? response.data;

      if (!loginData?.accessToken) {
        throw new Error("Access token was not received.");
      }

      if (
        loginData.schoolId &&
        String(loginData.schoolId) !== String(branding.schoolId)
      ) {
        throw new Error("Your account does not belong to this school.");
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
        themePreference: loginData.themePreference, // <-- NAYI LINE
      };

      login(user, loginData.accessToken);
     

      toast.success("Login successful.");
      navigate("/dashboard");
    } catch (error) {
      console.error("LOGIN ERROR:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Login failed."
      );
    } finally {
      setLoading(false);
    }
  }

  function changeSchool() {
    setStep("school");
    setBranding(null);
    setFormData({
      email: "",
      password: "",
    });
    setErrors({});
  }

  return (
    <div className={styles.schoolTheme} style={themeStyle}>
      <AuthLayout
        isSchoolBranding={step === "login"}
        title={step === "school" ? "Welcome to EduLMS" : "Login"}
        subtitle={
          step === "school"
            ? "Enter your school code to continue"
            : ""
        }
        icon={
          step === "school" ? (
            <FaSchool />
          ) : logoUrl ? (
            <img
              src={logoUrl}
              alt={`${branding?.schoolName || "School"} logo`}
              className={styles.headerLogo}
            />
          ) : (
            <div className={styles.headerLogoPlaceholder}>
              {branding?.schoolName?.charAt(0)?.toUpperCase() || "S"}
            </div>
          )
        }
      >
        {step === "school" ? (
          <form
            className={styles.form}
            onSubmit={handleSchoolSubmit}
          >
            <AuthInput
              type="text"
              name="schoolCode"
              placeholder="School Code"
              icon={<FaSchool />}
              value={schoolCode}
              onChange={(event) =>
                setSchoolCode(event.target.value)
              }
            />

            <button
              type="submit"
              className={styles.loginButton}
              disabled={loading}
            >
              {loading ? "Checking school..." : "Continue"}
            </button>
          </form>
        ) : (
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

            <button
              type="button"
              className={styles.changeSchoolButton}
              onClick={changeSchool}
              disabled={loading}
            >
              Change School
            </button>
          </form>
        )}
      </AuthLayout>
    </div>
  );
}

export default Login;
