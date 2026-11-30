"use strict";

const fs = require("fs");
const path = require("path");

const asyncHandler = require("../middleware/asyncHandler");
const AppError = require("../utils/AppError");

const {
  getPublicBranding,
  getPublicPlatformBranding,
  getMyBranding,
  getSchoolBranding,
  updateSchoolBranding,
  updateSchoolLogo,
  updateMyBranding,
  updateMyLogo,
} = require("../services/brandingServices");

const brandingDirectory = path.resolve(
  __dirname,
  "../uploads/branding"
);

// Delete only files managed by this branding upload feature.
async function deleteManagedLogo(logoUrl) {
  if (
    typeof logoUrl !== "string" ||
    !logoUrl.startsWith("/uploads/branding/")
  ) {
    return;
  }

  const filename = logoUrl.slice("/uploads/branding/".length);

  if (
    !filename ||
    path.basename(filename) !== filename ||
    !/^[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp)$/i.test(filename)
  ) {
    return;
  }

  const filePath = path.resolve(brandingDirectory, filename);

  if (!filePath.startsWith(`${brandingDirectory}${path.sep}`)) {
    return;
  }

  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    // A missing old file should not fail the branding update.
    if (error.code !== "ENOENT") {
      console.error("Could not delete managed branding logo:", error);
    }
  }
}

// Multer file pehle hi disk par save kar chuka hota hai.
// Agar current branding load karte waqt error aaye (access denied,
// school missing, etc.) to nayi file ko disk par chhodna nahi chahiye.
async function loadCurrentBrandingOrCleanup(req, loadCurrentBranding) {
  try {
    return await loadCurrentBranding();
  } catch (error) {
    if (req.file?.filename) {
      await deleteManagedLogo(
        `/uploads/branding/${req.file.filename}`
      );
    }

    throw error;
  }
}

async function saveUploadedLogo(req, updateLogo, currentBranding) {
  if (!req.file) {
    throw new AppError(
      "Please select a logo image to upload.",
      400,
      "LOGO_REQUIRED"
    );
  }

  const newLogoUrl = `/uploads/branding/${req.file.filename}`;
  const oldLogoUrl = currentBranding?.logoUrl;

  try {
    const branding = await updateLogo(newLogoUrl);

    // Delete the previous managed logo only after the DB update succeeds.
    if (oldLogoUrl && oldLogoUrl !== newLogoUrl) {
      await deleteManagedLogo(oldLogoUrl);
    }

    return branding;
  } catch (error) {
    // Remove the newly uploaded file if the database update fails.
    await deleteManagedLogo(newLogoUrl);
    throw error;
  }
}

const getPublic = asyncHandler(async (req, res) => {
  const branding = await getPublicBranding(req.params.schoolCode);

  return res.status(200).json({
    success: true,
    data: branding,
  });
});

const getPublicPlatform = asyncHandler(async (req, res) => {
  const branding = await getPublicPlatformBranding();

  return res.status(200).json({
    success: true,
    data: branding,
  });
});

const getMine = asyncHandler(async (req, res) => {
  const branding = await getMyBranding(req.user);

  return res.status(200).json({
    success: true,
    data: branding,
  });
});

const getForSchool = asyncHandler(async (req, res) => {
  const branding = await getSchoolBranding(
    req.user,
    req.params.schoolId
  );

  return res.status(200).json({
    success: true,
    data: branding,
  });
});

const updateMine = asyncHandler(async (req, res) => {
  const branding = await updateMyBranding(req.user, req.body);

  return res.status(200).json({
    success: true,
    message: "Branding updated successfully.",
    data: branding,
  });
});

const updateForSchool = asyncHandler(async (req, res) => {
  const branding = await updateSchoolBranding(
    req.user,
    req.params.schoolId,
    req.body
  );

  return res.status(200).json({
    success: true,
    message: "School branding updated successfully.",
    data: branding,
  });
});

const uploadMyLogo = asyncHandler(async (req, res) => {
  // The current branding may be platform branding or school branding.
  const currentBranding = await loadCurrentBrandingOrCleanup(
    req,
    () => getMyBranding(req.user)
  );

  const branding = await saveUploadedLogo(
    req,
    (logoUrl) => updateMyLogo(req.user, logoUrl),
    currentBranding
  );

  return res.status(200).json({
    success: true,
    message: "Branding logo uploaded successfully.",
    data: branding,
  });
});

const uploadSchoolLogo = asyncHandler(async (req, res) => {
  const schoolId = req.params.schoolId;

  // This also verifies the caller's permission for the requested school.
  const currentBranding = await loadCurrentBrandingOrCleanup(
    req,
    async () => {
      if (!schoolId) {
        throw new AppError(
          "A school ID is required.",
          400,
          "SCHOOL_ID_REQUIRED"
        );
      }

      return getSchoolBranding(req.user, schoolId);
    }
  );

  const branding = await saveUploadedLogo(
    req,
    (logoUrl) => updateSchoolLogo(req.user, schoolId, logoUrl),
    currentBranding
  );

  return res.status(200).json({
    success: true,
    message: "School logo uploaded successfully.",
    data: branding,
  });
});

