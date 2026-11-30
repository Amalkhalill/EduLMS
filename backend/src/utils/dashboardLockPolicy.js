// What a locked student may still call on the server.
const ALWAYS_ALLOWED = [
  "/api/auth",
  "/api/branding",
  "/api/notifications",
  "/api/assessments/dashboard-lock",
  "/api/assessments/attachments",
  "/api/assessments/submission-files",
];

const isAllowedWhileLocked = (originalUrl, lock) => {
  const path = String(originalUrl).split("?")[0].replace(/\/+$/, "").toLowerCase();

  if (ALWAYS_ALLOWED.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return true;
  }

  const own = `/api/assessments/${String(lock.assessmentId).toLowerCase()}`;

  return path === own || path.startsWith(`${own}/attempt`);
};

module.exports = { isAllowedWhileLocked };