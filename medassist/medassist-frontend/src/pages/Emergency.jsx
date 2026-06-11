import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Emergency.css";

export default function Emergency() {
  const [symptoms, setSymptoms] = useState("");
  const [painLevel, setPainLevel] = useState(5);
  const [age, setAge] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showResult, setShowResult] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!symptoms.trim() || !age) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");
    setShowResult(false);

    try {
      const response = await fetch("http://localhost:5000/api/emergency", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          symptoms: symptoms.trim(),
          painLevel,
          age: Number(age),
        }),
      });

      if (!response.ok) {
        throw new Error("Server Error");
      }

      const data = await response.json();
      setResult(data.urgency);
      setShowResult(true);

    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getResultColor = () => {
    if (result === "Emergency") return "#e74c3c";
    if (result === "Moderate") return "#f39c12";
    if (result === "Mild") return "#27ae60";
    return "#6c757d";
  };

  const getResultIcon = () => {
    if (result === "Emergency") return "🚨";
    if (result === "Moderate") return "⚠️";
    if (result === "Mild") return "✅";
    return "📋";
  };

  const getPainLevelColor = () => {
    if (painLevel <= 3) return "#27ae60";
    if (painLevel <= 7) return "#f39c12";
    return "#e74c3c";
  };

  const getPainLevelText = () => {
    if (painLevel <= 3) return "Mild";
    if (painLevel <= 7) return "Moderate";
    return "Severe";
  };

  return (
    <div className="emergency-page">
      <div className="emergency-overlay"></div>

      <div className="emergency-card">
        <div className="emergency-left">
          <h1>🚑 AI Emergency Detection</h1>
          <p>
            Describe your symptoms and let our intelligent system evaluate
            the urgency level instantly with advanced AI analysis.
          </p>
          
          <div className="symptom-indicators">
            <div className="indicator">
              <div className="indicator-label">Quick Analysis</div>
              <div className="indicator-value">⚡</div>
            </div>
            <div className="indicator">
              <div className="indicator-label">AI Powered</div>
              <div className="indicator-value">🤖</div>
            </div>
            <div className="indicator">
              <div className="indicator-label">24/7 Available</div>
              <div className="indicator-value">🕐</div>
            </div>
          </div>
        </div>

        <div className="emergency-right">
          <div className="emergency-actions">
            <button className="chatbot-btn" onClick={() => navigate("/emergency-chatbot", { replace: true })}>
                💬 Chat with AI Assistant
              </button>
              <button className="emergency-btn" onClick={handleSubmit}>
                🚑 Quick Assessment
              </button>
          </div>
          <form className="emergency-form">
            <div className="form-group">
              <label htmlFor="symptoms">Describe Your Symptoms</label>
              <textarea
                id="symptoms"
                placeholder="Please describe your symptoms in detail (e.g., headache, fever, chest pain, dizziness...)"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                required
                minLength={10}
              />
            </div>

            <div className="form-group">
              <label htmlFor="pain">Pain Level: {painLevel}/10</label>
              <div className="pain-scale">
                <span className="pain-level">Mild</span>
                <input
                  id="pain"
                  type="range"
                  min="1"
                  max="10"
                  value={painLevel}
                  onChange={(e) => setPainLevel(Number(e.target.value))}
                />
                <span className="pain-level">Severe</span>
              </div>
              <div className="pain-value" style={{ color: getPainLevelColor() }}>
                Level {painLevel} - {getPainLevelText()}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="age">Age</label>
              <input
                id="age"
                type="number"
                placeholder="Enter your age"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                required
                min={1}
                max={120}
              />
            </div>

            <button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Analyzing with AI...
                </>
              ) : (
                <>
                  🤖 Analyze Symptoms
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}

          {showResult && result && (
            <div
              className="result-box"
              style={{ backgroundColor: getResultColor() }}
            >
              <div className="result-icon">{getResultIcon()}</div>
              <div className="result-title">Emergency Assessment Complete</div>
              <div className="result-level">Urgency Level: {result}</div>
              <div className="result-advice">
                {result === "Emergency" && "Please seek immediate medical attention or call emergency services."}
                {result === "Moderate" && "Please consult a healthcare provider within 24 hours."}
                {result === "Mild" && "Monitor your symptoms and consult a healthcare provider if they persist."}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}





