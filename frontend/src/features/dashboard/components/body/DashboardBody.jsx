import { useEffect, useState } from "react";

import RecentSchools from "../table/RecentSchools";
import TenantGrowthChart from "../charts/TenantGrowthChart";

import {
  superAdminTenantGrowth,
} from "../../config/superAdminConfig";


import { getRecentSchools } from "../../services/dashboardApi";

import styles from "./DashboardBody.module.css";


function DashboardBody() {

  // =====================================================
  // RECENT SCHOOLS STATE
  // =====================================================

  const [recentSchools, setRecentSchools] = useState([]);

  const [recentSchoolsLoading, setRecentSchoolsLoading] =
    useState(true);

  const [recentSchoolsError, setRecentSchoolsError] =
    useState("");


  // =====================================================
  // GET RECENT SCHOOLS
  // =====================================================

  useEffect(() => {

    const fetchRecentSchools = async () => {

      try {

        setRecentSchoolsLoading(true);

        setRecentSchoolsError("");

        const response =
          await getRecentSchools();

        setRecentSchools(
          response.data || []
        );

      } catch (error) {

        setRecentSchoolsError(
          error.response?.data?.message ||
          "Failed to load recent schools."
        );

      } finally {

        setRecentSchoolsLoading(false);

      }

    };


    fetchRecentSchools();

  }, []);


  return (

    <section className={styles.dashboardBody}>

      {/* ========================================
          RECENT SCHOOLS
      ======================================== */}

      <RecentSchools
        schools={recentSchools}
        loading={recentSchoolsLoading}
        error={recentSchoolsError}
      />


      {/* ========================================
          TENANT GROWTH
          STATIC DATA — NOT CHANGED
      ======================================== */}

      <TenantGrowthChart
        data={superAdminTenantGrowth}
      />

    </section>

  );

}


export default DashboardBody;


