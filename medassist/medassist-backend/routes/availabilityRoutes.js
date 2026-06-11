const express = require("express");
const Availability = require("../models/Availability");
const Doctor = require("../models/Doctor");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * Get availability for a doctor
 * GET /api/availability/:doctorId
 */
router.get("/:doctorId", async (req, res) => {
  try {
    const { doctorId } = req.params;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const availability = await Availability.find({
      doctorId,
      isActive: true
    }).sort({ dayOfWeek: 1 });

    res.status(200).json({
      doctor: {
        id: doctor._id,
        firstName: doctor.firstName,
        lastName: doctor.lastName,
        specialization: doctor.specialization,
        email: doctor.email
      },
      availability
    });
  } catch (error) {
    console.error("Error fetching availability:", error);
    res.status(500).json({ message: "Error fetching availability" });
  }
});

/**
 * Get all doctors with availability
 * GET /api/availability/list/all
 */
router.get("/list/all", async (req, res) => {
  try {
    const doctors = await Doctor.find({ isAvailable: true }).select(
      "firstName lastName specialization email yearsOfExperience consultationFee"
    );

    const doctorsWithAvailability = await Promise.all(
      doctors.map(async (doctor) => {
        const availability = await Availability.find({
          doctorId: doctor._id,
          isActive: true
        }).sort({ dayOfWeek: 1 });

        return {
          ...doctor.toObject(),
          availability
        };
      })
    );

    res.status(200).json({ doctors: doctorsWithAvailability });
  } catch (error) {
    console.error("Error fetching doctors with availability:", error);
    res.status(500).json({ message: "Error fetching doctors" });
  }
});

/**
 * Set availability for a doctor
 * POST /api/availability
 */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      doctorId,
      dayOfWeek,
      startTime,
      endTime,
      slotDuration,
      maxAppointmentsPerDay
    } = req.body;

    // Validate required fields
    if (!doctorId || dayOfWeek === undefined || !startTime || !endTime) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Validate dayOfWeek
    if (dayOfWeek < 0 || dayOfWeek > 6) {
      return res.status(400).json({ message: "Invalid day of week (0-6)" });
    }

    // Validate times
    if (startTime >= endTime) {
      return res.status(400).json({ message: "Start time must be before end time" });
    }

    // Check if doctor exists
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    // Check if availability already exists for this day
    const existingAvailability = await Availability.findOne({
      doctorId,
      dayOfWeek
    });

    if (existingAvailability) {
      // Update existing availability
      existingAvailability.startTime = startTime;
      existingAvailability.endTime = endTime;
      existingAvailability.slotDuration = slotDuration || 30;
      existingAvailability.maxAppointmentsPerDay = maxAppointmentsPerDay || 10;
      existingAvailability.updatedAt = Date.now();

      await existingAvailability.save();
      return res.status(200).json({
        message: "Availability updated successfully",
        availability: existingAvailability
      });
    }

    // Create new availability
    const availability = new Availability({
      doctorId,
      dayOfWeek,
      startTime,
      endTime,
      slotDuration: slotDuration || 30,
      maxAppointmentsPerDay: maxAppointmentsPerDay || 10
    });

    await availability.save();

    res.status(201).json({
      message: "Availability set successfully",
      availability
    });
  } catch (error) {
    console.error("Error setting availability:", error);
    res.status(500).json({ message: "Error setting availability" });
  }
});

/**
 * Get availability by ID
 * GET /api/availability/detail/:availabilityId
 */
router.get("/detail/:availabilityId", async (req, res) => {
  try {
    const { availabilityId } = req.params;

    const availability = await Availability.findById(availabilityId).populate(
      "doctorId",
      "firstName lastName specialization email"
    );

    if (!availability) {
      return res.status(404).json({ message: "Availability not found" });
    }

    res.status(200).json({ availability });
  } catch (error) {
    console.error("Error fetching availability:", error);
    res.status(500).json({ message: "Error fetching availability" });
  }
});

/**
 * Update availability
 * PATCH /api/availability/:availabilityId
 */
router.patch("/:availabilityId", authMiddleware, async (req, res) => {
  try {
    const { availabilityId } = req.params;
    const { startTime, endTime, slotDuration, maxAppointmentsPerDay, isActive } =
      req.body;

    // Validate if updating times
    if (startTime && endTime && startTime >= endTime) {
      return res.status(400).json({ message: "Start time must be before end time" });
    }

    const availability = await Availability.findByIdAndUpdate(
      availabilityId,
      {
        ...(startTime && { startTime }),
        ...(endTime && { endTime }),
        ...(slotDuration && { slotDuration }),
        ...(maxAppointmentsPerDay && { maxAppointmentsPerDay }),
        ...(isActive !== undefined && { isActive }),
        updatedAt: Date.now()
      },
      { new: true }
    );

    if (!availability) {
      return res.status(404).json({ message: "Availability not found" });
    }

    res.status(200).json({
      message: "Availability updated successfully",
      availability
    });
  } catch (error) {
    console.error("Error updating availability:", error);
    res.status(500).json({ message: "Error updating availability" });
  }
});

/**
 * Toggle availability active status
 * PATCH /api/availability/:availabilityId/toggle
 */
router.patch("/:availabilityId/toggle", authMiddleware, async (req, res) => {
  try {
    const { availabilityId } = req.params;

    const availability = await Availability.findById(availabilityId);
    if (!availability) {
      return res.status(404).json({ message: "Availability not found" });
    }

    availability.isActive = !availability.isActive;
    availability.updatedAt = Date.now();
    await availability.save();

    res.status(200).json({
      message: `Availability ${availability.isActive ? "enabled" : "disabled"}`,
      availability
    });
  } catch (error) {
    console.error("Error toggling availability:", error);
    res.status(500).json({ message: "Error toggling availability" });
  }
});

/**
 * Delete availability
 * DELETE /api/availability/:availabilityId
 */
router.delete("/:availabilityId", authMiddleware, async (req, res) => {
  try {
    const { availabilityId } = req.params;

    const availability = await Availability.findByIdAndDelete(availabilityId);

    if (!availability) {
      return res.status(404).json({ message: "Availability not found" });
    }

    res.status(200).json({ message: "Availability deleted successfully" });
  } catch (error) {
    console.error("Error deleting availability:", error);
    res.status(500).json({ message: "Error deleting availability" });
  }
});

/**
 * Bulk delete availabilities for a doctor
 * DELETE /api/availability/doctor/:doctorId
 */
router.delete("/doctor/:doctorId", authMiddleware, async (req, res) => {
  try {
    const { doctorId } = req.params;

    const result = await Availability.deleteMany({ doctorId });

    res.status(200).json({
      message: `Deleted ${result.deletedCount} availability records`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error("Error deleting availabilities:", error);
    res.status(500).json({ message: "Error deleting availabilities" });
  }
});

module.exports = router;
