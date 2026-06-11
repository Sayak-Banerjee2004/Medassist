const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor', // In a real app, this would be a Patient model
    required: true
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  medications: [{
    medication: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Medication',
      required: true
    },
    dosage: {
      type: String,
      required: true
    },
    frequency: {
      type: String,
      required: true
    },
    duration: {
      type: String,
      required: true
    },
    instructions: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true
    },
    refills: {
      type: Number,
      default: 0
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  diagnosis: {
    type: String,
    required: true
  },
  notes: {
    type: String
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled', 'expired'],
    default: 'active'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  pharmacy: {
    name: String,
    address: String,
    phone: String,
    fax: String,
    email: String
  },
  allergies: [{
    allergen: String,
    reaction: String,
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe']
    }
  }],
  vitalSigns: {
    bloodPressure: String,
    heartRate: Number,
    temperature: Number,
    weight: Number,
    height: Number
  },
  symptoms: [{
    type: String
  }],
  followUpDate: Date,
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String
  },
  insurance: {
    provider: String,
    policyNumber: String,
    groupNumber: String
  },
  digitalSignature: {
    doctorSignature: String,
    patientSignature: String,
    signedAt: Date
  },
  qrCode: String,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for search functionality
prescriptionSchema.index({ patient: 1, doctor: 1 });
prescriptionSchema.index({ status: 1 });
prescriptionSchema.index({ 'medications.medication': 1 });
prescriptionSchema.index({ createdAt: -1 });

// Virtual for checking if prescription is expired
prescriptionSchema.virtual('isExpired').get(function() {
  const now = new Date();
  return this.medications.some(med => med.endDate < now);
});

// Virtual for getting active medications
prescriptionSchema.virtual('activeMedications').get(function() {
  const now = new Date();
  return this.medications.filter(med => 
    med.isActive && 
    med.startDate <= now && 
    med.endDate >= now
  );
});

// Method to add medication to prescription
prescriptionSchema.methods.addMedication = function(medicationData) {
  this.medications.push(medicationData);
  return this.save();
};

// Method to remove medication from prescription
prescriptionSchema.methods.removeMedication = function(medicationId) {
  this.medications = this.medications.filter(med => 
    med._id.toString() !== medicationId.toString()
  );
  return this.save();
};

// Method to update medication
prescriptionSchema.methods.updateMedication = function(medicationId, updateData) {
  const medication = this.medications.id(medicationId);
  if (medication) {
    Object.assign(medication, updateData);
  }
  return this.save();
};

// Static method to find prescriptions by patient
prescriptionSchema.statics.findByPatient = function(patientId) {
  return this.find({ patient: patientId, isActive: true })
    .populate('doctor', 'name email')
    .populate('medications.medication', 'name dosage form');
};

// Static method to find prescriptions by doctor
prescriptionSchema.statics.findByDoctor = function(doctorId) {
  return this.find({ doctor: doctorId, isActive: true })
    .populate('patient', 'name email')
    .populate('medications.medication', 'name dosage form');
};

// Static method to find active prescriptions
prescriptionSchema.statics.findActive = function() {
  const now = new Date();
  return this.find({
    status: 'active',
    isActive: true,
    'medications.endDate': { $gte: now }
  })
    .populate('doctor', 'name email')
    .populate('patient', 'name email')
    .populate('medications.medication', 'name dosage form');
};

module.exports = mongoose.model('Prescription', prescriptionSchema);
