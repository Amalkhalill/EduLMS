import { useState } from "react";

import styles from "./AssessmentForm.module.css";

import SearchableSelect from "./SearchableSelect";
import useScopeOptions from "../hooks/useScopeOptions";

// role: super_admin → School, Class, Subject | admin → Class, Subject | teacher → Subject
function ClassSubjectPicker({ Field, classSubjects, role, value, onChange, error, initial }) {
  const scope = useScopeOptions({ role, classSubjects });

  const isSuperAdmin = role === "super_admin";
  const isTeacher = role === "teacher";

  const [schoolId, setSchoolId] = useState(initial?.schoolId || "");
  const [classId, setClassId] = useState(initial?.classId || "");

  const subjects = scope.subjectOptions({ schoolId, classId });
  const noSubjects = !isTeacher && Boolean(classId) && subjects.length === 0;

  return (
    <>
      {isSuperAdmin && (
        <Field label="School" required>
          <SearchableSelect
            placeholder="Search school"
            options={scope.schoolOptions({ forCreate: true })}
            value={schoolId}
            clearable
            onChange={(id) => {
              setSchoolId(id);
              setClassId("");
              onChange("");
            }}
          />
        </Field>
      )}

      {!isTeacher && (
        <Field label="Class" required>
          <SearchableSelect
            placeholder={isSuperAdmin && !schoolId ? "Select a school first" : "Search class"}
            options={scope.classOptions(schoolId, { forCreate: true })}
            value={classId}
            disabled={isSuperAdmin && !schoolId}
            clearable
            onChange={(id) => {
              setClassId(id);
              onChange("");
            }}
          />
        </Field>
      )}

      <Field label="Subject" required error={error}>
        <SearchableSelect
          placeholder={
            isTeacher ? "Search your subject" : classId ? "Search subject" : "Select a class first"
          }
          options={subjects}
          value={value}
          disabled={!isTeacher && !classId}
          clearable
          emptyText={
            noSubjects
              ? "No subject is assigned to this class yet"
              : "No results"
          }
          onChange={onChange}
        />

        {noSubjects && (
          <span className={styles.hint}>
            A subject must first be assigned to this class with a teacher (Class
            Subjects page). Then it appears here.
          </span>
        )}
      </Field>
    </>
  );
}

export default ClassSubjectPicker;
// import { useMemo, useState } from "react";

// import styles from "./AssessmentForm.module.css";

// import useSchools from "../../school/hooks/useSchools";

// function SearchableSelect({ placeholder, options, value, onChange, disabled }) {
//   const [open, setOpen] = useState(false);
//   const [term, setTerm] = useState("");

//   const selected = options.find((option) => option.value === value);

//   const shown = useMemo(() => {
//     const text = term.trim().toLowerCase();

//     return text
//       ? options.filter((option) => option.label.toLowerCase().includes(text))
//       : options;
//   }, [options, term]);

//   return (
//     <div className={styles.combo}>
//       <input
//         className={styles.input}
//         disabled={disabled}
//         placeholder={placeholder}
//         value={open ? term : selected?.label || ""}
//         onFocus={() => {
//           setOpen(true);
//           setTerm("");
//         }}
//         onBlur={() => setOpen(false)}
//         onChange={(event) => setTerm(event.target.value)}
//       />

//       {open && (
//         <ul className={styles.comboList}>
//           {shown.length === 0 && <li className={styles.comboEmpty}>No results</li>}

//           {shown.map((option) => (
//             <li
//               key={option.value}
//               onMouseDown={(event) => {
//                 event.preventDefault();
//                 onChange(option.value);
//                 setOpen(false);
//               }}
//             >
//               {option.label}
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// }

// // value / onChange work with the classSubjectId only
// function ClassSubjectPicker({ classSubjects, isSuperAdmin, value, onChange, error, Field }) {
//   const { schools } = useSchools({ enabled: isSuperAdmin });

//   const [schoolId, setSchoolId] = useState("");
//   const [classId, setClassId] = useState("");

//   const active = useMemo(
//     () => classSubjects.filter((item) => item.status === "active" && item.class),
//     [classSubjects]
//   );

//   const schoolOptions = useMemo(
//     () =>
//       schools
//         .filter((school) => active.some((item) => item.class.schoolId === school.id))
//         .map((school) => ({ value: school.id, label: school.name })),
//     [schools, active]
//   );

//   const scoped = isSuperAdmin
//     ? active.filter((item) => item.class.schoolId === schoolId)
//     : active;

//   const classOptions = useMemo(() => {
//     const map = new Map();

//     scoped.forEach((item) =>
//       map.set(item.class.id, {
//         value: item.class.id,
//         label: `${item.class.name} (${item.class.code})`,
//       })
//     );

//     return [...map.values()];
//   }, [scoped]);

//   const subjectOptions = scoped
//     .filter((item) => item.class.id === classId)
//     .map((item) => ({ value: item.id, label: item.subject?.name || "Subject" }));

//   return (
//     <>
//       {isSuperAdmin && (
//         <Field label="School" required>
//           <SearchableSelect
//             placeholder="Search school"
//             options={schoolOptions}
//             value={schoolId}
//             onChange={(id) => {
//               setSchoolId(id);
//               setClassId("");
//               onChange("");
//             }}
//           />
//         </Field>
//       )}

//       <Field label="Class" required>
//         <SearchableSelect
//           placeholder={isSuperAdmin && !schoolId ? "Select a school first" : "Search class"}
//           options={classOptions}
//           value={classId}
//           disabled={isSuperAdmin && !schoolId}
//           onChange={(id) => {
//             setClassId(id);
//             onChange("");
//           }}
//         />
//       </Field>

//       <Field label="Subject" required error={error}>
//         <SearchableSelect
//           placeholder={classId ? "Search subject" : "Select a class first"}
//           options={subjectOptions}
//           value={value}
//           disabled={!classId}
//           onChange={onChange}
//         />
//       </Field>
//     </>
//   );
// }

// export default ClassSubjectPicker;