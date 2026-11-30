import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import styles from "./TenantGrowthChart.module.css";

function TenantGrowthChart({
  data = [],
  loading = false,
  error = "",
}) {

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
                stroke="#e5e7eb"
              />


              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#64748b",
                  fontSize: 12,
                }}
                dy={8}
              />


              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#64748b",
                  fontSize: 12,
                }}
                allowDecimals={false}
              />


              <Tooltip
                cursor={{
                  stroke: "#cbd5e1",
                  strokeDasharray: "4 4",
                }}
                contentStyle={{
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  backgroundColor: "#ffffff",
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
                  fill: "#ffffff",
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
