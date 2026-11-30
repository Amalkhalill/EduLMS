import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import styles from "./Assessments.module.css";

import { useAuth } from "../../auth/context/AuthContext";
import Loader from "../../../components/common/Loader";
import StatusBadge from "../components/StatusBadge";

import {
  useAssessmentList,
  useMyClassSubjects,
} from "../hooks/useAssessmentQueries";
import SearchableSelect from "../components/SearchableSelect";
import useScopeOptions from "../hooks/useScopeOptions";

import {
  ASSESSMENT_TYPES,
  STATUS_OPTIONS,
  TYPE_LABELS,
  isManager,
} from "../constants/assessmentConstants";

import {
  classSubjectLabel,
  formatDateTime,
  formatMarks,
  fullName,
  getErrorMessage,
} from "../utils/assessmentFormat";

const PAGE_SIZE = 10;

// Student ki list mein "meri halat" ka chhota text
const progressText = (item) => {
  if (item.result) {
    const percent =
      item.result.percentage != null
        ? ` (${formatMarks(item.result.percentage)}%)`
        : "";

    return `Result: ${formatMarks(item.result.finalMarks)} / ${formatMarks(
      item.result.totalMarks
    )}${percent}`;
  }

  const mine = item.mySubmission;

  if (!mine) return "Not started";
  if (mine.status === "in_progress") return "In progress";
  if (mine.status === "submitted") {
    return mine.isLate ? "Submitted (late)" : "Submitted";
  }

  return "Not started";
};

