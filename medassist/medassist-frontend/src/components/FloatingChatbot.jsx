import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./FloatingChatbot.css";

export default function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "👋 Hello! I'm your AI medical assistant. I can help you with various medical concerns and consultations.",
      sender: "bot",
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [currentStep, setCurrentStep] = useState("greeting");
  const [patientData, setPatientData] = useState({
    chiefComplaint: "",
    symptoms: "",
    painLevel: 5,
    age: "",
    duration: "",
    additionalSymptoms: "",
    medicalHistory: "",
    medications: "",
    allergies: "",
    consultationType: "general"
  });
  const [urgencyLevel, setUrgencyLevel] = useState(null);
  const [isComplete, setIsComplete] = useState(false);
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  // General responses
  const generalResponses = {
    greeting: [
      "Hello! I'm here to help you with your medical concerns.",
      "Thank you for providing that information. Let me assess your situation now.",
      "I understand. Do you have any specific questions about your health?"
    ],
    symptoms: [
      "Thank you for sharing that. On a scale of 1 (mild) to 10 (severe), how would you rate your pain or discomfort?",
      "I've noted your symptoms. Could you tell me your pain level from 1 to 10?"
    ],
    pain: [
      "Thank you. How long have you been experiencing these symptoms?",
      "I understand. When did these symptoms first start?"
    ],
    farewell: [
      "Thank you for using our AI medical assistant. Take care and stay healthy!",
      "Your consultation has been saved. Feel free to reach out if you need further assistance."
    ],
    error: [
      "I apologize, but I'm having trouble understanding. Could you please rephrase your concern?",
      "I'm still learning. Could you provide more details?",
      "I didn't catch that. Could you try again with different wording?"
    ]
  };

  const calculateUrgency = (data) => {
    // Simple urgency calculation
    if (data.painLevel >= 8) return "critical";
    if (data.painLevel >= 5) return "high";
    return "mild";
  };

  const getRandomResponse = (category) => {
    const responses = generalResponses[category] || generalResponses.error;
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const getNextStep = (step) => {
    const steps = ["greeting", "symptoms", "pain", "duration", "medical", "medications", "age"];
    const currentIndex = steps.indexOf(step);
    return currentIndex < steps.length - 1 ? steps[currentIndex + 1] : "complete";
  };

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      text: inputMessage,
      sender: "user",
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsTyping(true);

    // Simulate bot thinking time
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

    // Update patient data based on current step
    let updatedData = { ...patientData };
    switch (currentStep) {
      case "symptoms":
        updatedData.chiefComplaint = inputMessage;
        break;
      case "pain":
        const painLevel = Math.min(10, Math.max(1, parseInt(inputMessage) || 5));
        updatedData.painLevel = painLevel;
        break;
      case "duration":
        updatedData.duration = inputMessage;
        break;
      case "medical":
        updatedData.medicalHistory = inputMessage;
        break;
      case "medications":
        updatedData.medications = inputMessage;
        break;
      case "age":
        updatedData.age = inputMessage;
        break;
      default:
        break;
    }
    
    setPatientData(updatedData);

    // Generate bot response based on current step
    let responseText = "";
    if (currentStep === "greeting") {
      responseText = "Thank you! Could you please describe what brings you here today?";
    } else if (currentStep === "symptoms") {
      responseText = getRandomResponse("symptoms");
    } else if (currentStep === "pain") {
      responseText = getRandomResponse("pain");
    } else if (currentStep === "duration") {
      responseText = "Thank you for that information. Do you have any existing medical conditions I should know about?";
    } else if (currentStep === "medical") {
      responseText = "Understood. Are you currently taking any medications?";
    } else if (currentStep === "medications") {
      responseText = "Thank you. Based on the information you've provided, let me analyze the urgency level.";
    } else if (currentStep === "age") {
      const urgency = calculateUrgency(updatedData);
      setUrgencyLevel(urgency);
      setIsComplete(true);
      responseText = `Assessment Complete! Urgency Level: ${urgency.toUpperCase()}. Please consult with a healthcare professional.`;
    } else {
      responseText = getRandomResponse("error");
    }

    const botResponse = {
      id: messages.length + 2,
      text: responseText,
      sender: "bot",
      timestamp: new Date()
    };

    setMessages(prev => [...prev, botResponse]);
    
    // Move to next step
    const nextStep = getNextStep(currentStep);
    setCurrentStep(nextStep);
    setIsTyping(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* Floating Chatbot Icon */}
      <div
        className={`floating-chatbot ${isHovered ? 'hovered' : ''}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => navigate("/emergency-chatbot")}
      >
        <div className="chatbot-icon">
          <span className="bot-emoji">🤖</span>
          <div className="pulse-ring delay-1"></div>
          <div className="pulse-ring delay-2"></div>
        </div>
        
        {/* Tooltip */}
        <div className="chatbot-tooltip">
          <div className="tooltip-content">
            <h4>AI Medical Assistant</h4>
            <p>Get instant medical guidance</p>
            <span className="tooltip-arrow"></span>
          </div>
        </div>
        
        {/* Notification Badge */}
        <div className="notification-badge">
          <span>24/7</span>
        </div>
      </div>

      {/* Quick Preview Modal */}
      {isOpen && (
        <div className="chatbot-preview">
          <div className="preview-header">
            <div className="preview-title">
              <span className="mini-bot">🤖</span>
              <h3>AI Medical Assistant</h3>
            </div>
            <button 
              className="close-preview"
              onClick={() => setIsOpen(false)}
            >
              ✕
            </button>
          </div>
          
          <div className="preview-content">
            <p>👋 Hello! I'm your AI medical assistant. I can help you with various medical concerns and consultations.</p>
            <ul>
              <li>Assess symptoms and urgency</li>
              <li>Answer health questions</li>
              <li>Available 24/7</li>
              <li>Provide medical guidance</li>
            </ul>
          </div>
          
          <div className="preview-actions">
            <button 
              className="start-chat-btn"
              onClick={() => navigate("/emergency-chatbot")}
            >
              💬 Start Chat
            </button>
            <button 
              className="dismiss-btn"
              onClick={() => setIsOpen(false)}
            >
              Maybe Later
            </button>
            <button 
              className="action-btn secondary"
            >
              📞 Save Assessment
            </button>
            <button 
              className="action-btn secondary"
            >
              📞 Contact Emergency
            </button>
          </div>
        </div>
      )}

      {/* Overlay */}
      {isOpen && (
        <div 
          className="chatbot-overlay"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
