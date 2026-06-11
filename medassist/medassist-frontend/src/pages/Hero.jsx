export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-content">
        <h1>
          Instant Medical Help <br />
          When You Need It <br />
          Most.
        </h1>

        <p>
          AI-powered emergency detection, real-time hospital locator,
          and rapid response coordination — all in one platform.
        </p>

        <div className="hero-buttons">
          <a href="/emergency" className="btn-primary">
            🚨 Check Emergency
          </a>

          <a href="/hospitals" className="btn-secondary">
            🏥 Find Nearby Hospitals
          </a>
        </div>
      </div>
    </section>
  );
}

