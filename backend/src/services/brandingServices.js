
"use strict";

const { School, PlatformBranding } = require("../models");
const AppError = require("../utils/AppError");

const DEFAULT_BRANDING = {
  platformName: "EduLMS",
  logoUrl: null,
  primaryColor: "#2563EB",
  secondaryColor: "#0F172A",
  faviconUrl: null,
};

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

const LOGO_PATH_REGEX =
  /^\/uploads\/branding\/[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp)$/i;

// ============================================
// SERIALIZE SCHOOL BRANDING
// ============================================

function serializeBranding(school) {
  return {
    schoolId: school.id,
    schoolName: school.name,
    schoolCode: school.code,
    logoUrl: school.logoUrl,
    primaryColor: school.primaryColor,
    secondaryColor: school.secondaryColor,
    faviconUrl: school.faviconUrl,
  };
}

// ============================================
// SERIALIZE PLATFORM BRANDING
// ============================================

function serializePlatformBranding(branding) {
  return {
    schoolId: null,
    schoolName: branding.platformName,
    platformName: branding.platformName,
    logoUrl: branding.logoUrl,
    primaryColor: branding.primaryColor,
    secondaryColor: branding.secondaryColor,
    faviconUrl: branding.faviconUrl,
  };
}

// ============================================
// GET OR CREATE PLATFORM BRANDING
// ============================================

async function getPlatformBrandingRecord() {
  const [branding] = await PlatformBranding.findOrCreate({
    where: { key: "default" },
    defaults: DEFAULT_BRANDING,
  });

  return branding;
}

// ============================================
// FIND SCHOOL
// ============================================

async function findSchoolById(schoolId) {
  const school = await School.findByPk(schoolId);

  if (!school) {
    throw new AppError(
      "School not found.",
      404,
      "SCHOOL_NOT_FOUND"
    );
  }

  return school;
}

// ============================================
// CHECK BRANDING PERMISSIONS
// ============================================

function assertBrandingManager(user, schoolId) {
  if (!["super_admin", "admin"].includes(user?.role)) {
    throw new AppError(
      "You are not allowed to manage branding.",
      403,
      "ACCESS_DENIED"
    );
  }

  if (
    user.role === "admin" &&
    (!user.schoolId || user.schoolId !== schoolId)
  ) {
    throw new AppError(
      "You cannot manage another school's branding.",
      403,
      "SCHOOL_ACCESS_DENIED"
    );
  }
}

// ============================================
// VALIDATE BRANDING PAYLOAD
// ============================================

function validateBrandingPayload(payload, allowedFields) {
  if (
    !payload ||
    typeof payload !== "object" ||
    Array.isArray(payload)
  ) {
    throw new AppError(
      "A valid branding object is required.",
      400,
      "INVALID_BRANDING_PAYLOAD"
    );
  }

  // Logo uploads must use their dedicated endpoint.
  if (
    Object.prototype.hasOwnProperty.call(payload, "logoUrl")
  ) {
    throw new AppError(
      "Upload the logo through the dedicated logo upload endpoint.",
      400,
      "LOGO_UPLOAD_REQUIRED"
    );
  }

  const updates = {};

  for (const field of allowedFields) {
    if (payload[field] !== undefined) {
      updates[field] = payload[field];
    }
  }

  // Reject unsupported fields instead of silently ignoring them.
  // (themeMode is intentionally NOT allowed: theme is a per-user
  // preference now, not a branding setting.)
  const unsupportedFields = Object.keys(payload).filter(
    (field) => !allowedFields.includes(field)
  );

  if (unsupportedFields.length > 0) {
    throw new AppError(
      `Unsupported branding field(s): ${unsupportedFields.join(", ")}.`,
      400,
      "UNSUPPORTED_BRANDING_FIELD"
    );
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError(
      "Provide at least one supported branding field.",
      400,
      "NO_BRANDING_CHANGES"
    );
  }

  // Validate colors.
  for (const field of ["primaryColor", "secondaryColor"]) {
    if (
      updates[field] !== undefined &&
      (
        typeof updates[field] !== "string" ||
        !HEX_COLOR_REGEX.test(updates[field])
      )
    ) {
      throw new AppError(
        `${field} must be a valid six-digit hex color.`,
        400,
        "INVALID_BRANDING_COLOR"
      );
    }
  }

  // Validate favicon URL.
  if (updates.faviconUrl !== undefined) {
    const value = updates.faviconUrl;

    if (value !== null) {
      if (typeof value !== "string" || !value.trim()) {
        throw new AppError(
          "faviconUrl must be a valid HTTP(S) URL or null.",
          400,
          "INVALID_FAVICON_URL"
        );
      }

      let parsedUrl;

      try {
        parsedUrl = new URL(value);
      } catch {
        throw new AppError(
          "faviconUrl must be a valid HTTP(S) URL or null.",
          400,
          "INVALID_FAVICON_URL"
        );
      }

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new AppError(
          "faviconUrl must use HTTP or HTTPS.",
          400,
          "INVALID_FAVICON_URL"
        );
      }
    }
  }

  return updates;
}

// ============================================
// GET PUBLIC SCHOOL BRANDING
// ============================================

async function getPublicBranding(schoolCode) {
  if (typeof schoolCode !== "string" || !schoolCode.trim()) {
    throw new AppError(
      "School code is required.",
      400,
      "SCHOOL_CODE_REQUIRED"
    );
  }

  const school = await School.findOne({
    where: {
      code: schoolCode.trim(),
      status: "active",
    },
    attributes: [
      "id",
      "name",
      "code",
      "logoUrl",
      "primaryColor",
      "secondaryColor",
      "faviconUrl",
    ],
  });

  if (!school) {
    throw new AppError(
      "Active school not found.",
      404,
      "SCHOOL_NOT_FOUND"
    );
  }

  return serializeBranding(school);
}

