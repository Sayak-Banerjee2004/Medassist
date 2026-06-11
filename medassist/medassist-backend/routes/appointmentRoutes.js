const express = require("express");
const Appointment = require("../models/Appointment");
const Availability = require("../models/Availability");
const Doctor = require("../models/Doctor");
const authMiddleware = require("../middleware/authMiddleware");
const emailService = require("../utils/emailService");

const router = express.Router();

/**
 * Get available time slots for a specific doctor and date
 * GET /api/appointments/available-slots/:doctorId
 */
router.get("/available-slots/:doctorId", async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: "Date is required" });
    }

    const appointmentDate = new Date(date);
    const dayOfWeek = appointmentDate.getDay();

    // Get doctor's availability for this day of week
    const availability = await Availability.findOne({
      doctorId,
      dayOfWeek,
      isActive: true
    });

    if (!availability) {
      return res.status(200).json({ availableSlots: [] });
    }

    // Generate time slots
    const slots = generateTimeSlots(
      availability.startTime,
      availability.endTime,
      availability.slotDuration
    );

    // Get booked appointments for this date
    const bookedAppointments = await Appointment.find({
      doctorId,
      appointmentDate: {
        $gte: new Date(appointmentDate.setHours(0, 0, 0, 0)),
        $lt: new Date(appointmentDate.setHours(23, 59, 59, 999))
      },
      status: { $in: ["confirmed", "pending"] }
    });

    // Filter out booked slots
    const bookedTimes = bookedAppointments.map(apt => apt.timeSlot.startTime);
    const availableSlots = slots.filter(slot => !bookedTimes.includes(slot));

    res.status(200).json({ availableSlots });
  } catch (error) {
    console.error("Error fetching available slots:", error);
    res.status(500).json({ message: "Error fetching available slots" });
  }
});

/**
 * Get available slots for next N days for a doctor
 * GET /api/appointments/available-slots-range/:doctorId
 */
router.get("/available-slots-range/:doctorId", async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { days = 30 } = req.query;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const availability = await Availability.find({
      doctorId,
      isActive: true
    });

    if (!availability.length) {
      return res.status(200).json({ availableSlotsRange: [] });
    }

    const availabilityMap = {};
    availability.forEach(av => {
      availabilityMap[av.dayOfWeek] = av;
    });

    const slotsRange = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < parseInt(days); i++) {
      const currentDate = new Date(today);
      currentDate.setDate(currentDate.getDate() + i);
      const dayOfWeek = currentDate.getDay();

      if (availabilityMap[dayOfWeek]) {
        const av = availabilityMap[dayOfWeek];
        const slots = generateTimeSlots(av.startTime, av.endTime, av.slotDuration);

        const bookedAppointments = await Appointment.find({
          doctorId,
          appointmentDate: {
            $gte: new Date(currentDate.setHours(0, 0, 0, 0)),
            $lt: new Date(currentDate.setHours(23, 59, 59, 999))
          },
          status: { $in: ["confirmed", "pending"] }
        });

        const bookedTimes = bookedAppointments.map(apt => apt.timeSlot.startTime);
        const availableSlots = slots.filter(slot => !bookedTimes.includes(slot));

        if (availableSlots.length > 0) {
          slotsRange.push({
            date: currentDate.toISOString().split('T')[0],
            slots: availableSlots
          });
        }
      }
    }

    res.status(200).json({ availableSlotsRange: slotsRange });
  } catch (error) {
    console.error("Error fetching available slots range:", error);
    res.status(500).json({ message: "Error fetching available slots range" });
  }
});

/**
 * Book an appointment
 * POST /api/appointments
 */
