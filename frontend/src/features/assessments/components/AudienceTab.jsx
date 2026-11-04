import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import styles from "./ManageTabs.module.css";

import Loader from "../../../components/common/Loader";

import { updateTargets } from "../../../api/assessmentApi";

import {
  useAssessmentAction,
  useGroups,
  useStudentsList,
} from "../hooks/useAssessmentQueries";

import { AUDIENCE_TYPES } from "../constants/assessmentConstants";
import { fullName } from "../utils/assessmentFormat";

const toggle = (list, id) =>
  list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

function AudienceTab({ assessment }) {
  const navigate = useNavigate();

  const locked = ["closed", "archived"].includes(assessment.status);
  const hasWork = (assessment.submissionCount || 0) > 0;
  const isProject = assessment.type === "project";

  const targets = assessment.targets || [];

  const [audienceType, setAudienceType] = useState(assessment.audienceType);
  const [studentIds, setStudentIds] = useState(
    targets.filter((t) => t.targetType === "student").map((t) => t.studentId)
  );
  const [groupIds, setGroupIds] = useState(
    targets.filter((t) => t.targetType === "group").map((t) => t.groupId)
  );
  const [search, setSearch] = useState("");

  const classId = assessment.classSubject?.classId;

  const { data: studentsData, isPending: studentsLoading } = useStudentsList(
    audienceType === "students"
  );

  const { data: groupsData, isPending: groupsLoading } = useGroups(
    { classSubjectId: assessment.classSubjectId, status: "active" },
    audienceType === "groups"
  );

  const save = useAssessmentAction((body) =>
    updateTargets(assessment.id, body)
  );

  // Sirf is assessment ki class ke active students
  const students = useMemo(() => {
    const all = (studentsData || []).filter(
      (student) => student.isActive && String(student.classId) === String(classId)
    );

    const term = search.trim().toLowerCase();

    if (!term) return all;

    return all.filter((student) =>
      `${fullName(student)} ${student.email || ""}`.toLowerCase().includes(term)
    );
  }, [studentsData, classId, search]);

  const groups = groupsData?.data || [];

  const audienceOptions = AUDIENCE_TYPES.filter(
    (item) => item.value !== "groups" || isProject
  );

  const handleSave = () => {
    if (audienceType === "students") {
      if (studentIds.length === 0) {
        toast.error("Select at least one student.");
        return;
      }

      save.mutate({ audienceType, studentIds });
      return;
    }

    if (audienceType === "groups") {
      if (groupIds.length === 0) {
        toast.error("Select at least one group.");
        return;
      }

      save.mutate({ audienceType, groupIds });
      return;
    }

    save.mutate({ audienceType: "class_subject" });
  };

  const selectAllShown = () =>
    setStudentIds((previous) => [
      ...new Set([...previous, ...students.map((s) => s.id)]),
    ]);

  return (
    <div className={styles.card}>
      <div>
        <h3 className={styles.title}>Who can see this assessment</h3>

        <p className={styles.subtitle}>
          Only students enrolled in this subject can ever access it. Choose the
          whole class, picked students, or project groups.
        </p>
      </div>

      {locked && (
        <div className={styles.notice}>
          The audience of a closed or archived assessment cannot be changed.
        </div>
      )}

      {hasWork && !locked && (
        <div className={styles.notice}>
          Students have already started. The audience type is locked, and you
          cannot remove a student or group who has started.
        </div>
      )}

      <div className={styles.field}>
        <label className={styles.label}>Audience</label>

        <select
          className={styles.select}
          value={audienceType}
          disabled={locked || hasWork}
          onChange={(event) => setAudienceType(event.target.value)}
        >
          {audienceOptions.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        {!isProject && (
          <span className={styles.muted}>
            Project groups are available for the "Project" type only.
          </span>
        )}
      </div>

      {/* ---------- selected students ---------- */}
      {audienceType === "students" && (
        <>
          {studentsLoading ? (
            <Loader />
          ) : (
            <>
              <div className={styles.pickBar}>
                <input
                  className={styles.input}
                  style={{ flex: 1, minWidth: 160 }}
                  placeholder="Search students..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />

                <button
                  type="button"
                  className={styles.small}
                  onClick={selectAllShown}
                  disabled={locked}
                >
                  Select all shown
                </button>

                <button
                  type="button"
                  className={styles.small}
                  onClick={() => setStudentIds([])}
                  disabled={locked || hasWork}
                >
                  Clear
                </button>

                <span className={styles.muted}>
                  {studentIds.length} selected
                </span>
              </div>

              {students.length === 0 ? (
                <div className={styles.empty}>
                  No active students found in this class.
                </div>
              ) : (
                <div className={styles.pickList}>
                  {students.map((student) => (
                    <label key={student.id} className={styles.pickRow}>
                      <input
                        type="checkbox"
                        checked={studentIds.includes(student.id)}
                        disabled={locked}
                        onChange={() =>
                          setStudentIds((previous) =>
                            toggle(previous, student.id)
                          )
                        }
                      />

                      <span>
                        {fullName(student)}
                        <br />
                        <small>{student.email}</small>
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* ---------- groups ---------- */}
      {audienceType === "groups" && (
        <>
          {groupsLoading ? (
            <Loader />
          ) : groups.length === 0 ? (
            <div className={styles.empty}>
              No active project groups for this subject yet.
              <br />
              <button
                type="button"
                className={styles.small}
                style={{ marginTop: 10 }}
                onClick={() => navigate("/dashboard/project-groups")}
              >
                Create a group
              </button>
            </div>
          ) : (
            <>
              <div className={styles.pickList}>
                {groups.map((group) => (
                  <label key={group.id} className={styles.pickRow}>
                    <input
                      type="checkbox"
                      checked={groupIds.includes(group.id)}
                      disabled={locked}
                      onChange={() =>
                        setGroupIds((previous) => toggle(previous, group.id))
                      }
                    />

                    <span>
                      {group.name}
                      <br />
                      <small>{(group.members || []).length} member(s)</small>
                    </span>
                  </label>
                ))}
              </div>

              <span className={styles.muted}>
                {groupIds.length} group(s) selected. Each group submits one
                piece of work, and every member gets a result.
              </span>
            </>
          )}
        </>
      )}

      {audienceType === "class_subject" && (
        <div className={styles.info}>
          Every active student enrolled in this subject will see it.
        </div>
      )}

      {!locked && (
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primary}
            onClick={handleSave}
            disabled={save.isPending}
          >
            {save.isPending ? "Saving..." : "Save audience"}
          </button>
        </div>
      )}
    </div>
  );
}

export default AudienceTab;