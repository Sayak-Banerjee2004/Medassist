/**
 * Hero Component - Landing page hero section
 * Features:
 * - Eye-catching visual design
 * - Clear call-to-action buttons
 * - Trust indicators
 * - Statistics display
 */
export default function Hero() {
  return (
    <section className="hero" role="region" aria-label="Hero section">
      <div className="hero-background">
        <div className="hero-image"></div>
        <div className="hero-gradient"></div>
      </div>

      <div className="hero-content">
        <div className="hero-badge" role="status" aria-label="Feature badge">
          <span className="badge-icon" aria-hidden="true">⚡</span>
          <span>AI-Powered Emergency Care</span>
        </div>
        
        <h1 className="hero-title">
          MedAssist Emergency Healthcare Platform
          <span className="highlight">AI Guidance, Hospital Finder, and Doctor Appointments</span>
        </h1>
        
        <p className="hero-description">
          Get emergency medical guidance, locate nearby hospitals, manage
          medications, and book doctor appointments from one trusted healthcare
          platform available 24/7.
        </p>

        <div className="hero-stats" role="region" aria-label="Key metrics">
          <div className="stat-item">
            <span className="stat-number" aria-label="2 million plus">2M+</span>
            <span className="stat-label">Lives Protected</span>
          </div>
          <div className="stat-item">
            <span className="stat-number" aria-label="50 thousand plus">50K+</span>
            <span className="stat-label">Hospitals Network</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">24/7</span>
            <span className="stat-label">Emergency Support</span>
          </div>
        </div>

        <div className="hero-buttons">
          <a href="/book-appointment" className="btn-primary">
            <span className="btn-icon">📅</span>
            <span>Book Appointment</span>
            <span className="btn-arrow">→</span>
          </a>
          <a href="/hospitals" className="btn-secondary">
            <span className="btn-icon">🏥</span>
            <span>Find Hospitals</span>
          </a>
        </div>

        <div className="hero-trust">
          <div className="trust-text">
            <span>✓</span> Trusted by leading healthcare providers
          </div>
          <div className="trust-text">
            <span>✓</span> HIPAA compliant & secure
          </div>
        </div>
      </div>
    </section>
  );
}
