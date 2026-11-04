import { useMemo, useState } from "react";
import "./Announcement.css";

import useAnnouncements from "../hook/useAnnouncement";
import Loader from "../../../components/common/Loader";
import { toast } from "react-toastify";
// =====================================================
// HELPER FUNCTIONS
// =====================================================

const formatLabel = (value) => {
  if (!value) return "";

  return value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getAudienceLabel = (announcement) => {
  if (announcement.audience === "CLASS") {
    return announcement.class?.name || "Class";
  }

  return formatLabel(announcement.audience);
};

const getCreatorName = (announcement) => {
  if (!announcement.creator) {
    return "Unknown";
  }

  return `${announcement.creator.firstName || ""} ${announcement.creator.lastName || ""
    }`.trim() || "Unknown";
};

const formatDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// =====================================================
// INITIAL FORM
// =====================================================

const INITIAL_FORM = {
  title: "",
  message: "",
  audience: "EVERYONE",
  priority: "MEDIUM",
  publishAt: "",
  status: "DRAFT",
};

// =====================================================
// COMPONENT
// =====================================================

function Announcement() {
  const {
    announcements,
    loading,
    error,
    fetchAnnouncements,
    addAnnouncement,
    editAnnouncement,
    removeAnnouncement,
    changeAnnouncementStatus,
  } = useAnnouncements();

  // =====================================================
  // SEARCH + FILTERS
  // =====================================================

  const [search, setSearch] = useState("");

  const [selectedAudience, setSelectedAudience] =
    useState("All Audiences");

  const [selectedStatus, setSelectedStatus] =
    useState("All Status");

  const [selectedPriority, setSelectedPriority] =
    useState("All Priorities");

  // =====================================================
  // PAGINATION
  // =====================================================

  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  // =====================================================
  // CREATE / EDIT MODAL
  // =====================================================

  const [showModal, setShowModal] = useState(false);

  const [editingAnnouncement, setEditingAnnouncement] =
    useState(null);

  // =====================================================
  // VIEW MODAL
  // =====================================================

  const [viewAnnouncement, setViewAnnouncement] =
    useState(null);

  // =====================================================
  // FORM DATA
  // =====================================================

  const [formData, setFormData] =
    useState(INITIAL_FORM);

  // =====================================================
  // FILTER OPTIONS
  // =====================================================

  const audiences = [
    "All Audiences",
    "Everyone",
    "Admins",
    "Teachers",
    "Students",
    "Individual",
    "Class",
  ];

  const statuses = [
    "All Status",
    "Published",
    "Draft",
    "Scheduled",
    "Archived",
  ];

  const priorities = [
    "All Priorities",
    "High",
    "Medium",
    "Low",
  ];

  // =====================================================
  // SEARCH + FILTER
  // =====================================================

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter((announcement) => {
      const searchText = search.toLowerCase();

      const creatorName =
        getCreatorName(announcement);

      const audienceLabel =
        getAudienceLabel(announcement);

      const matchesSearch =
        announcement.title
          ?.toLowerCase()
          .includes(searchText) ||
        announcement.message
          ?.toLowerCase()
          .includes(searchText) ||
        creatorName
          .toLowerCase()
          .includes(searchText);

      const matchesAudience =
        selectedAudience === "All Audiences" ||
        audienceLabel === selectedAudience;

      const matchesStatus =
        selectedStatus === "All Status" ||
        formatLabel(announcement.status) ===
        selectedStatus;

      const matchesPriority =
        selectedPriority === "All Priorities" ||
        formatLabel(announcement.priority) ===
        selectedPriority;

      return (
        matchesSearch &&
        matchesAudience &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [
    announcements,
    search,
    selectedAudience,
    selectedStatus,
    selectedPriority,
  ]);

  // =====================================================
  // PAGINATION
  // =====================================================

  const totalPages = Math.ceil(
    filteredAnnouncements.length / itemsPerPage
  );

  const paginatedAnnouncements =
    filteredAnnouncements.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );

  // =====================================================
  // SUMMARY
  // =====================================================

  const totalAnnouncements =
    announcements.length;

  const publishedCount =
    announcements.filter(
      (item) => item.status === "PUBLISHED"
    ).length;

  const draftCount =
    announcements.filter(
      (item) => item.status === "DRAFT"
    ).length;

  const scheduledCount =
    announcements.filter(
      (item) => item.status === "SCHEDULED"
    ).length;

  // =====================================================
  // OPEN CREATE MODAL
  // =====================================================

  const openCreateModal = () => {
    setEditingAnnouncement(null);
    setFormData(INITIAL_FORM);
    setShowModal(true);
  };

  // =====================================================
  // OPEN EDIT MODAL
  // =====================================================

  const openEditModal = (announcement) => {
    setEditingAnnouncement(announcement);

    setFormData({
      title: announcement.title || "",
      message: announcement.message || "",
      audience: announcement.audience || "EVERYONE",
      priority: announcement.priority || "MEDIUM",
      publishAt: announcement.publishAt
        ? announcement.publishAt.slice(0, 10)
        : "",
      status: announcement.status || "DRAFT",
    });

    setShowModal(true);
  };

  // =====================================================
  // CLOSE MODAL
  // =====================================================

  const closeModal = () => {
    setShowModal(false);
    setEditingAnnouncement(null);
    setFormData(INITIAL_FORM);
  };

  // =====================================================
  // FORM CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // CREATE / UPDATE
  // =====================================================
  // API integration will be added in next step.

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.message.trim()
    ) {
      return;
    }

    try {
      const data = {
        title: formData.title.trim(),
        message: formData.message.trim(),
        audience: formData.audience,
        priority: formData.priority,
      };

      if (formData.publishAt) {
        data.publishAt = formData.publishAt;
      }

      if (editingAnnouncement) {
        await editAnnouncement(
          editingAnnouncement.id,
          data
        );

        toast.success(
          "Announcement updated successfully."
        );
      } else {
        data.status = formData.status;

        await addAnnouncement(data);

        toast.success(
          "Announcement created successfully."
        );
      }

      closeModal();
    } catch (error) {
      // Error is already handled by the hook.
    }
  };

  // =====================================================
  // DELETE
  // =====================================================
  // API integration will be added in next step.

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this announcement?"
    );

    if (!confirmed) return;

    try {
      await removeAnnouncement(id);

      toast.success(
        "Announcement deleted successfully."
      );
    } catch (error) {
      // Error is already handled by the hook.
    }
  };

  // =====================================================
  // PUBLISH
  // =====================================================

  const handlePublish = async (id) => {
    try {
      await changeAnnouncementStatus(
        id,
        "PUBLISHED"
      );

      toast.success(
        "Announcement published successfully."
      );
    } catch (error) {
      // Error is already handled by the hook.
    }
  };

  // =====================================================
  // ARCHIVE
  // =====================================================

  const handleArchive = async (id) => {
    try {
      await changeAnnouncementStatus(
        id,
        "ARCHIVED"
      );

      toast.success(
        "Announcement archived successfully."
      );
    } catch (error) {
      // Error is already handled by the hook.
    }
  };

  // =====================================================
  // RESET FILTERS
  // =====================================================

  const resetFilters = () => {
    setSearch("");
    setSelectedAudience("All Audiences");
    setSelectedStatus("All Status");
    setSelectedPriority("All Priorities");
    setCurrentPage(1);
  };

  // =====================================================
  // RETURN
  // =====================================================

  return (
    <div className="announcement-page">

      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <div className="announcement-header">

        <div>
          <h1>Announcements</h1>

          <p>
            Create and manage important announcements
            for your school community.
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={openCreateModal}
        >
          + Create Announcement
        </button>

      </div>

      {/* =================================================
          SUMMARY CARDS
      ================================================= */}

      <div className="announcement-summary">

        <div className="announcement-summary-card">

          <div className="summary-icon">
            📢
          </div>

          <div>
            <span>Total Announcements</span>
            <strong>
              {totalAnnouncements}
            </strong>
          </div>

        </div>

        <div className="announcement-summary-card">

          <div className="summary-icon published">
            ✓
          </div>

          <div>
            <span>Published</span>
            <strong>
              {publishedCount}
            </strong>
          </div>

        </div>

        <div className="announcement-summary-card">

          <div className="summary-icon draft">
            📝
          </div>

          <div>
            <span>Drafts</span>
            <strong>
              {draftCount}
            </strong>
          </div>

        </div>

        <div className="announcement-summary-card">

          <div className="summary-icon scheduled">
            🕐
          </div>

          <div>
            <span>Scheduled</span>
            <strong>
              {scheduledCount}
            </strong>
          </div>

        </div>

      </div>

      {/* =================================================
          FILTER CARD
      ================================================= */}

      <div className="announcement-filter-card">

        <div className="announcement-filter-top">

          <div className="announcement-search">

            <span>🔍</span>

            <input
              type="text"
              placeholder="Search announcements..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />

          </div>

          <button
            className="reset-filter-btn"
            onClick={resetFilters}
          >
            Reset Filters
          </button>

        </div>

        <div className="announcement-filters">

          {/* Audience */}

          <div className="filter-group">

            <label>Audience</label>

            <select
              value={selectedAudience}
              onChange={(e) => {
                setSelectedAudience(e.target.value);
                setCurrentPage(1);
              }}
            >

              {audiences.map((audience) => (
                <option
                  key={audience}
                  value={audience}
                >
                  {audience}
                </option>
              ))}

            </select>

          </div>

          {/* Status */}

          <div className="filter-group">

            <label>Status</label>

            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
            >

              {statuses.map((status) => (
                <option
                  key={status}
                  value={status}
                >
                  {status}
                </option>
              ))}

            </select>

          </div>

          {/* Priority */}

          <div className="filter-group">

            <label>Priority</label>

            <select
              value={selectedPriority}
              onChange={(e) => {
                setSelectedPriority(e.target.value);
                setCurrentPage(1);
              }}
            >

              {priorities.map((priority) => (
                <option
                  key={priority}
                  value={priority}
                >
                  {priority}
                </option>
              ))}

            </select>

          </div>

        </div>

      </div>

      {/* =================================================
          ANNOUNCEMENT LIST
      ================================================= */}

      <div className="announcement-card">

        <div className="announcement-card-header">

          <div>

            <h2>All Announcements</h2>

            <p>
              {filteredAnnouncements.length} announcement
              {filteredAnnouncements.length !== 1
                ? "s"
                : ""}{" "}
              found
            </p>

          </div>

        </div>

        {/* =================================================
            LOADING
        ================================================= */}

        {loading ? (

          <div className="announcement-empty">
            <Loader />
          </div>

        ) : error ? (

          /* =================================================
              ERROR
          ================================================= */

          <div className="announcement-empty">

            <div className="empty-icon">
              ⚠️
            </div>

            <h3>
              Failed to load announcements
            </h3>

            <p>
              {error}
            </p>

            <button
              className="primary-btn"
              onClick={fetchAnnouncements}
            >
              Try Again
            </button>

          </div>

        ) : paginatedAnnouncements.length === 0 ? (

          /* =================================================
              EMPTY
          ================================================= */

          <div className="announcement-empty">

            <div className="empty-icon">
              📢
            </div>

            <h3>
              No announcements found
            </h3>

            <p>
              Try changing your search or filters.
            </p>

            <button
              className="primary-btn"
              onClick={resetFilters}
            >
              Clear Filters
            </button>

          </div>

        ) : (

          /* =================================================
              ANNOUNCEMENT LIST
          ================================================= */

          <div className="announcement-list">

            {paginatedAnnouncements.map(
              (announcement) => (

                <div
                  className="announcement-item"
                  key={announcement.id}
                >

                  {/* Icon */}

                  <div className="announcement-item-icon">
                    📢
                  </div>

                  {/* Main Content */}

                  <div className="announcement-content">

                    <div className="announcement-title-row">

                      <h3>
                        {announcement.title}
                      </h3>

                      <span
                        className={`priority-badge ${announcement.priority.toLowerCase()}`}
                      >
                        {formatLabel(
                          announcement.priority
                        )}
                      </span>

                    </div>

                    <p className="announcement-message">
                      {announcement.message}
                    </p>

                    <div className="announcement-meta">

                      <span>
                        👥{" "}
                        {getAudienceLabel(
                          announcement
                        )}
                      </span>

                      <span>
                        👤{" "}
                        {getCreatorName(
                          announcement
                        )}
                      </span>

                      <span>
                        📅{" "}
                        {formatDate(
                          announcement.createdAt
                        )}
                      </span>

                      {announcement.publishAt && (
                        <span>
                          🕐{" "}
                          {formatDate(
                            announcement.publishAt
                          )}
                        </span>
                      )}

                    </div>

                  </div>

                  {/* Status */}

                  <div className="announcement-status">

                    <span
                      className={`status-badge ${announcement.status.toLowerCase()}`}
                    >
                      {formatLabel(
                        announcement.status
                      )}
                    </span>

                  </div>

                  {/* Actions */}

                  <div className="announcement-actions">

                    <button
                      className="view-action"
                      onClick={() =>
                        setViewAnnouncement(
                          announcement
                        )
                      }
                    >
                      View
                    </button>

                    <button
                      className="edit-action"
                      onClick={() =>
                        openEditModal(
                          announcement
                        )
                      }
                    >
                      Edit
                    </button>

                    {announcement.status ===
                      "DRAFT" && (
                        <button
                          className="publish-action"
                          onClick={() =>
                            handlePublish(
                              announcement.id
                            )
                          }
                        >
                          Publish
                        </button>
                      )}

                    {announcement.status ===
                      "PUBLISHED" && (
                        <button
                          className="archive-action"
                          onClick={() =>
                            handleArchive(
                              announcement.id
                            )
                          }
                        >
                          Archive
                        </button>
                      )}

                    <button
                      className="delete-action"
                      onClick={() =>
                        handleDelete(
                          announcement.id
                        )
                      }
                    >
                      Delete
                    </button>

                  </div>

                </div>

              )
            )}

          </div>

        )}

        {/* =================================================
            PAGINATION
        ================================================= */}

        {!loading &&
          !error &&
          totalPages > 0 && (

            <div className="announcement-pagination">

              <span>
                Showing{" "}
                {(currentPage - 1) *
                  itemsPerPage +
                  1}{" "}
                -{" "}
                {Math.min(
                  currentPage * itemsPerPage,
                  filteredAnnouncements.length
                )}{" "}
                of {filteredAnnouncements.length}
              </span>

              <div className="pagination-buttons">

                <button
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage(
                      (prev) => prev - 1
                    )
                  }
                >
                  Previous
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((page) => (

                  // <button
                  //   key={page}
                  //   className={
                  //     currentPage === page
                  //       ? "active-page"
                  //       : ""
                  //   }
                  //   onClick={() =>
                  //     setCurrentPage(page)
                  //   }
                  // >
                  //   {page}
                  // </button>

                  <button
                    key={page}
                    type="button"
                    className={
                      currentPage === page
                        ? "active-page"
                        : ""
                    }
                    aria-current={
                      currentPage === page
                        ? "page"
                        : undefined
                    }
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>


                ))}

                <button
                  disabled={
                    currentPage === totalPages
                  }
                  onClick={() =>
                    setCurrentPage(
                      (prev) => prev + 1
                    )
                  }
                >
                  Next
                </button>

              </div>

            </div>

          )}

      </div>

      {/* =================================================
          CREATE / EDIT MODAL
      ================================================= */}

      {showModal && (

        <div className="announcement-modal-overlay">

          <div className="announcement-modal">

            <div className="announcement-modal-header">

              <div>

                <h2>
                  {editingAnnouncement
                    ? "Edit Announcement"
                    : "Create Announcement"}
                </h2>

                <p>
                  Create an important announcement
                  for your school community.
                </p>

              </div>

              <button
                className="close-modal-btn"
                onClick={closeModal}
              >
                ×
              </button>

            </div>

            <form
              className="announcement-form"
              onSubmit={handleSubmit}
            >

              {/* Title */}

              <div className="form-group full-width">

                <label>
                  Announcement Title
                </label>

                <input
                  type="text"
                  name="title"
                  placeholder="Enter announcement title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />

              </div>

              {/* Message */}

              <div className="form-group full-width">

                <label>
                  Message
                </label>

                <textarea
                  name="message"
                  placeholder="Write your announcement..."
                  value={formData.message}
                  onChange={handleChange}
                  rows="5"
                  required
                />

              </div>

              <div className="form-grid">

                {/* Audience */}

                <div className="form-group">

                  <label>
                    Audience
                  </label>

                  <select
                    name="audience"
                    value={formData.audience}
                    onChange={handleChange}
                  >

                    <option value="EVERYONE">
                      Everyone
                    </option>

                    <option value="ADMIN">
                      Admins
                    </option>

                    <option value="TEACHERS">
                      Teachers
                    </option>

                    <option value="STUDENTS">
                      Students
                    </option>



                  </select>

                </div>

                {/* Priority */}

                <div className="form-group">

                  <label>
                    Priority
                  </label>

                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                  >

                    <option value="HIGH">
                      High
                    </option>

                    <option value="MEDIUM">
                      Medium
                    </option>

                    <option value="LOW">
                      Low
                    </option>

                  </select>

                </div>

                {/* Publish Date */}

                <div className="form-group">

                  <label>
                    Publish Date
                  </label>

                  <input
                    type="date"
                    name="publishAt"
                    value={formData.publishAt}
                    onChange={handleChange}
                  />

                </div>

                {/* Status */}

                <div className="form-group">

                  <label>
                    Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >

                    <option value="DRAFT">
                      Draft
                    </option>

                    <option value="PUBLISHED">
                      Published
                    </option>

                    <option value="SCHEDULED">
                      Scheduled
                    </option>

                  </select>

                </div>

              </div>

              {/* Actions */}

              <div className="announcement-modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                >
                  {editingAnnouncement
                    ? "Update Announcement"
                    : "Create Announcement"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* =================================================
          VIEW MODAL
      ================================================= */}

      {viewAnnouncement && (

        <div className="announcement-modal-overlay">

          <div className="announcement-view-modal">

            <div className="announcement-modal-header">

              <div>

                <span className="view-label">
                  ANNOUNCEMENT
                </span>

                <h2>
                  {viewAnnouncement.title}
                </h2>

              </div>

              <button
                className="close-modal-btn"
                onClick={() =>
                  setViewAnnouncement(null)
                }
              >
                ×
              </button>

            </div>

            <div className="announcement-view-content">

              <div className="view-badges">

                <span
                  className={`status-badge ${viewAnnouncement.status.toLowerCase()}`}
                >
                  {formatLabel(
                    viewAnnouncement.status
                  )}
                </span>

                <span
                  className={`priority-badge ${viewAnnouncement.priority.toLowerCase()}`}
                >
                  {formatLabel(
                    viewAnnouncement.priority
                  )}{" "}
                  Priority
                </span>

              </div>

              <p className="view-message">
                {viewAnnouncement.message}
              </p>

              <div className="view-details">

                <div>
                  <span>
                    Audience
                  </span>

                  <strong>
                    {getAudienceLabel(
                      viewAnnouncement
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Created By
                  </span>

                  <strong>
                    {getCreatorName(
                      viewAnnouncement
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Created Date
                  </span>

                  <strong>
                    {formatDate(
                      viewAnnouncement.createdAt
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Publish Date
                  </span>

                  <strong>
                    {viewAnnouncement.publishAt
                      ? formatDate(
                        viewAnnouncement.publishAt
                      )
                      : "Not published"}
                  </strong>
                </div>

              </div>

            </div>

            <div className="announcement-modal-actions">

              <button
                className="cancel-btn"
                onClick={() =>
                  setViewAnnouncement(null)
                }
              >
                Close
              </button>

              <button
                className="primary-btn"
                onClick={() => {
                  setViewAnnouncement(null);
                  openEditModal(
                    viewAnnouncement
                  );
                }}
              >
                Edit Announcement
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Announcement;