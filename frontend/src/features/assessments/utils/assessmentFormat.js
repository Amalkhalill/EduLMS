// =====================================================
// FORMAT HELPERS
// =====================================================

// Backend ka error message nikalta hai
export const getErrorMessage = (error, fallback = "Something went wrong.") =>
  error?.response?.data?.message || error?.message || fallback;

export const getErrorCode = (error) => error?.response?.data?.code || null;

// "2026-12-15T18:00:00.000Z" -> "15 Dec 2026, 11:00 PM" (local time)
export const formatDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// ISO date -> <input type="datetime-local"> ki value (local time)
export const toInputDateTime = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const pad = (n) => String(n).padStart(2, "0");

  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
};

// <input type="datetime-local"> ki value -> ISO (ya khali ho to null)
export const fromInputDateTime = (value) => {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

// Marks: "17.00" -> "17", "2.50" -> "2.5"
export const formatMarks = (value) => {
  if (value === null || value === undefined || value === "") return "—";

  const number = Number(value);

  return Number.isFinite(number) ? String(number) : "—";
};

// 125 -> "02:05", 3725 -> "1:02:05"
export const formatDuration = (totalSeconds) => {
  if (totalSeconds === null || totalSeconds === undefined) return "";

  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const pad = (n) => String(n).padStart(2, "0");

  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
};

export const formatBytes = (bytes) => {
  const size = Number(bytes);

  if (!Number.isFinite(size) || size <= 0) return "0 B";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

export const fullName = (person) =>
  person ? `${person.firstName || ""} ${person.lastName || ""}`.trim() : "—";



export const classSubjectLabel = (classSubject) => {
  if (!classSubject) return "—";

  const className = classSubject.class?.name || "Class";
  const classCode = classSubject.class?.code;
  const subjectName = classSubject.subject?.name || "Subject";

  return `${className}${classCode ? ` (${classCode})` : ""} — ${subjectName}`;
};

// // "Class 9 - Math" jaisa label (class subject ke liye)
// export const classSubjectLabel = (classSubject) => {
//   if (!classSubject) return "—";

//   const className = classSubject.class?.name || "Class";
//   const subjectName = classSubject.subject?.name || "Subject";

//   return `${className} — ${subjectName}`;
// };