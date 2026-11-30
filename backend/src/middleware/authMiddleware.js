
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const School = require("../models/School");
const AppError = require("../utils/AppError");
const { getDashboardLockService } = require("../services/submissionService");
const { isAllowedWhileLocked } = require("../utils/dashboardLockPolicy");

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError(
        "No token provided.",
        401,
        "NO_TOKEN_PROVIDED"
      );
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findByPk(decoded.id);

    if (!user) {
      throw new AppError(
        "User not found.",
        401,
        "USER_NOT_FOUND"
      );
    }

    if (!user.isActive) {
      throw new AppError(
        "Your account is inactive.",
        403,
        "ACCOUNT_INACTIVE"
      );
    }

    req.user = user;

    // Super Admin does not belong to a school
    if (user.role !== "super_admin" && user.schoolId) {
      const school = await School.findByPk(user.schoolId);

      if (!school) {
        throw new AppError(
          "Your assigned school no longer exists.",
          403,
          "SCHOOL_NOT_FOUND"
        );
      }

      if (school.status !== "active") {
        throw new AppError(
          "Your school is currently inactive. Please contact the administrator.",
          403,
          "SCHOOL_INACTIVE"
        );
      }
    }
    // Dashboard Lock: students with an active locked attempt can only use the allow-list
    if (user.role === "student") {
      const lock = await getDashboardLockService(user);

      req.dashboardLock = lock;

      if (lock.locked && !isAllowedWhileLocked(req.originalUrl, lock)) {
        throw new AppError(
          "Finish your current assessment before using the dashboard.",
          423,
          "DASHBOARD_LOCKED"
        );
      }
    }

    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return next(
        new AppError(
          "Invalid or expired token.",
          401,
          "INVALID_OR_EXPIRED_TOKEN"
        )
      );
    }

    return next(error);
  }
};

module.exports = protect;
