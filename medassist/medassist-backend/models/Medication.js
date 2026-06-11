const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  dosage: {
    type: String,
    required: true
  },
  frequency: {
    type: String,
    required: true,
    enum: ['once-daily', 'twice-daily', 'three-times-daily', 'four-times-daily', 'as-needed', 'weekly', 'monthly']
  },
  route: {
    type: String,
    required: true,
    enum: ['oral', 'injection', 'topical', 'inhalation', 'nasal', 'eye', 'ear', 'rectal']
  },
  category: {
    type: String,
    required: true,
    enum: ['antibiotics', 'pain-relief', 'chronic-disease', 'vitamins', 'emergency', 'mental-health', 'allergy', 'diabetes', 'heart', 'other']
  },
  sideEffects: [{
    type: String,
    trim: true
  }],
  contraindications: [{
    type: String,
    trim: true
  }],
  interactions: [{
    medication: String,
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe'],
      default: 'moderate'
    },
    description: String
  }],
  warnings: [{
    type: String,
    trim: true
  }],
  storage: {
    temperature: {
      type: String,
      default: 'room-temperature'
    },
    humidity: {
      type: String,
      default: 'dry'
    },
    light: {
      type: String,
      default: 'protect-from-light'
    }
  },
  manufacturer: {
    type: String,
    trim: true
  },
  genericName: {
    type: String,
    trim: true
  },
  brandNames: [{
    type: String,
    trim: true
  }],
  activeIngredients: [{
    name: String,
    strength: String,
    unit: String
  }],
  form: {
    type: String,
    required: true,
    enum: ['tablet', 'capsule', 'liquid', 'injection', 'cream', 'ointment', 'inhaler', 'spray', 'patch', 'suppository']
  },
  strength: {
    value: {
      type: Number,
      required: true
    },
    unit: {
      type: String,
      required: true,
      enum: ['mg', 'g', 'mcg', 'ml', 'iu', 'percent']
    }
  },
  packageSize: {
    type: Number,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  prescriptionRequired: {
    type: Boolean,
    default: true
  },
  ageRestrictions: {
    minAge: Number,
    maxAge: Number,
    pediatric: {
      type: Boolean,
      default: false
    },
    geriatric: {
      type: Boolean,
      default: false
    }
  },
  pregnancyCategory: {
    type: String,
    enum: ['A', 'B', 'C', 'D', 'X', 'N']
  },
  controlledSubstance: {
    type: Boolean,
    default: false
  },
  schedule: {
    type: String,
    enum: ['I', 'II', 'III', 'IV', 'V', 'unscheduled'],
    default: 'unscheduled'
  },
  availability: {
    type: String,
    enum: ['in-stock', 'limited', 'out-of-stock', 'discontinued'],
    default: 'in-stock'
  },
  tags: [{
    type: String,
    trim: true
  }],
  images: [{
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  }
}, {
  timestamps: true
});

// Index for search functionality
medicationSchema.index({ name: 'text', description: 'text', genericName: 'text', brandNames: 'text' });
medicationSchema.index({ category: 1 });
medicationSchema.index({ prescriptionRequired: 1 });
medicationSchema.index({ availability: 1 });
medicationSchema.index({ 'activeIngredients.name': 1 });

// Virtual for full strength display
medicationSchema.virtual('fullStrength').get(function() {
  return `${this.strength.value} ${this.strength.unit}`;
});

// Method to check if medication is suitable for age
medicationSchema.methods.isSuitableForAge = function(age) {
  if (this.ageRestrictions.minAge && age < this.ageRestrictions.minAge) {
    return false;
  }
  if (this.ageRestrictions.maxAge && age > this.ageRestrictions.maxAge) {
    return false;
  }
  return true;
};

// Static method to find medications by category
medicationSchema.statics.findByCategory = function(category) {
  return this.find({ category, isActive: true });
};

// Static method to search medications
medicationSchema.statics.searchMedications = function(query, options = {}) {
  const {
    category,
    prescriptionRequired,
    maxPrice,
    inStockOnly = true
  } = options;

  let searchQuery = {
    isActive: true,
    $text: { $search: query }
  };

  if (category) {
    searchQuery.category = category;
  }

  if (prescriptionRequired !== undefined) {
    searchQuery.prescriptionRequired = prescriptionRequired;
  }

  if (maxPrice) {
    searchQuery.price = { $lte: maxPrice };
  }

  if (inStockOnly) {
    searchQuery.availability = 'in-stock';
  }

  return this.find(searchQuery).sort({ score: { $meta: 'textScore' } });
};

module.exports = mongoose.model('Medication', medicationSchema);
