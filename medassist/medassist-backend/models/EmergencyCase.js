const mongoose = require("mongoose");

const emergencySchema = new mongoose.Schema({
  symptoms: String,
  painLevel: Number,
  age: Number,
  urgency: String,
  status: {
    type: String,
    default: "Pending",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("EmergencyCase", emergencySchema);