router.post("/", async (req, res) => {
  try {
    const {
      doctorId,
      patientEmail,
      patientPhone,
      patientName,
      appointmentDate,
      timeSlot,
      reason
    } = req.body;

    // Validate required fields
    if (
      !doctorId ||
      !patientEmail ||
      !patientPhone ||
      !patientName ||
      !appointmentDate ||
      !timeSlot
    ) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Check if slot is available
    const appointmentDateObj = new Date(appointmentDate);
    const existingAppointment = await Appointment.findOne({
      doctorId,
      appointmentDate: {
        $gte: new Date(appointmentDateObj.setHours(0, 0, 0, 0)),
        $lt: new Date(appointmentDateObj.setHours(23, 59, 59, 999))
      },
      "timeSlot.startTime": timeSlot.startTime,
      status: { $in: ["confirmed", "pending"] }
    });

    if (existingAppointment) {
      return res.status(409).json({ message: "This time slot is already booked" });
    }

    // Create appointment
    const appointment = new Appointment({
      doctorId,
      patientEmail,
      patientPhone,
      patientName,
      appointmentDate: new Date(appointmentDate),
      timeSlot,
      reason,
      status: "pending"
    });

    await appointment.save();

    // Send booking confirmation email
    try {
      const doctor = await Doctor.findById(doctorId, 'firstName lastName specialization');
      const doctorName = `${doctor.firstName} ${doctor.lastName}`;

      await emailService.sendBookingConfirmation({
        patientEmail,
        patientName,
        doctorName,
        appointmentDate: new Date(appointmentDate),
        timeSlot,
        reason
      });
    } catch (emailError) {
      console.error('Error sending booking confirmation email:', emailError);
      // Don't fail the appointment creation if email fails
    }

    res.status(201).json({
      message: "Appointment booked successfully",
      appointment
    });
  } catch (error) {
    console.error("Error booking appointment:", error);
    res.status(500).json({ message: "Error booking appointment" });
  }
});

/**
 * Get all appointments for a doctor
 * GET /api/appointments/doctor/:doctorId
 */
router.get("/doctor/:doctorId", authMiddleware, async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { status, startDate, endDate } = req.query;

    const query = { doctorId };

    if (status) {
      query.status = status;
    }

    if (startDate || endDate) {
      query.appointmentDate = {};
      if (startDate) {
        query.appointmentDate.$gte = new Date(startDate);
      }
      if (endDate) {
        query.appointmentDate.$lte = new Date(endDate);
      }
    }

    const appointments = await Appointment.find(query)
      .populate("doctorId", "firstName lastName specialization email")
      .sort({ appointmentDate: 1 });

    res.status(200).json({ appointments });
  } catch (error) {
    console.error("Error fetching appointments:", error);
    res.status(500).json({ message: "Error fetching appointments" });
  }
});

/**
 * Get appointments for a patient
 * GET /api/appointments/patient/:email
 */
router.get("/patient/:email", async (req, res) => {
  try {
    const { email } = req.params;
    const { status } = req.query;

    const query = { patientEmail: email };

    if (status) {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
      .populate("doctorId", "firstName lastName specialization email")
      .sort({ appointmentDate: -1 });

    res.status(200).json({ appointments });
  } catch (error) {
    console.error("Error fetching patient appointments:", error);
    res.status(500).json({ message: "Error fetching appointments" });
  }
});

/**
 * Get a single appointment
 * GET /api/appointments/:appointmentId
 */
router.get("/:appointmentId", async (req, res) => {
  try {
    const { appointmentId } = req.params;

    const appointment = await Appointment.findById(appointmentId)
      .populate("doctorId", "firstName lastName specialization email phone");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.status(200).json({ appointment });
  } catch (error) {
    console.error("Error fetching appointment:", error);
    res.status(500).json({ message: "Error fetching appointment" });
  }
});

/**
 * Approve appointment (Doctor only)
 * PATCH /api/appointments/:appointmentId/approve
 */
router.patch("/:appointmentId/approve", authMiddleware, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { meetingLink } = req.body;

    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      {
        status: "confirmed",
        approvedAt: Date.now(),
        meetingLink,
        updatedAt: Date.now()
      },
      { new: true }
    ).populate("doctorId", "firstName lastName specialization email");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Send appointment approval email
    try {
      const doctorName = `${appointment.doctorId.firstName} ${appointment.doctorId.lastName}`;

      await emailService.sendAppointmentApproval({
        patientEmail: appointment.patientEmail,
        patientName: appointment.patientName,
        doctorName,
        appointmentDate: appointment.appointmentDate,
        timeSlot: appointment.timeSlot,
        meetingLink
      });
    } catch (emailError) {
      console.error('Error sending appointment approval email:', emailError);
      // Don't fail the approval if email fails
    }

    res.status(200).json({
      message: "Appointment approved successfully",
      appointment
    });
  } catch (error) {
    console.error("Error approving appointment:", error);
    res.status(500).json({ message: "Error approving appointment" });
  }
});

/**
 * Complete appointment (Doctor only)
 * PATCH /api/appointments/:appointmentId/complete
 */
router.patch("/:appointmentId/complete", authMiddleware, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { doctorNotes } = req.body;

    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      {
        status: "completed",
        completedAt: Date.now(),
        doctorNotes,
        updatedAt: Date.now()
      },
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.status(200).json({
      message: "Appointment marked as completed",
      appointment
    });
  } catch (error) {
    console.error("Error completing appointment:", error);
    res.status(500).json({ message: "Error completing appointment" });
  }
});

