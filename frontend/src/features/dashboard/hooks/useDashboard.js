
import { useQuery } from "@tanstack/react-query";
import { getDashboard } from "../services/dashboardApi";

export const DASHBOARD_QUERY_KEY = ["dashboard"];

function useDashboard() {
  const {
    data,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: DASHBOARD_QUERY_KEY,
    queryFn: getDashboard,

    // Cache data for 30 seconds before treating it as stale.
    staleTime: 30 * 1000,

    // Keep cached data available when navigating away.
    gcTime: 5 * 60 * 1000,
  });

  return {
    dashboard: data?.data ?? null,
    loading: isPending,
    error: isError
      ? error.response?.data?.message ||
        "Failed to load dashboard."
      : null,
  };
}

export default useDashboard;

// import { useEffect, useState } from "react";
// import { getDashboard } from "../services/dashboardApi";

// function useDashboard() {
//   const [dashboard, setDashboard] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     const fetchDashboard = async () => {
//       try {
//         setLoading(true);

//         const response = await getDashboard();

//         setDashboard(response.data);
//       } catch (error) {
//         console.error("Dashboard error:", error);

//         setError(
//           error.response?.data?.message ||
//             "Failed to load dashboard."
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchDashboard();
//   }, []);

//   return {
//     dashboard,
//     loading,
//     error,
//   };
// }

// export default useDashboard;