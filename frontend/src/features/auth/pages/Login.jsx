
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthInput from "../components/AuthInput";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { loginUser } from "../../../api/authApi";
import { validateLogin } from "../services/validation";

import { MdEmail } from "react-icons/md";
import { FaLock } from "react-icons/fa";

import { toast } from "react-toastify";
import { connectSocket } from "../../../services/socket";
import { FaUser} from "react-icons/fa"
import styles from "./Login.module.css"



function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: "",
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateLogin(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);

      Object.values(validationErrors).forEach((message) => {
        toast.error(message);
      });

      return;
    }

    setErrors({});

    try {
      const response = await loginUser(formData);
      const loginData = response.data;

      if (!loginData?.accessToken) {
        throw new Error("Access token was not received.");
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
      };

      login(user, loginData.accessToken);
      connectSocket();

      toast.success("Login successful.");

      navigate("/dashboard");
    } catch (error) {
      console.error("LOGIN ERROR:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Login failed."
      );
    }
  }

 
return (
  <AuthLayout
    title="Login"
    subtitle="Login to your LMS account"
    icon={<FaUser />}
  >
    <form
      className={styles.form}
      onSubmit={handleSubmit}
    >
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
      >
        Login
      </button>
    </form>
  </AuthLayout>
);


}

export default Login;
