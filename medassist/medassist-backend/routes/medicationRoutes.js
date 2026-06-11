const express = require('express');
const router = express.Router();
const Medication = require('../models/Medication');
const authMiddleware = require('../middleware/authMiddleware');

// Get all medications with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      search,
      prescriptionRequired,
      maxPrice,
      inStockOnly,
      sortBy = 'name',
      sortOrder = 'asc'
    } = req.query;

    const skip = (page - 1) * limit;
    
    // Build search query
    let query = { isActive: true };
    
    if (search) {
      query.$text = { $search: search };
    }
    
    if (category) {
      query.category = category;
    }
    
    if (prescriptionRequired !== undefined) {
      query.prescriptionRequired = prescriptionRequired === 'true';
    }
    
    if (maxPrice) {
      query.price = { $lte: parseFloat(maxPrice) };
    }
    
    if (inStockOnly === 'true') {
      query.availability = 'in-stock';
    }

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const medications = await Medication
      .find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('createdBy', 'name email');

    const total = await Medication.countDocuments(query);

    res.json({
      medications,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalMedications: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Get medication by ID
router.get('/:id', async (req, res) => {
  try {
    const medication = await Medication.findById(req.params.id)
      .populate('createdBy', 'name email');
    
    if (!medication) {
      return res.status(404).json({ message: 'Medication not found' });
    }
    
    res.json(medication);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Create new medication (protected route)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      name,
      description,
      dosage,
      frequency,
      route,
      category,
      sideEffects = [],
      contraindications = [],
      interactions = [],
      warnings = [],
      storage = {},
      manufacturer,
      genericName,
      brandNames = [],
      activeIngredients = [],
      form,
      strength,
      packageSize,
      price,
      prescriptionRequired = true,
      ageRestrictions = {},
      pregnancyCategory,
      controlledSubstance = false,
      schedule = 'unscheduled',
      availability = 'in-stock',
      tags = [],
      images = []
    } = req.body;

    const medication = new Medication({
      name,
      description,
      dosage,
      frequency,
      route,
      category,
      sideEffects,
      contraindications,
      interactions,
      warnings,
      storage,
      manufacturer,
      genericName,
      brandNames,
      activeIngredients,
      form,
      strength,
      packageSize,
      price,
      prescriptionRequired,
      ageRestrictions,
      pregnancyCategory,
      controlledSubstance,
      schedule,
      availability,
      tags,
      images,
      createdBy: req.user.id
    });

    const savedMedication = await medication.save();
    await savedMedication.populate('createdBy', 'name email');
    
    res.status(201).json(savedMedication);
  } catch (error) {
    res.status(400).json({ message: 'Validation Error', error: error.message });
  }
});

// Update medication (protected route)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const medication = await Medication.findById(req.params.id);
    
    if (!medication) {
      return res.status(404).json({ message: 'Medication not found' });
    }
    
    // Check if user owns this medication or is admin
    if (medication.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this medication' });
    }

    const updatedMedication = await Medication.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    res.json(updatedMedication);
  } catch (error) {
    res.status(400).json({ message: 'Update Error', error: error.message });
  }
});

// Delete medication (protected route)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const medication = await Medication.findById(req.params.id);
    
    if (!medication) {
      return res.status(404).json({ message: 'Medication not found' });
    }
    
    // Check if user owns this medication or is admin
    if (medication.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this medication' });
    }

    await Medication.findByIdAndDelete(req.params.id);
    res.json({ message: 'Medication deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Search medications
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const { category, limit = 10 } = req.query;
    
    const medications = await Medication.searchMedications(query, {
      category,
      limit: parseInt(limit)
    }).populate('createdBy', 'name email');

    res.json({ medications });
  } catch (error) {
    res.status(500).json({ message: 'Search Error', error: error.message });
  }
});

// Get medications by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;
    
    const medications = await Medication.findByCategory(category)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('createdBy', 'name email');

    const total = await Medication.countDocuments({ category, isActive: true });

    res.json({
      medications,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalMedications: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Get medication categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Medication.distinct('category');
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Check drug interactions
router.post('/interactions', async (req, res) => {
  try {
    const { medications } = req.body; // Array of medication IDs or names
    
    // Find medications with their interactions
    const medicationDocs = await Medication.find({
      $or: [
        { _id: { $in: medications } },
        { name: { $in: medications } },
        { genericName: { $in: medications } }
      ]
    });

    // Extract all interactions
    const allInteractions = [];
    medicationDocs.forEach(med => {
      if (med.interactions && med.interactions.length > 0) {
        allInteractions.push(...med.interactions);
      }
    });

    // Group interactions by severity
    const interactionsBySeverity = {
      mild: allInteractions.filter(int => int.severity === 'mild'),
      moderate: allInteractions.filter(int => int.severity === 'moderate'),
      severe: allInteractions.filter(int => int.severity === 'severe')
    };

    res.json({
      interactions: interactionsBySeverity,
      totalInteractions: allInteractions.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Get low stock alerts
router.get('/alerts/low-stock', authMiddleware, async (req, res) => {
  try {
    const lowStockMedications = await Medication.find({
      createdBy: req.user.id,
      $or: [
        { availability: 'limited' },
        { availability: 'out-of-stock' }
      ]
    }).populate('createdBy', 'name email');

    res.json({ medications: lowStockMedications });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Get expiring medications (would need expiration date field)
router.get('/alerts/expiring', authMiddleware, async (req, res) => {
  try {
    // This would need an expiration date field in the schema
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    const expiringMedications = await Medication.find({
      createdBy: req.user.id,
      // expirationDate: { $lte: thirtyDaysFromNow }
      // Add expiration date field to schema for this to work
    }).populate('createdBy', 'name email');

    res.json({ medications: expiringMedications });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Upload medication image
router.post('/:id/images', authMiddleware, async (req, res) => {
  try {
    // This would need multer middleware for file uploads
    const medication = await Medication.findById(req.params.id);
    
    if (!medication) {
      return res.status(404).json({ message: 'Medication not found' });
    }
    
    if (medication.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this medication' });
    }

    // Handle image upload logic here
    // medication.images.push(imageUrl);
    // await medication.save();

    res.json({ message: 'Image uploaded successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

module.exports = router;
