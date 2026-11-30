import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";

import "./Announcement.css";

import useAnnouncements from "../hook/useAnnouncement";
import Loader from "../../../components/common/Loader";
import Modal from "../components/Modal";
import AnnouncementFormModal from "../components/AnnouncementFormModal";
import { useAuth } from "../../auth/context/AuthContext";

// =====================================================
// HELPERS
// =====================================================

const formatLabel = (value) => {
  if (!value) return "";

  return value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const AUDIENCE_TEXT = {
  EVERYONE: "Everyone",
  ADMIN: "School admins",
  TEACHERS: "Teachers",
  STUDENTS: "Students",
  CLASS: "Class",
  SUBJECT: "Subject",
  INDIVIDUAL: "Individual",
};

const getAudienceLabel = (announcement, { received = false } = {}) => {
  switch (announcement.audience) {
    case "CLASS":
      return `Class: ${announcement.class?.name || "—"}`;

    case "SUBJECT": {
      const subject = announcement.classSubject?.subject?.name;
      const className = announcement.classSubject?.class?.name;

      return subject
        ? `Subject: ${subject}${className ? ` · ${className}` : ""}`
        : "Subject";
    }

    case "INDIVIDUAL": {
      if (received) return "Sent to you";

      const target = announcement.targetUser;

      return target
        ? `To: ${target.firstName || ""} ${target.lastName || ""}`.trim()
        : "Individual";
    }

    default:
      return AUDIENCE_TEXT[announcement.audience] || "";
  }
};

const getCreatorName = (announcement) => {
  const creator = announcement.creator;

  if (!creator) return "Unknown";

  return (
    `${creator.firstName || ""} ${creator.lastName || ""}`.trim() ||
    "Unknown"
  );
};

const formatDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const pad = (value) => String(value).padStart(2, "0");

const toLocalInput = (value) => {
  const date = new Date(value);

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const isEditable = (announcement) =>
  announcement.status === "DRAFT" ||
  announcement.status === "SCHEDULED";

// =====================================================
// FILTER OPTIONS (value = asal enum, label = dikhane ke liye)
// =====================================================

const AUDIENCE_FILTERS = [
  { value: "ALL", label: "All audiences" },
  { value: "EVERYONE", label: "Everyone" },
  { value: "ADMIN", label: "School admins" },
  { value: "TEACHERS", label: "Teachers" },
  { value: "STUDENTS", label: "Students" },
  { value: "CLASS", label: "Class" },
  { value: "SUBJECT", label: "Subject" },
  { value: "INDIVIDUAL", label: "Individual" },
];

const STATUS_FILTERS = [
  { value: "ALL", label: "All status" },
  { value: "PUBLISHED", label: "Published" },
  { value: "DRAFT", label: "Draft" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "ARCHIVED", label: "Archived" },
];

const PRIORITY_FILTERS = [
  { value: "ALL", label: "All priorities" },
  { value: "HIGH", label: "High" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LOW", label: "Low" },
];

const ITEMS_PER_PAGE = 5;

// =====================================================
// CONFIRM MODAL
// =====================================================

function ConfirmModal({
  title,
  message,
  confirmLabel,
  danger = false,
  onConfirm,
  onClose,
}) {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);

    try {
      await onConfirm();
    } finally {
      onClose();
    }
  };

  return (
    <Modal title={title} onClose={onClose} busy={busy} size="sm">
      <div className="announcement-view-content">
        <p className="view-message">{message}</p>
      </div>

      <div className="announcement-modal-actions">
        <button
          type="button"
          className="cancel-btn"
          onClick={onClose}
          disabled={busy}
        >
          Cancel
        </button>

        <button
          type="button"
          className={danger ? "danger-btn" : "primary-btn"}
          onClick={handleConfirm}
          disabled={busy}
        >
          {busy ? "Please wait..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

// =====================================================
// SCHEDULE MODAL (draft ko schedule karne ke liye)
// =====================================================

function ScheduleModal({ announcement, onSchedule, onClose }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!value) {
      setError("Choose a date and time.");
      return;
    }

    if (new Date(value).getTime() <= Date.now()) {
      setError("Scheduled time must be in the future.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      await onSchedule(
        announcement.id,
        new Date(value).toISOString()
      );

      onClose();
    } catch (scheduleError) {
      setError(
        getErrorMessage(scheduleError, "Could not schedule.")
      );

      setBusy(false);
    }
  };

  return (
    <Modal
      title="Schedule announcement"
      subtitle={announcement.title}
      onClose={onClose}
      busy={busy}
      size="sm"
    >
      <form className="announcement-form" onSubmit={handleSubmit}>
        <div className="form-group full-width">
          <label htmlFor="schedule-at">
            Send on (your local time)
          </label>

          <input
            id="schedule-at"
            type="datetime-local"
            value={value}
            min={toLocalInput(new Date())}
            onChange={(event) => {
              setValue(event.target.value);
              setError("");
            }}
            disabled={busy}
          />
        </div>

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
            disabled={busy}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-btn"
            disabled={busy}
          >
            {busy ? "Scheduling..." : "Schedule"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// =====================================================
// PAGE
// =====================================================

function Announcement() {
  const { user } = useAuth();
  const location = useLocation();

  const {
    canSend,
    canReceive,
    sent,
    inbox,
    sentLoading,
    inboxLoading,
    sentError,
    inboxError,
    refetchSent,
    refetchInbox,
    create,
    update,
    remove,
    changeStatus,
    mutating,
  } = useAnnouncements();

  const isSuperAdmin = user?.role === "super_admin";

  // ---------------- tabs ----------------

  const availableTabs = [
    ...(canSend ? ["sent"] : []),
    ...(canReceive ? ["received"] : []),
  ];

  const requestedTab = location.state?.tab;

  const [tab, setTab] = useState(() =>
    availableTabs.includes(requestedTab)
      ? requestedTab
      : availableTabs[0] || "received"
  );

  const activeTab = availableTabs.includes(tab)
    ? tab
    : availableTabs[0] || "received";

  const isSentTab = activeTab === "sent";

  const items = isSentTab ? sent : inbox;
  const loading = isSentTab ? sentLoading : inboxLoading;
  const error = isSentTab ? sentError : inboxError;
  const refetch = isSentTab ? refetchSent : refetchInbox;

  // ---------------- filters ----------------

  const [search, setSearch] = useState("");
  const [audienceFilter, setAudienceFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  // ---------------- modals ----------------

  const [formState, setFormState] = useState({
    open: false,
    announcement: null,
  });

  const [viewAnnouncement, setViewAnnouncement] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [scheduleTarget, setScheduleTarget] = useState(null);

  // ---------------- filtering ----------------

  const filteredItems = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return items.filter((announcement) => {
      const matchesSearch =
        !searchText ||
        announcement.title?.toLowerCase().includes(searchText) ||
        announcement.message?.toLowerCase().includes(searchText) ||
        getCreatorName(announcement)
          .toLowerCase()
          .includes(searchText);

      const matchesAudience =
        audienceFilter === "ALL" ||
        announcement.audience === audienceFilter;

      const matchesStatus =
        !isSentTab ||
        statusFilter === "ALL" ||
        announcement.status === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" ||
        announcement.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesAudience &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [
    items,
    search,
    audienceFilter,
    statusFilter,
    priorityFilter,
    isSentTab,
  ]);

  const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE);

  // Delete ke baad page khaali na rahe.
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const pageItems = filteredItems.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const summary = {
    total: sent.length,
    published: sent.filter((item) => item.status === "PUBLISHED").length,
    draft: sent.filter((item) => item.status === "DRAFT").length,
    scheduled: sent.filter((item) => item.status === "SCHEDULED").length,
  };

  const hasActiveFilters =
    search ||
    audienceFilter !== "ALL" ||
    statusFilter !== "ALL" ||
    priorityFilter !== "ALL";

  const resetFilters = () => {
    setSearch("");
    setAudienceFilter("ALL");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
    setCurrentPage(1);
  };

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    resetFilters();
  };

  // ---------------- form open / close ----------------

  const openCreate = () =>
    setFormState({ open: true, announcement: null });

  const openEdit = (announcement) =>
    setFormState({ open: true, announcement });

  const closeForm = () =>
    setFormState({ open: false, announcement: null });

  const handleFormSubmit = async (payload) => {
    if (formState.announcement) {
      await update(formState.announcement.id, payload);

      toast.success("Announcement updated.");
    } else {
      const response = await create(payload);

      if (payload.status === "PUBLISHED") {
        const count = response?.data?.recipientCount ?? 0;

        toast.success(
          `Announcement sent to ${count} ${
            count === 1 ? "person" : "people"
          }.`
        );
      } else if (payload.status === "SCHEDULED") {
        toast.success("Announcement scheduled.");
      } else {
        toast.success("Draft saved.");
      }
    }

    closeForm();
  };

  // ---------------- row actions ----------------

  const runAction = async (action, successMessage) => {
    try {
      const response = await action();

      toast.success(
        typeof successMessage === "function"
          ? successMessage(response)
          : successMessage
      );
    } catch (actionError) {
      toast.error(
        getErrorMessage(actionError, "Something went wrong.")
      );
    }
  };

  const askSendNow = (announcement) =>
    setConfirmState({
      title: "Send announcement now?",
      message: `"${announcement.title}" will be sent immediately to ${getAudienceLabel(
        announcement
      )}. This cannot be undone.`,
      confirmLabel: "Send now",
      onConfirm: () =>
        runAction(
          () => changeStatus(announcement.id, "PUBLISHED"),
          (response) => {
            const count = response?.data?.recipientCount ?? 0;

            return `Sent to ${count} ${
              count === 1 ? "person" : "people"
            }.`;
          }
        ),
    });

  const askArchive = (announcement) =>
    setConfirmState({
      title: "Archive announcement?",
      message: `"${announcement.title}" will be moved to the archive.`,
      confirmLabel: "Archive",
      onConfirm: () =>
        runAction(
          () => changeStatus(announcement.id, "ARCHIVED"),
          "Announcement archived."
        ),
    });

  const askUnschedule = (announcement) =>
    setConfirmState({
      title: "Move back to draft?",
      message: `"${announcement.title}" will not be sent at the scheduled time.`,
      confirmLabel: "Move to draft",
      onConfirm: () =>
        runAction(
          () => changeStatus(announcement.id, "DRAFT"),
          "Moved back to draft."
        ),
    });

  const askDelete = (announcement) =>
    setConfirmState({
      title: "Delete announcement?",
      message:
        announcement.status === "PUBLISHED"
          ? `"${announcement.title}" will be deleted and removed from everyone's notifications. This cannot be undone.`
          : `"${announcement.title}" will be deleted. This cannot be undone.`,
      confirmLabel: "Delete",
      danger: true,
      onConfirm: () =>
        runAction(
          () => remove(announcement.id),
          "Announcement deleted."
        ),
    });

  const handleSchedule = async (id, publishAt) => {
    await changeStatus(id, "SCHEDULED", publishAt);

    toast.success("Announcement scheduled.");
  };

  // ---------------- UI ----------------

  const subtitle = isSuperAdmin
    ? "Send announcements to any school, class, subject or person."
    : user?.role === "admin"
    ? "Send announcements to people in your school."
    : user?.role === "teacher"
    ? "Send announcements to your subjects, classes and students."
    : "Announcements sent to you by your school.";

  return (
    <div className="announcement-page">
      {/* HEADER */}

      <div className="announcement-header">
        <div>
          <h1>Announcements</h1>

          <p>{subtitle}</p>
        </div>

        {canSend && (
          <button
            type="button"
            className="primary-btn"
            onClick={openCreate}
          >
            + New announcement
          </button>
        )}
      </div>

      {/* TABS (sirf tab dikhte hain jab ek se zyada hon) */}

      {availableTabs.length > 1 && (
        <div
          className="announcement-tabs"
          role="tablist"
          aria-label="Announcement lists"
        >
          {availableTabs.map((tabKey) => (
            <button
              key={tabKey}
              type="button"
              role="tab"
              aria-selected={activeTab === tabKey}
              className={`announcement-tab ${
                activeTab === tabKey ? "announcement-tab-active" : ""
              }`}
              onClick={() => handleTabChange(tabKey)}
            >
              {tabKey === "sent" ? "Sent" : "Received"}

              <span className="announcement-tab-count">
                {tabKey === "sent" ? sent.length : inbox.length}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* SUMMARY (sirf Sent tab) */}

      {isSentTab && (
        <div className="announcement-summary">
          <div className="announcement-summary-card">
            <div className="summary-icon">📢</div>
            <div>
              <span>Total</span>
              <strong>{summary.total}</strong>
            </div>
          </div>

          <div className="announcement-summary-card">
            <div className="summary-icon published">✓</div>
            <div>
              <span>Published</span>
              <strong>{summary.published}</strong>
            </div>
          </div>

          <div className="announcement-summary-card">
            <div className="summary-icon draft">📝</div>
            <div>
              <span>Drafts</span>
              <strong>{summary.draft}</strong>
            </div>
          </div>

          <div className="announcement-summary-card">
            <div className="summary-icon scheduled">🕐</div>
            <div>
              <span>Scheduled</span>
              <strong>{summary.scheduled}</strong>
            </div>
          </div>
        </div>
      )}

      {/* FILTERS */}

      <div className="announcement-filter-card">
        <div className="announcement-filter-top">
          <div className="announcement-search">
            <span>🔍</span>

            <input
              type="text"
              placeholder="Search announcements..."
              value={search}
              aria-label="Search announcements"
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <button
            type="button"
            className="reset-filter-btn"
            onClick={resetFilters}
          >
            Reset filters
          </button>
        </div>

        <div
          className="announcement-filters"
          style={
            isSentTab
              ? undefined
              : { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }
          }
        >
          <div className="filter-group">
            <label htmlFor="filter-audience">Audience</label>

            <select
              id="filter-audience"
              value={audienceFilter}
              onChange={(event) => {
                setAudienceFilter(event.target.value);
                setCurrentPage(1);
              }}
            >
              {AUDIENCE_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {isSentTab && (
            <div className="filter-group">
              <label htmlFor="filter-status">Status</label>

              <select
                id="filter-status"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setCurrentPage(1);
                }}
              >
                {STATUS_FILTERS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="filter-group">
            <label htmlFor="filter-priority">Priority</label>

            <select
              id="filter-priority"
              value={priorityFilter}
              onChange={(event) => {
                setPriorityFilter(event.target.value);
                setCurrentPage(1);
              }}
            >
              {PRIORITY_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* LIST */}

      <div className="announcement-card">
        <div className="announcement-card-header">
          <div>
            <h2>{isSentTab ? "Sent announcements" : "Received announcements"}</h2>

            <p>
              {filteredItems.length} announcement
              {filteredItems.length !== 1 ? "s" : ""} found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="announcement-empty">
            <Loader />
          </div>
        ) : error ? (
          <div className="announcement-empty">
            <div className="empty-icon">⚠️</div>

            <h3>Failed to load announcements</h3>

            <p>{error}</p>

            <button
              type="button"
              className="primary-btn"
              onClick={() => refetch()}
            >
              Try again
            </button>
          </div>
        ) : pageItems.length === 0 ? (
          <div className="announcement-empty">
            <div className="empty-icon">📢</div>

            {hasActiveFilters ? (
              <>
                <h3>No announcements match your filters</h3>

                <p>Try changing your search or filters.</p>

                <button
                  type="button"
                  className="primary-btn"
                  onClick={resetFilters}
                >
                  Clear filters
                </button>
              </>
            ) : isSentTab ? (
              <>
                <h3>You have not created any announcements yet</h3>

                <p>Create your first announcement to get started.</p>

                <button
                  type="button"
                  className="primary-btn"
                  onClick={openCreate}
                >
                  + New announcement
                </button>
              </>
            ) : (
              <>
                <h3>Nothing here yet</h3>

                <p>Announcements sent to you will appear here.</p>
              </>
            )}
          </div>
        ) : (
          <div className="announcement-list">
            {pageItems.map((announcement) => (
              <div className="announcement-item" key={announcement.id}>
                <div className="announcement-item-icon">📢</div>

                <div className="announcement-content">
                  <div className="announcement-title-row">
                    <h3>{announcement.title}</h3>

                    <span
                      className={`priority-badge ${announcement.priority.toLowerCase()}`}
                    >
                      {formatLabel(announcement.priority)}
                    </span>
                  </div>

                  <p className="announcement-message">
                    {announcement.message}
                  </p>

                  <div className="announcement-meta">
                    <span>
                      👥{" "}
                      {getAudienceLabel(announcement, {
                        received: !isSentTab,
                      })}
                    </span>

                    {isSuperAdmin && isSentTab && (
                      <span>
                        🏫 {announcement.school?.name || "All schools"}
                      </span>
                    )}

                    {!isSentTab && (
                      <span>👤 {getCreatorName(announcement)}</span>
                    )}

                    {announcement.status === "SCHEDULED" ? (
                      <span>
                        🕐 Scheduled for{" "}
                        {formatDateTime(announcement.publishAt)}
                      </span>
                    ) : announcement.status === "PUBLISHED" ? (
                      <span>
                        📅 Sent{" "}
                        {formatDateTime(
                          announcement.publishedAt ||
                            announcement.createdAt
                        )}
                      </span>
                    ) : (
                      <span>
                        📅 Created {formatDate(announcement.createdAt)}
                      </span>
                    )}
                  </div>
                </div>

                {isSentTab && (
                  <div className="announcement-status">
                    <span
                      className={`status-badge ${announcement.status.toLowerCase()}`}
                    >
                      {formatLabel(announcement.status)}
                    </span>
                  </div>
                )}

                <div className="announcement-actions">
                  <button
                    type="button"
                    className="view-action"
                    onClick={() => setViewAnnouncement(announcement)}
                  >
                    View
                  </button>

                  {isSentTab && (
                    <>
                      {isEditable(announcement) && (
                        <button
                          type="button"
                          className="edit-action"
                          onClick={() => openEdit(announcement)}
                          disabled={mutating}
                        >
                          Edit
                        </button>
                      )}

                      {announcement.status === "DRAFT" && (
                        <button
                          type="button"
                          className="edit-action"
                          onClick={() => setScheduleTarget(announcement)}
                          disabled={mutating}
                        >
                          Schedule
                        </button>
                      )}

                      {isEditable(announcement) && (
                        <button
                          type="button"
                          className="publish-action"
                          onClick={() => askSendNow(announcement)}
                          disabled={mutating}
                        >
                          Send now
                        </button>
                      )}

                      {announcement.status === "SCHEDULED" && (
                        <button
                          type="button"
                          className="archive-action"
                          onClick={() => askUnschedule(announcement)}
                          disabled={mutating}
                        >
                          Move to draft
                        </button>
                      )}

                      {announcement.status === "PUBLISHED" && (
                        <button
                          type="button"
                          className="archive-action"
                          onClick={() => askArchive(announcement)}
                          disabled={mutating}
                        >
                          Archive
                        </button>
                      )}

                      <button
                        type="button"
                        className="delete-action"
                        onClick={() => askDelete(announcement)}
                        disabled={mutating}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PAGINATION */}

        {!loading && !error && totalPages > 0 && (
          <div className="announcement-pagination">
            <span>
              Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} -{" "}
              {Math.min(
                currentPage * ITEMS_PER_PAGE,
                filteredItems.length
              )}{" "}
              of {filteredItems.length}
            </span>

            <div className="pagination-buttons">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((previous) => previous - 1)}
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    className={currentPage === page ? "active-page" : ""}
                    aria-current={currentPage === page ? "page" : undefined}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((previous) => previous + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CREATE / EDIT */}

      {formState.open && (
        <AnnouncementFormModal
          key={formState.announcement?.id || "new"}
          announcement={formState.announcement}
          onClose={closeForm}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* VIEW */}

      {viewAnnouncement && (
        <Modal
          title={viewAnnouncement.title}
          subtitle="ANNOUNCEMENT"
          onClose={() => setViewAnnouncement(null)}
        >
          <div className="announcement-view-content">
            <div className="view-badges">
              {isSentTab && (
                <span
                  className={`status-badge ${viewAnnouncement.status.toLowerCase()}`}
                >
                  {formatLabel(viewAnnouncement.status)}
                </span>
              )}

              <span
                className={`priority-badge ${viewAnnouncement.priority.toLowerCase()}`}
              >
                {formatLabel(viewAnnouncement.priority)} priority
              </span>
            </div>

            <p className="view-message">{viewAnnouncement.message}</p>

            <div className="view-details">
              <div>
                <span>Audience</span>
                <strong>
                  {getAudienceLabel(viewAnnouncement, {
                    received: !isSentTab,
                  })}
                </strong>
              </div>

              <div>
                <span>From</span>
                <strong>{getCreatorName(viewAnnouncement)}</strong>
              </div>

              {isSuperAdmin && isSentTab && (
                <div>
                  <span>School</span>
                  <strong>
                    {viewAnnouncement.school?.name || "All schools"}
                  </strong>
                </div>
              )}

              <div>
                <span>Created</span>
                <strong>{formatDateTime(viewAnnouncement.createdAt)}</strong>
              </div>

              <div>
                <span>
                  {viewAnnouncement.status === "SCHEDULED"
                    ? "Scheduled for"
                    : "Sent"}
                </span>

                <strong>
                  {viewAnnouncement.status === "SCHEDULED"
                    ? formatDateTime(viewAnnouncement.publishAt)
                    : viewAnnouncement.status === "PUBLISHED"
                    ? formatDateTime(
                        viewAnnouncement.publishedAt ||
                          viewAnnouncement.createdAt
                      )
                    : "Not sent yet"}
                </strong>
              </div>
            </div>
          </div>

          <div className="announcement-modal-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={() => setViewAnnouncement(null)}
            >
              Close
            </button>

            {isSentTab && isEditable(viewAnnouncement) && (
              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  const target = viewAnnouncement;

                  setViewAnnouncement(null);
                  openEdit(target);
                }}
              >
                Edit
              </button>
            )}
          </div>
        </Modal>
      )}

      {/* CONFIRM */}

      {confirmState && (
        <ConfirmModal
          {...confirmState}
          onClose={() => setConfirmState(null)}
        />
      )}

      {/* SCHEDULE (draft) */}

      {scheduleTarget && (
        <ScheduleModal
          announcement={scheduleTarget}
          onSchedule={handleSchedule}
          onClose={() => setScheduleTarget(null)}
        />
      )}
    </div>
  );
}

export default Announcement;