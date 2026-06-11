const express = require("express");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Review = require("../models/Review");

const router = express.Router();

async function refreshDoctorRating(doctorId) {
  const [stats] = await Review.aggregate([
    { $match: { doctorId } },
    {
      $group: {
        _id: "$doctorId",
        averageRating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  await Doctor.findByIdAndUpdate(doctorId, {
    averageRating: stats ? Number(stats.averageRating.toFixed(2)) : 0,
    reviewCount: stats ? stats.reviewCount : 0,
  });
}

router.get("/doctor/:doctorId", async (req, res) => {
  try {
    const reviews = await Review.find({ doctorId: req.params.doctorId })
      .sort({ createdAt: -1 })
      .limit(25);

    res.status(200).json({ reviews });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    res.status(500).json({ message: "Error fetching reviews" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { appointmentId, rating, comment } = req.body;

    if (!appointmentId || !rating) {
      return res.status(400).json({ message: "Appointment and rating are required" });
    }

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.status !== "completed") {
      return res.status(400).json({ message: "Only completed appointments can be reviewed" });
    }

    const review = await Review.create({
      appointmentId,
      doctorId: appointment.doctorId,
      patientName: appointment.patientName,
      patientEmail: appointment.patientEmail,
      rating: Number(rating),
      comment,
    });

    await refreshDoctorRating(appointment.doctorId);

    res.status(201).json({ message: "Review submitted", review });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This appointment already has a review" });
    }

    console.error("Error creating review:", error);
    res.status(500).json({ message: "Error creating review" });
  }
});

module.exports = router;
