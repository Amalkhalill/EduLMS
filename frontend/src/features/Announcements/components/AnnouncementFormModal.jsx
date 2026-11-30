import { useEffect, useMemo, useState } from "react";

import Modal from "./Modal";
import useAnnouncementTargets from "../hook/useAnnouncementTargets";
import { useAuth } from "../../auth/context/AuthContext";

// =====================================================
// CONSTANTS
// =====================================================

const AUDIENCE_LABELS = {
  EVERYONE: "Everyone (admins, teachers, students)",
  ADMIN: "School admins",
  TEACHERS: "Teachers",
  STUDENTS: "Students",
  CLASS: "A class (all its students)",
  SUBJECT: "A subject (its enrolled students)",
  INDIVIDUAL: "One person",
};

const BROAD_AUDIENCES = ["EVERYONE", "ADMIN", "TEACHERS", "STUDENTS"];

const ALL_AUDIENCES = [
  "EVERYONE",
  "ADMIN",
  "TEACHERS",
  "STUDENTS",
  "CLASS",
  "SUBJECT",
  "INDIVIDUAL",
];

const TEACHER_AUDIENCES = ["SUBJECT", "CLASS", "INDIVIDUAL"];

const WHEN_TO_STATUS = {
  draft: "DRAFT",
  now: "PUBLISHED",
  schedule: "SCHEDULED",
};

const MAX_TITLE = 200;
const MAX_MESSAGE = 5000;

// =====================================================
// DATE HELPERS (datetime-local ki value local time hoti hai)
// =====================================================

const pad = (value) => String(value).padStart(2, "0");

const toLocalInput = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

// =====================================================
// INITIAL FORM
// =====================================================

const buildInitialForm = (announcement, isTeacher) => {
  const target = announcement?.targetUser;

  return {
    title: announcement?.title || "",
    message: announcement?.message || "",
    priority: announcement?.priority || "MEDIUM",

    audience:
      announcement?.audience ||
      (isTeacher ? "SUBJECT" : "EVERYONE"),

    schoolId: announcement?.schoolId || "ALL",
    classId: announcement?.classId || "",
    classSubjectId: announcement?.classSubjectId || "",

    targetUser: target
      ? {
          id: target.id,
          name: `${target.firstName || ""} ${
            target.lastName || ""
          }`.trim(),
          role: target.role,
          className: "",
        }
      : null,

    when: "now",

    publishAt:
      announcement?.status === "SCHEDULED"
        ? toLocalInput(announcement.publishAt)
        : "",
  };
};

// =====================================================
// COMPONENT
// =====================================================