module.exports = {
  getPublic,
  getPublicPlatform,
  getMine,
  getForSchool,
  updateMine,
  updateForSchool,
  uploadMyLogo,
  uploadSchoolLogo,
};
// "use strict";

// const fs = require("fs");
// const path = require("path");

// const asyncHandler = require("../middleware/asyncHandler");
// const AppError = require("../utils/AppError");

// const {
//   getPublicBranding,
//   getMyBranding,
//   getSchoolBranding,
//   updateSchoolBranding,
//   updateSchoolLogo,
//   updateMyBranding,
//   updateMyLogo,
// } = require("../services/brandingServices");

// const brandingDirectory = path.resolve(
//   __dirname,
//   "../uploads/branding"
// );

// // Delete only files managed by this branding upload feature.
// async function deleteManagedLogo(logoUrl) {
//   if (
//     typeof logoUrl !== "string" ||
//     !logoUrl.startsWith("/uploads/branding/")
//   ) {
//     return;
//   }

//   const filename = logoUrl.slice("/uploads/branding/".length);

//   if (
//     !filename ||
//     path.basename(filename) !== filename ||
//     !/^[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp)$/i.test(filename)
//   ) {
//     return;
//   }

//   const filePath = path.resolve(brandingDirectory, filename);

//   if (!filePath.startsWith(`${brandingDirectory}${path.sep}`)) {
//     return;
//   }

//   try {
//     await fs.promises.unlink(filePath);
//   } catch (error) {
//     // A missing old file should not fail the branding update.
//     if (error.code !== "ENOENT") {
//       console.error("Could not delete managed branding logo:", error);
//     }
//   }
// }

// async function saveUploadedLogo(req, updateLogo, currentBranding) {
//   if (!req.file) {
//     throw new AppError(
//       "Please select a logo image to upload.",
//       400,
//       "LOGO_REQUIRED"
//     );
//   }

//   const newLogoUrl = `/uploads/branding/${req.file.filename}`;
//   const oldLogoUrl = currentBranding?.logoUrl;

//   try {
//     const branding = await updateLogo(newLogoUrl);

//     // Delete the previous managed logo only after the DB update succeeds.
//     if (oldLogoUrl && oldLogoUrl !== newLogoUrl) {
//       await deleteManagedLogo(oldLogoUrl);
//     }

//     return branding;
//   } catch (error) {
//     // Remove the newly uploaded file if the database update fails.
//     await deleteManagedLogo(newLogoUrl);
//     throw error;
//   }
// }

// const getPublic = asyncHandler(async (req, res) => {
//   const branding = await getPublicBranding(req.params.schoolCode);

//   return res.status(200).json({
//     success: true,
//     data: branding,
//   });
// });

// const getMine = asyncHandler(async (req, res) => {
//   const branding = await getMyBranding(req.user);

//   return res.status(200).json({
//     success: true,
//     data: branding,
//   });
// });

// const getForSchool = asyncHandler(async (req, res) => {
//   const branding = await getSchoolBranding(
//     req.user,
//     req.params.schoolId
//   );

//   return res.status(200).json({
//     success: true,
//     data: branding,
//   });
// });

// const updateMine = asyncHandler(async (req, res) => {
//   const branding = await updateMyBranding(req.user, req.body);

//   return res.status(200).json({
//     success: true,
//     message: "Branding updated successfully.",
//     data: branding,
//   });
// });

// const updateForSchool = asyncHandler(async (req, res) => {
//   const branding = await updateSchoolBranding(
//     req.user,
//     req.params.schoolId,
//     req.body
//   );

//   return res.status(200).json({
//     success: true,
//     message: "School branding updated successfully.",
//     data: branding,
//   });
// });

// const uploadMyLogo = asyncHandler(async (req, res) => {
//   // The current branding may be platform branding or school branding.
//   const currentBranding = await getMyBranding(req.user);

//   const branding = await saveUploadedLogo(
//     req,
//     (logoUrl) => updateMyLogo(req.user, logoUrl),
//     currentBranding
//   );

//   return res.status(200).json({
//     success: true,
//     message: "Branding logo uploaded successfully.",
//     data: branding,
//   });
// });

// const uploadSchoolLogo = asyncHandler(async (req, res) => {
//   const schoolId = req.params.schoolId;

//   if (!schoolId) {
//     throw new AppError(
//       "A school ID is required.",
//       400,
//       "SCHOOL_ID_REQUIRED"
//     );
//   }

//   // This also verifies the caller's permission for the requested school.
//   const currentBranding = await getSchoolBranding(
//     req.user,
//     schoolId
//   );

//   const branding = await saveUploadedLogo(
//     req,
//     (logoUrl) => updateSchoolLogo(req.user, schoolId, logoUrl),
//     currentBranding
//   );

//   return res.status(200).json({
//     success: true,
//     message: "School logo uploaded successfully.",
//     data: branding,
//   });
// });

