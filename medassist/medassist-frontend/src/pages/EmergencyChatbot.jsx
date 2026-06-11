import Chatbot from "../components/Chatbot";
import "./Emergency.css";

export default function EmergencyChatbot() {
  return (
    <div className="emergency-page">
      <div className="emergency-overlay"></div>
      
      <div className="emergency-card">
        <div className="emergency-left">
          <h1>🤖 AI Medical Assistant</h1>
          <p>
            Our intelligent chatbot will guide you through a comprehensive symptom assessment.
            Get personalized medical advice and urgency evaluation through natural conversation.
          </p>
          
          <div className="symptom-indicators">
            <div className="indicator">
              <div className="indicator-label">Conversational AI</div>
              <div className="indicator-value">💬</div>
            </div>
            <div className="indicator">
              <div className="indicator-label">Smart Questions</div>
              <div className="indicator-value">🧠</div>
            </div>
            <div className="indicator">
              <div className="indicator-label">24/7 Available</div>
              <div className="indicator-value">🕐</div>
            </div>
          </div>
        </div>

        <div className="emergency-right">
          <div className="chatbot-wrapper">
            <Chatbot />
          </div>
        </div>
      </div>
    </div>
  );
}