function Pagination({ pagination, onChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { page, totalPages, total } = pagination;

  return (
    <div className={styles.pagination}>
      <span className={styles.paginationInfo}>
        Page {page} of {totalPages} ({total} total)
      </span>

      <div className={styles.paginationButtons}>
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Previous
        </button>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

function Assessments() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const manager = isManager(user?.role);

  // ---------- filters ----------
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [schoolId, setSchoolId] = useState("");
  const [classId, setClassId] = useState("");
  const [classSubjectId, setClassSubjectId] = useState("");
  const [page, setPage] = useState(1);

  // Typing rukne ke 400ms baad search chalta hai
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const params = useMemo(() => {
    const result = { page, limit: PAGE_SIZE };

    if (search) result.search = search;
    if (type) result.type = type;
    if (manager && status) result.status = status;
    if (manager && schoolId) result.schoolId = schoolId;
    if (manager && classId) result.classId = classId;
    if (manager && classSubjectId) result.classSubjectId = classSubjectId;

    return result;
  }, [page, search, type, status, schoolId, classId, classSubjectId, manager]);

  const { data, isPending, isError, error, isFetching } =
    useAssessmentList(params);

  const { data: classSubjectsResponse } = useMyClassSubjects(manager);

  const items = data?.data || [];
  const pagination = data?.pagination;
  const classSubjects = classSubjectsResponse?.data || [];

  const openItem = (item) =>
    navigate(
      manager
        ? `/dashboard/assessments/${item.id}/manage`
        : `/dashboard/assessments/${item.id}`
    );

  const changeFilter = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };
  const role = user?.role;
  const scope = useScopeOptions({ role, classSubjects });

  if (isPending) return <Loader />;

  return (
    <div className={styles.page}>
      {/* ================= HEADER ================= */}
      <div className={styles.header}>
        <div>
          <h1>Assessments</h1>

          <p>
            {manager
              ? "Create and manage assignments, quizzes, exams and projects."
              : "Your assignments, quizzes, exams and projects."}
          </p>
        </div>

        <div className={styles.headerActions}>
          {!manager && (
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => navigate("/dashboard/assessments/my-results")}
            >
              My results
            </button>
          )}

          {manager && (
            <button
              type="button"
              className={styles.primaryButton}
              onClick={() => navigate("/dashboard/assessments/create")}
            >
              + New assessment
            </button>
          )}
        </div>
      </div>

      {/* ================= FILTERS ================= */}
      <div className={styles.filters}>
        <input
          className={styles.search}
          type="text"
          placeholder="Search by title..."
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />

        <select
          className={styles.select}
          value={type}
          onChange={changeFilter(setType)}
        >
          <option value="">All types</option>

          {ASSESSMENT_TYPES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        {manager && (
          <>
            <select
              className={styles.select}
              value={status}
              onChange={changeFilter(setStatus)}
            >
              <option value="">All statuses</option>

              {STATUS_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            {/* <select
              className={styles.select}
              value={classSubjectId}
              onChange={changeFilter(setClassSubjectId)}
            >
              <option value="">All classes and subjects</option>

              {classSubjects.map((item) => (
                <option key={item.id} value={item.id}>
                  {classSubjectLabel(item)}
                </option>
              ))}
            </select> */}
            
            {role === "super_admin" && (
              <div className={styles.filterSelect}>
                <SearchableSelect
                  clearable
                  placeholder="All schools"
                  options={scope.schoolOptions()}
                  value={schoolId}
                  onChange={(id) => {
                    setSchoolId(id);
                    setClassId("");
                    setClassSubjectId("");
                    setPage(1);
                  }}
                />
              </div>
            )}

            {(role === "super_admin" || role === "admin") && (
              <div className={styles.filterSelect}>
                <SearchableSelect
                  clearable
                  placeholder={
                    role === "super_admin" && !schoolId
                      ? "Select a school first"
                      : "All classes"
                  }
                  disabled={role === "super_admin" && !schoolId}
                  options={scope.classOptions(schoolId)}
                  value={classId}
                  onChange={(id) => {
                    setClassId(id);
                    setClassSubjectId("");
                    setPage(1);
                  }}
                />
              </div>
            )}

            <div className={styles.filterSelect}>
              <SearchableSelect
                clearable
                placeholder="All subjects"
                disabled={role === "super_admin" && !schoolId}
                options={scope.subjectOptions({ schoolId, classId })}
                value={classSubjectId}
                onChange={(id) => {
                  setClassSubjectId(id);
                  setPage(1);
                }}
              />
            </div>
          </>
        )}
      </div>

      {isFetching && <div className={styles.fetching}>Updating...</div>}

      {isError && (
        <div className={styles.errorBox}>{getErrorMessage(error)}</div>
      )}

      {/* ================= EMPTY ================= */}
      {!isError && items.length === 0 && (
        <div className={styles.empty}>
          <h3>No assessments found</h3>

          <p>
            {manager
              ? "Create your first assessment, or change the filters."
              : "Nothing has been shared with you yet, or no result matches your filters."}
          </p>
        </div>
      )}

      {/* ================= MANAGER TABLE ================= */}
      {manager && items.length > 0 && (
        <div className={styles.tableCard}>
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Class / Subject</th>
                  <th>Status</th>
                  <th>Due</th>
                  <th>Marks</th>
                  <th>Questions</th>
                  <th>Submitted</th>
                  <th />
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className={styles.titleCell}>
                        <strong>{item.title}</strong>

                        <span className={styles.typeChip}>
                          {TYPE_LABELS[item.type] || item.type}
                        </span>
                      </div>

                      {item.creator && (
                        <small className={styles.muted}>
                          by {fullName(item.creator)}
                        </small>
                      )}
                    </td>

                    <td>{classSubjectLabel(item.classSubject)}</td>

                    <td>
                      <StatusBadge
                        value={item.effectiveStatus || item.status}
                      />
                    </td>

                    <td>{formatDateTime(item.dueAt)}</td>
                    <td>{formatMarks(item.totalMarks)}</td>
                    <td>{item.questionCount ?? 0}</td>
                    <td>{item.submittedCount ?? 0}</td>

                    <td>
                      <button
                        type="button"
                        className={styles.rowButton}
                        onClick={() => openItem(item)}
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= STUDENT CARDS ================= */}
      {!manager && items.length > 0 && (
        <div className={styles.cards}>
          {items.map((item) => (
            <div key={item.id} className={styles.card}>
              <div className={styles.cardTop}>
                <span className={styles.typeChip}>
                  {TYPE_LABELS[item.type] || item.type}
                </span>

                <StatusBadge value={item.windowState} kind="window" />
              </div>

              <h3 className={styles.cardTitle}>{item.title}</h3>

              <p className={styles.cardSubject}>
                {classSubjectLabel(item.classSubject)}
              </p>

              <dl className={styles.cardMeta}>
                <div>
                  <dt>Due</dt>
                  <dd>{formatDateTime(item.dueAt)}</dd>
                </div>

                <div>
                  <dt>Marks</dt>
                  <dd>{formatMarks(item.totalMarks)}</dd>
                </div>

                {item.durationMinutes && (
                  <div>
                    <dt>Time limit</dt>
                    <dd>{item.durationMinutes} min</dd>
                  </div>
                )}
              </dl>

              <div className={styles.cardFooter}>
                <span className={styles.progress}>{progressText(item)}</span>

                <button
                  type="button"
                  className={styles.rowButton}
                  onClick={() => openItem(item)}
                >
                  Open
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onChange={setPage} />
    </div>
  );
}

export default Assessments;