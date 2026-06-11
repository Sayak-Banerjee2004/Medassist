const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    patientEmail: {
      type: String,
      required: true,
    },
    patientPhone: {
      type: String,
      required: true,
    },
    patientName: {
      type: String,
      required: true,
    },
    appointmentDate: {
      type: Date,
      required: true,
    },
    timeSlot: {
      startTime: String, // HH:MM format
      endTime: String, // HH:MM format
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled", "rescheduled"],
      default: "pending",
    },
    reason: {
      type: String,
      required: false,
    },
    notes: {
      type: String,
      required: false,
    },
    doctorNotes: {
      type: String,
      required: false,
    },
    meetingLink: {
      type: String,
      required: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
    cancelledBy: {
      type: String,
      enum: ["doctor", "patient", "system"],
      required: false,
    },
    cancellationReason: {
      type: String,
      required: false,
    },
    approvedAt: {
      type: Date,
      required: false,
    },
    completedAt: {
      type: Date,
      required: false,
    },
    rescheduledFrom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: false,
    },
  },
  { timestamps: true }
);

// Add index for faster queries
appointmentSchema.index({ doctorId: 1, appointmentDate: 1 });
appointmentSchema.index({ patientEmail: 1, appointmentDate: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ doctorId: 1, status: 1 });

module.exports = mongoose.model("Appointment", appointmentSchema);
