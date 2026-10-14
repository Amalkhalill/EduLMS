const errorHandler = (err, req, res, next) => {
  console.error(err);

  const statusCode = err.statusCode || 500;

  return res.status(statusCode).json({
    success: false,
    code: err.code || "INTERNAL_SERVER_ERROR",
    message:
      statusCode === 500
        ? "Something went wrong. Please try again later."
        : err.message,
  });
};

module.exports = errorHandler;