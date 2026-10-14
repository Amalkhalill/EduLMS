import axiosInstance from "./axios";

// =====================================================
// LOGIN
// =====================================================

export const loginUser = async (credentials) => {
  const { data } = await axiosInstance.post(
    "/auth/login",
    credentials
  );

  return data;
};

// =====================================================
// GET PROFILE
// =====================================================

export const getProfile = async () => {
  const { data } = await axiosInstance.get(
    "/auth/profile"
  );

  return data;
};

// =====================================================
// REFRESH ACCESS TOKEN
// =====================================================
// Refresh token is stored in an HTTP-only cookie.
// Browser sends it automatically.

export const refreshToken = async () => {
  const { data } = await axiosInstance.post(
    "/auth/refresh-token"
  );

  return data;
};

// =====================================================
// LOGOUT
// =====================================================
// Refresh token is stored in an HTTP-only cookie.
// Browser sends it automatically.

export const logoutUser = async () => {
  const { data } = await axiosInstance.post(
    "/auth/logout"
  );

  return data;
};

// =====================================================
// FORGOT PASSWORD
// =====================================================

export const forgotPassword = async (email) => {
  const { data } = await axiosInstance.post(
    "/auth/forgot-password",
    { email }
  );

  return data;
};

// =====================================================
// RESET PASSWORD
// =====================================================

export const resetPassword = async (
  token,
  password
) => {
  const { data } = await axiosInstance.post(
    `/auth/reset-password/${token}`,
    { password }
  );

  return data;
};

// =====================================================
// SET PASSWORD FOR NEWLY VERIFIED USER
// =====================================================

export const setPassword = async (
  token,
  password
) => {
  const { data } = await axiosInstance.post(
    `/auth/set-password/${token}`,
    { password }
  );

  return data;
};

// =====================================================
// VERIFY EMAIL
// =====================================================

export const verifyEmail = async (token) => {
  const { data } = await axiosInstance.get(
    `/auth/verify-email/${token}`
  );

  return data;
};


// =====================================================
// RESEND VERIFICATION EMAIL
// =====================================================

export const resendVerificationEmail = async (email) => {
  const { data } = await axiosInstance.post(
    "/auth/resend-verification-email",
    { email }
  );

  return data;
};


// =====================================================
// RESEND PASSWORD SETUP EMAIL
// =====================================================

export const resendPasswordSetupEmail = async (email) => {
  const { data } = await axiosInstance.post(
    "/auth/resend-password-setup",
    { email }
  );

  return data;
};