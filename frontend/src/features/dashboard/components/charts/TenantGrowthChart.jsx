import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";


import { useAuth } from "../../../auth/context/AuthContext";

import styles from "./TenantGrowthChart.module.css";

function TenantGrowthChart({
  data = [],
  loading = false,
  error = "",
}) {
  const { user } = useAuth();
  const isDark = user?.themePreference === "dark";

  const colors = isDark
    ? { grid: "#334155", tick: "#94A3B8", tipBg: "#1E293B", tipBorder: "#334155", tipText: "#E2E8F0", cursor: "#475569", dot: "#1E293B" }
    : { grid: "#E5E7EB", tick: "#64748B", tipBg: "#FFFFFF", tipBorder: "#E2E8F0", tipText: "#1E293B", cursor: "#CBD5E1", dot: "#FFFFFF" };


  return (
    <section className={styles.chart}>

      {/* ========================================
          HEADER
      ======================================== */}

      <div className={styles.chartHeader}>

        <div>

          <h2 className={styles.chartTitle}>
            Tenant Growth
          </h2>

          <p className={styles.chartSubtitle}>
            School growth over time
          </p>

        </div>

      </div>


      {/* ========================================
          CHART
      ======================================== */}

      <div className={styles.chartContainer}>
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p>{error}</p>
        ) : data.length === 0 ? (
          <p>No data yet.</p>
        ) : (

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <LineChart
              data={data}
              margin={{
                top: 10,
                right: 10,
                left: -10,
                bottom: 0,
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={colors.grid}
              />


              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: colors.tick,
                  fontSize: 12,
                }}
                dy={8}
              />


              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{
                 fill: colors.tick,
                  fontSize: 12,
                }}
                allowDecimals={false}
              />


              <Tooltip
                cursor={{
                 stroke: colors.cursor,
                  strokeDasharray: "4 4",
                }}
                contentStyle={{
                  color: colors.tipText,
                  border: "1px solid " + colors.tipBorder,
                  borderRadius: "8px",
                  backgroundColor: colors.tipBg,
                  boxShadow:
                    "0 4px 12px rgba(15, 23, 42, 0.08)",
                  fontSize: "13px",
                }}
              />


              <Line
                type="monotone"
                dataKey="schools"
                stroke="#2563eb"
                strokeWidth={3}

                dot={{
                  r: 4,
                  fill: colors.dot,
                  stroke: "#2563eb",
                  strokeWidth: 2,
                }}

                activeDot={{
                  r: 6,
                  strokeWidth: 2,
                }}
              />

            </LineChart>

          </ResponsiveContainer>
        )}

      </div>

    </section>
  );
}

export default TenantGrowthChart;
