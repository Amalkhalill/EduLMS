import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { getClasses } from "../../../api/classApi";
import useSchools from "../../school/hooks/useSchools"; // fix the path to your hook

const useScopeOptions = ({ role, classSubjects = [] }) => {
  const isSuperAdmin = role === "super_admin";
  const needsClasses = isSuperAdmin || role === "admin";

  const { schools = [] } = useSchools({ enabled: isSuperAdmin });

  const { data: classes = [] } = useQuery({
    queryKey: ["scope", "classes"],
    queryFn: async () => (await getClasses()).data || [],
    enabled: needsClasses,
    staleTime: 5 * 60 * 1000,
  });

  const active = useMemo(
    () => classSubjects.filter((item) => item.status === "active" && item.class && item.subject),
    [classSubjects]
  );

  // forCreate = true: inactive schools/classes are shown but cannot be chosen
  const schoolOptions = ({ forCreate = false } = {}) =>
    schools.map((school) => {
      const blocked = forCreate && school.status !== "active";

      return {
        value: school.id,
        label: `${school.name}${school.code ? ` (${school.code})` : ""}`,
        disabled: blocked,
        hint: blocked ? `(${school.status})` : undefined,
      };
    });

  const classOptions = (schoolId, { forCreate = false } = {}) => {
    const list = isSuperAdmin
      ? classes.filter((item) => item.schoolId === schoolId)
      : classes;

    return list.map((item) => {
      const blocked = forCreate && item.status !== "active";

      return {
        value: item.id,
        label: `${item.name} (${item.code})`,
        disabled: blocked,
        hint: blocked ? "(inactive)" : undefined,
      };
    });
  };

  // Every option is a ClassSubject id (class + subject + teacher)
  const subjectOptions = ({ schoolId, classId } = {}) => {
    let list = active;

    if (isSuperAdmin && schoolId) list = list.filter((item) => item.class.schoolId === schoolId);
    if (classId) list = list.filter((item) => item.class.id === classId);

    return list.map((item) => ({
      value: item.id,
      label: classId
        ? item.subject.name
        : `${item.subject.name} — ${item.class.name} (${item.class.code})`,
    }));
  };

  return { schoolOptions, classOptions, subjectOptions };
};

export default useScopeOptions;