// module.exports = {
//   getPublic,
//   getMine,
//   getForSchool,
//   updateMine,
//   updateForSchool,
//   uploadMyLogo,
//   uploadSchoolLogo,
// };


// "use strict";

// const fs = require("fs");
// const path = require("path");

// const asyncHandler = require("../middleware/asyncHandler");
// const AppError = require("../utils/AppError");

// const {
//   getPublicBranding,
//   getMyBranding,
//   getSchoolBranding,
//   updateSchoolBranding,
//   updateSchoolLogo,
// } = require("../services/brandingServices");

// const brandingDirectory = path.resolve(
//   __dirname,
//   "../uploads/branding"
// );

// // Delete only files managed by this branding upload feature.
// // External URLs and unrelated upload paths are never deleted.
// async function deleteManagedLogo(logoUrl) {
//   if (
//     typeof logoUrl !== "string" ||
//     !logoUrl.startsWith("/uploads/branding/")
//   ) {
//     return;
//   }

//   const filename = logoUrl.slice("/uploads/branding/".length);

//   if (
//     !filename ||
//     path.basename(filename) !== filename ||
//     !/^[a-zA-Z0-9-]+\.(jpg|png|webp)$/.test(filename)
//   ) {
//     return;
//   }

//   const filePath = path.resolve(brandingDirectory, filename);

//   if (!filePath.startsWith(`${brandingDirectory}${path.sep}`)) {
//     return;
//   }

//   try {
//     await fs.promises.unlink(filePath);
//   } catch (error) {
//     // A missing old file should not fail the branding update.
//     if (error.code !== "ENOENT") {
//       console.error("Could not delete managed branding logo:", error);
//     }
//   }
// }

// async function saveUploadedLogo(req, schoolId) {
//   if (!req.file) {
//     throw new AppError(
//       "Please select a logo image to upload.",
//       400,
//       "LOGO_REQUIRED"
//     );
//   }

//   const newLogoUrl = `/uploads/branding/${req.file.filename}`;
//   const oldLogoUrl = req.brandingSchool?.logoUrl;

//   try {
//     const branding = await updateSchoolLogo(
//       req.user,
//       schoolId,
//       newLogoUrl
//     );

//     // The new logo is now saved in the database.
//     // Delete the old managed file only after successful update.
//     if (oldLogoUrl && oldLogoUrl !== newLogoUrl) {
//       await deleteManagedLogo(oldLogoUrl);
//     }

//     return branding;
//   } catch (error) {
//     // If the DB update fails, remove the newly uploaded file.
//     await deleteManagedLogo(newLogoUrl);
//     throw error;
//   }
// }

// const getPublic = asyncHandler(async (req, res) => {
//   const branding = await getPublicBranding(req.params.schoolCode);

//   return res.status(200).json({
//     success: true,
//     data: branding,
//   });
// });

// const getMine = asyncHandler(async (req, res) => {
//   const branding = await getMyBranding(req.user);

//   return res.status(200).json({
//     success: true,
//     data: branding,
//   });
// });

// const getForSchool = asyncHandler(async (req, res) => {
//   const branding = await getSchoolBranding(
//     req.user,
//     req.params.schoolId
//   );

//   return res.status(200).json({
//     success: true,
//     data: branding,
//   });
// });

// const updateMine = asyncHandler(async (req, res) => {
//   const schoolId = req.user.schoolId;

//   const branding = await updateSchoolBranding(
//     req.user,
//     schoolId,
//     req.body
//   );

//   return res.status(200).json({
//     success: true,
//     message: "School branding updated successfully.",
//     data: branding,
//   });
// });

// const updateForSchool = asyncHandler(async (req, res) => {
//   const branding = await updateSchoolBranding(
//     req.user,
//     req.params.schoolId,
//     req.body
//   );

//   return res.status(200).json({
//     success: true,
//     message: "School branding updated successfully.",
//     data: branding,
//   });
// });

// const uploadMyLogo = asyncHandler(async (req, res) => {
//   const schoolId = req.brandingSchool?.id;

//   if (!schoolId) {
//     throw new AppError(
//       "Your account is not assigned to a school.",
//       403,
//       "SCHOOL_REQUIRED"
//     );
//   }

//   const branding = await saveUploadedLogo(req, schoolId);

//   return res.status(200).json({
//     success: true,
//     message: "School logo uploaded successfully.",
//     data: branding,
//   });
// });

// const uploadSchoolLogo = asyncHandler(async (req, res) => {
//   const schoolId = req.brandingSchool?.id || req.params.schoolId;

//   const branding = await saveUploadedLogo(req, schoolId);

//   return res.status(200).json({
//     success: true,
//     message: "School logo uploaded successfully.",
//     data: branding,
//   });
// });

// module.exports = {
//   getPublic,
//   getMine,
//   getForSchool,
//   updateMine,
//   updateForSchool,
//   uploadMyLogo,
//   uploadSchoolLogo,
// };

