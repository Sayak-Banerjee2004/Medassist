const express = require("express");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Payment = require("../models/Payment");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/analytics", authMiddleware, async (req, res) => {
  try {
    const [
      totalBookings,
      completedBookings,
      cancelledBookings,
      pendingBookings,
      confirmedBookings,
      doctors,
      paidPayments,
      topDoctors,
    ] = await Promise.all([
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: "completed" }),
      Appointment.countDocuments({ status: "cancelled" }),
      Appointment.countDocuments({ status: "pending" }),
      Appointment.countDocuments({ status: "confirmed" }),
      Doctor.countDocuments({ isAvailable: true }),
      Payment.find({ status: "paid" }),
      Appointment.aggregate([
        {
          $group: {
            _id: "$doctorId",
            totalAppointments: { $sum: 1 },
            completedAppointments: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
            },
            cancelledAppointments: {
              $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] },
            },
          },
        },
        { $sort: { totalAppointments: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "doctors",
            localField: "_id",
            foreignField: "_id",
            as: "doctor",
          },
        },
        { $unwind: "$doctor" },
        {
          $project: {
            totalAppointments: 1,
            completedAppointments: 1,
            cancelledAppointments: 1,
            doctorName: { $concat: ["$doctor.firstName", " ", "$doctor.lastName"] },
            specialization: "$doctor.specialization",
          },
        },
      ]),
    ]);

    const revenue = paidPayments.reduce((sum, payment) => sum + payment.amount, 0);
    const cancellationRate = totalBookings
      ? Number(((cancelledBookings / totalBookings) * 100).toFixed(1))
      : 0;

    res.status(200).json({
      totals: {
        totalBookings,
        completedBookings,
        cancelledBookings,
        pendingBookings,
        confirmedBookings,
        activeDoctors: doctors,
        revenue,
        cancellationRate,
      },
      topDoctors,
    });
  } catch (error) {
    console.error("Error fetching admin analytics:", error);
    res.status(500).json({ message: "Error fetching admin analytics" });
  }
});

module.exports = router;
