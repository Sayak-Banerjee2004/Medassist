import { useState, useEffect } from "react";
import "./AppointmentBooking.css";

/**
 * AppointmentBooking Component
 * Allows patients to browse available slots and book appointments
 * Features:
 * - View available doctors with their profiles
 * - Select date and available time slots
 * - Book appointments with reason
 * - Real-time slot availability
 * - Confirmation display
 */

const API_BASE = "http://localhost:5000";

export default function AppointmentBooking() {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [formData, setFormData] = useState({
    patientName: "",
    patientEmail: "",
    patientPhone: "",
    reason: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [bookingStep, setBookingStep] = useState("doctor"); // 'doctor', 'date', 'slot', 'confirm', 'success'
  const [appointmentId, setAppointmentId] = useState("");
  const [paymentOrder, setPaymentOrder] = useState(null);
  const [doctorFilters, setDoctorFilters] = useState({
    q: "",
    specialization: "All",
    maxFee: "",
    minRating: "",
    sort: "rating"
  });

  // Load doctors on mount
  useEffect(() => {
    loadDoctors();
  }, [doctorFilters]);

  const loadDoctors = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      Object.entries(doctorFilters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });

      const response = await fetch(`${API_BASE}/api/doctors?${params}`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch doctors");
      }

      const data = await response.json();
      setDoctors(data.doctors || []);
    } catch (error) {
      console.error("Error loading doctors:", error);
      showMessage("Failed to load doctors. Please try again.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDoctorSelect = (doctor) => {
    setSelectedDoctor(doctor);
    setBookingStep("date");
    showMessage("");
  };

  const handleDateChange = async (date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    setAvailableSlots([]);

    if (!date || !selectedDoctor) return;

    try {
      setIsLoading(true);
      const response = await fetch(
        `${API_BASE}/api/appointments/available-slots/${selectedDoctor._id}?date=${date}`
      );
      const data = await response.json();
      setAvailableSlots(data.availableSlots || []);
      
      if (data.availableSlots.length === 0) {
        showMessage("No available slots for this date. Please choose another date.", "error");
      } else {
        setBookingStep("slot");
        showMessage("");
      }
    } catch (error) {
      console.error("Error fetching available slots:", error);
      showMessage("Error loading available slots. Please try again.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    setBookingStep("confirm");
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDoctorFilterChange = (e) => {
    const { name, value } = e.target;
    setDoctorFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleBookAppointment = async () => {
    try {
      // Validate form
      if (!formData.patientName || !formData.patientEmail || !formData.patientPhone) {
        showMessage("Please fill in all required fields", "error");
        return;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.patientEmail)) {
        showMessage("Please enter a valid email address", "error");
        return;
      }

      // Validate phone format
      if (formData.patientPhone.length < 10) {
        showMessage("Please enter a valid phone number", "error");
        return;
      }

      setIsLoading(true);
      const response = await fetch(`${API_BASE}/api/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: selectedDoctor._id,
          patientEmail: formData.patientEmail,
          patientPhone: formData.patientPhone,
          patientName: formData.patientName,
          appointmentDate: selectedDate,
          timeSlot: {
            startTime: selectedSlot,
            endTime: calculateEndTime(selectedSlot, 30) // Assuming 30 min slots
          },
          reason: formData.reason
        })
      });

      const data = await response.json();

      if (response.ok) {
        setAppointmentId(data.appointment._id);
        await createPaymentOrder(data.appointment._id);
        setBookingStep("success");
        showMessage("Appointment booked successfully!", "success");
        setTimeout(() => {
          resetBooking();
        }, 4000);
      } else {
        showMessage(data.message || "Failed to book appointment", "error");
      }
    } catch (error) {
      console.error("Error booking appointment:", error);
      showMessage("Error booking appointment. Please try again.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const createPaymentOrder = async (nextAppointmentId) => {
    if (!selectedDoctor?.consultationFee) {
      setPaymentOrder(null);
      return;
    }

    const response = await fetch(`${API_BASE}/api/payments/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        appointmentId: nextAppointmentId,
        provider: "manual"
      })
    });

    if (response.ok) {
      const data = await response.json();
      setPaymentOrder(data.payment);
    }
  };

  const calculateEndTime = (startTime, durationMinutes) => {
    const [hours, minutes] = startTime.split(":").map(Number);
    const totalMinutes = hours * 60 + minutes + durationMinutes;
    const newHours = Math.floor(totalMinutes / 60);
    const newMinutes = totalMinutes % 60;
    return `${String(newHours).padStart(2, "0")}:${String(newMinutes).padStart(2, "0")}`;
  };

  const showMessage = (msg, type = "error") => {
    setMessage(msg);
    setMessageType(type);
  };

  const resetBooking = () => {
    setSelectedDoctor(null);
    setSelectedDate("");
    setSelectedSlot(null);
    setFormData({
      patientName: "",
      patientEmail: "",
      patientPhone: "",
      reason: ""
    });
    setAvailableSlots([]);
    setBookingStep("doctor");
    setMessage("");
    setPaymentOrder(null);
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };

  const specializations = [
    "All",
    "General Practice",
    "Cardiology",
    "Pediatrics",
    "Dermatology",
    "Orthopedics",
    "Psychiatry",
    "Neurology",
    "Oncology",
    "Other"
  ];

  return (
    <div className="appointment-booking" role="main">
      <div className="booking-container">
        <h1>📅 Book an Appointment</h1>
        <p className="booking-subtitle">Schedule your consultation with our experienced doctors</p>

        {message && (
          <div className={`message ${messageType}`} role="status">
            {messageType === "success" ? "✅" : "⚠️"} {message}
          </div>
        )}

        {/* Step 1: Select Doctor */}
        {bookingStep === "doctor" && (
          <div className="booking-step">
            <h2>Step 1: Select a Doctor</h2>
            <p className="step-description">Choose a doctor from our network of qualified professionals</p>

            <div className="doctor-filters" aria-label="Doctor search and filters">
              <input
                type="search"
                name="q"
                value={doctorFilters.q}
                onChange={handleDoctorFilterChange}
                placeholder="Search doctors or specialty"
              />
              <select
                name="specialization"
                value={doctorFilters.specialization}
                onChange={handleDoctorFilterChange}
              >
                {specializations.map((specialization) => (
                  <option key={specialization} value={specialization}>
                    {specialization === "All" ? "All Specializations" : specialization}
                  </option>
                ))}
              </select>
              <input
                type="number"
                name="maxFee"
                value={doctorFilters.maxFee}
                onChange={handleDoctorFilterChange}
                placeholder="Max fee"
                min="0"
              />
              <select
                name="minRating"
                value={doctorFilters.minRating}
                onChange={handleDoctorFilterChange}
              >
                <option value="">Any Rating</option>
                <option value="4">4+ stars</option>
                <option value="3">3+ stars</option>
                <option value="2">2+ stars</option>
              </select>
              <select name="sort" value={doctorFilters.sort} onChange={handleDoctorFilterChange}>
                <option value="rating">Sort by rating</option>
                <option value="experience">Sort by experience</option>
                <option value="fee">Sort by fee</option>
                <option value="name">Sort by name</option>
              </select>
            </div>
            
            {doctors.length === 0 ? (
              <p className="no-data">No doctors available at the moment. Please try again later.</p>
            ) : (
              <div className="doctors-grid" role="group" aria-label="Available doctors">
                {doctors.map(doctor => (
                  <div
                    key={doctor._id}
                    className="doctor-card"
                    onClick={() => handleDoctorSelect(doctor)}
                    role="button"
                    tabIndex="0"
                    onKeyDown={(e) => e.key === "Enter" && handleDoctorSelect(doctor)}
                  >
                    <div className="doctor-avatar">👨‍⚕️</div>
                    <h3>{`${doctor.firstName} ${doctor.lastName}`}</h3>
                    <p className="specialization">🏥 {doctor.specialization}</p>
                    <p className="experience">📚 {doctor.yearsOfExperience} years experience</p>
                    <p className="rating">
                      {doctor.averageRating ? `${doctor.averageRating} / 5` : "No ratings yet"}
                      {doctor.reviewCount ? ` (${doctor.reviewCount})` : ""}
                    </p>
                    {doctor.consultationFee > 0 && (
                      <p className="fee">💰 ${doctor.consultationFee}</p>
                    )}
                    {doctor.availability && doctor.availability.length > 0 && (
                      <span className="available-badge">✓ Available</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Select Date */}
        {bookingStep === "date" && selectedDoctor && (
          <div className="booking-step">
            <h2>Step 2: Select Date</h2>
            <div className="selected-doctor">
              <p>Selected: <strong>{`${selectedDoctor.firstName} ${selectedDoctor.lastName}`}</strong></p>
              <button className="btn-change" onClick={() => setBookingStep("doctor")}>
                ← Change Doctor
              </button>
            </div>

            <div className="date-picker">
              <label htmlFor="appointmentDate">Choose Date:</label>
              <input
                id="appointmentDate"
                type="date"
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                min={getMinDate()}
              />
            </div>

            {selectedDate && availableSlots.length === 0 && !isLoading && message && (
              <p className="no-slots">{message}</p>
            )}
          </div>
        )}

        {/* Step 3: Select Time Slot */}
        {bookingStep === "slot" && selectedDate && availableSlots.length > 0 && (
          <div className="booking-step">
            <h2>Step 3: Select Time Slot</h2>
            <div className="selected-info">
              <p>👨‍⚕️ Doctor: <strong>{`${selectedDoctor.firstName} ${selectedDoctor.lastName}`}</strong></p>
              <p>📅 Date: <strong>{new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</strong></p>
            </div>

            <div className="time-slots" role="group" aria-label="Available time slots">
              {availableSlots.map(slot => (
                <button
                  key={slot}
                  className={`time-slot ${selectedSlot === slot ? "selected" : ""}`}
                  onClick={() => handleSlotSelect(slot)}
                  disabled={isLoading}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Confirm and Enter Details */}
        {bookingStep === "confirm" && selectedSlot && (
          <div className="booking-step">
            <h2>Step 4: Confirm Appointment</h2>

            <div className="appointment-summary">
              <h3>Appointment Details</h3>
              <div className="summary-item">
                <span>👨‍⚕️ Doctor:</span>
                <strong>{`${selectedDoctor.firstName} ${selectedDoctor.lastName}`}</strong>
              </div>
              <div className="summary-item">
                <span>🏥 Specialization:</span>
                <strong>{selectedDoctor.specialization}</strong>
              </div>
              <div className="summary-item">
                <span>📅 Date:</span>
                <strong>{new Date(selectedDate + "T00:00:00").toLocaleDateString()}</strong>
              </div>
              <div className="summary-item">
                <span>⏰ Time:</span>
                <strong>{selectedSlot} - {calculateEndTime(selectedSlot, 30)}</strong>
              </div>
            </div>

            <form className="booking-form">
              <div className="form-group">
                <label htmlFor="patientName">Full Name *</label>
                <input
                  id="patientName"
                  type="text"
                  name="patientName"
                  value={formData.patientName}
                  onChange={handleFormChange}
                  placeholder="Enter your full name"
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="patientEmail">Email *</label>
                <input
                  id="patientEmail"
                  type="email"
                  name="patientEmail"
                  value={formData.patientEmail}
                  onChange={handleFormChange}
                  placeholder="Enter your email"
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="patientPhone">Phone Number *</label>
                <input
                  id="patientPhone"
                  type="tel"
                  name="patientPhone"
                  value={formData.patientPhone}
                  onChange={handleFormChange}
                  placeholder="Enter your phone number"
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="reason">Reason for Visit</label>
                <textarea
                  id="reason"
                  name="reason"
                  value={formData.reason}
                  onChange={handleFormChange}
                  placeholder="Describe your symptoms or reason for visit"
                  rows="4"
                  disabled={isLoading}
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setBookingStep("slot")}
                  disabled={isLoading}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  className="btn-confirm"
                  onClick={handleBookAppointment}
                  disabled={isLoading}
                >
                  {isLoading ? "Booking..." : "✅ Confirm Appointment"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Success Message */}
        {bookingStep === "success" && (
          <div className="booking-success">
            <div className="success-icon">✅</div>
            <h2>Appointment Booked Successfully!</h2>
            <p>Your appointment has been confirmed. You will receive a confirmation email shortly.</p>
            <div className="success-details">
              <p><strong>Doctor:</strong> {`${selectedDoctor.firstName} ${selectedDoctor.lastName}`}</p>
              <p><strong>Date:</strong> {new Date(selectedDate + "T00:00:00").toLocaleDateString()}</p>
              <p><strong>Time:</strong> {selectedSlot}</p>
              <p className="appointment-number"><strong>Appointment ID:</strong> #{appointmentId.substring(0, 8).toUpperCase()}</p>
              {paymentOrder && (
                <p>
                  <strong>Payment Order:</strong> {paymentOrder.providerOrderId} ({paymentOrder.currency} {paymentOrder.amount})
                </p>
              )}
            </div>
            <p className="confirmation-note">Please check your email for further details and instructions.</p>
          </div>
        )}
      </div>
    </div>
  );
}
