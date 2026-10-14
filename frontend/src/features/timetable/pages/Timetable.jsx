import { useMemo, useState } from "react";
import "./Timetable.css";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const TIME_SLOTS = [
  "08:00 AM",
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
];

const INITIAL_TIMETABLES = [
  {
    id: 1,
    day: "Monday",
    startTime: "08:00 AM",
    endTime: "09:00 AM",
    className: "Class 9-A",
    subject: "Mathematics",
    teacher: "Ali Khan",
    room: "Room 101",
  },
  {
    id: 2,
    day: "Monday",
    startTime: "09:00 AM",
    endTime: "10:00 AM",
    className: "Class 9-A",
    subject: "English",
    teacher: "Sara Ahmed",
    room: "Room 101",
  },
  {
    id: 3,
    day: "Monday",
    startTime: "10:00 AM",
    endTime: "11:00 AM",
    className: "Class 9-A",
    subject: "Physics",
    teacher: "Usman Ali",
    room: "Lab 1",
  },
  {
    id: 4,
    day: "Tuesday",
    startTime: "08:00 AM",
    endTime: "09:00 AM",
    className: "Class 10-A",
    subject: "Chemistry",
    teacher: "Ayesha Malik",
    room: "Lab 2",
  },
  {
    id: 5,
    day: "Tuesday",
    startTime: "09:00 AM",
    endTime: "10:00 AM",
    className: "Class 10-A",
    subject: "Mathematics",
    teacher: "Ali Khan",
    room: "Room 102",
  },
  {
    id: 6,
    day: "Wednesday",
    startTime: "10:00 AM",
    endTime: "11:00 AM",
    className: "Class 8-B",
    subject: "Computer Science",
    teacher: "Hamza Ahmed",
    room: "Computer Lab",
  },
  {
    id: 7,
    day: "Thursday",
    startTime: "11:00 AM",
    endTime: "12:00 PM",
    className: "Class 9-A",
    subject: "Biology",
    teacher: "Maria Khan",
    room: "Lab 1",
  },
  {
    id: 8,
    day: "Friday",
    startTime: "08:00 AM",
    endTime: "09:00 AM",
    className: "Class 8-B",
    subject: "English",
    teacher: "Sara Ahmed",
    room: "Room 103",
  },
  {
    id: 9,
    day: "Friday",
    startTime: "09:00 AM",
    endTime: "10:00 AM",
    className: "Class 10-A",
    subject: "Physics",
    teacher: "Usman Ali",
    room: "Lab 2",
  },
];