// ============================================
// GET PUBLIC PLATFORM BRANDING (Super Admin login page)
// ============================================
// Public endpoint hai, is liye DB mein kuch likhta nahi:
// findOne use hota hai, findOrCreate nahi.

async function getPublicPlatformBranding() {
  const branding = await PlatformBranding.findOne({
    where: { key: "default" },
  });

  return serializePlatformBranding(branding || DEFAULT_BRANDING);
}

// ============================================
// GET MY BRANDING
// ============================================

async function getMyBranding(user) {
  if (user?.role === "super_admin") {
    const branding = await getPlatformBrandingRecord();

    return serializePlatformBranding(branding);
  }

  if (!user?.schoolId) {
    throw new AppError(
      "Your account is not assigned to a school.",
      403,
      "SCHOOL_REQUIRED"
    );
  }

  const school = await findSchoolById(user.schoolId);

  if (school.status !== "active") {
    throw new AppError(
      "Your school is not active.",
      403,
      "SCHOOL_INACTIVE"
    );
  }

  return serializeBranding(school);
}

// ============================================
// GET SPECIFIC SCHOOL BRANDING
// ============================================

async function getSchoolBranding(user, schoolId) {
  assertBrandingManager(user, schoolId);

  const school = await findSchoolById(schoolId);

  return serializeBranding(school);
}

// ============================================
// UPDATE SCHOOL BRANDING
// ============================================

async function updateSchoolBranding(user, schoolId, payload) {
  assertBrandingManager(user, schoolId);

  const updates = validateBrandingPayload(payload, [
    "primaryColor",
    "secondaryColor",
    "faviconUrl",
  ]);

  const school = await findSchoolById(schoolId);

  await school.update(updates);

  return serializeBranding(school);
}

// ============================================
// UPDATE PLATFORM BRANDING
// ============================================

async function updatePlatformBranding(user, payload) {
  if (user?.role !== "super_admin") {
    throw new AppError(
      "Only the Super Admin can manage platform branding.",
      403,
      "ACCESS_DENIED"
    );
  }

  const updates = validateBrandingPayload(payload, [
    "platformName",
    "primaryColor",
    "secondaryColor",
    "faviconUrl",
  ]);

  if (updates.platformName !== undefined) {
    if (
      typeof updates.platformName !== "string" ||
      !updates.platformName.trim() ||
      updates.platformName.trim().length > 100
    ) {
      throw new AppError(
        "platformName must contain between 1 and 100 characters.",
        400,
        "INVALID_PLATFORM_NAME"
      );
    }

    updates.platformName = updates.platformName.trim();
  }

  const branding = await getPlatformBrandingRecord();

  await branding.update(updates);

  return serializePlatformBranding(branding);
}

// ============================================
// UPDATE PLATFORM LOGO
// ============================================

async function updatePlatformLogo(user, logoUrl) {
  if (user?.role !== "super_admin") {
    throw new AppError(
      "Only the Super Admin can update the platform logo.",
      403,
      "ACCESS_DENIED"
    );
  }

  if (
    typeof logoUrl !== "string" ||
    !LOGO_PATH_REGEX.test(logoUrl)
  ) {
    throw new AppError(
      "A valid uploaded logo path is required.",
      400,
      "INVALID_LOGO_PATH"
    );
  }

  const branding = await getPlatformBrandingRecord();

  await branding.update({ logoUrl });

  return serializePlatformBranding(branding);
}

// ============================================
// UPDATE SCHOOL LOGO
// ============================================

async function updateSchoolLogo(user, schoolId, logoUrl) {
  assertBrandingManager(user, schoolId);

  if (
    typeof logoUrl !== "string" ||
    !LOGO_PATH_REGEX.test(logoUrl)
  ) {
    throw new AppError(
      "A valid uploaded logo path is required.",
      400,
      "INVALID_LOGO_PATH"
    );
  }

  const school = await findSchoolById(schoolId);

  await school.update({ logoUrl });

  return serializeBranding(school);
}

// ============================================
// UPDATE MY BRANDING
// ============================================

async function updateMyBranding(user, payload) {
  if (user?.role === "super_admin") {
    return updatePlatformBranding(user, payload);
  }

  if (user?.role === "admin") {
    if (!user.schoolId) {
      throw new AppError(
        "Your account is not assigned to a school.",
        403,
        "SCHOOL_REQUIRED"
      );
    }

    return updateSchoolBranding(
      user,
      user.schoolId,
      payload
    );
  }

  throw new AppError(
    "You are not allowed to manage branding.",
    403,
    "ACCESS_DENIED"
  );
}

// ============================================
// UPDATE MY LOGO
// ============================================

async function updateMyLogo(user, logoUrl) {
  if (user?.role === "super_admin") {
    return updatePlatformLogo(user, logoUrl);
  }

  if (user?.role === "admin") {
    if (!user.schoolId) {
      throw new AppError(
        "Your account is not assigned to a school.",
        403,
        "SCHOOL_REQUIRED"
      );
    }

    return updateSchoolLogo(
      user,
      user.schoolId,
      logoUrl
    );
  }

  throw new AppError(
    "You are not allowed to manage branding.",
    403,
    "ACCESS_DENIED"
  );
}

// ============================================
// EXPORTS
// ============================================

module.exports = {
  getPublicBranding,
  getPublicPlatformBranding,
  getMyBranding,
  getSchoolBranding,
  updateSchoolBranding,
  updateSchoolLogo,
  updatePlatformBranding,
  updatePlatformLogo,
  updateMyBranding,
  updateMyLogo,
};

// "use strict";

// const { School, PlatformBranding } = require("../models");
// const AppError = require("../utils/AppError");

