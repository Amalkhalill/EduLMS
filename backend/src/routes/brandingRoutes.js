"use strict";

const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const {
  ensureSchoolBrandingAccess,
} = require("../middleware/brandingAccessMiddleware");

const {
  brandingUpload,
} = require("../middleware/brandingUploadMiddleware");

const {
  getPublic,
  getPublicPlatform,
  getMine,
  getForSchool,
  updateMine,
  updateForSchool,
  uploadMyLogo,
  uploadSchoolLogo,
} = require("../controllers/brandingController");

const router = express.Router();

// Public Super Admin login page: platform branding (no login needed).
// Path "/platform/public" is used so it never clashes with a school code.
router.get("/platform/public", getPublicPlatform);

// Public login: school branding is still resolved by school code.
router.get("/public/:schoolCode", getPublic);

// Logged-in user gets platform or school branding based on role.
router.get("/me", protect, getMine);

// Super Admin and the owning School Admin can read school branding.
router.get(
  "/schools/:schoolId",
  protect,
  authorize("super_admin", "admin"),
  ensureSchoolBrandingAccess,
  getForSchool
);

// Super Admin updates platform branding;
// School Admin updates their own school branding.
router.patch(
  "/me",
  protect,
  authorize("super_admin", "admin"),
  updateMine
);

// School-specific branding remains separate from platform branding.
router.patch(
  "/schools/:schoolId",
  protect,
  authorize("super_admin", "admin"),
  ensureSchoolBrandingAccess,
  updateForSchool
);

// Super Admin uploads platform logo;
// School Admin uploads their own school's logo.
router.post(
  "/me/logo",
  protect,
  authorize("super_admin", "admin"),
  brandingUpload.single("logo"),
  uploadMyLogo
);

// Super Admin or the owning School Admin uploads a school logo.
router.post(
  "/schools/:schoolId/logo",
  protect,
  authorize("super_admin", "admin"),
  ensureSchoolBrandingAccess,
  brandingUpload.single("logo"),
  uploadSchoolLogo
);

module.exports = router;
// "use strict";

// const express = require("express");

// const protect = require("../middleware/authMiddleware");
// const authorize = require("../middleware/roleMiddleware");

// const {
//   ensureSchoolBrandingAccess,
// } = require("../middleware/brandingAccessMiddleware");

// const {
//   brandingUpload,
// } = require("../middleware/brandingUploadMiddleware");

// const {
//   getPublic,
//   getMine,
//   getForSchool,
//   updateMine,
//   updateForSchool,
//   uploadMyLogo,
//   uploadSchoolLogo,
// } = require("../controllers/brandingController");

// const router = express.Router();

// // Public login: school branding is still resolved by school code.
// router.get("/public/:schoolCode", getPublic);

// // Logged-in user gets platform or school branding based on role.
// router.get("/me", protect, getMine);

// // Super Admin and the owning School Admin can read school branding.
// router.get(
//   "/schools/:schoolId",
//   protect,
//   authorize("super_admin", "admin"),
//   ensureSchoolBrandingAccess,
//   getForSchool
// );

// // Super Admin updates platform branding;
// // School Admin updates their own school branding.
// router.patch(
//   "/me",
//   protect,
//   authorize("super_admin", "admin"),
//   updateMine
// );

// // School-specific branding remains separate from platform branding.
// router.patch(
//   "/schools/:schoolId",
//   protect,
//   authorize("super_admin", "admin"),
//   ensureSchoolBrandingAccess,
//   updateForSchool
// );

// // Super Admin uploads platform logo;
// // School Admin uploads their own school's logo.
// router.post(
//   "/me/logo",
//   protect,
//   authorize("super_admin", "admin"),
//   brandingUpload.single("logo"),
//   uploadMyLogo
// );

// // Super Admin or the owning School Admin uploads a school logo.
// router.post(
//   "/schools/:schoolId/logo",
//   protect,
//   authorize("super_admin", "admin"),
//   ensureSchoolBrandingAccess,
//   brandingUpload.single("logo"),
//   uploadSchoolLogo
// );

