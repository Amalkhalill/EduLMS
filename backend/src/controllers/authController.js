
const {
  loginSchoolUser,
  loginSuperAdminUser,
  refreshAccessToken,
  logoutUser,
  forgotPasswordService,
  resetPasswordService,
  verifyEmailService,
  setPasswordService,
  resendVerificationEmailService,
  getProfileService,
  resendPasswordSetupEmailService,
} = require("../services/authService");

const AppError = require("../utils/AppError");
const asyncHandler = require("../middleware/asyncHandler");

// =====================================================
// REFRESH TOKEN COOKIE OPTIONS
// =====================================================

const refreshCookieOptions = {
  httpOnly: true,

  // Development: false
  // Production: true
  secure: process.env.NODE_ENV === "production",

  sameSite: "strict",

  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// =====================================================
// SHARED LOGIN RESPONSE
// =====================================================

const sendLoginResponse = (res, result) => {
  // Store refresh token in HTTP-only cookie
  res.cookie(
    "refreshToken",
    result.refreshToken,
    refreshCookieOptions
  );

  // Do not send refresh token in JSON response
  const {
    refreshToken,
    ...responseData
  } = result;

  return res.status(200).json({
    success: true,
    message: "Login successful.",
    data: responseData,
  });
};

// =====================================================
// LOGIN (SCHOOL PORTAL: admin / teacher / student)
// =====================================================

const login = asyncHandler(async (req, res) => {
  const result = await loginSchoolUser(req.body);

  return sendLoginResponse(res, result);
});

// =====================================================
// LOGIN (SUPER ADMIN PORTAL)
// =====================================================

const superAdminLogin = asyncHandler(async (req, res) => {
  const result = await loginSuperAdminUser(req.body);

  return sendLoginResponse(res, result);
});

// =====================================================
// GET PROFILE
// =====================================================

const getProfile = asyncHandler(async (req, res) => {
  const user = await getProfileService(req.user.id);

  return res.status(200).json({
    success: true,
    data: user,
  });
});

// =====================================================
// REFRESH ACCESS TOKEN
// =====================================================

const refreshToken = asyncHandler(async (req, res) => {
  // Get refresh token from HTTP-only cookie
  const token = req.cookies.refreshToken;

  const result =
    await refreshAccessToken(token);

  return res.status(200).json({
    success: true,
    message:
      "Access token refreshed successfully.",
    data: result,
  });
});

// =====================================================
// LOGOUT
// =====================================================

const logout = asyncHandler(async (req, res) => {
  // Get refresh token from HTTP-only cookie
  const token = req.cookies.refreshToken;

  // Remove refresh token from database
  await logoutUser(token);

  // Remove refresh token cookie
  res.clearCookie(
    "refreshToken",
    {
      httpOnly: true,
      secure:
        process.env.NODE_ENV === "production",
      sameSite: "strict",
    }
  );

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
});

// =====================================================
// FORGOT PASSWORD
// =====================================================

const forgotPassword = asyncHandler(async (req, res) => {
  const result =
    await forgotPasswordService(
      req.body.email
    );

  return res.status(200).json({
    success: true,
    message: result,
  });
});

// =====================================================
// RESET PASSWORD
// =====================================================

const resetPassword = asyncHandler(async (req, res) => {
  const result =
    await resetPasswordService(
      req.params.token,
      req.body.password
    );

  return res.status(200).json({
    success: true,
    message: result,
  });
});

// =====================================================
// VERIFY EMAIL
// =====================================================

const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.params;

  const result =
    await verifyEmailService(token);

  return res.status(200).json({
    success: true,
    message: result.message,
  });
});

// =====================================================
// SET PASSWORD
// =====================================================

const setPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  // Password required
  if (!password) {
    throw new AppError(
      "Password is required.",
      400,
      "PASSWORD_REQUIRED"
    );
  }

  // Minimum password length
  if (password.length < 8) {
    throw new AppError(
      "Password must be at least 8 characters.",
      400,
      "INVALID_PASSWORD"
    );
  }

  const result =
    await setPasswordService(
      token,
      password
    );

  return res.status(200).json({
    success: true,
    message: result.message,
  });
});

// =====================================================
// RESEND PASSWORD SETUP EMAIL
// =====================================================

const resendPasswordSetupEmail = asyncHandler(
  async (req, res) => {
    const result =
      await resendPasswordSetupEmailService(
        req.body.email
      );

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  }
);

// =====================================================
// RESEND VERIFICATION EMAIL
// =====================================================

const resendVerificationEmail =
  asyncHandler(async (req, res) => {
    const result =
      await resendVerificationEmailService(
        req.body.email
      );

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  });

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  login,
  superAdminLogin,
  getProfile,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  verifyEmail,
  setPassword,
  resendPasswordSetupEmail,
  resendVerificationEmail,
};

// const {
//   loginUser,
//   refreshAccessToken,
//   logoutUser,
//   forgotPasswordService,
//   resetPasswordService,
//   verifyEmailService,
//   setPasswordService,
//   resendVerificationEmailService,
//   getProfileService,
//   resendPasswordSetupEmailService,
// } = require("../services/authService");

