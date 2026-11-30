import { useQuery } from "@tanstack/react-query";

import RecentSchools from "../table/RecentSchools";
import TenantGrowthChart from "../charts/TenantGrowthChart";

import { getRecentSchools, getTenantGrowth } from "../../services/dashboardApi";

import styles from "./DashboardBody.module.css";

export const RECENT_SCHOOLS_QUERY_KEY = ["dashboard", "recent-schools"];

function DashboardBody() {
  const recent = useQuery({
    queryKey: RECENT_SCHOOLS_QUERY_KEY,
    queryFn: getRecentSchools,
    staleTime: 30 * 1000,
  });

  const growth = useQuery({
    queryKey: ["dashboard", "tenant-growth"],
    queryFn: getTenantGrowth,
    staleTime: 60 * 1000,
  });

  return (
    <section className={styles.dashboardBody}>
      <RecentSchools
        schools={recent.data?.data || []}
        loading={recent.isPending}
        error={
          recent.isError
            ? recent.error.response?.data?.message || "Failed to load recent schools."
            : ""
        }
      />

      <TenantGrowthChart
        data={growth.data?.data || []}
        loading={growth.isPending}
        error={
          growth.isError
            ? growth.error.response?.data?.message || "Failed to load growth data."
            : ""
        }
      />
    </section>
  );
}

export default DashboardBody;