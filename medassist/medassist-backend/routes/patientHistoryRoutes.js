const express = require("express");
const Appointment = require("../models/Appointment");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/:email", authMiddleware, async (req, res) => {
  try {
    const patientEmail = req.params.email.toLowerCase();

    const appointments = await Appointment.find({ patientEmail })
      .populate("doctorId", "firstName lastName specialization email")
      .sort({ appointmentDate: -1 });

    const visitNotes = appointments
      .filter((appointment) => appointment.doctorNotes || appointment.notes)
      .map((appointment) => ({
        appointmentId: appointment._id,
        appointmentDate: appointment.appointmentDate,
        doctor: appointment.doctorId,
        status: appointment.status,
        reason: appointment.reason,
        notes: appointment.notes,
        doctorNotes: appointment.doctorNotes,
      }));

    res.status(200).json({
      patientEmail,
      appointments,
      visitNotes,
      prescriptions: [],
    });
  } catch (error) {
    console.error("Error fetching patient history:", error);
    res.status(500).json({ message: "Error fetching patient history" });
  }
});

module.exports = router;
