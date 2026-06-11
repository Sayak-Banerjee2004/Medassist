/**
 * Stats Component - Display key statistics and metrics
 * Showcases platform impact and reach
 */
const statItems = [
  { number: "120+", label: "Hospitals Connected", icon: "🏥" },
  { number: "3,500+", label: "Emergency Cases Managed", icon: "🚨" },
  { number: "24/7", label: "Emergency Monitoring", icon: "⏰" }
];

export default function Stats() {
  return (
    <section className="stats" aria-label="Platform statistics">
      <div className="stats-container">
        {statItems.map((stat, index) => (
          <div
            key={index}
            className="stat-box"
            role="group"
            aria-label={`${stat.label}: ${stat.number}`}
          >
            <div className="stat-icon" aria-hidden="true">
              {stat.icon}
            </div>
            <h2 className="stat-number">{stat.number}</h2>
            <p className="stat-label">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
