/**
 * Component Constants and Configuration
 * Centralized configuration for reusable across components
 */

// Color scheme
export const COLORS = {
  primary: "#FF6B6B",
  secondary: "#4ECDC4",
  success: "#51CF66",
  warning: "#FFD93D",
  danger: "#FF6B6B",
  light: "#F7F9FC",
  dark: "#2C3E50",
  text: "#333333",
  border: "#E0E0E0"
};

// Spacing scale
export const SPACING = {
  xs: "0.25rem",
  sm: "0.5rem",
  md: "1rem",
  lg: "1.5rem",
  xl: "2rem",
  xxl: "3rem"
};

// Break points for responsive design
export const BREAKPOINTS = {
  mobile: "480px",
  tablet: "768px",
  desktop: "1024px",
  wide: "1440px"
};

// Animation durations
export const ANIMATIONS = {
  fast: "150ms",
  normal: "300ms",
  slow: "500ms",
  verySlow: "800ms"
};

// Navigation links configuration
export const NAV_LINKS = [
  { label: "Home", path: "/", icon: "🏠" },
  { label: "Emergency Check", path: "/emergency", icon: "🚨" },
  { label: "Hospitals", path: "/hospitals", icon: "🏥" },
  { label: "Dashboard", path: "/dashboard", icon: "📊" }
];

// Feature cards configuration
export const FEATURES = [
  {
    icon: "🤖",
    title: "AI Emergency Detection",
    description: "Advanced analysis of symptoms to determine urgency levels",
    stats: ["95% Accuracy", "3-Second Analysis"]
  },
  {
    icon: "🗺️",
    title: "Real-Time Hospital Locator",
    description: "Find nearest hospitals with live bed availability",
    stats: ["50K+ Hospitals", "Live Updates"]
  },
  {
    icon: "🚨",
    title: "Instant SOS Alert System",
    description: "One-tap alerts to emergency services and contacts",
    stats: ["1-Tap Activation", "GPS Precision"]
  },
  {
    icon: "💊",
    title: "Medication Management",
    description: "Smart reminders and drug interaction alerts",
    stats: ["Smart Reminders", "Interaction Check"]
  },
  {
    icon: "👥",
    title: "Family Care Coordination",
    description: "Share health updates with family and caregivers",
    stats: ["Secure Sharing", "Real-Time Updates"]
  },
  {
    icon: "📊",
    title: "Health Analytics Dashboard",
    description: "Comprehensive health insights and trend analysis",
    stats: ["Predictive Analytics", "Trend Analysis"]
  }
];

// Statistics for hero and stats sections
export const STATISTICS = [
  { number: "2M+", label: "Lives Protected", icon: "❤️" },
  { number: "50K+", label: "Hospitals Network", icon: "🏥" },
  { number: "24/7", label: "Emergency Support", icon: "⏰" }
];

// Local storage keys
export const STORAGE_KEYS = {
  authToken: "medassist_token",
  userRole: "medassist_role",
  patientData: "medassist_patient_data",
  chatHistory: "medassist_chat_history"
};

// API endpoints
export const API_ENDPOINTS = {
  auth: {
    login: "/api/auth/login",
    register: "/api/auth/register",
    logout: "/api/auth/logout"
  },
  emergency: {
    check: "/api/emergency/check",
    report: "/api/emergency/report"
  },
  medications: {
    list: "/api/medications",
    search: "/api/medications/search"
  },
  hospitals: {
    list: "/api/hospitals",
    nearby: "/api/hospitals/nearby"
  }
};

// Error messages
export const ERROR_MESSAGES = {
  networkError: "Network connection error. Please try again.",
  authError: "Authentication failed. Please login again.",
  validationError: "Please check your input and try again.",
  serverError: "Server error. Please try again later.",
  notFound: "The requested resource was not found."
};

// Success messages
export const SUCCESS_MESSAGES = {
  loginSuccess: "Successfully logged in!",
  saveSuccess: "Data saved successfully!",
  deleteSuccess: "Successfully deleted!",
  updateSuccess: "Successfully updated!"
};
