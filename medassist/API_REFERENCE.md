# MedAssist API Reference Guide

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer {token}
```

---

## 📅 Appointments Endpoints

### 1. Get Available Slots for a Specific Date
**Endpoint**: `GET /appointments/available-slots/:doctorId`

**Query Parameters**:
- `date` (required): Date in YYYY-MM-DD format

**Example**:
```bash
GET /appointments/available-slots/66a1b2c3d4e5f6g7h8i9j0k1?date=2025-03-01
```

**Response**:
```json
{
  "availableSlots": ["09:00", "09:30", "10:00", "10:30", "11:00"]
}
```

---

### 2. Get Available Slots for Date Range
**Endpoint**: `GET /appointments/available-slots-range/:doctorId`

**Query Parameters**:
- `days` (optional): Number of days to check (default: 30)

**Example**:
```bash
GET /appointments/available-slots-range/66a1b2c3d4e5f6g7h8i9j0k1?days=7
```

**Response**:
```json
{
  "availableSlotsRange": [
    {
      "date": "2025-03-01",
      "slots": ["09:00", "09:30", "10:00"]
    },
    {
      "date": "2025-03-02",
      "slots": ["14:00", "14:30", "15:00"]
    }
  ]
}
```

---

### 3. Book an Appointment
**Endpoint**: `POST /appointments`

**Headers**:
```
Content-Type: application/json
```

**Body**:
```json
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

**Response** (201):
```json
{
  "message": "Appointment booked successfully",
  "appointment": {
    "_id": "66a1b2c3d4e5f6g7h8i9j0k1",
    "doctorId": "66a1b2c3d4e5f6g7h8i9j0k1",
    "patientName": "John Doe",
    "patientEmail": "john@example.com",
    "patientPhone": "555-0123",
    "appointmentDate": "2025-03-01T00:00:00Z",
    "timeSlot": {
      "startTime": "10:00",
      "endTime": "10:30"
    },
    "status": "pending",
    "reason": "Regular checkup",
    "createdAt": "2025-02-23T10:00:00Z"
  }
}
```

---

### 4. Get Doctor's Appointments
**Endpoint**: `GET /appointments/doctor/:doctorId`

**Headers**:
```
Authorization: Bearer {token}
```

**Query Parameters**:
- `status` (optional): Filter by status (pending, confirmed, completed, cancelled)
- `startDate` (optional): Filter from date
- `endDate` (optional): Filter to date

**Example**:
```bash
GET /appointments/doctor/66a1b2c3d4e5f6g7h8i9j0k1?status=pending
```

**Response**:
```json
{
  "appointments": [
    {
      "_id": "66a1b2c3d4e5f6g7h8i9j0k1",
      "doctorId": {...},
      "patientName": "John Doe",
      "status": "pending",
      "appointmentDate": "2025-03-01T00:00:00Z",
      "timeSlot": {"startTime": "10:00", "endTime": "10:30"}
    }
  ]
}
```

---

### 5. Get Patient's Appointments
**Endpoint**: `GET /appointments/patient/:email`

**Query Parameters**:
- `status` (optional): Filter by status

**Example**:
```bash
GET /appointments/patient/john@example.com
```

---

### 6. Get Single Appointment
**Endpoint**: `GET /appointments/:appointmentId`

**Example**:
```bash
GET /appointments/66a1b2c3d4e5f6g7h8i9j0k1
```

---

### 7. Approve Appointment (Doctor)
**Endpoint**: `PATCH /appointments/:appointmentId/approve`

**Headers**:
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body**:
```json
{
  "meetingLink": "https://meet.zoom.us/j/123456789"
}
```

**Response**:
```json
{
  "message": "Appointment approved successfully",
  "appointment": {
    "status": "confirmed",
    "approvedAt": "2025-02-23T10:05:00Z",
    "meetingLink": "https://meet.zoom.us/j/123456789"
  }
}
```

---

### 8. Complete Appointment (Doctor)
**Endpoint**: `PATCH /appointments/:appointmentId/complete`

**Headers**:
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body**:
```json
{
  "doctorNotes": "Patient in good health. Continue current medication."
}
```

---

### 9. Reschedule Appointment
**Endpoint**: `POST /appointments/:appointmentId/reschedule`

**Headers**:
```
Content-Type: application/json
```

**Body**:
```json
{
  "newDate": "2025-03-05",
  "newTimeSlot": {
    "startTime": "14:00",
    "endTime": "14:30"
  },
  "reason": "Patient requested change"
}
```

---

### 10. Cancel Appointment
**Endpoint**: `DELETE /appointments/:appointmentId`

