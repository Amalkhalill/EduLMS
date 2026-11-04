import { useMemo, useState } from "react";
import { toast } from "react-toastify";

import styles from "./ProjectGroups.module.css";
import ui from "../components/ManageTabs.module.css";

import { useAuth } from "../../auth/context/AuthContext";
import Loader from "../../../components/common/Loader";
import ConfirmModal from "../components/ConfirmModal";
import StatusBadge from "../components/StatusBadge";

import {
  addGroupMembers,
  createGroup,
  removeGroupMember,
  updateGroup,
} from "../../../api/assessmentApi";

import {
  useAssessmentAction,
  useGroups,
  useMyClassSubjects,
  useStudentsList,
} from "../hooks/useAssessmentQueries";

import { isManager } from "../constants/assessmentConstants";

import {
  classSubjectLabel,
  fullName,
  getErrorMessage,
} from "../utils/assessmentFormat";

const toggle = (list, id) =>
  list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

// Is class ke active students jo diye gaye ids mein nahi
const studentsOfClass = (students, classId, excludeIds = []) =>
  students.filter(
    (student) =>
      student.isActive &&
      String(student.classId) === String(classId) &&
      !excludeIds.includes(student.id)
  );

// =====================================================
// CREATE FORM
// =====================================================

function CreateGroupForm({
  classSubjects,
  students,
  defaultClassSubjectId,
  isSuperAdmin,
  onClose,
}) {
  const [classSubjectId, setClassSubjectId] = useState(
    defaultClassSubjectId || ""
  );
  const [name, setName] = useState("");
  const [studentIds, setStudentIds] = useState([]);
  const [leaderId, setLeaderId] = useState("");

  const selectedCs = classSubjects.find((item) => item.id === classSubjectId);

  const available = useMemo(
    () => studentsOfClass(students, selectedCs?.classId),
    [students, selectedCs]
  );

  const create = useAssessmentAction(createGroup, { onSuccess: onClose });

  const changeClassSubject = (value) => {
    setClassSubjectId(value);
    setStudentIds([]);
    setLeaderId("");
  };

  const pickStudent = (id) => {
    setStudentIds((previous) => toggle(previous, id));

    if (leaderId === id) setLeaderId("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmed = name.trim();

    if (!classSubjectId) return toast.error("Choose a class and subject.");

    if (trimmed.length < 2 || trimmed.length > 100) {
      return toast.error("Group name must be between 2 and 100 characters.");
    }

    if (studentIds.length === 0) {
      return toast.error("Select at least one student.");
    }

    if (studentIds.length > 50) {
      return toast.error("A group can have at most 50 members.");
    }

    const body = { classSubjectId, name: trimmed, studentIds };

    if (leaderId) body.leaderId = leaderId;
    if (isSuperAdmin) body.schoolId = selectedCs?.class?.schoolId;

    create.mutate(body);
  };

  return (
    <form className={ui.editor} onSubmit={handleSubmit} noValidate>
      <h3 className={ui.title}>New group</h3>

      <div className={ui.grid}>
        <div className={ui.field}>
          <label className={ui.label}>Class and subject</label>

          <select
            className={ui.select}
            value={classSubjectId}
            onChange={(event) => changeClassSubject(event.target.value)}
          >
            <option value="">Select class and subject</option>

            {classSubjects.map((item) => (
              <option key={item.id} value={item.id}>
                {classSubjectLabel(item)}
              </option>
            ))}
          </select>
        </div>

        <div className={ui.field}>
          <label className={ui.label}>Group name</label>

          <input
            className={ui.input}
            value={name}
            maxLength={100}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Team Alpha"
          />
        </div>
      </div>

      {classSubjectId && (
        <div className={ui.field}>
          <label className={ui.label}>
            Members ({studentIds.length} selected)
          </label>

          {available.length === 0 ? (
            <div className={ui.empty}>
              No active students found in this class.
            </div>
          ) : (
            <div className={ui.pickList}>
              {available.map((student) => (
                <label key={student.id} className={ui.pickRow}>
                  <input
                    type="checkbox"
                    checked={studentIds.includes(student.id)}
                    onChange={() => pickStudent(student.id)}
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

          <span className={ui.muted}>
            Students must be enrolled in this subject, and can be in only one
            active group per subject. The server checks both.
          </span>
        </div>
      )}

      {studentIds.length > 0 && (
        <div className={ui.field}>
          <label className={ui.label}>Leader (optional)</label>

          <select
            className={ui.select}
            value={leaderId}
            onChange={(event) => setLeaderId(event.target.value)}
          >
            <option value="">No leader</option>

            {available
              .filter((student) => studentIds.includes(student.id))
              .map((student) => (
                <option key={student.id} value={student.id}>
                  {fullName(student)}
                </option>
              ))}
          </select>
        </div>
      )}

      <div className={ui.actions}>
        <button
          type="button"
          className={ui.secondary}
          onClick={onClose}
          disabled={create.isPending}
        >
          Cancel
        </button>

        <button type="submit" className={ui.primary} disabled={create.isPending}>
          {create.isPending ? "Creating..." : "Create group"}
        </button>
      </div>
    </form>
  );
}

// =====================================================
// GROUP CARD
// =====================================================

function GroupCard({ group, manager, students }) {
  const members = group.members || [];
  const memberIds = members.map((member) => member.studentId);

  const [name, setName] = useState(group.name);
  const [adding, setAdding] = useState(false);
  const [picked, setPicked] = useState([]);
  const [toRemove, setToRemove] = useState(null);

  const update = useAssessmentAction((body) => updateGroup(group.id, body));

  const addMembers = useAssessmentAction(
    () => addGroupMembers(group.id, picked),
    {
      onSuccess: () => {
        setPicked([]);
        setAdding(false);
      },
    }
  );

  const removeMember = useAssessmentAction(
    (studentId) => removeGroupMember(group.id, studentId),
    { onSettled: () => setToRemove(null) }
  );

  const candidates = studentsOfClass(
    students,
    group.classSubject?.classId,
    memberIds
  );

  const saveName = () => {
    const trimmed = name.trim();

    if (trimmed.length < 2 || trimmed.length > 100) {
      toast.error("Group name must be between 2 and 100 characters.");
      return;
    }

    if (trimmed !== group.name) update.mutate({ name: trimmed });
  };

  const inactive = group.status === "inactive";

  return (
    <div className={ui.card}>
      <div className={ui.cardHeader}>
        <div>
          <h3 className={ui.title}>{group.name}</h3>

          <p className={ui.subtitle}>{classSubjectLabel(group.classSubject)}</p>
        </div>

        <StatusBadge value={inactive ? "closed" : "published"} />
      </div>

      {manager && (
        <div className={styles.row}>
          <input
            className={ui.input}
            style={{ flex: 1, minWidth: 140 }}
            value={name}
            maxLength={100}
            onChange={(event) => setName(event.target.value)}
          />

          <button
            type="button"
            className={ui.small}
            onClick={saveName}
            disabled={update.isPending || name.trim() === group.name}
          >
            Rename
          </button>
        </div>
      )}

      <div>
        <strong style={{ fontSize: 13 }}>
          Members ({members.length})
        </strong>

        {members.length === 0 && (
          <div className={ui.muted}>No active members.</div>
        )}

        {members.map((member) => (
          <div key={member.studentId} className={styles.memberRow}>
            <span className={styles.memberName}>
              {fullName(member.student)}
            </span>

            {member.role === "leader" && <span className={ui.chip}>Leader</span>}

            {manager && (
              <button
                type="button"
                className={`${ui.small} ${ui.smallDanger}`}
                onClick={() => setToRemove(member)}
                disabled={removeMember.isPending}
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>

      {manager && (
        <>
          <div className={ui.field}>
            <label className={ui.label}>Leader</label>

            <select
              className={ui.select}
              value={group.leaderId || ""}
              disabled={update.isPending}
              onChange={(event) =>
                update.mutate({ leaderId: event.target.value || null })
              }
            >
              <option value="">No leader</option>

              {members.map((member) => (
                <option key={member.studentId} value={member.studentId}>
                  {fullName(member.student)}
                </option>
              ))}
            </select>
          </div>

          {adding ? (
            <>
              {candidates.length === 0 ? (
                <div className={ui.empty}>
                  No more students available in this class.
                </div>
              ) : (
                <div className={ui.pickList}>
                  {candidates.map((student) => (
                    <label key={student.id} className={ui.pickRow}>
                      <input
                        type="checkbox"
                        checked={picked.includes(student.id)}
                        onChange={() =>
                          setPicked((previous) => toggle(previous, student.id))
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

              <div className={ui.actions}>
                <button
                  type="button"
                  className={ui.secondary}
                  onClick={() => {
                    setAdding(false);
                    setPicked([]);
                  }}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className={ui.primary}
                  onClick={() => addMembers.mutate()}
                  disabled={addMembers.isPending || picked.length === 0}
                >
                  {addMembers.isPending
                    ? "Adding..."
                    : `Add ${picked.length} student(s)`}
                </button>
              </div>
            </>
          ) : (
            <div className={styles.row}>
              <button
                type="button"
                className={ui.small}
                onClick={() => setAdding(true)}
                disabled={inactive}
              >
                + Add members
              </button>

              <button
                type="button"
                className={ui.small}
                onClick={() =>
                  update.mutate({ status: inactive ? "active" : "inactive" })
                }
                disabled={update.isPending}
              >
                {inactive ? "Activate group" : "Deactivate group"}
              </button>
            </div>
          )}

          <span className={ui.muted}>
            After a group has submitted work, its members are locked. A group
            used by a live assessment cannot be deactivated, and its size must
            stay inside the assessment's limits.
          </span>
        </>
      )}

      <ConfirmModal
        open={Boolean(toRemove)}
        danger
        title="Remove this member?"
        message={toRemove ? `${fullName(toRemove.student)} leaves the group.` : ""}
        confirmText="Remove"
        loading={removeMember.isPending}
        onConfirm={() => removeMember.mutate(toRemove.studentId)}
        onCancel={() => setToRemove(null)}
      />
    </div>
  );
}

// =====================================================
// PAGE
// =====================================================

function ProjectGroups() {
  const { user } = useAuth();

  const manager = isManager(user?.role);
  const isSuperAdmin = user?.role === "super_admin";

  const [classSubjectId, setClassSubjectId] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const csQuery = useMyClassSubjects(manager);
  const studentsQuery = useStudentsList(manager);

  const classSubjects = (csQuery.data?.data || []).filter(
    (item) => item.status === "active"
  );

  const params = {};

  if (manager && classSubjectId) params.classSubjectId = classSubjectId;

  const groupsQuery = useGroups(params, Boolean(user));

  if (!user || groupsQuery.isPending) return <Loader />;

  const groups = groupsQuery.data?.data || [];
  const students = studentsQuery.data || [];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Project groups</h1>

          <p>
            {manager
              ? "Create groups for group projects. A student can be in one active group per subject."
              : "The project groups you belong to."}
          </p>
        </div>

        {manager && !showCreate && (
          <button
            type="button"
            className={ui.primary}
            onClick={() => setShowCreate(true)}
          >
            + New group
          </button>
        )}
      </div>

      {manager && (
        <div className={ui.pickBar}>
          <select
            className={ui.select}
            style={{ maxWidth: 320 }}
            value={classSubjectId}
            onChange={(event) => setClassSubjectId(event.target.value)}
          >
            <option value="">All classes and subjects</option>

            {classSubjects.map((item) => (
              <option key={item.id} value={item.id}>
                {classSubjectLabel(item)}
              </option>
            ))}
          </select>
        </div>
      )}

      {manager && showCreate && (
        <>
          {studentsQuery.isPending || csQuery.isPending ? (
            <Loader />
          ) : (
            <CreateGroupForm
              classSubjects={classSubjects}
              students={students}
              defaultClassSubjectId={classSubjectId}
              isSuperAdmin={isSuperAdmin}
              onClose={() => setShowCreate(false)}
            />
          )}
        </>
      )}

      {groupsQuery.isError && (
        <div className={ui.notice}>{getErrorMessage(groupsQuery.error)}</div>
      )}

      {!groupsQuery.isError && groups.length === 0 && (
        <div className={ui.empty}>
          {manager
            ? "No groups yet. Click \"New group\" to create one."
            : "You are not in any project group yet."}
        </div>
      )}

      <div className={styles.groups}>
        {groups.map((group) => (
          <GroupCard
            key={`${group.id}-${group.updatedAt}`}
            group={group}
            manager={manager}
            students={students}
          />
        ))}
      </div>
    </div>
  );
}

export default ProjectGroups;