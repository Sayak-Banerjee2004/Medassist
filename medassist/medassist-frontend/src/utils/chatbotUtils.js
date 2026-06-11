/**
 * Chatbot Utility Functions
 * Provides helper functions for medical assessment and response generation
 */

// Message templates organized by conversation step
export const MESSAGE_TEMPLATES = {
  symptoms: [
    "I understand you're experiencing symptoms. How would you rate your pain level on a scale of 1-10?",
    "Thank you for sharing that. On a scale of 1 (mild) to 10 (severe), how would you rate your pain or discomfort?",
    "I've noted your symptoms. Could you tell me your pain level from 1 to 10?"
  ],
  pain: [
    (level) => `Got it. Your pain level is ${level}/10. How long have you been experiencing these symptoms? (e.g., hours, days, weeks)`,
    (level) => `Thank you. Pain level ${level}/10 noted. When did these symptoms first start?`,
    (level) => `I understand the pain is ${level}/10. How long have you had these symptoms?`
  ],
  duration: [
    (duration) => `I see you've had symptoms for ${duration}. Are you experiencing any other symptoms besides what you initially mentioned?`,
    (duration) => `Noted - ${duration} duration. Are there any additional symptoms I should know about?`,
    "Noted. Are there any other symptoms you're experiencing?"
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

/**
 * Get a random response from the message templates
 * @param {string} step - Current conversation step
 * @param {string|number} [param] - Optional parameter for dynamic responses
 * @returns {string} - Selected response
 */
export const getRandomResponse = (step, param = null) => {
  const responses = MESSAGE_TEMPLATES[step];
  if (!responses) return "I'm having trouble understanding. Could you please rephrase?";
  
  const selectedResponse = responses[Math.floor(Math.random() * responses.length)];
  
  // If response is a function, call it with the parameter
  if (typeof selectedResponse === "function") {
    return selectedResponse(param);
  }
  
  return selectedResponse;
};

/**
 * Calculate urgency level based on patient data
 * @param {Object} data - Patient health data
 * @returns {string} - Urgency level: "Emergency", "Moderate", or "Mild"
 */
export const calculateUrgency = (data) => {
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
  const age = parseInt(data.age) || 0;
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

/**
 * Get the next step in the conversation flow
 * @param {string} currentStep - Current step
 * @returns {string} - Next step
 */
export const getNextStep = (currentStep) => {
  const stepFlow = {
    symptoms: "pain",
    pain: "duration",
    duration: "additional",
    additional: "medical",
    medical: "medications",
    medications: "age",
    age: "complete"
  };
  return stepFlow[currentStep] || "complete";
};

/**
 * Format urgency assessment message
 * @param {string} level - Urgency level
 * @param {Object} data - Patient data
 * @returns {string} - Formatted assessment
 */
export const getAssessmentMessage = (level, data) => {
  const assessments = {
    Emergency: "🚨 EMERGENCY - Your symptoms require immediate medical attention. Please go to the nearest emergency room or call emergency services right away.",
    Moderate: "⚠️ MODERATE - Your symptoms should be evaluated by a healthcare provider within 24 hours. Visit an urgent care clinic or schedule a doctor's appointment.",
    Mild: "✅ MILD - Your symptoms appear to be mild. Monitor them closely and contact a healthcare provider if they worsen."
  };
  
  return assessments[level] || assessments.Mild;
};