function AnnouncementFormModal({
  announcement = null,
  onClose,
  onSubmit,
}) {
  const { user } = useAuth();

  const isEdit = Boolean(announcement);
  const isSuperAdmin = user?.role === "super_admin";
  const isTeacher = user?.role === "teacher";

  const [form, setForm] = useState(() =>
    buildInitialForm(announcement, isTeacher)
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [userSearch, setUserSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [userRole, setUserRole] = useState("");

  // Search ko 300ms rok kar bhejo (har key par request nahi).
  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(userSearch.trim()),
      300
    );

    return () => clearTimeout(timer);
  }, [userSearch]);

  // Super Admin ke liye kaun sa school: edit mein announcement ka,
  // create mein jo form mein chuna. "" = sab schools.
  const scopeSchoolId = isSuperAdmin
    ? isEdit
      ? announcement.schoolId || ""
      : form.schoolId === "ALL"
      ? ""
      : form.schoolId
    : "";

  const allSchools = isSuperAdmin && !scopeSchoolId;

  const allowedAudiences = useMemo(() => {
    if (isTeacher) return TEACHER_AUDIENCES;

    if (allSchools) return BROAD_AUDIENCES;

    return ALL_AUDIENCES;
  }, [isTeacher, allSchools]);

  // Audience allowed list mein na ho to pehli allowed par le aao.
  useEffect(() => {
    if (!allowedAudiences.includes(form.audience)) {
      setForm((previous) => ({
        ...previous,
        audience: allowedAudiences[0],
        classId: "",
        classSubjectId: "",
        targetUser: null,
      }));
    }
  }, [allowedAudiences, form.audience]);

  const targets = useAnnouncementTargets({
    isSuperAdmin,
    scopeSchoolId,
    enableSchools: isSuperAdmin && !isEdit,
    enableClasses: form.audience === "CLASS",
    enableSubjects: form.audience === "SUBJECT",
    enableUsers: form.audience === "INDIVIDUAL",
    search: debouncedSearch,
    role: isTeacher ? "" : userRole,
  });

  // ---------------- handlers ----------------

  const setField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
  };

  const handleSchoolChange = (value) => {
    setForm((previous) => ({
      ...previous,
      schoolId: value,
      classId: "",
      classSubjectId: "",
      targetUser: null,
    }));

    setUserSearch("");
    setError("");
  };

  const handleAudienceChange = (value) => {
    setForm((previous) => ({
      ...previous,
      audience: value,
      classId: "",
      classSubjectId: "",
      targetUser: null,
    }));

    setUserSearch("");
    setError("");
  };

  // ---------------- summary line ----------------

  const schoolName = isEdit
    ? announcement.school?.name
    : targets.schools.find((school) => school.id === form.schoolId)
        ?.name;

  const audienceSummary = () => {
    const where = isSuperAdmin
      ? allSchools
        ? "all schools"
        : schoolName || "the selected school"
      : "your school";

    switch (form.audience) {
      case "ADMIN":
        return `All school admins in ${where}`;

      case "TEACHERS":
        return `All teachers in ${where}`;

      case "STUDENTS":
        return `All students in ${where}`;

      case "CLASS": {
        const selected = targets.classes.find(
          (item) => item.id === form.classId
        );

        return `All students of ${
          selected?.name || "the selected class"
        }`;
      }

      case "SUBJECT": {
        const selected = targets.subjects.find(
          (item) => item.id === form.classSubjectId
        );

        return `Students enrolled in ${
          selected?.label || "the selected subject"
        }`;
      }

      case "INDIVIDUAL":
        return form.targetUser?.name || "The selected person";

      default:
        return `Everyone in ${where}`;
    }
  };

  // ---------------- validation + submit ----------------

  const needsSchedule =
    (!isEdit && form.when === "schedule") ||
    (isEdit && announcement.status === "SCHEDULED");

  const validate = () => {
    const title = form.title.trim();
    const message = form.message.trim();

    if (title.length < 3 || title.length > MAX_TITLE) {
      return `Title must be between 3 and ${MAX_TITLE} characters.`;
    }

    if (!message || message.length > MAX_MESSAGE) {
      return `Message must be between 1 and ${MAX_MESSAGE} characters.`;
    }

    if (form.audience === "CLASS" && !form.classId) {
      return "Select a class.";
    }

    if (form.audience === "SUBJECT" && !form.classSubjectId) {
      return "Select a subject.";
    }

    if (form.audience === "INDIVIDUAL" && !form.targetUser) {
      return "Select a person.";
    }

    if (needsSchedule) {
      if (!form.publishAt) {
        return "Choose a date and time to schedule this announcement.";
      }

      if (new Date(form.publishAt).getTime() <= Date.now()) {
        return "Scheduled time must be in the future.";
      }
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      title: form.title.trim(),
      message: form.message.trim(),
      priority: form.priority,
      audience: form.audience,
    };

    if (form.audience === "CLASS") {
      payload.classId = form.classId;
    }

    if (form.audience === "SUBJECT") {
      payload.classSubjectId = form.classSubjectId;
    }

    if (form.audience === "INDIVIDUAL") {
      payload.targetUserId = form.targetUser.id;
    }

    if (!isEdit) {
      payload.status = WHEN_TO_STATUS[form.when];

      if (isSuperAdmin && scopeSchoolId) {
        payload.schoolId = scopeSchoolId;
      }
    }

    if (needsSchedule) {
      payload.publishAt = new Date(form.publishAt).toISOString();
    }

    setSaving(true);
    setError("");

    try {
      await onSubmit(payload);
      // Kamyab: parent modal band kar deta hai.
    } catch (submitError) {
      setError(
        submitError.response?.data?.message ||
          submitError.message ||
          "Could not save the announcement."
      );

      setSaving(false);
    }
  };

  // ---------------- labels ----------------

  const submitLabel = () => {
    if (saving) return "Saving...";

    if (isEdit) return "Save changes";

    if (form.when === "now") return "Send announcement";

    if (form.when === "schedule") return "Schedule announcement";

    return "Save draft";
  };

  const minSchedule = toLocalInput(new Date());

  // ---------------- UI ----------------

  return (
    <Modal
      title={isEdit ? "Edit announcement" : "New announcement"}
      subtitle="Choose who should receive it and when."
      onClose={onClose}
      busy={saving}
    >
      <form
        className="announcement-form"
        onSubmit={handleSubmit}
        noValidate
      >
        {/* ---------- CONTENT ---------- */}

        <div className="form-group full-width">
          <label htmlFor="ann-title">Title</label>

          <input
            id="ann-title"
            type="text"
            value={form.title}
            maxLength={MAX_TITLE}
            placeholder="Enter announcement title"
            onChange={(event) =>
              setField("title", event.target.value)
            }
            disabled={saving}
          />
        </div>

        <div className="form-group full-width">
          <label htmlFor="ann-message">Message</label>

          <textarea
            id="ann-message"
            rows="5"
            value={form.message}
            maxLength={MAX_MESSAGE}
            placeholder="Write your announcement..."
            onChange={(event) =>
              setField("message", event.target.value)
            }
            disabled={saving}
          />

          <span className="field-hint">
            {form.message.length} / {MAX_MESSAGE}
          </span>
        </div>

        <div className="form-group full-width">
          <label htmlFor="ann-priority">Priority</label>

          <select
            id="ann-priority"
            value={form.priority}
            onChange={(event) =>
              setField("priority", event.target.value)
            }
            disabled={saving}
          >
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>

        {/* ---------- WHO ---------- */}

        <fieldset className="form-section">
          <legend>Who should receive it?</legend>

          {isSuperAdmin && (
            <div className="form-group full-width">
              <label htmlFor="ann-school">School</label>

              {isEdit ? (
                <div className="readonly-field">
                  {announcement.school?.name || "All schools"}
                </div>
              ) : (
                <select
                  id="ann-school"
                  value={form.schoolId}
                  onChange={(event) =>
                    handleSchoolChange(event.target.value)
                  }
                  disabled={saving || targets.schoolsLoading}
                >
                  <option value="ALL">
                    All schools (every school on the platform)
                  </option>

                  {targets.schools.map((school) => (
                    <option key={school.id} value={school.id}>
                      {school.name}
                      {school.status !== "active"
                        ? ` (${school.status})`
                        : ""}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          <div className="form-group full-width">
            <label htmlFor="ann-audience">Send to</label>

            <select
              id="ann-audience"
              value={form.audience}
              onChange={(event) =>
                handleAudienceChange(event.target.value)
              }
              disabled={saving}
            >
              {allowedAudiences.map((audience) => (
                <option key={audience} value={audience}>
                  {AUDIENCE_LABELS[audience]}
                </option>
              ))}
            </select>

            {allSchools && (
              <span className="field-hint">
                To pick a class, subject or one person, choose a
                school first.
              </span>
            )}
          </div>

          {form.audience === "CLASS" && (
            <div className="form-group full-width">
              <label htmlFor="ann-class">Class</label>

              <select
                id="ann-class"
                value={form.classId}
                onChange={(event) =>
                  setField("classId", event.target.value)
                }
                disabled={saving || targets.classesLoading}
              >
                <option value="">
                  {targets.classesLoading
                    ? "Loading classes..."
                    : "Select a class"}
                </option>

                {targets.classes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                    {item.code ? ` (${item.code})` : ""}
                  </option>
                ))}
              </select>

              {!targets.classesLoading &&
                targets.classes.length === 0 && (
                  <span className="field-hint">
                    {isTeacher
                      ? "You are not the class teacher of any class."
                      : "This school has no classes yet."}
                  </span>
                )}
            </div>
          )}

          {form.audience === "SUBJECT" && (
            <div className="form-group full-width">
              <label htmlFor="ann-subject">Subject</label>

              <select
                id="ann-subject"
                value={form.classSubjectId}
                onChange={(event) =>
                  setField("classSubjectId", event.target.value)
                }
                disabled={saving || targets.subjectsLoading}
              >
                <option value="">
                  {targets.subjectsLoading
                    ? "Loading subjects..."
                    : "Select a subject"}
                </option>

                {targets.subjects.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                    {!isTeacher && item.teacherName
                      ? ` — ${item.teacherName}`
                      : ""}
                  </option>
                ))}
              </select>

              {!targets.subjectsLoading &&
                targets.subjects.length === 0 && (
                  <span className="field-hint">
                    {isTeacher
                      ? "No subject is assigned to you yet."
                      : "This school has no class subjects yet."}
                  </span>
                )}
            </div>
          )}

          {form.audience === "INDIVIDUAL" && (
            <div className="form-group full-width">
              <label htmlFor="ann-user-search">Person</label>

              {form.targetUser ? (
                <div className="target-chip">
                  <span>
                    {form.targetUser.name}

                    <small>
                      {" "}
                      {form.targetUser.role}
                      {form.targetUser.className
                        ? ` · ${form.targetUser.className}`
                        : ""}
                    </small>
                  </span>

                  <button
                    type="button"
                    onClick={() => setField("targetUser", null)}
                    disabled={saving}
                    aria-label="Remove selected person"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <>
                  {!isTeacher && (
                    <select
                      aria-label="Filter people by role"
                      value={userRole}
                      onChange={(event) =>
                        setUserRole(event.target.value)
                      }
                      disabled={saving}
                    >
                      <option value="">Admins, teachers, students</option>
                      <option value="admin">Admins only</option>
                      <option value="teacher">Teachers only</option>
                      <option value="student">Students only</option>
                    </select>
                  )}

                  <input
                    id="ann-user-search"
                    type="search"
                    value={userSearch}
                    placeholder="Search by name or email"
                    onChange={(event) =>
                      setUserSearch(event.target.value)
                    }
                    disabled={saving}
                    autoComplete="off"
                  />

                  {debouncedSearch.length < 2 ? (
                    <span className="field-hint">
                      {isTeacher
                        ? "Type at least 2 letters. You can only choose your own students."
                        : "Type at least 2 letters."}
                    </span>
                  ) : targets.usersLoading ? (
                    <span className="field-hint">Searching...</span>
                  ) : targets.users.length === 0 ? (
                    <span className="field-hint">
                      No matching people found.
                    </span>
                  ) : (
                    <ul className="target-results">
                      {targets.users.map((person) => (
                        <li key={person.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setField("targetUser", person);
                              setUserSearch("");
                            }}
                          >
                            <strong>{person.name}</strong>

                            <span>
                              {person.role}
                              {person.className
                                ? ` · ${person.className}`
                                : ""}
                              {" · "}
                              {person.email}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          )}
        </fieldset>

        {/* ---------- WHEN ---------- */}

        <fieldset className="form-section">
          <legend>When should it be sent?</legend>

          {isEdit ? (
            announcement.status === "SCHEDULED" ? (
              <div className="form-group full-width">
                <label htmlFor="ann-publish-at">Scheduled for</label>

                <input
                  id="ann-publish-at"
                  type="datetime-local"
                  value={form.publishAt}
                  min={minSchedule}
                  onChange={(event) =>
                    setField("publishAt", event.target.value)
                  }
                  disabled={saving}
                />
              </div>
            ) : (
              <p className="field-hint">
                This is a draft. After saving, use{" "}
                <strong>Send now</strong> or{" "}
                <strong>Schedule</strong> on the announcement list.
              </p>
            )
          ) : (
            <>
              <div className="when-options">
                {[
                  ["draft", "Save as draft", "Do not send yet"],
                  ["now", "Send now", "Notify everyone immediately"],
                  ["schedule", "Schedule", "Pick a date and time"],
                ].map(([value, label, hint]) => (
                  <label
                    key={value}
                    className={`when-card ${
                      form.when === value ? "when-card-active" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="when"
                      value={value}
                      checked={form.when === value}
                      onChange={() => setField("when", value)}
                      disabled={saving}
                    />

                    <span>
                      <strong>{label}</strong>
                      <small>{hint}</small>
                    </span>
                  </label>
                ))}
              </div>

              {form.when === "schedule" && (
                <div className="form-group full-width">
                  <label htmlFor="ann-publish-at">
                    Send on (your local time)
                  </label>

                  <input
                    id="ann-publish-at"
                    type="datetime-local"
                    value={form.publishAt}
                    min={minSchedule}
                    onChange={(event) =>
                      setField("publishAt", event.target.value)
                    }
                    disabled={saving}
                  />
                </div>
              )}
            </>
          )}
        </fieldset>

        {(!isEdit && form.when === "now") && (
          <div className="form-notice">
            This will be sent immediately to:{" "}
            <strong>{audienceSummary()}</strong>
          </div>
        )}

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        <div className="announcement-modal-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-btn"
            disabled={saving}
          >
            {submitLabel()}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default AnnouncementFormModal;