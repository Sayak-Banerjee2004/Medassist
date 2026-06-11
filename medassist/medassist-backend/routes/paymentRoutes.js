const express = require("express");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Payment = require("../models/Payment");

const router = express.Router();

router.post("/orders", async (req, res) => {
  try {
    const { appointmentId, provider = "manual" } = req.body;

    if (!appointmentId) {
      return res.status(400).json({ message: "Appointment is required" });
    }

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    const doctor = await Doctor.findById(appointment.doctorId);
    const amount = doctor?.consultationFee || 0;

    const payment = await Payment.create({
      appointmentId,
      doctorId: appointment.doctorId,
      patientEmail: appointment.patientEmail,
      provider,
      amount,
      currency: provider === "stripe" ? "USD" : "INR",
      providerOrderId: `${provider}_${Date.now()}_${appointmentId}`,
    });

    res.status(201).json({
      message: "Payment order created",
      payment,
      providerConfig: {
        provider,
        isLiveProviderConfigured: Boolean(
          process.env.RAZORPAY_KEY_ID || process.env.STRIPE_SECRET_KEY
        ),
      },
    });
  } catch (error) {
    console.error("Error creating payment order:", error);
    res.status(500).json({ message: "Error creating payment order" });
  }
});

router.patch("/:paymentId/status", async (req, res) => {
  try {
    const { status, providerPaymentId } = req.body;

    const payment = await Payment.findByIdAndUpdate(
      req.params.paymentId,
      {
        status,
        ...(providerPaymentId && { providerPaymentId }),
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    res.status(200).json({ message: "Payment updated", payment });
  } catch (error) {
    console.error("Error updating payment:", error);
    res.status(500).json({ message: "Error updating payment" });
  }
});

module.exports = router;