function Timetable() {
  const [timetables, setTimetables] = useState(INITIAL_TIMETABLES);

  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("All Classes");
  const [selectedTeacher, setSelectedTeacher] = useState("All Teachers");
  const [selectedSubject, setSelectedSubject] = useState("All Subjects");
  const [selectedDay, setSelectedDay] = useState("All Days");

  const [currentWeek, setCurrentWeek] = useState("Sep 14 - Sep 18, 2026");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [showModal, setShowModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);

  const [formData, setFormData] = useState({
    day: "Monday",
    startTime: "08:00 AM",
    endTime: "09:00 AM",
    className: "",
    subject: "",
    teacher: "",
    room: "",
  });

  // --------------------------------------------------
  // FILTER OPTIONS
  // --------------------------------------------------

  const classes = [
    "All Classes",
    ...new Set(timetables.map((item) => item.className)),
  ];

  const teachers = [
    "All Teachers",
    ...new Set(timetables.map((item) => item.teacher)),
  ];

  const subjects = [
    "All Subjects",
    ...new Set(timetables.map((item) => item.subject)),
  ];

  // --------------------------------------------------
  // SEARCH + FILTER
  // --------------------------------------------------

  const filteredTimetables = useMemo(() => {
    return timetables.filter((item) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        item.className.toLowerCase().includes(searchText) ||
        item.subject.toLowerCase().includes(searchText) ||
        item.teacher.toLowerCase().includes(searchText) ||
        item.room.toLowerCase().includes(searchText);

      const matchesClass =
        selectedClass === "All Classes" ||
        item.className === selectedClass;

      const matchesTeacher =
        selectedTeacher === "All Teachers" ||
        item.teacher === selectedTeacher;

      const matchesSubject =
        selectedSubject === "All Subjects" ||
        item.subject === selectedSubject;

      const matchesDay =
        selectedDay === "All Days" ||
        item.day === selectedDay;

      return (
        matchesSearch &&
        matchesClass &&
        matchesTeacher &&
        matchesSubject &&
        matchesDay
      );
    });
  }, [
    timetables,
    search,
    selectedClass,
    selectedTeacher,
    selectedSubject,
    selectedDay,
  ]);

  // --------------------------------------------------
  // PAGINATION
  // --------------------------------------------------

  const totalPages = Math.ceil(
    filteredTimetables.length / itemsPerPage
  );

  const paginatedTimetables = filteredTimetables.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // --------------------------------------------------
  // MODAL
  // --------------------------------------------------

  const openCreateModal = () => {
    setEditingEntry(null);

    setFormData({
      day: "Monday",
      startTime: "08:00 AM",
      endTime: "09:00 AM",
      className: "",
      subject: "",
      teacher: "",
      room: "",
    });

    setShowModal(true);
  };

  const openEditModal = (entry) => {
    setEditingEntry(entry);
    setFormData({
      day: entry.day,
      startTime: entry.startTime,
      endTime: entry.endTime,
      className: entry.className,
      subject: entry.subject,
      teacher: entry.teacher,
      room: entry.room,
    });

    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingEntry(null);
  };

  // --------------------------------------------------
  // FORM
  // --------------------------------------------------

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // --------------------------------------------------
  // CREATE / UPDATE
  // --------------------------------------------------

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingEntry) {
      setTimetables((prev) =>
        prev.map((item) =>
          item.id === editingEntry.id
            ? {
                ...item,
                ...formData,
              }
            : item
        )
      );
    } else {
      const newEntry = {
        id: Date.now(),
        ...formData,
      };

      setTimetables((prev) => [...prev, newEntry]);
    }

    closeModal();
  };

  // --------------------------------------------------
  // DELETE
  // --------------------------------------------------

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this timetable entry?"
    );

    if (!confirmed) return;

    setTimetables((prev) =>
      prev.filter((item) => item.id !== id)
    );
  };

  // --------------------------------------------------
  // RESET FILTERS
  // --------------------------------------------------

  const resetFilters = () => {
    setSearch("");
    setSelectedClass("All Classes");
    setSelectedTeacher("All Teachers");
    setSelectedSubject("All Subjects");
    setSelectedDay("All Days");
    setCurrentPage(1);
  };

  // --------------------------------------------------
  // WEEK NAVIGATION
  // --------------------------------------------------

  const handlePreviousWeek = () => {
    setCurrentWeek("Sep 07 - Sep 11, 2026");
  };

  const handleNextWeek = () => {
    setCurrentWeek("Sep 21 - Sep 25, 2026");
  };

  const handleToday = () => {
    setCurrentWeek("Sep 14 - Sep 18, 2026");
  };

  // --------------------------------------------------
  // GRID ENTRY
  // --------------------------------------------------

  const getEntry = (day, time) => {
    return timetables.find(
      (item) =>
        item.day === day &&
        item.startTime === time
    );
  };

  return (
    <div className="timetable-page">

      {/* ==============================================
          PAGE HEADER
      ============================================== */}

      <div className="timetable-header">

        <div>
          <h1>Timetable</h1>

          <p>
            Manage and organize your school's weekly class schedule.
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={openCreateModal}
        >
          + Add Schedule
        </button>

      </div>

      {/* ==============================================
          WEEK NAVIGATION
      ============================================== */}

      <div className="week-navigation">

        <button
          className="icon-btn"
          onClick={handlePreviousWeek}
        >
          ‹
        </button>

        <button
          className="today-btn"
          onClick={handleToday}
        >
          Today
        </button>

        <div className="current-week">
          <span>📅</span>
          <strong>{currentWeek}</strong>
        </div>

        <button
          className="icon-btn"
          onClick={handleNextWeek}
        >
          ›
        </button>

      </div>

      {/* ==============================================
          FILTER SECTION
      ============================================== */}

      <div className="filter-card">

        <div className="filter-top">

          <div className="search-wrapper">

            <span className="search-icon">
              🔍
            </span>

            <input
              type="text"
              placeholder="Search class, subject, teacher..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />

          </div>

          <button
            className="reset-btn"
            onClick={resetFilters}
          >
            Reset Filters
          </button>

        </div>

        <div className="filter-row">

          {/* CLASS */}

          <div className="filter-group">

            <label>Class</label>

            <select
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setCurrentPage(1);
              }}
            >
              {classes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

          </div>

          {/* TEACHER */}

          <div className="filter-group">

            <label>Teacher</label>

            <select
              value={selectedTeacher}
              onChange={(e) => {
                setSelectedTeacher(e.target.value);
                setCurrentPage(1);
              }}
            >
              {teachers.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

          </div>

          {/* SUBJECT */}

          <div className="filter-group">

            <label>Subject</label>

            <select
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                setCurrentPage(1);
              }}
            >
              {subjects.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

          </div>

          {/* DAY */}

          <div className="filter-group">

            <label>Day</label>

            <select
              value={selectedDay}
              onChange={(e) => {
                setSelectedDay(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option>All Days</option>

              {DAYS.map((day) => (
                <option key={day}>
                  {day}
                </option>
              ))}

            </select>

          </div>

        </div>

      </div>

      {/* ==============================================
          SUMMARY
      ============================================== */}

      <div className="summary-row">

        <div className="summary-card">

          <span className="summary-icon">📚</span>

          <div>
            <small>Total Classes</small>
            <strong>{classes.length - 1}</strong>
          </div>

        </div>

        <div className="summary-card">

          <span className="summary-icon">👨‍🏫</span>

          <div>
            <small>Teachers</small>
            <strong>{teachers.length - 1}</strong>
          </div>

        </div>

        <div className="summary-card">

          <span className="summary-icon">📖</span>

          <div>
            <small>Subjects</small>
            <strong>{subjects.length - 1}</strong>
          </div>

        </div>

        <div className="summary-card">

          <span className="summary-icon">🗓️</span>

          <div>
            <small>Schedules</small>
            <strong>{filteredTimetables.length}</strong>
          </div>

        </div>

      </div>

      {/* ==============================================
          TIMETABLE GRID
      ============================================== */}

      <div className="timetable-card">

        <div className="table-header">

          <div>
            <h2>Weekly Schedule</h2>

            <p>
              View your school's timetable for this week.
            </p>
          </div>

          <div className="view-buttons">

            <button className="active-view">
              Weekly
            </button>

            <button>
              List
            </button>

          </div>

        </div>

        {filteredTimetables.length === 0 ? (

          <div className="empty-state">

            <div className="empty-icon">
              🗓️
            </div>

            <h3>No timetable found</h3>

            <p>
              No schedule matches your current filters.
            </p>

            <button
              className="primary-btn"
              onClick={resetFilters}
            >
              Clear Filters
            </button>

          </div>

        ) : (

          <div className="timetable-scroll">

            <div className="timetable-grid">

              {/* TIME COLUMN */}

              <div className="time-column">

                <div className="grid-header">
                  Time
                </div>

                {TIME_SLOTS.map((time) => (
                  <div
                    className="time-cell"
                    key={time}
                  >
                    {time}
                  </div>
                ))}

              </div>

              {/* DAYS */}

              {DAYS.map((day) => (

                <div
                  className="day-column"
                  key={day}
                >

                  <div className="grid-header">

                    <strong>{day}</strong>

                  </div>

                  {TIME_SLOTS.map((time) => {

                    const entry = getEntry(day, time);

                    return (
                      <div
                        className="schedule-cell"
                        key={`${day}-${time}`}
                      >

                        {entry ? (

                          <div className="schedule-item">

                            <div className="schedule-subject">
                              {entry.subject}
                            </div>

                            <div className="schedule-class">
                              {entry.className}
                            </div>

                            <div className="schedule-teacher">
                              👨‍🏫 {entry.teacher}
                            </div>

                            <div className="schedule-room">
                              📍 {entry.room}
                            </div>

                            <div className="schedule-actions">

                              <button
                                onClick={() =>
                                  openEditModal(entry)
                                }
                              >
                                Edit
                              </button>

                              <button
                                onClick={() =>
                                  handleDelete(entry.id)
                                }
                              >
                                Delete
                              </button>

                            </div>

                          </div>

                        ) : (

                          <span className="empty-slot">
                            —
                          </span>

                        )}

                      </div>
                    );

                  })}

                </div>

              ))}

            </div>

          </div>

        )}

      </div>

      {/* ==============================================
          LIST VIEW / PAGINATION
      ============================================== */}

      <div className="list-card">

        <div className="list-header">

          <div>
            <h2>Schedule List</h2>

            <p>
              {filteredTimetables.length} schedule(s) found
            </p>
          </div>

        </div>

        <div className="table-wrapper">

          <table>

            <thead>

              <tr>
                <th>Day</th>
                <th>Time</th>
                <th>Class</th>
                <th>Subject</th>
                <th>Teacher</th>
                <th>Room</th>
                <th>Action</th>
              </tr>

            </thead>

            <tbody>

              {paginatedTimetables.map((item) => (

                <tr key={item.id}>

                  <td>
                    <span className="day-badge">
                      {item.day}
                    </span>
                  </td>

                  <td>
                    {item.startTime} - {item.endTime}
                  </td>

                  <td>
                    <strong>{item.className}</strong>
                  </td>

                  <td>
                    {item.subject}
                  </td>

                  <td>
                    {item.teacher}
                  </td>

                  <td>
                    {item.room}
                  </td>

                  <td>

                    <div className="action-buttons">

                      <button
                        className="edit-btn"
                        onClick={() =>
                          openEditModal(item)
                        }
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() =>
                          handleDelete(item.id)
                        }
                      >
                        Delete
                      </button>

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {/* PAGINATION */}

        {totalPages > 0 && (

          <div className="pagination">

            <span>
              Showing{" "}
              {(currentPage - 1) * itemsPerPage + 1}
              {" - "}
              {Math.min(
                currentPage * itemsPerPage,
                filteredTimetables.length
              )}{" "}
              of {filteredTimetables.length}
            </span>

            <div className="pagination-buttons">

              <button
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((prev) => prev - 1)
                }
              >
                Previous
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((page) => (

                <button
                  key={page}
                  className={
                    currentPage === page
                      ? "active-page"
                      : ""
                  }
                  onClick={() =>
                    setCurrentPage(page)
                  }
                >
                  {page}
                </button>

              ))}

              <button
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((prev) => prev + 1)
                }
              >
                Next
              </button>

            </div>

          </div>

        )}

      </div>

      {/* ==============================================
          ADD / EDIT MODAL
      ============================================== */}

      {showModal && (

        <div className="modal-overlay">

          <div className="modal">

            <div className="modal-header">

              <div>
                <h2>
                  {editingEntry
                    ? "Edit Schedule"
                    : "Add Schedule"}
                </h2>

                <p>
                  Create a timetable entry for a class.
                </p>
              </div>

              <button
                className="close-btn"
                onClick={closeModal}
              >
                ×
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-grid">

                {/* DAY */}

                <div className="form-group">

                  <label>Day</label>

                  <select
                    name="day"
                    value={formData.day}
                    onChange={handleChange}
                  >
                    {DAYS.map((day) => (
                      <option key={day}>
                        {day}
                      </option>
                    ))}
                  </select>

                </div>

                {/* CLASS */}

                <div className="form-group">

                  <label>Class</label>

                  <select
                    name="className"
                    value={formData.className}
                    onChange={handleChange}
                    required
                  >

                    <option value="">
                      Select class
                    </option>

                    <option>
                      Class 8-B
                    </option>

                    <option>
                      Class 9-A
                    </option>

                    <option>
                      Class 10-A
                    </option>

                  </select>

                </div>

                {/* SUBJECT */}

                <div className="form-group">

                  <label>Subject</label>

                  <select
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                  >

                    <option value="">
                      Select subject
                    </option>

                    <option>
                      Mathematics
                    </option>

                    <option>
                      English
                    </option>

                    <option>
                      Physics
                    </option>

                    <option>
                      Chemistry
                    </option>

                    <option>
                      Biology
                    </option>

                    <option>
                      Computer Science
                    </option>

                  </select>

                </div>

                {/* TEACHER */}

                <div className="form-group">

                  <label>Teacher</label>

                  <select
                    name="teacher"
                    value={formData.teacher}
                    onChange={handleChange}
                    required
                  >

                    <option value="">
                      Select teacher
                    </option>

                    <option>
                      Ali Khan
                    </option>

                    <option>
                      Sara Ahmed
                    </option>

                    <option>
                      Usman Ali
                    </option>

                    <option>
                      Ayesha Malik
                    </option>

                    <option>
                      Hamza Ahmed
                    </option>

                    <option>
                      Maria Khan
                    </option>

                  </select>

                </div>

                {/* START TIME */}

                <div className="form-group">

                  <label>Start Time</label>

                  <select
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                  >
                    {TIME_SLOTS.map((time) => (
                      <option key={time}>
                        {time}
                      </option>
                    ))}
                  </select>

                </div>

                {/* END TIME */}

                <div className="form-group">

                  <label>End Time</label>

                  <select
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                  >

                    <option>
                      09:00 AM
                    </option>

                    <option>
                      10:00 AM
                    </option>

                    <option>
                      11:00 AM
                    </option>

                    <option>
                      12:00 PM
                    </option>

                    <option>
                      01:00 PM
                    </option>

                    <option>
                      02:00 PM
                    </option>

                    <option>
                      03:00 PM
                    </option>

                    <option>
                      04:00 PM
                    </option>

                  </select>

                </div>

                {/* ROOM */}

                <div className="form-group full-width">

                  <label>Room</label>

                  <input
                    type="text"
                    name="room"
                    placeholder="e.g. Room 101"
                    value={formData.room}
                    onChange={handleChange}
                    required
                  />

                </div>

              </div>

              {/* MODAL ACTIONS */}

              <div className="modal-actions">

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
                  {editingEntry
                    ? "Update Schedule"
                    : "Create Schedule"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Timetable;