// const DEFAULT_BRANDING = {
//   platformName: "EduLMS",
//   logoUrl: null,
//   primaryColor: "#2563EB",
//   secondaryColor: "#0F172A",
//   faviconUrl: null,
// };

// const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

// const LOGO_PATH_REGEX =
//   /^\/uploads\/branding\/[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp)$/i;

// // ============================================
// // SERIALIZE SCHOOL BRANDING
// // ============================================

// function serializeBranding(school) {
//   return {
//     schoolId: school.id,
//     schoolName: school.name,
//     schoolCode: school.code,
//     logoUrl: school.logoUrl,
//     primaryColor: school.primaryColor,
//     secondaryColor: school.secondaryColor,
//     faviconUrl: school.faviconUrl,
//   };
// }

// // ============================================
// // SERIALIZE PLATFORM BRANDING
// // ============================================

// function serializePlatformBranding(branding) {
//   return {
//     schoolId: null,
//     schoolName: branding.platformName,
//     platformName: branding.platformName,
//     logoUrl: branding.logoUrl,
//     primaryColor: branding.primaryColor,
//     secondaryColor: branding.secondaryColor,
//     faviconUrl: branding.faviconUrl,
//   };
// }

// // ============================================
// // GET OR CREATE PLATFORM BRANDING
// // ============================================

// async function getPlatformBrandingRecord() {
//   const [branding] = await PlatformBranding.findOrCreate({
//     where: { key: "default" },
//     defaults: DEFAULT_BRANDING,
//   });

//   return branding;
// }

// // ============================================
// // FIND SCHOOL
// // ============================================

// async function findSchoolById(schoolId) {
//   const school = await School.findByPk(schoolId);

//   if (!school) {
//     throw new AppError(
//       "School not found.",
//       404,
//       "SCHOOL_NOT_FOUND"
//     );
//   }

//   return school;
// }

// // ============================================
// // CHECK BRANDING PERMISSIONS
// // ============================================

// function assertBrandingManager(user, schoolId) {
//   if (!["super_admin", "admin"].includes(user?.role)) {
//     throw new AppError(
//       "You are not allowed to manage branding.",
//       403,
//       "ACCESS_DENIED"
//     );
//   }

//   if (
//     user.role === "admin" &&
//     (!user.schoolId || user.schoolId !== schoolId)
//   ) {
//     throw new AppError(
//       "You cannot manage another school's branding.",
//       403,
//       "SCHOOL_ACCESS_DENIED"
//     );
//   }
// }

// // ============================================
// // VALIDATE BRANDING PAYLOAD
// // ============================================

// function validateBrandingPayload(payload, allowedFields) {
//   if (
//     !payload ||
//     typeof payload !== "object" ||
//     Array.isArray(payload)
//   ) {
//     throw new AppError(
//       "A valid branding object is required.",
//       400,
//       "INVALID_BRANDING_PAYLOAD"
//     );
//   }

//   // Logo uploads must use their dedicated endpoint.
//   if (
//     Object.prototype.hasOwnProperty.call(payload, "logoUrl")
//   ) {
//     throw new AppError(
//       "Upload the logo through the dedicated logo upload endpoint.",
//       400,
//       "LOGO_UPLOAD_REQUIRED"
//     );
//   }

//   const updates = {};

//   for (const field of allowedFields) {
//     if (payload[field] !== undefined) {
//       updates[field] = payload[field];
//     }
//   }

//   // Reject unsupported fields instead of silently ignoring them.
//   const unsupportedFields = Object.keys(payload).filter(
//     (field) => !allowedFields.includes(field)
//   );

//   if (unsupportedFields.length > 0) {
//     throw new AppError(
//       `Unsupported branding field(s): ${unsupportedFields.join(", ")}.`,
//       400,
//       "UNSUPPORTED_BRANDING_FIELD"
//     );
//   }

//   if (Object.keys(updates).length === 0) {
//     throw new AppError(
//       "Provide at least one supported branding field.",
//       400,
//       "NO_BRANDING_CHANGES"
//     );
//   }

//   // Validate colors.
//   for (const field of ["primaryColor", "secondaryColor"]) {
//     if (
//       updates[field] !== undefined &&
//       (
//         typeof updates[field] !== "string" ||
//         !HEX_COLOR_REGEX.test(updates[field])
//       )
//     ) {
//       throw new AppError(
//         `${field} must be a valid six-digit hex color.`,
//         400,
//         "INVALID_BRANDING_COLOR"
//       );
//     }
//   }

//   // Validate favicon URL.
//   if (updates.faviconUrl !== undefined) {
//     const value = updates.faviconUrl;

//     if (value !== null) {
//       if (typeof value !== "string" || !value.trim()) {
//         throw new AppError(
//           "faviconUrl must be a valid HTTP(S) URL or null.",
//           400,
//           "INVALID_FAVICON_URL"
//         );
//       }

//       let parsedUrl;

//       try {
//         parsedUrl = new URL(value);
//       } catch {
//         throw new AppError(
//           "faviconUrl must be a valid HTTP(S) URL or null.",
//           400,
//           "INVALID_FAVICON_URL"
//         );
//       }

//       if (!["http:", "https:"].includes(parsedUrl.protocol)) {
//         throw new AppError(
//           "faviconUrl must use HTTP or HTTPS.",
//           400,
//           "INVALID_FAVICON_URL"
//         );
//       }
//     }
//   }

//   return updates;
// }

// // ============================================
// // GET PUBLIC SCHOOL BRANDING
// // ============================================

// async function getPublicBranding(schoolCode) {
//   const school = await School.findOne({
//     where: {
//       code: schoolCode,
//       status: "active",
//     },
//     attributes: [
//       "id",
//       "name",
//       "code",
//       "logoUrl",
//       "primaryColor",
//       "secondaryColor",
//       "faviconUrl",
//     ],
//   });