// const AppError = require("../utils/AppError");
// const asyncHandler = require("../middleware/asyncHandler");

// // =====================================================
// // REFRESH TOKEN COOKIE OPTIONS
// // =====================================================

// const refreshCookieOptions = {
//   httpOnly: true,

//   // Development: false
//   // Production: true
//   secure: process.env.NODE_ENV === "production",

//   sameSite: "strict",

//   maxAge: 7 * 24 * 60 * 60 * 1000,
// };

// // =====================================================
// // LOGIN
// // =====================================================

// const login = asyncHandler(async (req, res) => {
//   const result = await loginUser(req.body);

//   // Store refresh token in HTTP-only cookie
//   res.cookie(
//     "refreshToken",
//     result.refreshToken,
//     refreshCookieOptions
//   );

//   // Do not send refresh token in JSON response
//   const {
//     refreshToken,
//     ...responseData
//   } = result;

//   return res.status(200).json({
//     success: true,
//     message: "Login successful.",
//     data: responseData,
//   });
// });

// // =====================================================
// // GET PROFILE
// // =====================================================

// const getProfile = asyncHandler(async (req, res) => {
//   const user = await getProfileService(req.user.id);

//   return res.status(200).json({
//     success: true,
//     data: user,
//   });
// });



// // =====================================================
// // REFRESH ACCESS TOKEN
// // =====================================================

// const refreshToken = asyncHandler(async (req, res) => {
//   // Get refresh token from HTTP-only cookie
//   const token = req.cookies.refreshToken;

//   const result =
//     await refreshAccessToken(token);

//   return res.status(200).json({
//     success: true,
//     message:
//       "Access token refreshed successfully.",
//     data: result,
//   });
// });

// // =====================================================
// // LOGOUT
// // =====================================================

// const logout = asyncHandler(async (req, res) => {
//   // Get refresh token from HTTP-only cookie
//   const token = req.cookies.refreshToken;

//   // Remove refresh token from database
//   await logoutUser(token);

//   // Remove refresh token cookie
//   res.clearCookie(
//     "refreshToken",
//     {
//       httpOnly: true,
//       secure:
//         process.env.NODE_ENV === "production",
//       sameSite: "strict",
//     }
//   );

//   return res.status(200).json({
//     success: true,
//     message: "Logged out successfully.",
//   });
// });

// // =====================================================
// // FORGOT PASSWORD
// // =====================================================

// const forgotPassword = asyncHandler(async (req, res) => {
//   const result =
//     await forgotPasswordService(
//       req.body.email
//     );

//   return res.status(200).json({
//     success: true,
//     message: result,
//   });
// });

// // =====================================================
// // RESET PASSWORD
// // =====================================================

// const resetPassword = asyncHandler(async (req, res) => {
//   const result =
//     await resetPasswordService(
//       req.params.token,
//       req.body.password
//     );

//   return res.status(200).json({
//     success: true,
//     message: result,
//   });
// });

// // =====================================================
// // VERIFY EMAIL
// // =====================================================

// const verifyEmail = asyncHandler(async (req, res) => {
//   const { token } = req.params;

//   const result =
//     await verifyEmailService(token);

//   return res.status(200).json({
//     success: true,
//     message: result.message,
//   });
// });

// // =====================================================
// // SET PASSWORD
// // =====================================================

// const setPassword = asyncHandler(async (req, res) => {
//   const { token } = req.params;
//   const { password } = req.body;

//   // Password required
//   if (!password) {
//     throw new AppError(
//       "Password is required.",
//       400,
//       "PASSWORD_REQUIRED"
//     );
//   }

//   // Minimum password length
//   if (password.length < 8) {
//     throw new AppError(
//       "Password must be at least 8 characters.",
//       400,
//       "INVALID_PASSWORD"
//     );
//   }

//   const result =
//     await setPasswordService(
//       token,
//       password
//     );

//   return res.status(200).json({
//     success: true,
//     message: result.message,
//   });
// });



// // =====================================================
// // RESEND PASSWORD SETUP EMAIL
// // =====================================================

// const resendPasswordSetupEmail = asyncHandler(
//   async (req, res) => {
//     const result =
//       await resendPasswordSetupEmailService(
//         req.body.email
//       );

//     return res.status(200).json({
//       success: true,
//       message: result.message,
//     });
//   }
// );



// // =====================================================
// // RESEND VERIFICATION EMAIL
// // =====================================================

// const resendVerificationEmail =
//   asyncHandler(async (req, res) => {
//     const result =
//       await resendVerificationEmailService(
//         req.body.email
//       );

//     return res.status(200).json({
//       success: true,
//       message: result.message,
//     });
//   });

// // =====================================================
// // EXPORT
// // =====================================================

// module.exports = {
//   login,
//   getProfile,
//   refreshToken,
//   logout,
//   forgotPassword,
//   resetPassword,
//   verifyEmail,
//   setPassword,
//   resendPasswordSetupEmail,
//   resendVerificationEmail,
// };

