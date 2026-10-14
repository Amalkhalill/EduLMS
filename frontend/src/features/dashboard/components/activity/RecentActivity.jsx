function RecentActivity({ activities }) {
  return (
    <section className="dashboard-section">
      <h2>Recent Activity</h2>

      <div>
        {activities.map((item) => (
          <div key={item.id}>
            <p>{item.title}</p>
            <span>{item.time}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default RecentActivity;