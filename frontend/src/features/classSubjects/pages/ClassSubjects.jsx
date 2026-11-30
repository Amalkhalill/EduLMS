import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../auth/context/AuthContext";
import { bulkEnrollStudents } from "../../../api/studentSubjectApi";
import useClassSubjects from "../hook/useClassSubjects";
import useClasses from "../../classes/hooks/useClasses";
import useSchools from "../../school/hooks/useSchools";
import useDebouncedValue from "../../../hooks/useDebouncedValue";

import ClassSubjectTable from "../components/ClassSubjectTable";
import ListToolbar from "../../../components/common/ListToolbar";
import Pagination from "../../../components/common/Pagination";
import Loader from "../../../components/common/Loader";

import styles from "./ClassSubjects.module.css";

const PAGE_SIZE = 10;

function ClassSubjects() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const isSuperAdmin = user?.role === "super_admin";
  const canManage = isSuperAdmin || user?.role === "admin";

  const { schools = [] } = useSchools({ enabled: isSuperAdmin });
  const { classes = [] } = useClasses();

  const [searchInput, setSearchInput] = useState("");
  const search = useDebouncedValue(searchInput.trim(), 400);
  const [schoolFilter, setSchoolFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const params = useMemo(() => {
    const result = { page, limit: PAGE_SIZE };

    if (search) result.search = search;
    if (isSuperAdmin && schoolFilter) result.schoolId = schoolFilter;
    if (classFilter) result.classId = classFilter;
    if (canManage && statusFilter) result.status = statusFilter;

    return result;
  }, [page, search, schoolFilter, classFilter, statusFilter, isSuperAdmin, canManage]);

  const {
    classSubjects,
    pagination,
    loading,
    fetching,
    error,
    refetch,
    changeTeacher,
    removeTeacher,
    activate,
  } = useClassSubjects(params);

  const classOptions = classes
    .filter((item) => !isSuperAdmin || !schoolFilter || item.schoolId === schoolFilter)
    .map((item) => ({ value: item.id, label: `${item.name} (${item.code})` }));

  const hasFilters = Boolean(searchInput || schoolFilter || classFilter || statusFilter);

  if (loading) return <Loader />;

  if (error) {
    return (
      <div className={styles.errorState}>
        {error}

        <div style={{ marginTop: 12 }}>
          <button type="button" className={styles.createButton} onClick={() => refetch()}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Class Subjects</h1>

          <p>
            {canManage
              ? "Subjects and subject teachers assigned to classes."
              : "The subjects you teach."}
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            className={styles.createButton}
            onClick={() => navigate("/dashboard/classes")}
          >
            Assign Subject
          </button>
        )}
      </div>

      <ListToolbar
        search={searchInput}
        onSearchChange={(value) => {
          setSearchInput(value);
          setPage(1);
        }}
        placeholder="Search class, subject or teacher..."
        filters={[
          {
            key: "school",
            value: schoolFilter,
            placeholder: "All Schools",
            hidden: !isSuperAdmin,
            options: schools.map((school) => ({ value: school.id, label: school.name })),
            onChange: (value) => {
              setSchoolFilter(value);
              setClassFilter("");
              setPage(1);
            },
          },
          {
            key: "class",
            value: classFilter,
            placeholder: "All Classes",
            options: classOptions,
            onChange: (value) => {
              setClassFilter(value);
              setPage(1);
            },
          },
          {
            key: "status",
            value: statusFilter,
            placeholder: "All Status",
            hidden: !canManage,
            options: [
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ],
            onChange: (value) => {
              setStatusFilter(value);
              setPage(1);
            },
          },
        ]}
        hasFilters={hasFilters}
        onClear={() => {
          setSearchInput("");
          setSchoolFilter("");
          setClassFilter("");
          setStatusFilter("");
          setPage(1);
        }}
        fetching={fetching}
      />

      {classSubjects.length === 0 && hasFilters ? (
        <div className={styles.errorState} style={{ background: "transparent", color: "inherit" }}>
          No class subject matches these filters.
        </div>
      ) : (
        <ClassSubjectTable
          classSubjects={classSubjects}
          canManage={canManage}
          onChangeTeacher={changeTeacher}
          onRemoveTeacher={removeTeacher}
          onActivate={activate}
          onEnrollClass={(classSubjectId) => bulkEnrollStudents({ classSubjectId })}
        />
      )}

      <Pagination pagination={pagination} onChange={setPage} />
    </div>
  );
}

export default ClassSubjects;


// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";

// import { getUsers } from "../../../api/userApi";

// import useClassSubjects from "../hook/useClassSubjects";
// import ClassSubjectTable from "../components/ClassSubjectTable";

// import styles from "./ClassSubjects.module.css";
// import Loader from "../../../components/common/Loader";

// function ClassSubjects() {
//     const navigate = useNavigate();

//     const {
//         classSubjects,
//         loading: classSubjectsLoading,
//         error: classSubjectsError,
//         changeTeacher,
//         removeTeacher,
//         activate,
//     } = useClassSubjects();

//     const [teachers, setTeachers] = useState([]);
//     const [teachersLoading, setTeachersLoading] = useState(true);

//     // =====================================================
//     // LOAD TEACHERS
//     // =====================================================

//     useEffect(() => {
//         const fetchTeachers = async () => {
//             try {
//                 setTeachersLoading(true);

//                 const response = await getUsers();

//                 const users = response.data || [];

//                 const activeTeachers = users.filter(
//                     (user) =>
//                         user.role === "teacher" &&
//                         user.isActive === true
//                 );

//                 setTeachers(activeTeachers);
//             } catch (error) {
//                 console.error(
//                     "Teachers error:",
//                     error
//                 );

//                 toast.error(
//                     error.response?.data?.message ||
//                         "Failed to load teachers."
//                 );
//             } finally {
//                 setTeachersLoading(false);
//             }
//         };

//         fetchTeachers();
//     }, []);

//     // =====================================================
//     // FILTER TEACHERS BY SCHOOL
//     // =====================================================

//     const getTeachersForClassSubject = (
//         classSubject
//     ) => {
//         const schoolId =
//             classSubject.class?.schoolId;

//         return teachers.filter(
//             (teacher) =>
//                 String(teacher.schoolId) ===
//                 String(schoolId)
//         );
//     };

//     // =====================================================
//     // LOADING
//     // =====================================================

//     if (
//         classSubjectsLoading ||
//         teachersLoading
//     ) {
        
//             return <Loader/>
        
//     }

//     // =====================================================
//     // ERROR
//     // =====================================================

//     if (classSubjectsError) {
//         return (
//             <div className={styles.errorState}>
//                 {classSubjectsError}
//             </div>
//         );
//     }

//     // =====================================================
//     // UI
//     // =====================================================

//     return (
//         <div className={styles.page}>
//             {/* HEADER */}

//             <div className={styles.header}>
//                 <div>
//                     <h1>Class Subjects</h1>

//                     <p>
//                         Manage subjects and teachers
//                         assigned to classes.
//                     </p>
//                 </div>

//                 <button
//                     type="button"
//                     className={styles.createButton}
//                     onClick={() =>
//                         navigate("/dashboard/classes")
//                     }
//                 >
//                     Assign Subject
//                 </button>
//             </div>

//             {/* TABLE */}

//             <ClassSubjectTable
//                 classSubjects={classSubjects}
//                 getTeachersForClassSubject={
//                     getTeachersForClassSubject
//                 }
//                 onChangeTeacher={changeTeacher}
//                 onRemoveTeacher={removeTeacher}
//                 onActivate={activate}
//             />
//         </div>
//     );
// }

// export default ClassSubjects;