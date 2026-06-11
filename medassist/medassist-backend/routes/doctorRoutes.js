const express = require("express");
const Doctor = require("../models/Doctor");
const Availability = require("../models/Availability");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const {
      q,
      specialization,
      minFee,
      maxFee,
      minRating,
      available,
      sort = "rating",
    } = req.query;

    const query = {};

    if (available !== "false") {
      query.isAvailable = true;
    }

    if (q) {
      query.$text = { $search: q };
    }

    if (specialization && specialization !== "All") {
      query.specialization = specialization;
    }

    if (minFee || maxFee) {
      query.consultationFee = {};
      if (minFee) query.consultationFee.$gte = Number(minFee);
      if (maxFee) query.consultationFee.$lte = Number(maxFee);
    }

    if (minRating) {
      query.averageRating = { $gte: Number(minRating) };
    }

    const sortOptions = {
      fee: { consultationFee: 1, averageRating: -1 },
      experience: { yearsOfExperience: -1, averageRating: -1 },
      name: { firstName: 1, lastName: 1 },
      rating: { averageRating: -1, reviewCount: -1 },
    };

    const doctors = await Doctor.find(query)
      .select("-password")
      .sort(sortOptions[sort] || sortOptions.rating)
      .limit(50);

    const doctorsWithAvailability = await Promise.all(
      doctors.map(async (doctor) => {
        const availability = await Availability.find({
          doctorId: doctor._id,
          isActive: true,
        }).sort({ dayOfWeek: 1 });

        return {
          ...doctor.toObject(),
          availability,
        };
      })
    );

    res.status(200).json({ doctors: doctorsWithAvailability });
  } catch (error) {
    console.error("Error searching doctors:", error);
    res.status(500).json({ message: "Error searching doctors" });
  }
});

module.exports = router;
