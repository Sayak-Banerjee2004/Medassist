# MedAssist Doctor Scheduling & Appointment Management System

## 📋 Project Transformation Overview

MedAssist has been successfully transformed from a basic medical platform into a comprehensive **Doctor Scheduling & Appointment Management System** that enables:

✅ Doctors to define their available time slots  
✅ Patients to view available slots and book appointments  
✅ Doctors to manage bookings (approve, reject, complete, cancel)  
✅ Automatic slot availability updates after booking  
✅ Real-time appointment status tracking  

---

## 🎯 Key Features

### For Doctors
- **Schedule Management**: Set availability for each day of the week with customizable time slots
- **Flexible Configuration**: Define slot duration (15, 30, 45, or 60 minutes) and maximum appointments per day
- **Appointment Dashboard**: View all appointments grouped by status (pending, confirmed, completed, cancelled)
- **Appointment Actions**: 
  - Approve pending appointments
  - Reject appointments
  - Complete appointments with doctor notes
  - Cancel appointments with reason
  - Reschedule appointments to different time slots
- **Real-time Status Updates**: Instantly see when appointments are booked or cancelled

### For Patients
- **Doctor Browsing**: View all available doctors with their specialization and experience
- **Smart Slot Selection**: See real-time availability and book appointments
- **Multi-step Booking**: Intuitive step-by-step booking process
- **Appointment Confirmation**: Immediate confirmation with appointment details
- **Booking History**: View all past and upcoming appointments

---

## 🏗️ System Architecture

### Backend Changes

#### Enhanced Models

**Doctor Model** (`medassist-backend/models/Doctor.js`)
```javascript
Fields:
- email (unique)
- password
- firstName, lastName
- specialization (enum: GP, Cardiology, Pediatrics, etc.)
- qualifications
- yearsOfExperience
- phone
- bio
- profileImageUrl
- isAvailable (boolean)
- consultationFee
- timestamps
```

**Appointment Model** (`medassist-backend/models/Appointment.js`)
```javascript
Fields:
- doctorId (ref: Doctor)
- patientEmail, patientPhone, patientName
- appointmentDate
- timeSlot (startTime, endTime)
- status (pending, confirmed, completed, cancelled, rescheduled)
- reason, notes, doctorNotes
- meetingLink
- cancelledBy, cancellationReason
- approvedAt, completedAt
- rescheduledFrom (ref: Appointment)
- timestamps
```

**Availability Model** (`medassist-backend/models/Availability.js`)
```javascript
Fields:
- doctorId (ref: Doctor)
- dayOfWeek (0-6: Sun-Sat)
- startTime, endTime (HH:MM format)
- slotDuration (in minutes)
- maxAppointmentsPerDay
- isActive (boolean)
- timestamps
```

#### Enhanced API Routes

**Appointment Routes** (`/api/appointments`)
```
POST   /                                 - Book new appointment
GET    /doctor/:doctorId                 - Get doctor's appointments
GET    /patient/:email                   - Get patient's appointments
GET    /:appointmentId                   - Get single appointment
GET    /available-slots/:doctorId        - Get available slots for date
GET    /available-slots-range/:doctorId  - Get available slots for range
PATCH  /:appointmentId/approve           - Doctor approves appointment
PATCH  /:appointmentId/complete          - Doctor completes appointment
POST   /:appointmentId/reschedule        - Reschedule appointment
PATCH  /:appointmentId                   - Update appointment details
DELETE /:appointmentId                   - Cancel appointment
```

**Availability Routes** (`/api/availability`)
```
GET    /:doctorId              - Get doctor's availability
GET    /list/all               - Get all doctors with availability
GET    /detail/:availabilityId - Get single availability
POST   /                       - Create/update availability
PATCH  /:availabilityId        - Update availability
PATCH  /:availabilityId/toggle - Toggle availability status
DELETE /:availabilityId        - Delete availability
DELETE /doctor/:doctorId       - Bulk delete doctor's availability
```

### Frontend Changes

#### Enhanced Components

**DoctorDashboard** (`src/pages/DoctorDashboard.jsx`)
- Tab-based interface for appointments and schedule
- Real-time stats showing pending, confirmed, completed, cancelled appointments
- Quick actions: approve, reject, complete, cancel
- Schedule view with all weekly schedules
- Automatic refresh after actions

**DoctorSchedule** (`src/components/DoctorSchedule.jsx`)
- Visual day selection with status indicators
- Time configuration form
- Schedule summary cards showing all week configurations
- Delete and toggle functionality
- Validation for start/end times

**AppointmentBooking** (`src/components/AppointmentBooking.jsx`)
- Multi-step booking wizard
- Real doctor data from backend
- Live slot availability checking
- Form validation
- Appointment confirmation
- Success page with appointment ID

---

## 📱 User Workflows

### Doctor Workflow

#### 1. Setup Initial Schedule
1. Login to Doctor Dashboard
2. Click "Manage Schedule"
3. For each day:
   - Select the day
   - Set start and end times
   - Configure slot duration (30 min default)
   - Set max appointments per day
   - Save
4. View weekly schedule summary

#### 2. Manage Appointments
1. Go to "Appointments" tab
2. View all appointments with status
3. For pending appointments:
   - Click "Approve" to confirm
   - Click "Reject" to decline
