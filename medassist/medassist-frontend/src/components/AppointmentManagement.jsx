import { useState, useEffect } from "react";
import "./AppointmentManagement.css";

/**
 * AppointmentManagement Component
 * Allows doctors to view and manage their appointments
 * Features:
 * - View all appointments with filters
 * - Approve/confirm appointments
 * - Cancel appointments
 * - Add notes and meeting links
 * - Real-time status updates
 */

const STATUS_COLORS = {
  pending: "#FFD93D",
  confirmed: "#51CF66",
  completed: "#4ECDC4",
  cancelled: "#FF6B6B"
};

export default function AppointmentManagement() {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState({
    notes: "",
    meetingLink: ""
  });

  // Load appointments on mount
  useEffect(() => {
    loadAppointments();
  }, []);

  // Filter appointments
  useEffect(() => {
    if (statusFilter === "all") {
      setFilteredAppointments(appointments);
    } else {
      setFilteredAppointments(
        appointments.filter(apt => apt.status === statusFilter)
      );
    }
  }, [appointments, statusFilter]);

  const loadAppointments = async () => {
    try {
      setIsLoading(true);
      const doctorId = localStorage.getItem("doctorId");
      const token = localStorage.getItem("token");

      const response = await fetch(`/api/appointments/doctor/${doctorId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();
      setAppointments(data.appointments || []);
    } catch (error) {
      console.error("Error loading appointments:", error);
      setMessage("❌ Error loading appointments");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveAppointment = async (appointmentId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/appointments/${appointmentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status: "confirmed",
          notes: modalData.notes,
          meetingLink: modalData.meetingLink
        })
      });

      if (response.ok) {
        setMessage("✅ Appointment confirmed");
        setShowModal(false);
        loadAppointments();
      }
    } catch (error) {
      console.error("Error confirming appointment:", error);
      setMessage("❌ Error confirming appointment");
    }
  };

  const handleCancelAppointment = async (appointmentId, reason = "") => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/appointments/${appointmentId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          cancelledBy: "doctor",
          reason
        })
      });

      if (response.ok) {
        setMessage("✅ Appointment cancelled");
        loadAppointments();
      }
    } catch (error) {
      console.error("Error cancelling appointment:", error);
      setMessage("❌ Error cancelling appointment");
    }
  };

  const openModal = (appointment) => {
    setSelectedAppointment(appointment);
    setModalData({
      notes: appointment.notes || "",
      meetingLink: appointment.meetingLink || ""
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedAppointment(null);
  };

  const handleModalChange = (field, value) => {
    setModalData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="appointment-management" role="main">
      <div className="management-container">
        <h1>📋 Appointment Management</h1>

        {message && (
          <div className={`message ${message.includes("✅") ? "success" : "error"}`} role="status">
            {message}
          </div>
        )}

        {/* Filter Buttons */}
        <div className="filter-section" role="group" aria-label="Appointment status filters">
          <button
            className={`filter-btn ${statusFilter === "all" ? "active" : ""}`}
            onClick={() => setStatusFilter("all")}
          >
            All ({appointments.length})
          </button>
          <button
            className={`filter-btn ${statusFilter === "pending" ? "active" : ""}`}
            onClick={() => setStatusFilter("pending")}
          >
            Pending ({appointments.filter(a => a.status === "pending").length})
          </button>
          <button
            className={`filter-btn ${statusFilter === "confirmed" ? "active" : ""}`}
            onClick={() => setStatusFilter("confirmed")}
          >
            Confirmed ({appointments.filter(a => a.status === "confirmed").length})
          </button>
          <button
            className={`filter-btn ${statusFilter === "completed" ? "active" : ""}`}
            onClick={() => setStatusFilter("completed")}
          >
            Completed ({appointments.filter(a => a.status === "completed").length})
          </button>
          <button
            className={`filter-btn ${statusFilter === "cancelled" ? "active" : ""}`}
            onClick={() => setStatusFilter("cancelled")}
          >
            Cancelled ({appointments.filter(a => a.status === "cancelled").length})
          </button>
        </div>

        {/* Appointments List */}
        <div className="appointments-list">
          {isLoading ? (
            <p className="loading">Loading appointments...</p>
          ) : filteredAppointments.length === 0 ? (
            <p className="no-appointments">No appointments found</p>
          ) : (
            filteredAppointments.map(apt => (
              <div key={apt._id} className="appointment-card">
                <div className="appointment-header">
                  <h3>{apt.patientName}</h3>
                  <span
                    className="status-badge"
                    style={{ backgroundColor: STATUS_COLORS[apt.status] }}
                  >
                    {apt.status.toUpperCase()}
                  </span>
                </div>

                <div className="appointment-details">
                  <div className="detail-row">
                    <span className="label">📧 Email:</span>
                    <span>{apt.patientEmail}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">📱 Phone:</span>
                    <span>{apt.patientPhone}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">📅 Date & Time:</span>
                    <span>
                      {new Date(apt.appointmentDate).toLocaleDateString()} at{" "}
                      {apt.timeSlot.startTime}
                    </span>
                  </div>
                  {apt.reason && (
                    <div className="detail-row">
                      <span className="label">📝 Reason:</span>
                      <span>{apt.reason}</span>
                    </div>
                  )}
                  {apt.notes && (
                    <div className="detail-row">
                      <span className="label">✏️ Notes:</span>
                      <span>{apt.notes}</span>
                    </div>
                  )}
                  {apt.meetingLink && (
                    <div className="detail-row">
                      <span className="label">🔗 Meeting Link:</span>
                      <a href={apt.meetingLink} target="_blank" rel="noopener noreferrer">
                        {apt.meetingLink}
                      </a>
                    </div>
                  )}
                </div>

                <div className="appointment-actions">
                  {apt.status === "pending" && (
                    <>
                      <button
                        className="btn-approve"
                        onClick={() => openModal(apt)}
                      >
                        ✅ Approve
                      </button>
                      <button
                        className="btn-cancel"
                        onClick={() => handleCancelAppointment(apt._id, "Cancelled by doctor")}
                      >
                        ❌ Cancel
                      </button>
                    </>
                  )}
                  {apt.status === "confirmed" && (
                    <button className="btn-secondary">✓ Confirmed</button>
                  )}
                  {apt.status === "cancelled" && (
                    <p className="cancelled-info">
                      Cancelled {apt.cancelledBy === "doctor" ? "by doctor" : "by patient"}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal for Approving Appointment */}
      {showModal && selectedAppointment && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Approve Appointment</h2>
              <button className="close-btn" onClick={closeModal}>×</button>
            </div>

            <div className="modal-body">
              <div className="appointment-info">
                <p><strong>Patient:</strong> {selectedAppointment.patientName}</p>
                <p>
                  <strong>Date & Time:</strong>{" "}
                  {new Date(selectedAppointment.appointmentDate).toLocaleDateString()} at{" "}
                  {selectedAppointment.timeSlot.startTime}
                </p>
              </div>

              <div className="form-group">
                <label htmlFor="meetingLink">Meeting Link (optional)</label>
                <input
                  id="meetingLink"
                  type="url"
                  placeholder="https://meet.google.com/..."
                  value={modalData.meetingLink}
                  onChange={e => handleModalChange("meetingLink", e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="notes">Notes (optional)</label>
                <textarea
                  id="notes"
                  placeholder="Add any notes for the patient..."
                  value={modalData.notes}
                  onChange={e => handleModalChange("notes", e.target.value)}
                  rows="4"
                />
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModal}>
                Cancel
              </button>
              <button
                className="btn-confirm"
                onClick={() => handleApproveAppointment(selectedAppointment._id)}
              >
                ✅ Approve Appointment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