//   if (!school) {
//     throw new AppError(
//       "Active school not found.",
//       404,
//       "SCHOOL_NOT_FOUND"
//     );
//   }

//   return serializeBranding(school);
// }

// // ============================================
// // GET MY BRANDING
// // ============================================

// async function getMyBranding(user) {
//   if (user?.role === "super_admin") {
//     const branding = await getPlatformBrandingRecord();

//     return serializePlatformBranding(branding);
//   }

//   if (!user?.schoolId) {
//     throw new AppError(
//       "Your account is not assigned to a school.",
//       403,
//       "SCHOOL_REQUIRED"
//     );
//   }

//   const school = await findSchoolById(user.schoolId);

//   if (school.status !== "active") {
//     throw new AppError(
//       "Your school is not active.",
//       403,
//       "SCHOOL_INACTIVE"
//     );
//   }

//   return serializeBranding(school);
// }

// // ============================================
// // GET SPECIFIC SCHOOL BRANDING
// // ============================================

// async function getSchoolBranding(user, schoolId) {
//   assertBrandingManager(user, schoolId);

//   const school = await findSchoolById(schoolId);

//   return serializeBranding(school);
// }

// // ============================================
// // UPDATE SCHOOL BRANDING
// // ============================================

// async function updateSchoolBranding(user, schoolId, payload) {
//   assertBrandingManager(user, schoolId);

//   const updates = validateBrandingPayload(payload, [
//     "primaryColor",
//     "secondaryColor",
//     "faviconUrl",
//   ]);

//   const school = await findSchoolById(schoolId);

//   await school.update(updates);

//   return serializeBranding(school);
// }

// // ============================================
// // UPDATE PLATFORM BRANDING
// // ============================================

// async function updatePlatformBranding(user, payload) {
//   if (user?.role !== "super_admin") {
//     throw new AppError(
//       "Only the Super Admin can manage platform branding.",
//       403,
//       "ACCESS_DENIED"
//     );
//   }

//   const updates = validateBrandingPayload(payload, [
//     "platformName",
//     "primaryColor",
//     "secondaryColor",
//     "faviconUrl",
//   ]);

//   if (updates.platformName !== undefined) {
//     if (
//       typeof updates.platformName !== "string" ||
//       !updates.platformName.trim() ||
//       updates.platformName.trim().length > 100
//     ) {
//       throw new AppError(
//         "platformName must contain between 1 and 100 characters.",
//         400,
//         "INVALID_PLATFORM_NAME"
//       );
//     }

//     updates.platformName = updates.platformName.trim();
//   }

//   const branding = await getPlatformBrandingRecord();

//   await branding.update(updates);

//   return serializePlatformBranding(branding);
// }

// // ============================================
// // UPDATE PLATFORM LOGO
// // ============================================

// async function updatePlatformLogo(user, logoUrl) {
//   if (user?.role !== "super_admin") {
//     throw new AppError(
//       "Only the Super Admin can update the platform logo.",
//       403,
//       "ACCESS_DENIED"
//     );
//   }

//   if (
//     typeof logoUrl !== "string" ||
//     !LOGO_PATH_REGEX.test(logoUrl)
//   ) {
//     throw new AppError(
//       "A valid uploaded logo path is required.",
//       400,
//       "INVALID_LOGO_PATH"
//     );
//   }

//   const branding = await getPlatformBrandingRecord();

//   await branding.update({ logoUrl });

//   return serializePlatformBranding(branding);
// }

// // ============================================
// // UPDATE SCHOOL LOGO
// // ============================================

// async function updateSchoolLogo(user, schoolId, logoUrl) {
//   assertBrandingManager(user, schoolId);

//   if (
//     typeof logoUrl !== "string" ||
//     !LOGO_PATH_REGEX.test(logoUrl)
//   ) {
//     throw new AppError(
//       "A valid uploaded logo path is required.",
//       400,
//       "INVALID_LOGO_PATH"
//     );
//   }

//   const school = await findSchoolById(schoolId);

//   await school.update({ logoUrl });

//   return serializeBranding(school);
// }

// // ============================================
// // UPDATE MY BRANDING
// // ============================================

// async function updateMyBranding(user, payload) {
//   if (user?.role === "super_admin") {
//     return updatePlatformBranding(user, payload);
//   }

//   if (user?.role === "admin") {
//     if (!user.schoolId) {
//       throw new AppError(
//         "Your account is not assigned to a school.",
//         403,
//         "SCHOOL_REQUIRED"
//       );
//     }

//     return updateSchoolBranding(
//       user,
//       user.schoolId,
//       payload
//     );
//   }

//   throw new AppError(
//     "You are not allowed to manage branding.",
//     403,
//     "ACCESS_DENIED"
//   );
// }

// // ============================================
// // UPDATE MY LOGO
// // ============================================

// async function updateMyLogo(user, logoUrl) {
//   if (user?.role === "super_admin") {
//     return updatePlatformLogo(user, logoUrl);
//   }

//   if (user?.role === "admin") {
//     if (!user.schoolId) {
//       throw new AppError(
//         "Your account is not assigned to a school.",
//         403,
//         "SCHOOL_REQUIRED"
//       );
//     }

//     return updateSchoolLogo(
//       user,
//       user.schoolId,
//       logoUrl
//     );
//   }

//   throw new AppError(
//     "You are not allowed to manage branding.",
//     403,
//     "ACCESS_DENIED"
//   );
// }

// // ============================================
// // EXPORTS
// // ============================================

// module.exports = {
//   getPublicBranding,
//   getMyBranding,
//   getSchoolBranding,
//   updateSchoolBranding,
//   updateSchoolLogo,
//   updatePlatformBranding,
//   updatePlatformLogo,
//   updateMyBranding,
//   updateMyLogo,
// };