/**
 * Reschedule appointment
 * POST /api/appointments/:appointmentId/reschedule
 */
router.post("/:appointmentId/reschedule", async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { newDate, newTimeSlot, reason } = req.body;

    if (!newDate || !newTimeSlot) {
      return res.status(400).json({ message: "New date and time slot are required" });
    }

    const originalAppointment = await Appointment.findById(appointmentId);
    if (!originalAppointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Check if new slot is available
    const newDateObj = new Date(newDate);
    const existingAppointment = await Appointment.findOne({
      doctorId: originalAppointment.doctorId,
      appointmentDate: {
        $gte: new Date(newDateObj.setHours(0, 0, 0, 0)),
        $lt: new Date(newDateObj.setHours(23, 59, 59, 999))
      },
      "timeSlot.startTime": newTimeSlot.startTime,
      status: { $in: ["confirmed", "pending"] }
    });

    if (existingAppointment) {
      return res.status(409).json({ message: "This time slot is already booked" });
    }

    // Create new appointment
    const newAppointment = new Appointment({
      doctorId: originalAppointment.doctorId,
      patientEmail: originalAppointment.patientEmail,
      patientPhone: originalAppointment.patientPhone,
      patientName: originalAppointment.patientName,
      appointmentDate: new Date(newDate),
      timeSlot: newTimeSlot,
      reason: originalAppointment.reason,
      status: "pending",
      rescheduledFrom: appointmentId
    });

    await newAppointment.save();

    // Cancel original appointment
    originalAppointment.status = "rescheduled";
    originalAppointment.updatedAt = Date.now();
    await originalAppointment.save();

    res.status(201).json({
      message: "Appointment rescheduled successfully",
      newAppointment
    });
  } catch (error) {
    console.error("Error rescheduling appointment:", error);
    res.status(500).json({ message: "Error rescheduling appointment" });
  }
});

/**
 * Update appointment (notes, meeting link, etc)
 * PATCH /api/appointments/:appointmentId
 */
router.patch("/:appointmentId", authMiddleware, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { notes, doctorNotes, meetingLink } = req.body;

    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      {
        ...(notes && { notes }),
        ...(doctorNotes && { doctorNotes }),
        ...(meetingLink && { meetingLink }),
        updatedAt: Date.now()
      },
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.status(200).json({
      message: "Appointment updated successfully",
      appointment
    });
  } catch (error) {
    console.error("Error updating appointment:", error);
    res.status(500).json({ message: "Error updating appointment" });
  }
});

/**
 * Cancel appointment
 * DELETE /api/appointments/:appointmentId
 */
router.delete("/:appointmentId", async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { cancelledBy, reason } = req.body;

    if (!cancelledBy) {
      return res.status(400).json({ message: "Cancelled by field is required" });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      {
        status: "cancelled",
        cancelledBy,
        cancellationReason: reason,
        updatedAt: Date.now()
      },
      { new: true }
    ).populate("doctorId", "firstName lastName specialization email");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Send appointment cancellation email
    try {
      const doctorName = `${appointment.doctorId.firstName} ${appointment.doctorId.lastName}`;

      await emailService.sendAppointmentCancellation({
        patientEmail: appointment.patientEmail,
        patientName: appointment.patientName,
        doctorName,
        appointmentDate: appointment.appointmentDate,
        timeSlot: appointment.timeSlot,
        reason: reason || 'Not specified'
      });
    } catch (emailError) {
      console.error('Error sending appointment cancellation email:', emailError);
      // Don't fail the cancellation if email fails
    }

    res.status(200).json({
      message: "Appointment cancelled successfully",
      appointment
    });
  } catch (error) {
    console.error("Error cancelling appointment:", error);
    res.status(500).json({ message: "Error cancelling appointment" });
  }
});

/**
 * Helper function to generate time slots
 */
function generateTimeSlots(startTime, endTime, durationInMinutes) {
  const slots = [];
  const [startHour, startMin] = startTime.split(":").map(Number);
  const [endHour, endMin] = endTime.split(":").map(Number);

  let currentHour = startHour;
  let currentMin = startMin;
  const endTotalMin = endHour * 60 + endMin;

  while (currentHour * 60 + currentMin < endTotalMin) {
    const slotStart = `${String(currentHour).padStart(2, "0")}:${String(
      currentMin
    ).padStart(2, "0")}`;
    slots.push(slotStart);

    currentMin += durationInMinutes;
    currentHour += Math.floor(currentMin / 60);
    currentMin = currentMin % 60;
  }

  return slots;
}

module.exports = router;