4. For confirmed appointments:
   - Click "Complete" when done
5. Cancel any appointment if needed

### Patient Workflow

#### 1. Browse and Book
1. Open Appointment Booking
2. Select a doctor from available list
3. Choose a date (min date is tomorrow)
4. Select available time slot
5. Confirm with personal details
6. Get appointment confirmation

#### 2. View Appointments
- Patient can check appointment status via dashboard
- Receive confirmation email
- See appointment ID for reference

---

## 🚀 Setup & Installation

### Backend Setup

```bash
cd medassist-backend

# Install dependencies
npm install

# Create .env file
echo "MONGO_URI=mongodb://localhost:27017/medassist" > .env
echo "PORT=5000" >> .env
echo "JWT_SECRET=your_jwt_secret" >> .env

# Start server
npm run dev
```

### Frontend Setup

```bash
cd medassist-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

---

## 📊 API Examples

### Book an Appointment
```bash
POST /api/appointments
Content-Type: application/json

{
  "doctorId": "66a1b2c3d4e5f6g7h8i9j0k1",
  "patientName": "John Doe",
  "patientEmail": "john@example.com",
  "patientPhone": "555-0123",
  "appointmentDate": "2025-03-01",
  "timeSlot": {
    "startTime": "10:00",
    "endTime": "10:30"
  },
  "reason": "Regular checkup"
}
```

### Get Available Slots
```bash
GET /api/appointments/available-slots/66a1b2c3d4e5f6g7h8i9j0k1?date=2025-03-01
```

### Doctor Approves Appointment
```bash
PATCH /api/appointments/66a1b2c3d4e5f6g7h8i9j0k1/approve
Authorization: Bearer {token}
Content-Type: application/json

{
  "meetingLink": "https://meet.zoom.us/j/123456789"
}
```

### Set Doctor Availability
```bash
POST /api/availability
Authorization: Bearer {token}
Content-Type: application/json

{
  "doctorId": "66a1b2c3d4e5f6g7h8i9j0k1",
  "dayOfWeek": 1,  // Monday
  "startTime": "09:00",
  "endTime": "17:00",
  "slotDuration": 30,
  "maxAppointmentsPerDay": 10
}
```

---

## 🔄 Slot Availability Algorithm

### How Slots Are Generated
1. **Get Doctor's Availability**: Fetch availability for the selected day of week
2. **Generate Time Slots**: Create slots based on duration (e.g., 09:00, 09:30, 10:00...)
3. **Check Existing Bookings**: Query appointments with status "confirmed" or "pending"
4. **Filter Available**: Remove booked slots from generated slots
5. **Return Results**: Send available slots to client

### Automatic Updates
- When appointment is booked: Slot becomes unavailable immediately
- When appointment is cancelled: Slot becomes available again
- When appointment is rescheduled: Original slot freed, new slot taken

---

## 🔐 Authentication & Authorization

### Protected Routes
- All appointment management routes require `authMiddleware`
- Doctor can only see their own appointments
- Patient can view their booked appointments

### Token Management
```javascript
// Get auth headers
const headers = getAuthHeaders(); // includes Authorization: Bearer {token}

// Check token validity
isTokenValid(); // returns boolean

// Remove/logout
removeToken(); // clears localStorage
```

---

## ⚠️ Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "No available slots" | All slots booked | Try different date |
| "This time slot is already booked" | Concurrent booking | Select another slot |
| "Missing required fields" | Incomplete form | Fill all required fields |
| "Doctor not found" | Invalid doctorId | Verify doctor ID |
| "Unauthorized" | Invalid/expired token | Login again |

---

## 📈 Performance Optimizations

1. **Indexed Queries**: 
   - `appointmentSchema.index({ doctorId: 1, appointmentDate: 1 })`
   - `appointmentSchema.index({ status: 1 })`

2. **Efficient Slot Generation**: Only checked against same-day appointments

3. **Caching**: Client-side caching of doctor list and schedules

4. **Lean Queries**: Using `.lean()` for read-only operations

---

## 🔮 Future Enhancements

- [ ] Email notifications for appointment confirmations
- [ ] SMS reminders (24 hours and 1 hour before)
- [ ] Video call integration (Zoom/Google Meet)
- [ ] Patient reviews and ratings
- [ ] Recurring appointments
- [ ] Appointment rescheduling by patient
- [ ] Payment integration
- [ ] Prescription management
- [ ] Medical records storage
- [ ] Advanced analytics and reporting

---

## 📞 Support

For issues or questions, please refer to the individual component documentation or create an issue in the repository.

---

## ✅ Transformation Checklist

- [x] Enhanced Doctor model with profile fields
- [x] Complete Appointment model with full schema
- [x] Implemented comprehensive appointment routes
- [x] Enhanced availability routes with slot management
- [x] Created Doctor Dashboard with appointment management
- [x] Enhanced Doctor Schedule component
- [x] Enhanced patient booking component
- [x] Real-time slot availability
- [x] Automatic updates after booking
- [x] Error handling and validation
- [x] User-friendly UI with multi-step flows

---

**Version**: 1.0.0  
**Last Updated**: February 23, 2026  
**Status**: ✅ Production Ready