// "use strict";

// const { School, PlatformBranding } = require("../models");
// const AppError = require("../utils/AppError");

// const DEFAULT_BRANDING = {
//   platformName: "EduLMS",
//   logoUrl: null,
//   primaryColor: "#2563EB",
//   secondaryColor: "#0F172A",
//   themeMode: "light",
//   faviconUrl: null,
// };

// const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
// const LOGO_PATH_REGEX =
//   /^\/uploads\/branding\/[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp)$/i;

// function serializeBranding(school) {
//   return {
//     schoolId: school.id,
//     schoolName: school.name,
//     schoolCode: school.code,
//     logoUrl: school.logoUrl,
//     primaryColor: school.primaryColor,
//     secondaryColor: school.secondaryColor,
//     themeMode: school.themeMode,
//     faviconUrl: school.faviconUrl,
//   };
// }

// function serializePlatformBranding(branding) {
//   return {
//     schoolId: null,
//     schoolName: branding.platformName,
//     platformName: branding.platformName,
//     logoUrl: branding.logoUrl,
//     primaryColor: branding.primaryColor,
//     secondaryColor: branding.secondaryColor,
//     themeMode: branding.themeMode,
//     faviconUrl: branding.faviconUrl,
//   };
// }

// async function getPlatformBrandingRecord() {
//   const [branding] = await PlatformBranding.findOrCreate({
//     where: { key: "default" },
//     defaults: DEFAULT_BRANDING,
//   });

//   return branding;
// }

// async function findSchoolById(schoolId) {
//   const school = await School.findByPk(schoolId);

//   if (!school) {
//     throw new AppError(
//       "School not found.",
//       404,
//       "SCHOOL_NOT_FOUND"
//     );
//   }

//   return school;
// }

// function assertBrandingManager(user, schoolId) {
//   if (!["super_admin", "admin"].includes(user?.role)) {
//     throw new AppError(
//       "You are not allowed to manage branding.",
//       403,
//       "ACCESS_DENIED"
//     );
//   }

//   if (
//     user.role === "admin" &&
//     (!user.schoolId || user.schoolId !== schoolId)
//   ) {
//     throw new AppError(
//       "You cannot manage another school's branding.",
//       403,
//       "SCHOOL_ACCESS_DENIED"
//     );
//   }
// }

// function validateBrandingPayload(payload, allowedFields) {
//   if (
//     !payload ||
//     typeof payload !== "object" ||
//     Array.isArray(payload)
//   ) {
//     throw new AppError(
//       "A valid branding object is required.",
//       400,
//       "INVALID_BRANDING_PAYLOAD"
//     );
//   }

//   // Logo uploads must use their dedicated upload endpoint.
//   if (Object.prototype.hasOwnProperty.call(payload, "logoUrl")) {
//     throw new AppError(
//       "Upload the logo through the dedicated logo upload endpoint.",
//       400,
//       "LOGO_UPLOAD_REQUIRED"
//     );
//   }

//   const updates = {};

//   for (const field of allowedFields) {
//     if (payload[field] !== undefined) {
//       updates[field] = payload[field];
//     }
//   }

//   // Do not silently ignore unsupported or protected fields.
//   const unsupportedFields = Object.keys(payload).filter(
//     (field) => !allowedFields.includes(field)
//   );

//   if (unsupportedFields.length > 0) {
//     throw new AppError(
//       `Unsupported branding field(s): ${unsupportedFields.join(", ")}.`,
//       400,
//       "UNSUPPORTED_BRANDING_FIELD"
//     );
//   }

//   if (Object.keys(updates).length === 0) {
//     throw new AppError(
//       "Provide at least one supported branding field.",
//       400,
//       "NO_BRANDING_CHANGES"
//     );
//   }

//   for (const field of ["primaryColor", "secondaryColor"]) {
//     if (
//       updates[field] !== undefined &&
//       (
//         typeof updates[field] !== "string" ||
//         !HEX_COLOR_REGEX.test(updates[field])
//       )
//     ) {
//       throw new AppError(
//         `${field} must be a valid six-digit hex color.`,
//         400,
//         "INVALID_BRANDING_COLOR"
//       );
//     }
//   }

//   if (
//     updates.themeMode !== undefined &&
//     !["light", "dark"].includes(updates.themeMode)
//   ) {
//     throw new AppError(
//       "themeMode must be light or dark.",
//       400,
//       "INVALID_THEME_MODE"
//     );
//   }

//   if (updates.faviconUrl !== undefined) {
//     const value = updates.faviconUrl;

//     if (value !== null) {
//       if (typeof value !== "string" || !value.trim()) {
//         throw new AppError(
//           "faviconUrl must be a valid HTTP(S) URL or null.",
//           400,
//           "INVALID_FAVICON_URL"
//         );
//       }

//       let parsedUrl;

//       try {
//         parsedUrl = new URL(value);
//       } catch {
//         throw new AppError(
//           "faviconUrl must be a valid HTTP(S) URL or null.",
//           400,
//           "INVALID_FAVICON_URL"
//         );
//       }

//       if (!["http:", "https:"].includes(parsedUrl.protocol)) {
//         throw new AppError(
//           "faviconUrl must use HTTP or HTTPS.",
//           400,
//           "INVALID_FAVICON_URL"
//         );
//       }
//     }
//   }

//   return updates;
// }

// async function getPublicBranding(schoolCode) {
//   const school = await School.findOne({
//     where: {
//       code: schoolCode,
//       status: "active",
//     },
//     attributes: [
//       "id",
//       "name",
//       "code",
//       "logoUrl",
//       "primaryColor",
//       "secondaryColor",
//       "themeMode",
//       "faviconUrl",
//     ],
//   });

