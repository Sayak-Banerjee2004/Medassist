import { useState, useRef, useEffect } from "react";
import "./Chatbot.css";

export default function Chatbot() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "👋 Hello! I'm your AI medical assistant. I'll help you assess your symptoms and determine the urgency level. Let's start with your main symptoms. What are you experiencing?",
      sender: "bot",
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [currentStep, setCurrentStep] = useState("symptoms");
  const [patientData, setPatientData] = useState({
    symptoms: "",
    painLevel: 5,
    age: "",
    duration: "",
    additionalSymptoms: "",
    medicalHistory: "",
    medications: "",
    allergies: ""
  });
  const [urgencyLevel, setUrgencyLevel] = useState(null);
  const [isComplete, setIsComplete] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateBotResponse = (userMessage, step, data) => {
    const responses = {
      symptoms: [
        "I understand you're experiencing " + userMessage + ". How would you rate your pain level on a scale of 1-10?",
        "Thank you for sharing that. On a scale of 1 (mild) to 10 (severe), how would you rate your pain or discomfort?",
        "I've noted your symptoms. Could you tell me your pain level from 1 to 10?"
      ],
      pain: [
        `Got it. Your pain level is ${userMessage}/10. How long have you been experiencing these symptoms? (e.g., hours, days, weeks)`,
        `Thank you. Pain level ${userMessage}/10 noted. When did these symptoms first start?`,
        `I understand the pain is ${userMessage}/10. How long have you had these symptoms?`
      ],
      duration: [
        `I see you've had symptoms for ${userMessage}. Are you experiencing any other symptoms besides what you initially mentioned?`,
        `Noted - ${userMessage} duration. Are there any additional symptoms I should know about?`,
        `Thank you. Any other symptoms you're experiencing?`
      ],
      additional: [
        "Got it. Do you have any existing medical conditions or chronic illnesses?",
        "I understand. Do you have any pre-existing medical conditions?",
        "Noted. Any medical history I should be aware of?"
      ],
      medical: [
        "Thank you for sharing that. Are you currently taking any medications?",
        "I've noted your medical history. Are you on any current medications?",
        "Understood. Are you taking any medications right now?"
      ],
      medications: [
        "Got it. Do you have any known allergies to medications or other substances?",
        "Noted. Any allergies I should be aware of?",
        "Thank you. Do you have any allergies?"
      ],
      age: [
        "Thank you for providing that information. Let me analyze your symptoms and provide an urgency assessment.",
        "I have all the information I need. Let me assess your situation now.",
        "Based on what you've told me, I'll now determine the urgency level."
      ]
    };

    const stepResponses = responses[step];
    return stepResponses[Math.floor(Math.random() * stepResponses.length)];
  };

  const getNextStep = (currentStep) => {
    const stepFlow = {
      symptoms: "pain",
      pain: "duration", 
      duration: "additional",
      additional: "medical",
      medical: "medications",
      medications: "age",
      age: "complete"
    };
    return stepFlow[currentStep];
  };

  const calculateUrgency = (data) => {
    let urgencyScore = 0;
    
    // Pain level scoring (0-30 points)
    urgencyScore += (data.painLevel / 10) * 30;
    
    // Duration scoring (0-20 points)
    if (data.duration.includes("hour") || data.duration.includes("hr")) {
      urgencyScore += 20;
    } else if (data.duration.includes("day")) {
      urgencyScore += 15;
    } else if (data.duration.includes("week")) {
      urgencyScore += 10;
    }
    
    // Additional symptoms (0-15 points)
    if (data.additionalSymptoms && data.additionalSymptoms.length > 10) {
      urgencyScore += 15;
    } else if (data.additionalSymptoms && data.additionalSymptoms.length > 5) {
      urgencyScore += 10;
    } else if (data.additionalSymptoms && data.additionalSymptoms.length > 0) {
      urgencyScore += 5;
    }
    
    // Age factor (0-15 points)
    const age = parseInt(data.age);
    if (age >= 65) {
      urgencyScore += 15;
    } else if (age >= 50) {
      urgencyScore += 10;
    } else if (age <= 12) {
      urgencyScore += 12;
    }
    
    // Medical history (0-10 points)
    if (data.medicalHistory && data.medicalHistory.length > 10) {
      urgencyScore += 10;
    } else if (data.medicalHistory && data.medicalHistory.length > 5) {
      urgencyScore += 5;
    }
    
    // Medications (0-10 points)
    if (data.medications && data.medications.length > 10) {
      urgencyScore += 10;
    } else if (data.medications && data.medications.length > 5) {
      urgencyScore += 5;
    }
    
    // Determine urgency level
    if (urgencyScore >= 70) {
      return "Emergency";
    } else if (urgencyScore >= 40) {
      return "Moderate";
    } else {
      return "Mild";
    }
  };

  const generateFinalAssessment = (urgency, data) => {
    const assessments = {
      Emergency: [
        "🚨 **EMERGENCY** - Based on your symptoms, this requires immediate medical attention. Please go to the nearest emergency room or call emergency services right away.",
        "⚠️ **HIGH URGENCY** - Your symptoms indicate an emergency situation. Seek immediate medical care at the nearest hospital.",
        "🆘 **CRITICAL** - This requires emergency medical attention. Please call emergency services or go to the nearest emergency department immediately."
      ],
      Moderate: [
        "⚠️ **MODERATE URGENCY** - Your symptoms should be evaluated by a healthcare provider within 24 hours. Consider visiting an urgent care clinic or scheduling a doctor's appointment.",
        "🏥 **MODERATE** - Medical attention is recommended within the next day. Contact your healthcare provider or visit an urgent care center.",
        "📋 **MODERATE** - You should see a healthcare provider soon. Schedule an appointment or visit urgent care within 24 hours."
      ],
      Mild: [
        "✅ **MILD** - Your symptoms appear to be mild. Monitor them closely and contact a healthcare provider if they worsen or don't improve within a few days.",
        "🏠 **LOW URGENCY** - Your symptoms seem mild. Rest at home and monitor. Contact a doctor if symptoms persist or worsen.",
        "📊 **MILD** - These symptoms are likely not urgent. Monitor your condition and seek medical advice if needed."
      ]
    };
    
    const levelAssessments = assessments[urgency];
    return levelAssessments[Math.floor(Math.random() * levelAssessments.length)];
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
        updatedData.symptoms = inputMessage;
        break;
      case "pain":
        const painLevel = Math.min(10, Math.max(1, parseInt(inputMessage) || 5));
        updatedData.painLevel = painLevel;
        break;
      case "duration":
        updatedData.duration = inputMessage;
        break;
      case "additional":
        updatedData.additionalSymptoms = inputMessage;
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
    }

    setPatientData(updatedData);

    // Generate bot response
    let botResponse;
    const nextStep = getNextStep(currentStep);

    if (nextStep === "complete") {
      // Calculate urgency and provide final assessment
      const urgency = calculateUrgency(updatedData);
      setUrgencyLevel(urgency);
      setIsComplete(true);
      
      botResponse = {
        id: messages.length + 2,
        text: generateFinalAssessment(urgency, updatedData),
        sender: "bot",
        timestamp: new Date(),
        isFinal: true,
        urgency: urgency
      };
    } else {
      botResponse = {
        id: messages.length + 2,
        text: generateBotResponse(inputMessage, currentStep, updatedData),
        sender: "bot",
        timestamp: new Date()
      };
      setCurrentStep(nextStep);
    }

    setMessages(prev => [...prev, botResponse]);
    setIsTyping(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: 1,
        text: "👋 Hello! I'm your AI medical assistant. I'll help you assess your symptoms and determine the urgency level. Let's start with your main symptoms. What are you experiencing?",
        sender: "bot",
        timestamp: new Date()
      }
    ]);
    setPatientData({
      symptoms: "",
      painLevel: 5,
      age: "",
      duration: "",
      additionalSymptoms: "",
      medicalHistory: "",
      medications: "",
      allergies: ""
    });
    setCurrentStep("symptoms");
    setUrgencyLevel(null);
    setIsComplete(false);
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case "Emergency": return "#e74c3c";
      case "Moderate": return "#f39c12";
      case "Mild": return "#27ae60";
      default: return "#6c757d";
    }
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <div className="header-content">
          <div className="bot-avatar">🤖</div>
          <div className="bot-info">
            <h3>AI Medical Assistant</h3>
            <p className="status">Online • Ready to help</p>
          </div>
        </div>
        <button className="reset-btn" onClick={resetChat}>
          🔄 New Assessment
        </button>
      </div>

      <div className="chatbot-messages">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`message ${message.sender} ${message.isFinal ? 'final-assessment' : ''}`}
            style={message.isFinal ? { backgroundColor: getUrgencyColor(message.urgency) } : {}}
          >
            <div className="message-content">
              {message.isFinal && (
                <div className="urgency-badge">
                  {message.urgency === "Emergency" && "🚨"}
                  {message.urgency === "Moderate" && "⚠️"}
                  {message.urgency === "Mild" && "✅"}
                </div>
              )}
              <p>{message.text}</p>
            </div>
            <div className="message-time">
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="message bot typing">
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {!isComplete && (
        <div className="chatbot-input">
          <div className="input-container">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              rows={1}
              disabled={isTyping}
            />
            <button
              onClick={sendMessage}
              disabled={!inputMessage.trim() || isTyping}
              className="send-btn"
            >
              {isTyping ? "..." : "➤"}
            </button>
          </div>
          <div className="input-hint">
            {currentStep === "symptoms" && "💡 Describe your main symptoms"}
            {currentStep === "pain" && "💡 Rate your pain from 1-10"}
            {currentStep === "duration" && "💡 How long have you had these symptoms?"}
            {currentStep === "additional" && "💡 Any other symptoms?"}
            {currentStep === "medical" && "💡 Any medical conditions?"}
            {currentStep === "medications" && "💡 Current medications?"}
            {currentStep === "age" && "💡 Your age"}
          </div>
        </div>
      )}

      {isComplete && (
        <div className="chatbot-actions">
          <button className="action-btn primary" onClick={resetChat}>
            🔄 Start New Assessment
          </button>
          <button className="action-btn secondary">
            📋 Save Assessment
          </button>
          <button className="action-btn secondary">
            📞 Contact Emergency
          </button>
        </div>
      )}
    </div>
  );
}
