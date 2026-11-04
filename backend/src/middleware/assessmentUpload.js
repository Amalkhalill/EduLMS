const multer = require("multer");
const path = require("path");
const fs = require("fs");

const AppError = require("../utils/AppError");

const privateDirectory = path.join(
  __dirname,
  "../private_uploads/assessments"
);

if (!fs.existsSync(privateDirectory)) {
  fs.mkdirSync(privateDirectory, { recursive: true });
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_FILES = 5;

// Har MIME type ke liye jaiz extensions
const MIME_EXTENSIONS = {
  "application/pdf": [".pdf"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
  "application/vnd.ms-powerpoint": [".ppt"],
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": [".pptx"],
  "application/vnd.ms-excel": [".xls"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
};

const ALLOWED_MIME_TYPES = Object.keys(MIME_EXTENSIONS);

// File ke shuru ke bytes (magic bytes)
const OLE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const ZIP = [0x50, 0x4b, 0x03, 0x04];

const SIGNATURES = {
  "application/pdf": [0x25, 0x50, 0x44, 0x46],
  "image/jpeg": [0xff, 0xd8, 0xff],
  "image/png": [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  "application/msword": OLE,
  "application/vnd.ms-powerpoint": OLE,
  "application/vnd.ms-excel": OLE,
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ZIP,
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": ZIP,
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ZIP,
};

const startsWith = (buffer, signature) =>
  signature.every((byte, index) => buffer[index] === byte);

const hasValidSignature = (mime, buffer) => {
  if (mime === "image/webp") {
    return (
      buffer.slice(0, 4).toString("ascii") === "RIFF" &&
      buffer.slice(8, 12).toString("ascii") === "WEBP"
    );
  }

  const signature = SIGNATURES[mime];

  return !!signature && startsWith(buffer, signature);
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, privateDirectory);
  },

  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(
      Math.random() * 1e9
    )}${path.extname(file.originalname).toLowerCase()}`;

    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const allowedExtensions = MIME_EXTENSIONS[file.mimetype];

  if (allowedExtensions && allowedExtensions.includes(extension)) {
    return cb(null, true);
  }

  return cb(
    new AppError(
      "Only PDF, images, Word, PowerPoint and Excel files are allowed.",
      400,
      "INVALID_FILE_TYPE"
    ),
    false
  );
};

const assessmentUploader = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
  },
});

// Delete freshly uploaded files (multer file objects)
const removeUploadedFiles = async (files = []) => {
  await Promise.all(
    files.map((file) => fs.promises.unlink(file.path).catch(() => {}))
  );
};

// Upload ke baad asli content check
const verifyUploadedFiles = async (files = []) => {
  for (const file of files) {
    const handle = await fs.promises.open(file.path, "r");

    try {
      const buffer = Buffer.alloc(12);
      await handle.read(buffer, 0, 12, 0);

      if (!hasValidSignature(file.mimetype, buffer)) {
        throw new AppError(
          "A file's content does not match its type.",
          400,
          "INVALID_FILE_CONTENT"
        );
      }
    } finally {
      await handle.close();
    }
  }
};

// Example: router.post("/", protect, uploadFiles("files"), handler)
const uploadFiles = (fieldName = "files", maxCount = MAX_FILES) => {
  const handler = assessmentUploader.array(
    fieldName,
    Math.min(maxCount, MAX_FILES)
  );

  return (req, res, next) => {
    // Error handler ko sahi field name batane ke liye
    req.expectedUploadField = fieldName;

    handler(req, res, async (error) => {
      if (error) {
        return next(error);
      }

      try {
        await verifyUploadedFiles(req.files || []);
        return next();
      } catch (verifyError) {
        await removeUploadedFiles(req.files || []);
        return next(verifyError);
      }
    });
  };
};

// path.basename() se file private folder se bahar nahi ja sakti
const resolveStoredFilePath = (storedName) =>
  path.join(privateDirectory, path.basename(String(storedName)));

const removeStoredFile = async (storedName) => {
  await fs.promises
    .unlink(resolveStoredFilePath(storedName))
    .catch(() => {});
};

const toFileRecord = (file) => ({
  originalName: file.originalname,
  storedName: file.filename,
  mimeType: file.mimetype,
  sizeBytes: file.size,
});

module.exports = {
  MAX_FILE_SIZE,
  MAX_FILES,
  ALLOWED_MIME_TYPES,
  uploadFiles,
  removeUploadedFiles,
  resolveStoredFilePath,
  removeStoredFile,
  toFileRecord,
};
// // =====================================================
// // ASSESSMENT FILE UPLOAD MIDDLEWARE
// // =====================================================
// // Used for teacher attachments and student submission
// // files.
// //
// // SECURITY: files are saved in a PRIVATE folder
// // (src/private_uploads/assessments). That folder is NOT
// // served by express.static, so nobody can open a file by
// // guessing its URL. Files are sent only by the download
// // endpoints, after login and permission checks.
// // =====================================================

// const multer = require("multer");
// const path = require("path");
// const fs = require("fs");

// const AppError = require("../utils/AppError");

// // =====================================================
// // PRIVATE UPLOAD DIRECTORY
// // =====================================================

// const privateDirectory = path.join(
//   __dirname,
//   "../private_uploads/assessments"
// );

// if (!fs.existsSync(privateDirectory)) {
//   fs.mkdirSync(privateDirectory, { recursive: true });
// }

// // =====================================================
// // LIMITS
// // =====================================================

// const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
// const MAX_FILES = 5;

// const ALLOWED_MIME_TYPES = [
//   "application/pdf",
//   "image/jpeg",
//   "image/png",
//   "image/webp",
//   "application/msword",
//   "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//   "application/vnd.ms-powerpoint",
//   "application/vnd.openxmlformats-officedocument.presentationml.presentation",
//   "application/vnd.ms-excel",
//   "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
// ];

// // =====================================================
// // STORAGE
// // =====================================================

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, privateDirectory);
//   },

//   filename: (req, file, cb) => {
//     const uniqueName = `${Date.now()}-${Math.round(
//       Math.random() * 1e9
//     )}${path.extname(file.originalname).toLowerCase()}`;

//     cb(null, uniqueName);
//   },
// });

// const fileFilter = (req, file, cb) => {
//   if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
//     return cb(null, true);
//   }

//   return cb(
//     new AppError(
//       "Only PDF, images, Word, PowerPoint and Excel files are allowed.",
//       400,
//       "INVALID_FILE_TYPE"
//     ),
//     false
//   );
// };

// const assessmentUploader = multer({
//   storage,
//   fileFilter,
//   limits: {
//     fileSize: MAX_FILE_SIZE,
//     files: MAX_FILES,
//   },
// });

// // =====================================================
// // MIDDLEWARE FACTORY
// // =====================================================
// // Example: router.post("/", protect, uploadFiles("files"), handler)
// // Files arrive in req.files.
// // =====================================================

// const uploadFiles = (fieldName = "files", maxCount = MAX_FILES) => {
//   return (req, res, next) => {
//     // Lets the error handler print the correct field name.
//     req.expectedUploadField = fieldName;

//     return assessmentUploader.array(
//       fieldName,
//       Math.min(maxCount, MAX_FILES)
//     )(req, res, next);
//   };
// };

// // =====================================================
// // HELPERS FOR SERVICES / CONTROLLERS
// // =====================================================

// // Delete freshly uploaded files (multer file objects),
// // for example when validation fails after the upload.
// const removeUploadedFiles = async (files = []) => {
//   await Promise.all(
//     files.map((file) =>
//       fs.promises.unlink(file.path).catch(() => {})
//     )
//   );
// };

// // Full path of a stored file. path.basename() makes sure a
// // bad value can never point outside the private folder.
// const resolveStoredFilePath = (storedName) =>
//   path.join(privateDirectory, path.basename(String(storedName)));

// // Delete one stored file by its saved name.
// const removeStoredFile = async (storedName) => {
//   await fs.promises
//     .unlink(resolveStoredFilePath(storedName))
//     .catch(() => {});
// };

// // File details that are stored in the database.
// // The caller adds the download URL (fileUrl).
// const toFileRecord = (file) => ({
//   originalName: file.originalname,
//   storedName: file.filename,
//   mimeType: file.mimetype,
//   sizeBytes: file.size,
// });

// module.exports = {
//   MAX_FILE_SIZE,
//   MAX_FILES,
//   ALLOWED_MIME_TYPES,
//   uploadFiles,
//   removeUploadedFiles,
//   resolveStoredFilePath,
//   removeStoredFile,
//   toFileRecord,
// };
// // =====================================================
// // ASSESSMENT FILE UPLOAD MIDDLEWARE
// // =====================================================
// // Used for teacher attachments and student submission
// // files. Files are saved in the same uploads folder that
// // app.js already serves at /uploads.
// // =====================================================

// const multer = require("multer");
// const path = require("path");
// const fs = require("fs");

// const AppError = require("../utils/AppError");

// // =====================================================
// // UPLOAD DIRECTORY (same one used by the existing upload)
// // =====================================================

// const uploadDirectory = path.join(__dirname, "../uploads");

// if (!fs.existsSync(uploadDirectory)) {
//   fs.mkdirSync(uploadDirectory, { recursive: true });
// }

// // =====================================================
// // LIMITS
// // =====================================================

// const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
// const MAX_FILES = 5;

// const ALLOWED_MIME_TYPES = [
//   "application/pdf",
//   "image/jpeg",
//   "image/png",
//   "image/webp",
//   "application/msword",
//   "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//   "application/vnd.ms-powerpoint",
//   "application/vnd.openxmlformats-officedocument.presentationml.presentation",
//   "application/vnd.ms-excel",
//   "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
// ];

// // =====================================================
// // STORAGE
// // =====================================================

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, uploadDirectory);
//   },

//   filename: (req, file, cb) => {
//     const uniqueName = `${Date.now()}-${Math.round(
//       Math.random() * 1e9
//     )}${path.extname(file.originalname).toLowerCase()}`;

//     cb(null, uniqueName);
//   },
// });

// const fileFilter = (req, file, cb) => {
//   if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
//     return cb(null, true);
//   }

//   return cb(
//     new AppError(
//       "Only PDF, images, Word, PowerPoint and Excel files are allowed.",
//       400,
//       "INVALID_FILE_TYPE"
//     ),
//     false
//   );
// };

// const assessmentUploader = multer({
//   storage,
//   fileFilter,
//   limits: {
//     fileSize: MAX_FILE_SIZE,
//     files: MAX_FILES,
//   },
// });

// // =====================================================
// // MIDDLEWARE FACTORY
// // =====================================================
// // Example: router.post("/", protect, uploadFiles("files"), handler)
// // Files arrive in req.files.
// // =====================================================

// const uploadFiles = (fieldName = "files", maxCount = MAX_FILES) => {
//   return (req, res, next) => {
//     // Lets the error handler print the correct field name.
//     req.expectedUploadField = fieldName;

//     return assessmentUploader.array(
//       fieldName,
//       Math.min(maxCount, MAX_FILES)
//     )(req, res, next);
//   };
// };

// // =====================================================
// // HELPERS FOR SERVICES / CONTROLLERS
// // =====================================================

// // Delete files from disk, for example when validation
// // fails after the upload already finished.
// const removeUploadedFiles = async (files = []) => {
//   await Promise.all(
//     files.map((file) =>
//       fs.promises.unlink(file.path).catch(() => {})
//     )
//   );
// };

// // Convert a multer file into the fields stored in
// // AssessmentAttachment / SubmissionFile.
// const toFileRecord = (file) => ({
//   originalName: file.originalname,
//   storedName: file.filename,
//   fileUrl: `/uploads/${file.filename}`,
//   mimeType: file.mimetype,
//   sizeBytes: file.size,
// });

// module.exports = {
//   MAX_FILE_SIZE,
//   MAX_FILES,
//   ALLOWED_MIME_TYPES,
//   uploadFiles,
//   removeUploadedFiles,
//   toFileRecord,
// };