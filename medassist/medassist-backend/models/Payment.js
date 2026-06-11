const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    patientEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    provider: {
      type: String,
      enum: ["razorpay", "stripe", "manual"],
      default: "manual",
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },
    status: {
      type: String,
      enum: ["created", "paid", "failed", "refunded"],
      default: "created",
    },
    providerOrderId: {
      type: String,
      default: "",
    },
    providerPaymentId: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

paymentSchema.index({ appointmentId: 1, status: 1 });
paymentSchema.index({ doctorId: 1, status: 1 });

module.exports = mongoose.model("Payment", paymentSchema);
