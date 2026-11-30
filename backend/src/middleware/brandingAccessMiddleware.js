
"use strict";

const { School } = require("../models");

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function sendError(res, statusCode, code, message) {
  return res.status(statusCode).json({
    success: false,
    code,
    message,
  });
}

const ensureMyBrandingAccess = async (req, res, next) => {
  try {
    if (req.user?.role !== "admin") {
      return sendError(
        res,
        403,
        "ACCESS_DENIED",
        "Only school admins can update their school's branding."
      );
    }

    if (!req.user.schoolId) {
      return sendError(
        res,
        403,
        "SCHOOL_REQUIRED",
        "Your account is not assigned to a school."
      );
    }

    const school = await School.findByPk(req.user.schoolId);

    if (!school) {
      return sendError(
        res,
        404,
        "SCHOOL_NOT_FOUND",
        "School not found."
      );
    }

    req.brandingSchool = school;
    return next();
  } catch (error) {
    return next(error);
  }
};

const ensureSchoolBrandingAccess = async (req, res, next) => {
  try {
    const role = req.user?.role;
    const userSchoolId = req.user?.schoolId;
    const requestedSchoolId = req.params.schoolId;

    if (!["super_admin", "admin"].includes(role)) {
      return sendError(
        res,
        403,
        "ACCESS_DENIED",
        "You are not allowed to access school branding."
      );
    }

    // Ghalat format ki id PostgreSQL tak jaye to 500 error aata hai.
    if (!UUID_REGEX.test(String(requestedSchoolId || ""))) {
      return sendError(
        res,
        400,
        "INVALID_SCHOOL_ID",
        "School ID is not valid."
      );
    }

    // Check tenant ownership before querying the requested school.
    if (
      role === "admin" &&
      (!userSchoolId || userSchoolId !== requestedSchoolId)
    ) {
      return sendError(
        res,
        403,
        "SCHOOL_ACCESS_DENIED",
        "You cannot access another school's branding."
      );
    }

    const school = await School.findByPk(requestedSchoolId);

    if (!school) {
      return sendError(
        res,
        404,
        "SCHOOL_NOT_FOUND",
        "School not found."
      );
    }

    req.brandingSchool = school;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  ensureMyBrandingAccess,
  ensureSchoolBrandingAccess,
};
// "use strict";

// const { School } = require("../models");

// function sendError(res, statusCode, code, message) {
//   return res.status(statusCode).json({
//     success: false,
//     code,
//     message,
//   });
// }

// const ensureMyBrandingAccess = async (req, res, next) => {
//   try {
//     if (req.user?.role !== "admin") {
//       return sendError(
//         res,
//         403,
//         "ACCESS_DENIED",
//         "Only school admins can update their school's branding."
//       );
//     }

//     if (!req.user.schoolId) {
//       return sendError(
//         res,
//         403,
//         "SCHOOL_REQUIRED",
//         "Your account is not assigned to a school."
//       );
//     }

//     const school = await School.findByPk(req.user.schoolId);

//     if (!school) {
//       return sendError(
//         res,
//         404,
//         "SCHOOL_NOT_FOUND",
//         "School not found."
//       );
//     }

//     req.brandingSchool = school;
//     return next();
//   } catch (error) {
//     return next(error);
//   }
// };

// const ensureSchoolBrandingAccess = async (req, res, next) => {
//   try {
//     const role = req.user?.role;
//     const userSchoolId = req.user?.schoolId;
//     const requestedSchoolId = req.params.schoolId;

//     if (!["super_admin", "admin"].includes(role)) {
//       return sendError(
//         res,
//         403,
//         "ACCESS_DENIED",
//         "You are not allowed to access school branding."
//       );
//     }

//     // Check tenant ownership before querying the requested school.
//     if (
//       role === "admin" &&
//       (!userSchoolId || userSchoolId !== requestedSchoolId)
//     ) {
//       return sendError(
//         res,
//         403,
//         "SCHOOL_ACCESS_DENIED",
//         "You cannot access another school's branding."
//       );
//     }

//     const school = await School.findByPk(requestedSchoolId);

//     if (!school) {
//       return sendError(
//         res,
//         404,
//         "SCHOOL_NOT_FOUND",
//         "School not found."
//       );
//     }

//     req.brandingSchool = school;
//     return next();
//   } catch (error) {
//     return next(error);
//   }
// };

// module.exports = {
//   ensureMyBrandingAccess,
//   ensureSchoolBrandingAccess,
// };
