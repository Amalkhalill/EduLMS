
import { useQuery } from "@tanstack/react-query";

import RecentSchools from "../table/RecentSchools";
import TenantGrowthChart from "../charts/TenantGrowthChart";

import {
  superAdminTenantGrowth,
} from "../../config/superAdminConfig";

import { getRecentSchools } from "../../services/dashboardApi";

import styles from "./DashboardBody.module.css";

export const RECENT_SCHOOLS_QUERY_KEY = [
  "dashboard",
  "recent-schools",
];

function DashboardBody() {
  const {
    data,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: RECENT_SCHOOLS_QUERY_KEY,
    queryFn: getRecentSchools,

    // Reuse recent-schools data for 30 seconds.
    staleTime: 30 * 1000,

    // Retain inactive cached data for 5 minutes.
    gcTime: 5 * 60 * 1000,
  });

  const recentSchools = data?.data || [];

  const recentSchoolsError = isError
    ? error.response?.data?.message ||
      "Failed to load recent schools."
    : "";

  return (
    <section className={styles.dashboardBody}>
      {/* RECENT SCHOOLS */}
      <RecentSchools
        schools={recentSchools}
        loading={isPending}
        error={recentSchoolsError}
      />

      {/* TENANT GROWTH — EXISTING STATIC DATA */}
      <TenantGrowthChart
        data={superAdminTenantGrowth}
      />
    </section>
  );
}

export default DashboardBody;
  