//   if (!school) {
//     throw new AppError(
//       "Active school not found.",
//       404,
//       "SCHOOL_NOT_FOUND"
//     );
//   }

//   return serializeBranding(school);
// }

// async function getMyBranding(user) {
//   if (user?.role === "super_admin") {
//     const branding = await getPlatformBrandingRecord();
//     return serializePlatformBranding(branding);
//   }

//   if (!user?.schoolId) {
//     throw new AppError(
//       "Your account is not assigned to a school.",
//       403,
//       "SCHOOL_REQUIRED"
//     );
//   }

//   const school = await findSchoolById(user.schoolId);

//   if (school.status !== "active") {
//     throw new AppError(
//       "Your school is not active.",
//       403,
//       "SCHOOL_INACTIVE"
//     );
//   }

//   return serializeBranding(school);
// }

// async function getSchoolBranding(user, schoolId) {
//   assertBrandingManager(user, schoolId);

//   const school = await findSchoolById(schoolId);

//   return serializeBranding(school);
// }

// async function updateSchoolBranding(user, schoolId, payload) {
//   assertBrandingManager(user, schoolId);

//   const updates = validateBrandingPayload(payload, [
//     "primaryColor",
//     "secondaryColor",
//     "themeMode",
//     "faviconUrl",
//   ]);

//   const school = await findSchoolById(schoolId);

//   await school.update(updates);

//   return serializeBranding(school);
// }

// async function updatePlatformBranding(user, payload) {
//   if (user?.role !== "super_admin") {
//     throw new AppError(
//       "Only the Super Admin can manage platform branding.",
//       403,
//       "ACCESS_DENIED"
//     );
//   }

//   const updates = validateBrandingPayload(payload, [
//     "platformName",
//     "primaryColor",
//     "secondaryColor",
//     "themeMode",
//     "faviconUrl",
//   ]);

//   if (updates.platformName !== undefined) {
//     if (
//       typeof updates.platformName !== "string" ||
//       !updates.platformName.trim() ||
//       updates.platformName.trim().length > 100
//     ) {
//       throw new AppError(
//         "platformName must contain between 1 and 100 characters.",
//         400,
//         "INVALID_PLATFORM_NAME"
//       );
//     }

//     updates.platformName = updates.platformName.trim();
//   }

//   const branding = await getPlatformBrandingRecord();

//   await branding.update(updates);

//   return serializePlatformBranding(branding);
// }

// async function updatePlatformLogo(user, logoUrl) {
//   if (user?.role !== "super_admin") {
//     throw new AppError(
//       "Only the Super Admin can update the platform logo.",
//       403,
//       "ACCESS_DENIED"
//     );
//   }

//   if (
//     typeof logoUrl !== "string" ||
//     !LOGO_PATH_REGEX.test(logoUrl)
//   ) {
//     throw new AppError(
//       "A valid uploaded logo path is required.",
//       400,
//       "INVALID_LOGO_PATH"
//     );
//   }

//   const branding = await getPlatformBrandingRecord();

//   await branding.update({ logoUrl });

//   return serializePlatformBranding(branding);
// }

// async function updateSchoolLogo(user, schoolId, logoUrl) {
//   assertBrandingManager(user, schoolId);

//   if (
//     typeof logoUrl !== "string" ||
//     !LOGO_PATH_REGEX.test(logoUrl)
//   ) {
//     throw new AppError(
//       "A valid uploaded logo path is required.",
//       400,
//       "INVALID_LOGO_PATH"
//     );
//   }

//   const school = await findSchoolById(schoolId);

//   await school.update({ logoUrl });

//   return serializeBranding(school);
// }

// // Shared endpoint logic: Super Admin updates the platform;
// // School Admin updates only their own school's branding.
// async function updateMyBranding(user, payload) {
//   if (user?.role === "super_admin") {
//     return updatePlatformBranding(user, payload);
//   }

//   if (user?.role === "admin") {
//     if (!user.schoolId) {
//       throw new AppError(
//         "Your account is not assigned to a school.",
//         403,
//         "SCHOOL_REQUIRED"
//       );
//     }

//     return updateSchoolBranding(user, user.schoolId, payload);
//   }

//   throw new AppError(
//     "You are not allowed to manage branding.",
//     403,
//     "ACCESS_DENIED"
//   );
// }

// async function updateMyLogo(user, logoUrl) {
//   if (user?.role === "super_admin") {
//     return updatePlatformLogo(user, logoUrl);
//   }

//   if (user?.role === "admin") {
//     if (!user.schoolId) {
//       throw new AppError(
//         "Your account is not assigned to a school.",
//         403,
//         "SCHOOL_REQUIRED"
//       );
//     }

//     return updateSchoolLogo(user, user.schoolId, logoUrl);
//   }

//   throw new AppError(
//     "You are not allowed to manage branding.",
//     403,
//     "ACCESS_DENIED"
//   );
// }

// module.exports = {
//   getPublicBranding,
//   getMyBranding,
//   getSchoolBranding,
//   updateSchoolBranding,
//   updateSchoolLogo,
//   updatePlatformBranding,
//   updatePlatformLogo,
//   updateMyBranding,
//   updateMyLogo,
// };


// "use strict";

// const { School } = require("../models");
// // const {school}=require("../models/School")
// const AppError= require("../utils/AppError")

// const DEFAULT_BRANDING = {
//   logoUrl: null,
//   primaryColor: "#2563EB",
//   secondaryColor: "#0F172A",
//   themeMode: "light",
//   faviconUrl: null,
// };

// const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

// function serializeBranding(school) {
//   return {
//     schoolId: school.id,
//     schoolName: school.name,
//     schoolCode: school.code,
//     logoUrl: school.logoUrl,
//     primaryColor: school.primaryColor,
//     secondaryColor: school.secondaryColor,
//     themeMode: school.themeMode,
//     faviconUrl: school.faviconUrl,
//   };
// }

