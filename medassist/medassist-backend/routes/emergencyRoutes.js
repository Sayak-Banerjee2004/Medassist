const protect = require("../middleware/authMiddleware");
const express = require("express");
const router = express.Router();
const EmergencyCase = require("../models/EmergencyCase");

// Create Emergency Case (Public)
router.post("/", async (req, res) => {
  try {
    const { symptoms, painLevel, age } = req.body;

    let urgency = "Mild";
    const lowerSymptoms = symptoms.toLowerCase();

    if (
      painLevel >= 8 ||
      lowerSymptoms.includes("chest") ||
      lowerSymptoms.includes("breathing") ||
      lowerSymptoms.includes("blood") ||
      lowerSymptoms.includes("unconscious")
    ) {
      urgency = "Emergency";
    } else if (painLevel >= 5) {
      urgency = "Moderate";
    }

    if (age > 60 && painLevel >= 5) {
      urgency = "Emergency";
    }

    const newCase = new EmergencyCase({
      symptoms,
      painLevel,
      age,
      urgency,
      status: "Pending",
    });

    await newCase.save();

    res.status(200).json({ urgency });

  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});


// 🔐 GET All Cases (Protected)
router.get("/", protect, async (req, res) => {
  try {
    const cases = await EmergencyCase.find().sort({ createdAt: -1 });
    res.status(200).json(cases);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});


// 🔐 Update Status (Protected)
router.patch("/:id", protect, async (req, res) => {
  try {
    const { status } = req.body;

    const updatedCase = await EmergencyCase.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.status(200).json(updatedCase);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});


// 🔐 Delete Case (Protected)
router.delete("/:id", protect, async (req, res) => {
  try {
    await EmergencyCase.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Case deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;

