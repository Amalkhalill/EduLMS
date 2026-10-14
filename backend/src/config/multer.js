const multer = require("multer");
const path = require("path");
const fs = require("fs");

// =====================================================
// UPLOAD DIRECTORY
// =====================================================

const uploadDirectory = path.join(
  __dirname,
  "../uploads/assignments"
);

// =====================================================
// CREATE DIRECTORY IF NOT EXISTS
// =====================================================

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true,
  });
}

// =====================================================
// STORAGE
// =====================================================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      `${Date.now()}-${Math.round(
        Math.random() * 1e9
      )}${path.extname(file.originalname)}`;

    cb(null, uniqueName);
  },
});

// =====================================================
// FILE FILTER
// =====================================================

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    "application/pdf",

    "image/jpeg",
    "image/png",
    "image/webp",

    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",

    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Only PDF, images, Word, PowerPoint and Excel files are allowed"
      ),
      false
    );
  }
};

// =====================================================
// MULTER CONFIGURATION
// =====================================================

const upload = multer({
  storage,

  fileFilter,

  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5,
  },
});


// =====================================================
// SUBMISSION UPLOAD DIRECTORY
// =====================================================

const submissionUploadDirectory = path.join(
  __dirname,
  "../uploads/submissions"
);

// =====================================================
// CREATE SUBMISSION DIRECTORY IF NOT EXISTS
// =====================================================

if (!fs.existsSync(submissionUploadDirectory)) {
  fs.mkdirSync(submissionUploadDirectory, {
    recursive: true,
  });
}

// =====================================================
// SUBMISSION STORAGE
// =====================================================

const submissionStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, submissionUploadDirectory);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      `${Date.now()}-${Math.round(
        Math.random() * 1e9
      )}${path.extname(file.originalname)}`;

    cb(null, uniqueName);
  },
});

// =====================================================
// SUBMISSION MULTER CONFIGURATION
// =====================================================

const uploadSubmission = multer({
  storage: submissionStorage,

  fileFilter,

  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5,
  },
});
// =====================================================
// EXPORT
// =====================================================

module.exports = {
  upload,
  uploadSubmission,
};