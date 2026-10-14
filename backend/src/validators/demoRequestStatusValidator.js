const AppError = require("../utils/AppError");

const STATUS_TRANSITIONS = {
  pending: [
    "contacted",
    "rejected",
  ],

  contacted: [
    "demo_scheduled",
    "rejected",
  ],

  demo_scheduled: [
    "converted",
    "rejected",
  ],

  converted: [],

  rejected: [],
};

const validateDemoRequestStatus = (
  currentStatus,
  nextStatus
) => {
  const allowedStatuses = Object.keys(
    STATUS_TRANSITIONS
  );

  // Check whether next status itself is valid
  if (!allowedStatuses.includes(nextStatus)) {
    throw new AppError(
      "Invalid demo request status.",
      400,
      "INVALID_DEMO_REQUEST_STATUS"
    );
  }

  // Check whether this transition is allowed
  const allowedNextStatuses =
    STATUS_TRANSITIONS[currentStatus] || [];

  if (!allowedNextStatuses.includes(nextStatus)) {
    throw new AppError(
      `Cannot change demo request status from ${currentStatus} to ${nextStatus}.`,
      400,
      "INVALID_DEMO_REQUEST_STATUS_TRANSITION"
    );
  }

  return true;
};

module.exports = validateDemoRequestStatus;