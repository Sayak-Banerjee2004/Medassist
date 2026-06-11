const mongoose = require("mongoose");

const availabilitySchema = new mongoose.Schema({
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doctor",
    required: true
  },
  dayOfWeek: {
    type: Number,
    enum: [0, 1, 2, 3, 4, 5, 6],  // 0 = Sunday, 6 = Saturday
    required: true
  },
  startTime: {
    type: String,  // HH:MM format
    required: true
  },
  endTime: {
    type: String,  // HH:MM format
    required: true
  },
  slotDuration: {
    type: Number,  // Duration in minutes (30, 60, etc)
    default: 30
  },
  maxAppointmentsPerDay: {
    type: Number,
    default: 10
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Ensure unique availability per doctor per day
availabilitySchema.index({ doctorId: 1, dayOfWeek: 1 }, { unique: true });

module.exports = mongoose.model("Availability", availabilitySchema);
