import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAuthHeaders, removeToken } from "../utils/authUtils";
import "./DoctorSchedule.css";

/**
 * DoctorSchedule Component
 * Allows doctors to set and manage their availability schedule
 * Features:
 * - Set availability for each day of the week
 * - Configure time slots and duration
 * - Manage maximum appointments per day
 * - Toggle availability status
 */

const DAYS_OF_WEEK = [
  { name: "Sunday", value: 0 },
  { name: "Monday", value: 1 },
  { name: "Tuesday", value: 2 },
  { name: "Wednesday", value: 3 },
  { name: "Thursday", value: 4 },
  { name: "Friday", value: 5 },
  { name: "Saturday", value: 6 }
];

const API_BASE = "http://localhost:5000";

export default function DoctorSchedule() {
  const [schedule, setSchedule] = useState({});
  const [selectedDay, setSelectedDay] = useState(1);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [slotDuration, setSlotDuration] = useState(30);
  const [maxAppointments, setMaxAppointments] = useState(10);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const navigate = useNavigate();
  const doctorId = localStorage.getItem("doctorId");

  // Load existing schedule on component mount
  useEffect(() => {
    if (!doctorId) {
      navigate("/login");
      return;
    }
    loadSchedule();
  }, [doctorId]);

  const loadSchedule = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE}/api/availability/${doctorId}`);

      if (response.status === 401) {
        removeToken();
        navigate("/login");
        return;
      }

      const data = await response.json();

      if (data.availability) {
        const scheduleByDay = {};
        data.availability.forEach(slot => {
          scheduleByDay[slot.dayOfWeek] = slot;
        });
        setSchedule(scheduleByDay);
      }
    } catch (error) {
      console.error("Error loading schedule:", error);
      showMessage("Failed to load schedule", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSchedule = async () => {
    // Validation
    if (!startTime || !endTime) {
      showMessage("Please fill in all time fields", "error");
      return;
    }

    if (startTime >= endTime) {
      showMessage("Start time must be before end time", "error");
      return;
    }

    try {
      setIsLoading(true);
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE}/api/availability`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          doctorId,
          dayOfWeek: selectedDay,
          startTime,
          endTime,
          slotDuration: parseInt(slotDuration),
          maxAppointmentsPerDay: parseInt(maxAppointments)
        })
      });

      if (response.status === 401) {
        removeToken();
        navigate("/login");
        return;
      }

      const data = await response.json();

      if (response.ok) {
        setSchedule(prev => ({
          ...prev,
          [selectedDay]: data.availability
        }));
        showMessage("Schedule saved successfully!", "success");
      } else {
        showMessage(data.message || "Failed to save schedule", "error");
      }
    } catch (error) {
      console.error("Error saving schedule:", error);
      showMessage("Error saving schedule. Please try again.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSchedule = async (availabilityId) => {
    if (!confirm("Are you sure you want to delete this schedule?")) {
      return;
    }

    try {
      setIsLoading(true);
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE}/api/availability/${availabilityId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        removeToken();
        navigate("/login");
        return;
      }

      if (response.ok) {
        const newSchedule = { ...schedule };
        delete newSchedule[selectedDay];
        setSchedule(newSchedule);
        showMessage("Schedule deleted successfully!", "success");
      } else {
        showMessage("Failed to delete schedule", "error");
      }
    } catch (error) {
      console.error("Error deleting schedule:", error);
      showMessage("Error deleting schedule", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDaySelect = (dayValue) => {
    setSelectedDay(dayValue);
    const daySchedule = schedule[dayValue];
    if (daySchedule) {
      setStartTime(daySchedule.startTime);
      setEndTime(daySchedule.endTime);
      setSlotDuration(daySchedule.slotDuration);
      setMaxAppointments(daySchedule.maxAppointmentsPerDay);
    } else {
      setStartTime("09:00");
      setEndTime("17:00");
      setSlotDuration(30);
      setMaxAppointments(10);
    }
  };

  const showMessage = (msg, type = "success") => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(""), 4000);
  };

  const getDaySchedule = (dayValue) => schedule[dayValue];

  return (
    <div className="doctor-schedule" role="main">
      <div className="schedule-container">
        <div className="schedule-header">
          <h1>📅 Schedule Management</h1>
          <p className="subtitle">Set your available time slots for patient appointments</p>
          <button className="back-btn" onClick={() => navigate("/doctor-dashboard")}>
            ← Back to Dashboard
          </button>
        </div>

        {message && (
          <div className={`message ${messageType}`} role="status">
            {messageType === "success" ? "✅" : "⚠️"} {message}
          </div>
        )}

        <div className="schedule-grid">
          {/* Days Selection */}
          <div className="days-selection">
            <h2>Select Day</h2>
            <div className="days-buttons" role="group" aria-label="Days of week">
              {DAYS_OF_WEEK.map(day => {
                const hasSchedule = !!schedule[day.value];
                return (
                  <button
                    key={day.value}
                    className={`day-btn ${selectedDay === day.value ? "active" : ""} ${hasSchedule ? "configured" : ""}`}
                    onClick={() => handleDaySelect(day.value)}
                    aria-pressed={selectedDay === day.value}
                    title={hasSchedule ? `Configured: ${schedule[day.value].startTime} - ${schedule[day.value].endTime}` : "Not configured"}
                  >
                    {day.name.slice(0, 3)}
                    {hasSchedule && <span className="dot">●</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Configuration */}
          <div className="time-configuration">
            <h2>Configure Schedule for {DAYS_OF_WEEK.find(d => d.value === selectedDay)?.name}</h2>

            <div className="form-group">
              <label htmlFor="startTime">Start Time</label>
              <input
                id="startTime"
                type="time"
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="endTime">End Time</label>
              <input
                id="endTime"
                type="time"
                value={endTime}
                onChange={e => setEndTime(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="slotDuration">Slot Duration (minutes)</label>
              <select
                id="slotDuration"
                value={slotDuration}
                onChange={e => setSlotDuration(parseInt(e.target.value))}
                disabled={isLoading}
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="maxAppointments">Max Appointments Per Day</label>
              <input
                id="maxAppointments"
                type="number"
                min="1"
                max="50"
                value={maxAppointments}
                onChange={e => setMaxAppointments(parseInt(e.target.value))}
                disabled={isLoading}
              />
            </div>

            <div className="button-group">
              <button
                className="btn-save"
                onClick={handleSaveSchedule}
                disabled={isLoading}
              >
                {isLoading ? "Saving..." : "💾 Save Schedule"}
              </button>
              {getDaySchedule(selectedDay) && (
                <button
                  className="btn-delete"
                  onClick={() => handleDeleteSchedule(getDaySchedule(selectedDay)._id)}
                  disabled={isLoading}
                >
                  🗑️ Delete
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Schedule Summary */}
        <div className="schedule-summary">
          <h2>📋 Weekly Schedule Summary</h2>
          <div className="summary-cards">
            {DAYS_OF_WEEK.map(day => {
              const daySchedule = schedule[day.value];
              return (
                <div
                  key={day.value}
                  className={`summary-card ${daySchedule ? "configured" : "empty"}`}
                >
                  <h3>{day.name}</h3>
                  {daySchedule ? (
                    <>
                      <p>
                        <strong>⏰ Time:</strong> {daySchedule.startTime} - {daySchedule.endTime}
                      </p>
                      <p>
                        <strong>⌛ Duration:</strong> {daySchedule.slotDuration} min
                      </p>
                      <p>
                        <strong>📊 Max:</strong> {daySchedule.maxAppointmentsPerDay} apt.
                      </p>
                      <span className={`badge ${daySchedule.isActive ? "active" : "inactive"}`}>
                        {daySchedule.isActive ? "✓ Active" : "✗ Inactive"}
                      </span>
                  ) : (
                    <p className="no-schedule">Not configured</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
