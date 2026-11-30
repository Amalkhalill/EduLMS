
import {
  MdSchool,
  MdGroups,
  MdAttachMoney,
  MdPendingActions,
  MdPerson,
  MdFactCheck,
  MdPayments,
  MdClass,
  MdAssignment,
  MdMenuBook,
  MdGrade,
  MdPeople,
} from "react-icons/md";

import "./StatsCard.css";

const iconMap = {
  school: MdSchool,
  students: MdGroups,
  revenue: MdAttachMoney,
  approval: MdPendingActions,

  teachers: MdPerson,
  attendance: MdFactCheck,
  fees: MdPayments,

  classes: MdClass,
  assignments: MdAssignment,
  courses: MdMenuBook,
  grades: MdGrade,

  users: MdPeople,
};

function StatsCard({ title, value, growth, icon, comingSoon }) {
  const Icon = iconMap[icon] || MdSchool;

  const isPositive =
    typeof growth === "string" &&
    growth.startsWith("+");

  return (
    <div className="stats-card">

      <div className="stats-card-header">

        <Icon className="stats-card-icon" />

        {growth && (
          <span
            className={`stats-card-growth ${isPositive ? "positive" : "negative"
              }`}
          >
            {growth}
          </span>
        )}

      </div>

      <h3 className="stats-card-title">
        {title}
      </h3>

      {comingSoon ? (
        <h2 className="stats-card-value stats-card-soon">
          Coming soon
        </h2>
      ) : (
        <h2 className="stats-card-value">
          {value}
        </h2>
      )}

      {/* <h2 className="stats-card-value">
        {value}
      </h2> */}

    </div>
  );
}

export default StatsCard;
