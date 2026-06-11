# MedAssist Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Node.js (v14+)
- MongoDB (running locally or Atlas URI)
- npm or yarn

---

## 📦 Installation

### 1. Backend Setup
```bash
cd medassist-backend

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
MONGO_URI=mongodb://localhost:27017/medassist
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_here_keep_it_safe
EOF

# Start server in development mode
npm run dev
```

**Expected Output**:
```
MongoDB Connected
Server running on port 5000
```

### 2. Frontend Setup
```bash
cd medassist-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

**Expected Output**:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

---

## 👨‍⚕️ Doctor Workflow

### Step 1: Create Doctor Account
1. Navigate to `/login`
2. Register as a doctor with:
   - Email: `dr.smith@example.com`
   - Password: `SecurePass123`
   - First Name: `John`
   - Last Name: `Smith`
   - Specialization: `General Practice`
   - Years of Experience: `10`

### Step 2: Set Up Schedule
1. After login, go to `/doctor-schedule`
2. Configure availability:
   - **Monday-Friday**: 9:00 AM - 5:00 PM (30-min slots, max 10 apt/day)
   - **Saturday**: 10:00 AM - 2:00 PM (30-min slots, max 5 apt/day)
3. Click "Save Schedule" for each day

### Step 3: Manage Appointments
1. Go to `/doctor-dashboard`
2. Check "Appointments" tab
3. For new requests:
   - Click "Approve" to confirm
   - Click "Reject" to decline
4. Track all appointments

---

## 👤 Patient Workflow

### Step 1: Book Appointment
1. Navigate to `/` (Home)
2. Click "Book Appointment"
3. Follow the multi-step wizard:
   - **Step 1**: Select doctor
   - **Step 2**: Pick date
   - **Step 3**: Choose time slot
   - **Step 4**: Fill details & confirm

### Step 2: Receive Confirmation
- Get instant confirmation with appointment ID
- Email confirmation (if enabled)
- Status: "Pending doctor approval"

### Step 3: Check Status
- Wait for doctor to approve
- Status changes to "Confirmed"
- Receive meeting link (if video consultation)

---

## 🧪 Testing with Sample Data

### Create Test Doctor via API
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "dr.test@medassist.com",
    "password": "TestPass123",
    "firstName": "Test",
    "lastName": "Doctor",
    "userRole": "doctor",
    "specialization": "Cardiology"
  }'
```

### Set Doctor Availability
```bash
# Get the doctorId from registration response
# Then copy the token to DOCTOR_TOKEN

curl -X POST http://localhost:5000/api/availability \
  -H "Authorization: Bearer DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": "DOCTOR_ID",
    "dayOfWeek": 1,
    "startTime": "09:00",
    "endTime": "17:00",
    "slotDuration": 30,
    "maxAppointmentsPerDay": 10
  }'
```

### Book Test Appointment
```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": "DOCTOR_ID",
    "patientName": "Patient Name",
    "patientEmail": "patient@example.com",
    "patientPhone": "555-0123",
    "appointmentDate": "2025-03-01",
    "timeSlot": {
      "startTime": "10:00",
      "endTime": "10:30"
    },
    "reason": "Regular checkup"
  }'
```

---

## 📂 Project Structure

```
medassist-backend/
├── models/
│   ├── Doctor.js (Enhanced)
│   ├── Appointment.js (Enhanced)
│   └── Availability.js
├── routes/
│   ├── appointmentRoutes.js (Enhanced)
│   ├── availabilityRoutes.js (Enhanced)
│   └── authRoutes.js
├── middleware/
│   └── authMiddleware.js
├── server.js
└── package.json

medassist-frontend/
├── src/
│   ├── pages/
│   │   ├── DoctorDashboard.jsx (New/Enhanced)
│   │   └── ...
│   ├── components/
│   │   ├── DoctorSchedule.jsx (Enhanced)
│   │   ├── AppointmentBooking.jsx (Enhanced)
│   │   └── ...
│   ├── utils/
│   │   ├── authUtils.js
│   │   └── ...
│   └── main.jsx
└── package.json
```

---

## 🔑 Key Features Checklist

### Doctors
- [x] Set weekly schedule with flexible time slots
- [x] Configure slot duration (15, 30, 45, 60 mins)
- [x] Set max appointments per day
- [x] View all appointments in dashboard
- [x] Approve/Reject pending appointments
- [x] Mark appointments as completed
- [x] Add doctor notes to completed appointments
- [x] Cancel appointments with reason
- [x] View appointment details

### Patients
- [x] Browse available doctors
- [x] View doctor specialization and experience
- [x] Select date and see available slots
- [x] Book appointments with reason
- [x] Get instant confirmation
- [x] View appointment details

### System
- [x] Real-time slot availability updates
- [x] Automatic slot blocking on booking
- [x] Status tracking (pending → confirmed → completed)
- [x] Appointment rescheduling
- [x] Error handling and validation
- [x] Responsive UI

---

## 🐛 Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Start MongoDB
```bash
# Windows (if using MongoDB Community)
net start MongoDB

# macOS (if using Homebrew)
brew services start mongodb-community

# Or use MongoDB Atlas
# Update MONGO_URI in .env with your Atlas connection string
```

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution**: Change PORT in .env or kill existing process
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :5000
kill -9 <PID>
```

### Token Expired
```
Error: 401 Unauthorized
```
**Solution**: Login again and get a new token

### No Available Slots
- Check if doctor has set availability for that day
- Check if all slots are booked
- Try a different date

---

## 🔐 Security Notes

### In Production
1. **Never** commit `.env` file
2. Use strong `JWT_SECRET` (at least 32 characters)
3. Enable HTTPS
4. Use environment-specific configurations
5. Implement rate limiting
6. Add CORS restrictions
7. Hash passwords (already done with bcryptjs)

### Current Setup
- JWT-based authentication
- Password hashing with bcryptjs
- Request validation
- Error handling

---

## 📚 Documentation

- [System Transformation Guide](./SYSTEM_TRANSFORMATION.md)
- [API Reference](./API_REFERENCE.md)
- [Component Documentation](./medassist-frontend/README.md)

---

## 🆘 Support & Issues

If you encounter issues:

1. Check the console for error messages
2. Verify MongoDB is running
3. Check `.env` configuration
4. Review API Reference for correct request format
5. Check browser console for frontend errors (F12)

---

## ✨ Next Steps

After setup, you can:
1. Add more doctors with different specializations
2. Test appointment booking flow
3. Customize styling in `.css` files
4. Add email notifications
5. Implement payment integration
6. Add video call features

---

**Happy Scheduling! 🎉**

For more details, see [SYSTEM_TRANSFORMATION.md](./SYSTEM_TRANSFORMATION.md)
