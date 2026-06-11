
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Emergency from "./pages/Emergency";
import EmergencyChatbot from "./pages/EmergencyChatbot";
import Hospitals from "./pages/Hospitals";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AppointmentBooking from "./components/AppointmentBooking";
import SEO from "./components/SEO";
import { isTokenValid, getUserRole } from "./utils/authUtils";
import "./index.css";

const ProtectedRoute = ({ children }) => {
  if (!isTokenValid()) {
    return <Navigate to="/login" />;
  }

  return children;
};

const DoctorProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const userRole = getUserRole();
  
  // Check if user is authenticated as doctor
  if (!token || !isTokenValid() || userRole !== 'doctor') {
    return <Navigate to="/login" />;
  }
  
  return children;
};

function App() {
  return (
    <Router>
      <SEO />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/emergency" element={<Emergency />} />
        <Route path="/emergency-chatbot" element={<EmergencyChatbot />} />
        <Route path="/hospitals" element={<Hospitals />} />
        <Route path="/book-appointment" element={<AppointmentBooking />} />
        <Route path="/login" element={<Login />} />

        {/* Protected Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/doctor-dashboard" 
          element={
            <DoctorProtectedRoute>
              <DoctorDashboard />
            </DoctorProtectedRoute>
          } 
        />
        <Route
          path="/admin-dashboard"
          element={
            <DoctorProtectedRoute>
              <AdminDashboard />
            </DoctorProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;




