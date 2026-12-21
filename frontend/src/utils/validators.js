// Shared form checks. They mirror the backend rules (the backend still validates).
// Every check returns "" when valid, or an error message.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9\s\-()]{7,20}$/;

export const checkLength = (value, label, min = 1, max = 255) => {
  const text = String(value ?? "").trim();

  if (!text) return min > 0 ? `${label} is required.` : "";

  if (text.length < min || text.length > max) {
    return `${label} must be between ${min} and ${max} characters.`;
  }

  return "";
};

export const checkOptionalLength = (value, label, max = 255) =>
  String(value ?? "").trim().length > max
    ? `${label} cannot be longer than ${max} characters.`
    : "";

export const checkEmail = (value) => {
  const text = String(value ?? "").trim();

  if (!text) return "Email is required.";

  return text.length > 255 || !EMAIL_RE.test(text)
    ? "Enter a valid email address."
    : "";
};

// Optional field
export const checkPhone = (value) => {
  const text = String(value ?? "").trim();

  if (!text) return "";

  return PHONE_RE.test(text)
    ? ""
    : "Enter a valid phone number (7 to 20 digits, + - ( ) allowed).";
};

// bcrypt only uses the first 72 bytes, so the backend rejects longer passwords
export const checkPassword = (value) => {
  const text = String(value ?? "");

  if (!text) return "Password is required.";
  if (text.length < 8) return "Password must be at least 8 characters.";

  if (new TextEncoder().encode(text).length > 72) {
    return "Password is too long (maximum 72 bytes).";
  }

  return "";
};

export const checkPasswordMatch = (password, confirm) =>
  password !== confirm ? "Passwords do not match." : "";

export const firstError = (...results) => results.find(Boolean) || "";