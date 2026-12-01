const DEFAULT_CODES = {
  400: "BAD_REQUEST",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  429: "TOO_MANY_REQUESTS",
};

class AppError extends Error {
  constructor(message, statusCode = 500, code) {
    super(message);

    this.statusCode = statusCode;
    this.code = code || DEFAULT_CODES[statusCode] || "INTERNAL_SERVER_ERROR";
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;


// class AppError extends Error {
//   constructor(message, statusCode = 500, code = "INTERNAL_SERVER_ERROR") {
//     super(message);

//     this.statusCode = statusCode;
//     this.code = code;
//     this.isOperational = true;

//     Error.captureStackTrace(this, this.constructor);
//   }
// } 

// module.exports = AppError;