// async function findSchoolById(schoolId) {
//   const school = await School.findByPk(schoolId);

//   if (!school) {
//     throw new AppError(
//       "School not found.",
//       404,
//       "SCHOOL_NOT_FOUND"
//     );
//   }

//   return school;
// }

// function assertBrandingManager(user, schoolId) {
//   if (!["super_admin", "admin"].includes(user?.role)) {
//     throw new AppError(
//       "You are not allowed to manage branding.",
//       403,
//       "ACCESS_DENIED"
//     );
//   }

//   if (
//     user.role === "admin" &&
//     (!user.schoolId || user.schoolId !== schoolId)
//   ) {
//     throw new AppError(
//       "You cannot manage another school's branding.",
//       403,
//       "SCHOOL_ACCESS_DENIED"
//     );
//   }
// }

// async function getPublicBranding(schoolCode) {
//   const school = await School.findOne({
//     where: {
//       code: schoolCode,
//       status: "active",
//     },
//     attributes: [
//       "id",
//       "name",
//       "code",
//       "logoUrl",
//       "primaryColor",
//       "secondaryColor",
//       "themeMode",
//       "faviconUrl",
//     ],
//   });

//   if (!school) {
//     throw new AppError(
//       "Active school not found.",
//       404,
//       "SCHOOL_NOT_FOUND"
//     );
//   }

//   return serializeBranding(school);
// }

// async function getMyBranding(user) {
//   if (user.role === "super_admin") {
//     return {
//       schoolId: null,
//       schoolName: "EduLMS",
//       ...DEFAULT_BRANDING,
//     };
//   }

//   if (!user.schoolId) {
//     throw new AppError(
//       "Your account is not assigned to a school.",
//       403,
//       "SCHOOL_REQUIRED"
//     );
//   }

//   const school = await findSchoolById(user.schoolId);

//   if (school.status !== "active") {
//     throw new AppError(
//       "Your school is not active.",
//       403,
//       "SCHOOL_INACTIVE"
//     );
//   }

//   return serializeBranding(school);
// }

// async function getSchoolBranding(user, schoolId) {
//   // Authorize before checking whether the requested school exists.
//   assertBrandingManager(user, schoolId);

//   const school = await findSchoolById(schoolId);

//   return serializeBranding(school);
// }

// async function updateSchoolBranding(user, schoolId, payload) {
//   assertBrandingManager(user, schoolId);

//   if (
//     !payload ||
//     typeof payload !== "object" ||
//     Array.isArray(payload)
//   ) {
//     throw new AppError(
//       "A valid branding object is required.",
//       400,
//       "INVALID_BRANDING_PAYLOAD"
//     );
//   }

//   const allowedFields = [
//     "primaryColor",
//     "secondaryColor",
//     "themeMode",
//     "faviconUrl",
//   ];

//   // Reject logoUrl rather than allowing upload validation to be bypassed.
//   if (Object.prototype.hasOwnProperty.call(payload, "logoUrl")) {
//     throw new AppError(
//       "Upload the logo through the dedicated logo upload endpoint.",
//       400,
//       "LOGO_UPLOAD_REQUIRED"
//     );
//   }

//   const updates = {};

//   for (const field of allowedFields) {
//     if (payload[field] !== undefined) {
//       updates[field] = payload[field];
//     }
//   }

//   if (Object.keys(updates).length === 0) {
//     throw new AppError(
//       "Provide at least one supported branding field.",
//       400,
//       "NO_BRANDING_CHANGES"
//     );
//   }

//   for (const field of ["primaryColor", "secondaryColor"]) {
//     if (
//       updates[field] !== undefined &&
//       (
//         typeof updates[field] !== "string" ||
//         !HEX_COLOR_REGEX.test(updates[field])
//       )
//     ) {
//       throw new AppError(
//         `${field} must be a valid six-digit hex color.`,
//         400,
//         "INVALID_BRANDING_COLOR"
//       );
//     }
//   }

//   if (
//     updates.themeMode !== undefined &&
//     !["light", "dark"].includes(updates.themeMode)
//   ) {
//     throw new AppError(
//       "themeMode must be light or dark.",
//       400,
//       "INVALID_THEME_MODE"
//     );
//   }

//   if (updates.faviconUrl !== undefined) {
//     const value = updates.faviconUrl;

//     if (value !== null) {
//       if (typeof value !== "string" || !value.trim()) {
//         throw new AppError(
//           "faviconUrl must be a valid HTTP(S) URL or null.",
//           400,
//           "INVALID_FAVICON_URL"
//         );
//       }

//       let parsedUrl;

//       try {
//         parsedUrl = new URL(value);
//       } catch {
//         throw new AppError(
//           "faviconUrl must be a valid HTTP(S) URL or null.",
//           400,
//           "INVALID_FAVICON_URL"
//         );
//       }

//       if (!["http:", "https:"].includes(parsedUrl.protocol)) {
//         throw new AppError(
//           "faviconUrl must use HTTP or HTTPS.",
//           400,
//           "INVALID_FAVICON_URL"
//         );
//       }
//     }
//   }

//   const school = await findSchoolById(schoolId);

//   await school.update(updates);

//   return serializeBranding(school);
// }

// async function updateSchoolLogo(user, schoolId, logoUrl) {
//   assertBrandingManager(user, schoolId);

//   if (
//     typeof logoUrl !== "string" ||
//     !/^\/uploads\/branding\/[a-zA-Z0-9-]+\.(jpg|png|webp)$/.test(logoUrl)
//   ) {
//     throw new AppError(
//       "A valid uploaded logo path is required.",
//       400,
//       "INVALID_LOGO_PATH"
//     );
//   }

