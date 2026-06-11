/**
 * Features Component - Showcase platform capabilities
 * Displays key features with icons and descriptions
 */
const features = [
  {
    icon: "🤖",
    title: "AI Emergency Detection",
    description: "Advanced machine learning algorithms analyze your symptoms in real-time, providing accurate urgency assessments within seconds to help you make informed decisions.",
    stats: ["95% Accuracy", "3-Second Analysis"]
  },
  {
    icon: "🗺️",
    title: "Real-Time Hospital Locator",
    description: "Find the nearest medical facilities with live bed availability, emergency room wait times, and specialized care options tailored to your needs.",
    stats: ["50K+ Hospitals", "Live Updates"]
  },
  {
    icon: "🚨",
    title: "Instant SOS Alert System",
    description: "One-tap emergency alerts automatically share your location and medical information with emergency services and designated contacts when you need help most.",
    stats: ["1-Tap Activation", "GPS Precision"]
  },
  {
    icon: "💊",
    title: "Medication Management",
    description: "Smart reminders, drug interaction alerts, and prescription tracking to ensure you never miss a dose and stay on top of your health regimen.",
    stats: ["Smart Reminders", "Interaction Check"]
  },
  {
    icon: "👥",
    title: "Family Care Coordination",
    description: "Connect with family members and caregivers to share health updates, coordinate appointments, and manage collective wellness seamlessly.",
    stats: ["Secure Sharing", "Real-Time Updates"]
  },
  {
    icon: "📊",
    title: "Health Analytics Dashboard",
    description: "Comprehensive insights into your health trends, vital signs monitoring, and predictive analytics to help you stay ahead of potential health issues.",
    stats: ["Predictive Analytics", "Trend Analysis"]
  }
];

export default function Features() {
  return (
    <section className="features" role="region" aria-label="Platform features">
      <div className="features-header">
        <h2>How MedAssist Works</h2>
        <p className="features-subtitle">
          Cutting-edge technology meets compassionate care to save lives when every second counts
        </p>
      </div>

      <div className="feature-container" role="list">
        {features.map((feature, index) => (
          <div key={index} className="feature-card" role="listitem">
            <div className="feature-icon-wrapper">
              <div className="feature-icon" aria-hidden="true">{feature.icon}</div>
              <div className="icon-bg"></div>
            </div>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
            <div className="feature-stats">
              {feature.stats.map((stat, i) => (
                <span key={i} className="stat">{stat}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

