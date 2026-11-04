"use strict";

const errorHandler = (err, req, res, next) => {
  console.error(err);

  let statusCode = err.statusCode || 500;
  let code = err.code || "INTERNAL_SERVER_ERROR";
  let message = err.message;

  if (err.name === "MulterError") {
    statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;

    if (err.code === "LIMIT_FILE_SIZE") {
      code = "FILE_TOO_LARGE";
      message = "The uploaded file exceeds the allowed size limit.";
    } else if (err.code === "LIMIT_FILE_COUNT") {
      code = "TOO_MANY_FILES";
      message = "Too many files were uploaded in one request.";
    } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
      code = "UNEXPECTED_FILE_FIELD";
      message = req.expectedUploadField
        ? `Unexpected upload field or too many files. Use the field name '${req.expectedUploadField}' (maximum 5 files).`
        : "Unexpected upload field. Use the field name 'logo'.";
    } else {
      code = "FILE_UPLOAD_ERROR";
      message = "The file could not be uploaded.";
    }
  } else if (err.name === "SequelizeUniqueConstraintError") {
    statusCode = 409;
    code = "DUPLICATE_RECORD";
    message =
      "This record already exists, or the same action was sent twice. Please try again.";
  } else if (err.name === "SequelizeValidationError") {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    message =
      (err.errors || []).map((e) => e.message).join(" ") ||
      "Validation failed.";
  } else if (err.name === "SequelizeForeignKeyConstraintError") {
    statusCode = 409;
    code = "RECORD_IN_USE";
    message =
      "This record is linked to other data and cannot be changed this way.";
  } else if (
    err.name === "SequelizeDatabaseError" &&
    err.parent?.code === "22P02"
  ) {
    statusCode = 400;
    code = "INVALID_ID";
    message = "A value in the request has an invalid format.";
  }

  return res.status(statusCode).json({
    success: false,
    code,
    message:
      statusCode >= 500
        ? "Something went wrong. Please try again later."
        : message || "The request could not be processed.",
  });
};

module.exports = errorHandler;
// "use strict";

// const errorHandler = (err, req, res, next) => {
//   console.error(err);

//   let statusCode = err.statusCode || 500;
//   let code = err.code || "INTERNAL_SERVER_ERROR";
//   let message = err.message;

//   if (err.name === "MulterError") {
//     statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;

//     if (err.code === "LIMIT_FILE_SIZE") {
//       code = "FILE_TOO_LARGE";
//       message = "The uploaded file exceeds the allowed size limit.";
//     } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
//       code = "UNEXPECTED_FILE_FIELD";
//       message = "Unexpected upload field. Use the field name 'logo'.";
//     } else {
//       code = "FILE_UPLOAD_ERROR";
//       message = "The file could not be uploaded.";
//     }
//   }

//   return res.status(statusCode).json({
//     success: false,
//     code,
//     message:
//       statusCode >= 500
//         ? "Something went wrong. Please try again later."
//         : message || "The request could not be processed.",
//   });
// };

// module.exports = errorHandler;



// const errorHandler = (err, req, res, next) => {
//   console.error(err);

//   const statusCode = err.statusCode || 500;

//   return res.status(statusCode).json({
//     success: false,
//     code: err.code || "INTERNAL_SERVER_ERROR",
//     message:
//       statusCode === 500
//         ? "Something went wrong. Please try again later."
//         : err.message,
//   });
// };

// module.exports = errorHandler;


