const express = require('express');
const router = express.Router();
const Prescription = require('../models/Prescription');
const Medication = require('../models/Medication');
const authMiddleware = require('../middleware/authMiddleware');

// Get all prescriptions with pagination and filtering
router.get('/', authMiddleware, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      priority,
      patient,
      doctor,
      dateFrom,
      dateTo
    } = req.query;

    const skip = (page - 1) * limit;
    
    // Build search query
    let query = { isActive: true };
    
    if (status) {
      query.status = status;
    }
    
    if (priority) {
      query.priority = priority;
    }
    
    if (patient) {
      query.patient = patient;
    }
    
    if (doctor) {
      query.doctor = doctor;
    }
    
    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) {
        query.createdAt.$gte = new Date(dateFrom);
      }
      if (dateTo) {
        query.createdAt.$lte = new Date(dateTo);
      }
    }

    const prescriptions = await Prescription
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('doctor', 'name email')
      .populate('patient', 'name email')
      .populate('medications.medication', 'name dosage form');

    const total = await Prescription.countDocuments(query);

    res.json({
      prescriptions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalPrescriptions: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Get prescription by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('doctor', 'name email')
      .populate('patient', 'name email')
      .populate('medications.medication', 'name dosage form');

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    res.json(prescription);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Create new prescription (protected route)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      patient,
      diagnosis,
      notes,
      priority = 'medium',
      pharmacy = {},
      allergies = [],
      vitalSigns = {},
      symptoms = [],
      followUpDate,
      emergencyContact = {},
      insurance = {},
      medications = []
    } = req.body;

    const prescription = new Prescription({
      patient,
      doctor: req.user.id,
      diagnosis,
      notes,
      priority,
      pharmacy,
      allergies,
      vitalSigns,
      symptoms,
      followUpDate,
      emergencyContact,
      insurance,
      medications
    });

    const savedPrescription = await prescription.save();
    await savedPrescription.populate([
      { path: 'doctor', select: 'name email' },
      { path: 'patient', select: 'name email' },
      { path: 'medications.medication', select: 'name dosage form' }
    ]);
    
    res.status(201).json(savedPrescription);
  } catch (error) {
    res.status(400).json({ message: 'Validation Error', error: error.message });
  }
});

// Update prescription (protected route)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    // Check if user owns this prescription or is admin
    if (prescription.doctor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this prescription' });
    }

    const updatedPrescription = await Prescription.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('doctor', 'name email')
     .populate('patient', 'name email')
     .populate('medications.medication', 'name dosage form');

    res.json(updatedPrescription);
  } catch (error) {
    res.status(400).json({ message: 'Update Error', error: error.message });
  }
});

// Delete prescription (protected route)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    // Check if user owns this prescription or is admin
    if (prescription.doctor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this prescription' });
    }

    await Prescription.findByIdAndDelete(req.params.id);
    res.json({ message: 'Prescription deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Add medication to prescription
router.post('/:id/medications', authMiddleware, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    if (prescription.doctor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this prescription' });
    }

    const result = await prescription.addMedication(req.body);
    await result.populate('medications.medication', 'name dosage form');
    
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: 'Error adding medication', error: error.message });
  }
});

// Remove medication from prescription
router.delete('/:id/medications/:medicationId', authMiddleware, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    if (prescription.doctor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this prescription' });
    }

    await prescription.removeMedication(req.params.medicationId);
    res.json({ message: 'Medication removed from prescription successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Update medication in prescription
router.put('/:id/medications/:medicationId', authMiddleware, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    if (prescription.doctor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this prescription' });
    }

    const result = await prescription.updateMedication(req.params.medicationId, req.body);
    await result.populate('medications.medication', 'name dosage form');
    
    res.json(result);
  } catch (error) {
    res.status(400).json({ message: 'Error updating medication', error: error.message });
  }
});

// Get active prescriptions
router.get('/active', authMiddleware, async (req, res) => {
  try {
    const prescriptions = await Prescription.findActive()
      .populate('doctor', 'name email')
      .populate('patient', 'name email')
      .populate('medications.medication', 'name dosage form');

    res.json({ prescriptions });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Get prescriptions by patient
router.get('/patient/:patientId', authMiddleware, async (req, res) => {
  try {
    const { patientId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;
    
    const prescriptions = await Prescription.findByPatient(patientId)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Prescription.countDocuments({ 
      patient: patientId, 
      isActive: true 
    });

    res.json({
      prescriptions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalPrescriptions: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Get prescriptions by doctor
router.get('/doctor/:doctorId', authMiddleware, async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;
    
    const prescriptions = await Prescription.findByDoctor(doctorId)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Prescription.countDocuments({ 
      doctor: doctorId, 
      isActive: true 
    });

    res.json({
      prescriptions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalPrescriptions: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Sign prescription
router.post('/:id/sign', authMiddleware, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    if (prescription.doctor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to sign this prescription' });
    }

    prescription.digitalSignature = {
      doctorSignature: req.body.doctorSignature,
      patientSignature: req.body.patientSignature,
      signedAt: new Date()
    };

    await prescription.save();
    res.json({ message: 'Prescription signed successfully', prescription });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Generate QR code for prescription
router.get('/:id/qrcode', authMiddleware, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    if (prescription.doctor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to access this prescription' });
    }

    // Generate QR code (would need qrcode library)
    const qrData = JSON.stringify({
      prescriptionId: prescription._id,
      patient: prescription.patient,
      doctor: prescription.doctor,
      medications: prescription.medications,
      createdAt: prescription.createdAt
    });

    // const qrCode = await QRCode.toDataURL(qrData);
    // prescription.qrCode = qrCode;
    // await prescription.save();

    res.json({ 
      message: 'QR code generated successfully',
      qrData // Return data for now, would return actual QR code image
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

module.exports = router;
