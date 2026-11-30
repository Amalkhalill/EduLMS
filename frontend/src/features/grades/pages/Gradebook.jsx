import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getClassSubjectGradebook } from "../../../api/gradeApi";
import useDebouncedValue from "../../../hooks/useDebouncedValue";
import GradeBadge from "../components/GradeBadge";
import Pagination from "../../../components/common/Pagination";
import Loader from "../../../components/common/Loader";

import styles from "./Grades.module.css";

const PAGE_SIZE = 25;

function Gradebook() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState("");
  const search = useDebouncedValue(searchInput.trim(), 400);
  const [page, setPage] = useState(1);

  const params = useMemo(() => {
    const result = { page, limit: PAGE_SIZE };

    if (search) result.search = search;

    return result;
  }, [page, search]);

  const { data, isPending, isError, error, isFetching, refetch } = useQuery({
    queryKey: ["grades", "gradebook", id, params],
    queryFn: () => getClassSubjectGradebook(id, params),
    placeholderData: (previous) => previous,
  });

  const back = () => navigate("/dashboard/class-subjects");

  if (isPending) return <Loader />;

  if (isError) {
    return (
      <div className={styles.page}>
        <button type="button" className={styles.link} onClick={back}>
          ← Back to class subjects
        </button>

        <div className={styles.error}>
          {error.response?.data?.message || "Failed to load the gradebook."}
          <div>
            <button type="button" className={styles.button} onClick={() => refetch()}>
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { classSubject, assessments, students } = data.data;
  const summary = data.summary;

  const stats = [
    ["Students", summary.totalStudents],
    ["With a grade", summary.gradedStudents],
    ["Average", summary.average != null ? `${summary.average}%` : "—"],
    ["Highest", summary.highest != null ? `${summary.highest}%` : "—"],
    ["Lowest", summary.lowest != null ? `${summary.lowest}%` : "—"],
    ["Pass rate", summary.passRate != null ? `${summary.passRate}%` : "—"],
  ];

  return (
    <div className={styles.page}>
      <button type="button" className={styles.link} onClick={back}>
        ← Back to class subjects
      </button>

      <div className={styles.header}>
        <div>
          <h1>
            {classSubject.subject?.name} — {classSubject.class?.name}
          </h1>

          <p>
            Teacher:{" "}
            {classSubject.teacher
              ? `${classSubject.teacher.firstName} ${classSubject.teacher.lastName}`
              : "—"}
            {classSubject.status !== "active" && " · This assignment is inactive"}
          </p>
        </div>
      </div>

      <div className={styles.stats}>
        {stats.map(([label, value]) => (
          <div key={label} className={styles.stat}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <div className={styles.note}>
        This view includes graded results that are <strong>not released yet</strong> (marked
        with a dot). Students see only released results in their own grade.
      </div>

      <div className={styles.toolbar}>
        <input
          type="text"
          className={styles.search}
          placeholder="Search student name or email..."
          value={searchInput}
          onChange={(event) => {
            setSearchInput(event.target.value);
            setPage(1);
          }}
        />

        {isFetching && <span className={styles.muted}>Updating...</span>}
      </div>

      {assessments.length === 0 ? (
        <div className={styles.empty}>
          <h3>No published assessments</h3>
          <p>Grades appear here once assessments of this subject are published and graded.</p>
        </div>
      ) : students.length === 0 ? (
        <div className={styles.empty}>
          <h3>No students found</h3>
          <p>
            {search
              ? "No student matches your search."
              : "No active student is enrolled in this subject yet."}
          </p>
        </div>
      ) : (
        <div className={styles.tableCard}>
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Student</th>

                  {assessments.map((item) => (
                    <th key={item.id}>
                      {item.title}
                      <div className={styles.muted}>
                        /{item.totalMarks}
                        {item.weightage != null ? ` · ${item.weightage}%` : ""}
                      </div>
                    </th>
                  ))}

                  <th>Final</th>
                  <th>Grade</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <strong>
                        {student.firstName} {student.lastName}
                      </strong>
                      <div className={styles.muted}>{student.email}</div>
                    </td>

                    {assessments.map((item) => {
                      const cell = student.cells[item.id];

                      return (
                        <td key={item.id}>
                          {cell ? (
                            <>
                              {cell.finalMarks}
                              {!cell.isReleased && (
                                <span className={styles.dot} title="Not released yet" />
                              )}
                            </>
                          ) : (
                            <span className={styles.muted}>—</span>
                          )}
                        </td>
                      );
                    })}

                    <td>
                      {student.percentage != null ? `${student.percentage}%` : "—"}
                    </td>

                    <td>
                      <GradeBadge letter={student.letterGrade} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination pagination={data.pagination} onChange={setPage} />
        </div>
      )}
    </div>
  );
}

export default Gradebook;