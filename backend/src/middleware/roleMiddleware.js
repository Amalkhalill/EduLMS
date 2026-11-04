const AppError = require("../utils/AppError");

const authorize = (...roles) => {
  return (req, res, next) => {
    const userRole = req.user.role;

    if (!roles.includes(userRole)) {
      return next(
        new AppError(
          "Access denied.",
          403,
          "ACCESS_DENIED"
        )
      ); 
    }

    
    next();
  };
};

module.exports = authorize;