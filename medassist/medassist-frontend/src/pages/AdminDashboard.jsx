import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAuthHeaders, removeToken } from "../utils/authUtils";
import "./Dashboard.css";

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/admin/analytics", {
        headers: getAuthHeaders(),
      });

      if (response.status === 401) {
        removeToken();
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch analytics");
      }

      const data = await response.json();
      setAnalytics(data);
    } catch (error) {
      console.error("Error loading analytics:", error);
      setError("Failed to load admin analytics.");
    }
  };

  const totals = analytics?.totals || {};

  return (
    <div className="dashboard-wrapper">
      <div className="sidebar">
        <h2>Admin</h2>
        <ul>
          <li className="active">Analytics</li>
          <li onClick={() => navigate("/doctor-dashboard")}>Doctor Portal</li>
          <li onClick={() => navigate("/")}>Home</li>
        </ul>
      </div>

      <div className="dashboard-main">
        <div className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <button className="logout-btn" onClick={() => navigate("/doctor-dashboard")}>
            Back
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="stats-grid">
          <div className="stat-card confirmed">
            <h3>{totals.totalBookings || 0}</h3>
            <p>Total Bookings</p>
          </div>
          <div className="stat-card completed">
            <h3>{totals.revenue || 0}</h3>
            <p>Revenue</p>
          </div>
          <div className="stat-card pending">
            <h3>{totals.activeDoctors || 0}</h3>
            <p>Active Doctors</p>
          </div>
          <div className="stat-card cancelled">
            <h3>{totals.cancellationRate || 0}%</h3>
            <p>Cancellation Rate</p>
          </div>
        </div>

        <div className="table-card">
          <h3>Doctor Utilization</h3>
          {!analytics ? (
            <p className="no-data">Loading analytics...</p>
          ) : analytics.topDoctors.length === 0 ? (
            <p className="no-data">No appointment data yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Specialization</th>
                  <th>Total</th>
                  <th>Completed</th>
                  <th>Cancelled</th>
                </tr>
              </thead>
              <tbody>
                {analytics.topDoctors.map((doctor) => (
                  <tr key={doctor._id}>
                    <td>{doctor.doctorName}</td>
                    <td>{doctor.specialization}</td>
                    <td>{doctor.totalAppointments}</td>
                    <td>{doctor.completedAppointments}</td>
                    <td>{doctor.cancelledAppointments}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
