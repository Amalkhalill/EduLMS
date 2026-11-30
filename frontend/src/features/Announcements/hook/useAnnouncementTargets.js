import { useQuery } from "@tanstack/react-query";

import {
  getTargetSchools,
  getTargetClasses,
  getTargetSubjects,
  searchTargetUsers,
} from "../../../api/announcement";

import { useAuth } from "../../auth/context/AuthContext";

const unwrap = (response) => response?.data || [];

function useAnnouncementTargets({
  isSuperAdmin,
  scopeSchoolId,
  enableSchools,
  enableClasses,
  enableSubjects,
  enableUsers,
  search = "",
  role = "",
}) {
  const { user } = useAuth();
  const userId = user?.id;

  // Super Admin ko selectors ke liye school chahiye.
  // Admin / Teacher ke liye server khud apna school lagata hai.
  const scopeReady = !isSuperAdmin || Boolean(scopeSchoolId);

  const params = isSuperAdmin ? { schoolId: scopeSchoolId } : {};

  const schools = useQuery({
    queryKey: ["announcement-targets", userId, "schools"],
    queryFn: async () => unwrap(await getTargetSchools()),
    enabled: Boolean(enableSchools),
    staleTime: 60 * 1000,
  });

  const classes = useQuery({
    queryKey: [
      "announcement-targets",
      userId,
      "classes",
      scopeSchoolId,
    ],
    queryFn: async () => unwrap(await getTargetClasses(params)),
    enabled: Boolean(enableClasses) && scopeReady,
    staleTime: 60 * 1000,
  });

  const subjects = useQuery({
    queryKey: [
      "announcement-targets",
      userId,
      "subjects",
      scopeSchoolId,
    ],
    queryFn: async () => unwrap(await getTargetSubjects(params)),
    enabled: Boolean(enableSubjects) && scopeReady,
    staleTime: 60 * 1000,
  });

  const users = useQuery({
    queryKey: [
      "announcement-targets",
      userId,
      "users",
      scopeSchoolId,
      search,
      role,
    ],
    queryFn: async () =>
      unwrap(
        await searchTargetUsers({
          ...params,
          search,
          role: role || undefined,
        })
      ),
    enabled:
      Boolean(enableUsers) && scopeReady && search.length >= 2,
    staleTime: 30 * 1000,
  });

  return {
    schools: schools.data ?? [],
    schoolsLoading: schools.isLoading,

    classes: classes.data ?? [],
    classesLoading: classes.isLoading,

    subjects: subjects.data ?? [],
    subjectsLoading: subjects.isLoading,

    users: users.data ?? [],
    usersLoading: users.isFetching,
  };
}

export default useAnnouncementTargets;