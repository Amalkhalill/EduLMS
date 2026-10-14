const AppError = require("../utils/AppError");

const allowedStatuses = [
  "pending",
  "in_progress",
  "resolved",
];

const validateContactMessageStatus = (
  currentStatus,
  newStatus
) => {
  if (!allowedStatuses.includes(newStatus)) {
    throw new AppError(
      "Invalid contact message status.",
      400,
      "INVALID_CONTACT_STATUS"
    );
  }

  const allowedTransitions = {
    pending: ["in_progress", "resolved"],
    in_progress: ["resolved"],
    resolved: [],
  };

  if (
    !allowedTransitions[currentStatus]?.includes(
      newStatus
    )
  ) {
    throw new AppError(
      `Contact message cannot be changed from ${currentStatus} to ${newStatus}.`,
      400,
      "INVALID_STATUS_TRANSITION"
    );
  }
};

module.exports = validateContactMessageStatus;