// module.exports = router;


// "use strict";

// const express = require("express");

// const protect = require("../middleware/authMiddleware");
// const authorize = require("../middleware/roleMiddleware");

// const {
//   ensureMyBrandingAccess,
//   ensureSchoolBrandingAccess,
// } = require("../middleware/brandingAccessMiddleware");

// const {
//   brandingUpload,
// } = require("../middleware/brandingUploadMiddleware");

// const {
//   getPublic,
//   getMine,
//   getForSchool,
//   updateMine,
//   updateForSchool,
//   uploadMyLogo,
//   uploadSchoolLogo,
// } = require("../controllers/brandingController");

// const router = express.Router();

// // Public login page: branding lookup by school code.
// router.get("/public/:schoolCode", getPublic);

// // Logged-in user's branding.
// router.get("/me", protect, getMine);

// // Admin and Super Admin can read permitted school branding.
// router.get(
//   "/schools/:schoolId",
//   protect,
//   authorize("super_admin", "admin"),
//   ensureSchoolBrandingAccess,
//   getForSchool
// );

// // School Admin updates their own colors/theme/favicon URL.
// router.patch(
//   "/me",
//   protect,
//   authorize("admin"),
//   ensureMyBrandingAccess,
//   updateMine
// );

// // Super Admin or the owning School Admin updates school settings.
// router.patch(
//   "/schools/:schoolId",
//   protect,
//   authorize("super_admin", "admin"),
//   ensureSchoolBrandingAccess,
//   updateForSchool
// );

// // School Admin uploads their own school's logo.
// // The form-data field name must be "logo".
// router.post(
//   "/me/logo",
//   protect,
//   authorize("admin"),
//   ensureMyBrandingAccess,
//   brandingUpload.single("logo"),
//   uploadMyLogo
// );

// // Super Admin can upload for any school;
// // School Admin can upload only for their own school.
// router.post(
//   "/schools/:schoolId/logo",
//   protect,
//   authorize("super_admin", "admin"),
//   ensureSchoolBrandingAccess,
//   brandingUpload.single("logo"),
//   uploadSchoolLogo
// );

// module.exports = router;




// "use strict";

// const express = require("express");
// const router = express.Router();

// const protect = require("../middleware/authMiddleware");

// const {
//   ensureMyBrandingAccess,
//   ensureSchoolBrandingAccess,
// } = require("../middleware/brandingAccessMiddleware");

// const { brandingUpload } = require("../middleware/brandingUploadMiddleware");

// const {
//   getPublic,
//   getMine,
//   getForSchool,
//   updateMine,
//   updateForSchool,
//   uploadMyLogo,
//   uploadSchoolLogo,
// } = require("../controllers/brandingController");

// // Public branding: login page par school ka logo aur theme dikhane ke liye
// router.get("/public/:schoolCode", getPublic);

// // Logged-in school admin ki apni branding
// router.get(
//   "/me",
//   protect,
//   ensureMyBrandingAccess,
//   getMine
// );

// router.patch(
//   "/me",
//   protect,
//   ensureMyBrandingAccess,
//   updateMine
// );

// router.post(
//   "/me/logo",
//   protect,
//   ensureMyBrandingAccess,
//   brandingUpload.single("logo"),
//   uploadMyLogo
// );

// // Specific school ki branding: super_admin ya authorized school admin
// router.get(
//   "/schools/:schoolId",
//   protect,
//   ensureSchoolBrandingAccess,
//   getForSchool
// );

// router.patch(
//   "/schools/:schoolId",
//   protect,
//   ensureSchoolBrandingAccess,
//   updateForSchool
// );

// router.post(
//   "/schools/:schoolId/logo",
//   protect,
//   ensureSchoolBrandingAccess,
//   brandingUpload.single("logo"),
//   uploadSchoolLogo
// );

// module.exports = router;
