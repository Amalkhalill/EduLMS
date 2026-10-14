function UpcomingClasses({ classes }) {
  return (
    <section className="dashboard-section">
      <h2>Today's Classes</h2>

      <div>
        {classes.map((item) => (
          <div key={item.id}>
            <h3>{item.subject}</h3>
            <p>{item.className}</p>
            <p>{item.time}</p>
            <p>{item.room}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default UpcomingClasses;