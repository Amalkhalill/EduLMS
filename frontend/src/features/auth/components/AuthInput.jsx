
import { useState } from "react";
import "./AuthInput.css";
import { FaEye, FaEyeSlash } from "react-icons/fa";

function AuthInput({
  type = "text",
  name,
  placeholder,
  value,
  onChange,
  error,
  icon,
}) {

  // Password show/hide state
  const [showPassword, setShowPassword] = useState(true);

  // Agar password field hai to type change hoga
  const inputType =
    type === "password"
      ? showPassword
        ? "password"
        : "text"
      : type;

  return (
    <div className="input-group">

      {/* Left Icon */}
      {icon && (
        <span className="input-icon">
          {icon}
        </span>
      )}

      <input
        type={inputType}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={error ? "input-error" : ""}
      />

      {/* Password Eye Button */}
      {type === "password" && (
        <button
          type="button"
          className="password-toggle"
          onClick={() => setShowPassword((prev) => !prev)}
        >
          {showPassword ? <FaEyeSlash /> : <FaEye />}
        </button>
      )}

      {/* Error */}
      {error && (
        <p className="error-text">
          {error}
        </p>
      )}

    </div>
  );
}

export default AuthInput;