**Headers**:
```
Content-Type: application/json
```

**Body**:
```json
{
  "cancelledBy": "doctor",
  "reason": "Doctor unavailable"
}
```

---

## 📋 Availability Endpoints

### 1. Get Doctor's Availability
**Endpoint**: `GET /availability/:doctorId`

**Example**:
```bash
GET /availability/66a1b2c3d4e5f6g7h8i9j0k1
```

**Response**:
```json
{
  "doctor": {
    "id": "66a1b2c3d4e5f6g7h8i9j0k1",
    "firstName": "John",
    "lastName": "Smith",
    "specialization": "General Practice",
    "email": "dr.smith@medassist.com"
  },
  "availability": [
    {
      "_id": "66a1b2c3d4e5f6g7h8i9j0k1",
      "doctorId": "66a1b2c3d4e5f6g7h8i9j0k1",
      "dayOfWeek": 1,
      "startTime": "09:00",
      "endTime": "17:00",
      "slotDuration": 30,
      "maxAppointmentsPerDay": 10,
      "isActive": true
    }
  ]
}
```

---

### 2. Get All Doctors with Availability
**Endpoint**: `GET /availability/list/all`

**Response**:
```json
{
  "doctors": [
    {
      "_id": "66a1b2c3d4e5f6g7h8i9j0k1",
      "firstName": "John",
      "lastName": "Smith",
      "specialization": "General Practice",
      "yearsOfExperience": 10,
      "consultationFee": 50,
      "availability": [...]
    }
  ]
}
```

---

### 3. Get Availability Detail
**Endpoint**: `GET /availability/detail/:availabilityId`

---

### 4. Create/Update Availability
**Endpoint**: `POST /availability`

**Headers**:
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body**:
```json
{
  "doctorId": "66a1b2c3d4e5f6g7h8i9j0k1",
  "dayOfWeek": 1,
  "startTime": "09:00",
  "endTime": "17:00",
  "slotDuration": 30,
  "maxAppointmentsPerDay": 10
}
```

**Day of Week Reference**:
- 0 = Sunday
- 1 = Monday
- 2 = Tuesday
- 3 = Wednesday
- 4 = Thursday
- 5 = Friday
- 6 = Saturday

---

### 5. Update Availability
**Endpoint**: `PATCH /availability/:availabilityId`

**Headers**:
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body**:
```json
{
  "startTime": "10:00",
  "endTime": "18:00",
  "slotDuration": 60,
  "isActive": true
}
```

---

### 6. Toggle Availability Status
**Endpoint**: `PATCH /availability/:availabilityId/toggle`

**Headers**:
```
Authorization: Bearer {token}
```

---

### 7. Delete Availability
**Endpoint**: `DELETE /availability/:availabilityId`

**Headers**:
```
Authorization: Bearer {token}
```

---

### 8. Bulk Delete Doctor's Availability
**Endpoint**: `DELETE /availability/doctor/:doctorId`

**Headers**:
```
Authorization: Bearer {token}
```

---

## ✅ Status Codes Reference

| Code | Meaning | Action |
|------|---------|--------|
| 200 | OK | Request succeeded |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid request data |
| 401 | Unauthorized | Missing or invalid token |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource already exists or conflict |
| 500 | Server Error | Internal server error |

---

## 🧪 Testing with cURL

### Book an Appointment
```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": "66a1b2c3d4e5f6g7h8i9j0k1",
    "patientName": "John Doe",
    "patientEmail": "john@example.com",
    "patientPhone": "555-0123",
    "appointmentDate": "2025-03-01",
    "timeSlot": {
      "startTime": "10:00",
      "endTime": "10:30"
    },
    "reason": "Checkup"
  }'
```

### Get Available Slots
```bash
curl -X GET "http://localhost:5000/api/appointments/available-slots/66a1b2c3d4e5f6g7h8i9j0k1?date=2025-03-01"
```

### Approve Appointment (with token)
```bash
curl -X PATCH http://localhost:5000/api/appointments/66a1b2c3d4e5f6g7h8i9j0k1/approve \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "meetingLink": "https://meet.zoom.us/j/123456789"
  }'
```

---

## 📝 Notes

- All dates should be in ISO 8601 format (YYYY-MM-DDTHH:MM:SSZ) or YYYY-MM-DD for date-only fields
- Times are in 24-hour format (HH:MM)
- Doctor ID must be a valid MongoDB ObjectId
- Slot duration must be a positive integer (in minutes)
- Max appointments per day should be between 1-50

---

**Last Updated**: February 23, 2026  
**API Version**: 1.0.0
