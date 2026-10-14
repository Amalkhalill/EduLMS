const AppError = require("../utils/AppError");

const validateContactMessage = (data) => {
  const {
    fullName,
    email,
    subject,
    message,
  } = data;

  if (!fullName || !fullName.trim()) {
    throw new AppError(
      "Full name is required.",
      400,
      "FULL_NAME_REQUIRED"
    );
  }

  if (!email || !email.trim()) {
    throw new AppError(
      "Email is required.",
      400,
      "EMAIL_REQUIRED"
    );
  }

  if (!subject || !subject.trim()) {
    throw new AppError(
      "Subject is required.",
      400,
      "SUBJECT_REQUIRED"
    );
  }

  if (!message || !message.trim()) {
    throw new AppError(
      "Message is required.",
      400,
      "MESSAGE_REQUIRED"
    );
  }

  const emailRegex =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    throw new AppError(
      "Please provide a valid email address.",
      400,
      "INVALID_EMAIL"
    );
  }
};

module.exports = validateContactMessage;