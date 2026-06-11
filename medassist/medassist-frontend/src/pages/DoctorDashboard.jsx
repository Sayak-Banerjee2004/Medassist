import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getAuthHeaders, removeToken, isTokenValid } from "../utils/authUtils";
import "./Dashboard.css";

export default function DoctorDashboard() {
  const [activeTab, setActiveTab] = useState("appointments");
  const [appointments, setAppointments] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [stats, setStats] = useState({
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [historyEmail, setHistoryEmail] = useState("");
  const [patientHistory, setPatientHistory] = useState(null);

  const navigate = useNavigate();
  const doctorId = localStorage.getItem("doctorId");

  useEffect(() => {
    // Check if user is authenticated and is doctor
    const token = localStorage.getItem("token");
    const userRole = localStorage.getItem("userRole");
    
    if (!token || userRole !== "doctor") {
      navigate("/login");
      return;
    }

    if (doctorId) {
      fetchAppointments();
      fetchSchedules();
    }
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `http://localhost:5000/api/appointments/doctor/${doctorId}`,
        {
          headers: getAuthHeaders()
        }
      );

      if (response.status === 401) {
        removeToken();
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch appointments");
      }

      const data = await response.json();
      setAppointments(data.appointments || []);

      // Calculate stats
      const newStats = {
        pending: 0,
        confirmed: 0,
        completed: 0,
        cancelled: 0
      };
      data.appointments?.forEach((apt) => {
        if (newStats[apt.status] !== undefined) {
          newStats[apt.status]++;
        }
      });
      setStats(newStats);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      setError("Failed to load appointments. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchSchedules = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/availability/${doctorId}`,
        {
          headers: getAuthHeaders()
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSchedules(data.availability || []);
      }
    } catch (error) {
      console.error("Error fetching schedules:", error);
    }
  };

  const approveAppointment = async (appointmentId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/appointments/${appointmentId}/approve`,
        {
          method: "PATCH",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            meetingLink: "https://meet.zoom.us/j/your-meeting-id"
          })
        }
      );

      if (response.ok) {
        setSuccessMessage("Appointment approved successfully!");
        fetchAppointments();
        setTimeout(() => setSuccessMessage(""), 3000);
      }
    } catch (error) {
      console.error("Error approving appointment:", error);
      setError("Failed to approve appointment");
    }
  };

  const completeAppointment = async (appointmentId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/appointments/${appointmentId}/complete`,
        {
          method: "PATCH",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            doctorNotes: "Appointment completed successfully"
          })
        }
      );

      if (response.ok) {
        setSuccessMessage("Appointment marked as completed!");
        fetchAppointments();
        setTimeout(() => setSuccessMessage(""), 3000);
      }
    } catch (error) {
      console.error("Error completing appointment:", error);
      setError("Failed to complete appointment");
    }
  };

  const cancelAppointment = async (appointmentId, reason) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/appointments/${appointmentId}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            cancelledBy: "doctor",
            reason: reason || "Doctor cancelled"
          })
        }
      );

      if (response.ok) {
        setSuccessMessage("Appointment cancelled successfully!");
        fetchAppointments();
        setTimeout(() => setSuccessMessage(""), 3000);
      }
    } catch (error) {
      console.error("Error cancelling appointment:", error);
      setError("Failed to cancel appointment");
    }
  };

  const handleLogout = () => {
    removeToken();
    navigate("/login");
  };

  const fetchPatientHistory = async () => {
    if (!historyEmail.trim()) {
      setError("Enter a patient email to view history");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `http://localhost:5000/api/patient-history/${encodeURIComponent(historyEmail.trim())}`,
        {
          headers: getAuthHeaders()
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch patient history");
      }

      const data = await response.json();
      setPatientHistory(data);
    } catch (error) {
      console.error("Error fetching patient history:", error);
      setError("Failed to load patient history");
    } finally {
      setLoading(false);
    }
  };

  const getDayName = (dayOfWeek) => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return days[dayOfWeek];
  };

  return (
    <div className="dashboard-wrapper">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>🩺 Doctor Portal</h2>
        <ul>
          <li
            className={activeTab === "appointments" ? "active" : ""}
            onClick={() => setActiveTab("appointments")}
          >
            📋 Appointments
          </li>
          <li
            className={activeTab === "schedule" ? "active" : ""}
            onClick={() => setActiveTab("schedule")}
          >
            📅 My Schedule
          </li>
          <li
            className={activeTab === "history" ? "active" : ""}
            onClick={() => setActiveTab("history")}
          >
            Patient History
          </li>
          <li onClick={() => navigate("/admin-dashboard")}>Admin Analytics</li>
          <li onClick={() => navigate("/")}>🏠 Home</li>
          <li onClick={handleLogout} style={{ marginTop: "20px" }}>
            🚪 Logout
          </li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="dashboard-main">
        {/* Header */}
        <div className="dashboard-header">
          <h1>
            {activeTab === "appointments"
              ? "📋 Appointment Management"
              : activeTab === "history"
              ? "Patient Medical History"
              : "📅 Schedule Management"}
          </h1>
          <div className="header-actions">
            <button
              className="new-case-btn"
              onClick={() => navigate("/doctor-schedule")}
            >
              + Manage Schedule
            </button>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="success-message">
            ✅ {successMessage}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        {/* Stats Cards */}
        {activeTab === "appointments" && (
          <div className="stats-grid">
            <div className="stat-card pending">
              <h3>{stats.pending}</h3>
              <p>Pending</p>
            </div>
            <div className="stat-card confirmed">
              <h3>{stats.confirmed}</h3>
              <p>Confirmed</p>
            </div>
            <div className="stat-card completed">
              <h3>{stats.completed}</h3>
              <p>Completed</p>
            </div>
            <div className="stat-card cancelled">
              <h3>{stats.cancelled}</h3>
              <p>Cancelled</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading data...</p>
          </div>
        )}

        {/* Appointments Tab */}
        {activeTab === "appointments" && (
          <div className="table-card">
            <h3>All Appointments</h3>
            {appointments.length === 0 ? (
              <p className="no-data">No appointments yet.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Patient Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Date & Time</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((apt) => (
                    <tr key={apt._id}>
                      <td>{apt.patientName}</td>
                      <td>{apt.patientEmail}</td>
                      <td>{apt.patientPhone}</td>
                      <td>
                        {new Date(apt.appointmentDate).toLocaleDateString()} at{" "}
                        {apt.timeSlot?.startTime}
                      </td>
                      <td>{apt.reason || "—"}</td>
                      <td>
                        <span className={`badge status-${apt.status}`}>
                          {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                        </span>
                      </td>
                      <td className="actions-cell">
                        {apt.status === "pending" && (
                          <>
                            <button
                              className="approve-btn"
                              onClick={() => approveAppointment(apt._id)}
                            >
                              Approve
                            </button>
                            <button
                              className="cancel-btn"
                              onClick={() => cancelAppointment(apt._id, "Doctor rejected")}
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {apt.status === "confirmed" && (
                          <button
                            className="complete-btn"
                            onClick={() => completeAppointment(apt._id)}
                          >
                            Complete
                          </button>
                        )}
                        {apt.status === "completed" && <span className="completed-text">✓ Done</span>}
                        {apt.status === "cancelled" && <span className="cancelled-text">✗ Cancelled</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Schedule Tab */}
        {activeTab === "schedule" && (
          <div className="table-card">
            <h3>Your Weekly Schedule</h3>
            {schedules.length === 0 ? (
              <div className="no-data">
                <p>No schedule set yet.</p>
                <button
                  className="new-case-btn"
                  onClick={() => navigate("/doctor-schedule")}
                >
                  Set Up Your Schedule
                </button>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Start Time</th>
                    <th>End Time</th>
                    <th>Slot Duration</th>
                    <th>Max Appointments</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {schedules.map((schedule) => (
                    <tr key={schedule._id}>
                      <td>{getDayName(schedule.dayOfWeek)}</td>
                      <td>{schedule.startTime}</td>
                      <td>{schedule.endTime}</td>
                      <td>{schedule.slotDuration} mins</td>
                      <td>{schedule.maxAppointmentsPerDay}</td>
                      <td>
                        <span className={`badge ${schedule.isActive ? "active" : "inactive"}`}>
                          {schedule.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === "history" && (
          <div className="table-card">
            <h3>Patient Medical History</h3>
            <div className="filters">
              <input
                type="email"
                value={historyEmail}
                onChange={(e) => setHistoryEmail(e.target.value)}
                placeholder="patient@example.com"
              />
              <button className="new-case-btn" onClick={fetchPatientHistory}>
                Search History
              </button>
            </div>

            {!patientHistory ? (
              <p className="no-data">Search by patient email to view appointments and visit notes.</p>
            ) : patientHistory.appointments.length === 0 ? (
              <p className="no-data">No appointment history found.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Doctor</th>
                    <th>Status</th>
                    <th>Reason</th>
                    <th>Doctor Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {patientHistory.appointments.map((appointment) => (
                    <tr key={appointment._id}>
                      <td>{new Date(appointment.appointmentDate).toLocaleDateString()}</td>
                      <td>
                        {appointment.doctorId
                          ? `${appointment.doctorId.firstName} ${appointment.doctorId.lastName}`
                          : "Not assigned"}
                      </td>
                      <td>{appointment.status}</td>
                      <td>{appointment.reason || "-"}</td>
                      <td>{appointment.doctorNotes || appointment.notes || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