//   const school = await findSchoolById(schoolId);

//   await school.update({ logoUrl });

//   return serializeBranding(school);
// }

// module.exports = {
//   getPublicBranding,
//   getMyBranding,
//   getSchoolBranding,
//   updateSchoolBranding,
//   updateSchoolLogo,
// };



// "use strict";

// const { School } = require("../models");
// const AppError = require("../utils/AppError");

// const BRANDING_FIELDS = [
//   "logoUrl",
//   "primaryColor",
//   "secondaryColor",
//   "themeMode",
//   "faviconUrl",
// ];

// const DEFAULT_BRANDING = {
//   logoUrl: null,
//   primaryColor: "#2563EB",
//   secondaryColor: "#0F172A",
//   themeMode: "light",
//   faviconUrl: null,
// };

// const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

// function serializeBranding(school) {
//   return {
//     schoolId: school.id,
//     schoolName: school.name,
//     schoolCode: school.code,
//     ...DEFAULT_BRANDING,
//     logoUrl: school.logoUrl,
//     primaryColor: school.primaryColor,
//     secondaryColor: school.secondaryColor,
//     themeMode: school.themeMode,
//     faviconUrl: school.faviconUrl,
//   };
// }

// async function findSchoolById(schoolId) {
//   const school = await School.findByPk(schoolId);

//   if (!school) {
//     throw new AppError(
//       "School not found.",
//       404,
//       "SCHOOL_NOT_FOUND"
//     );
//   }

//   return school;
// }

// // Public information only; no private school data.
// async function getPublicBranding(schoolCode) {
//   const school = await School.findOne({
//     where: {
//       code: schoolCode,
//       status: "active",
//     },
//     attributes: [
//       "id",
//       "name",
//       "code",
//       "logoUrl",
//       "primaryColor",
//       "secondaryColor",
//       "themeMode",
//       "faviconUrl",
//     ],
//   });

//   if (!school) {
//     throw new AppError(
//       "Active school not found.",
//       404,
//       "SCHOOL_NOT_FOUND"
//     );
//   }

//   return serializeBranding(school);
// }

// async function getMyBranding(user) {
//   if (user.role === "super_admin") {
//     return {
//       schoolId: null,
//       schoolName: "EduLMS",
//       ...DEFAULT_BRANDING,
//     };
//   }

//   if (!user.schoolId) {
//     throw new AppError(
//       "Your account is not assigned to a school.",
//       403,
//       "SCHOOL_REQUIRED"
//     );
//   }

//   const school = await findSchoolById(user.schoolId);

//   if (school.status !== "active") {
//     throw new AppError(
//       "Your school is not active.",
//       403,
//       "SCHOOL_INACTIVE"
//     );
//   }

//   return serializeBranding(school);
// }

// async function getSchoolBranding(user, schoolId) {
//   const school = await findSchoolById(schoolId);

//   if (user.role === "admin" && user.schoolId !== school.id) {
//     throw new AppError(
//       "You cannot access another school's branding.",
//       403,
//       "SCHOOL_ACCESS_DENIED"
//     );
//   }

//   if (!["super_admin", "admin"].includes(user.role)) {
//     throw new AppError(
//       "You are not allowed to access this resource.",
//       403,
//       "ACCESS_DENIED"
//     );
//   }

//   return serializeBranding(school);
// }

// async function updateSchoolBranding(user, schoolId, payload) {
//   if (!["super_admin", "admin"].includes(user.role)) {
//     throw new AppError(
//       "You are not allowed to update branding.",
//       403,
//       "ACCESS_DENIED"
//     );
//   }

//   // Admins may only update their own school's branding.
//   if (user.role === "admin" && user.schoolId !== schoolId) {
//     throw new AppError(
//       "You cannot update another school's branding.",
//       403,
//       "SCHOOL_ACCESS_DENIED"
//     );
//   }

//   const allowedFields = BRANDING_FIELDS;
//   const updates = {};

//   for (const field of allowedFields) {
//     if (payload[field] !== undefined) {
//       updates[field] = payload[field];
//     }
//   }

//   if (Object.keys(updates).length === 0) {
//     throw new AppError(
//       "Provide at least one branding field to update.",
//       400,
//       "NO_BRANDING_CHANGES"
//     );
//   }

//   for (const field of ["primaryColor", "secondaryColor"]) {
//     if (
//       updates[field] !== undefined &&
//       !HEX_COLOR_REGEX.test(updates[field])
//     ) {
//       throw new AppError(
//         `${field} must be a valid six-digit hex color.`,
//         400,
//         "INVALID_BRANDING_COLOR"
//       );
//     }
//   }

//   if (
//     updates.themeMode !== undefined &&
//     !["light", "dark"].includes(updates.themeMode)
//   ) {
//     throw new AppError(
//       "themeMode must be light or dark.",
//       400,
//       "INVALID_THEME_MODE"
//     );
//   }

//   // This endpoint stores URLs only. Actual file uploads
//   // will be implemented through a separate upload endpoint.
//   for (const field of ["logoUrl", "faviconUrl"]) {
//     if (updates[field] !== undefined) {
//       const value = updates[field];

//       if (
//         value !== null &&
//         (typeof value !== "string" ||
//           value.trim().length === 0 ||
//           value.length > 2048)
//       ) {
//         throw new AppError(
//           `${field} must be a valid URL string or null.`,
//           400,
//           "INVALID_BRANDING_URL"
//         );
//       }
//     }
//   }

//   const school = await findSchoolById(schoolId);

//   await school.update(updates);

//   return serializeBranding(school);
// }

// module.exports = {
//   getPublicBranding,
//   getMyBranding,
//   getSchoolBranding,
//   updateSchoolBranding,
// };
