const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
      required: true,
    },
    specialization: {
      type: String,
      required: true,
      enum: [
        "General Practice",
        "Cardiology",
        "Pediatrics",
        "Dermatology",
        "Orthopedics",
        "Psychiatry",
        "Neurology",
        "Oncology",
        "Other",
      ],
    },
    qualifications: {
      type: String,
      default: "",
    },
    yearsOfExperience: {
      type: Number,
      default: 0,
    },
    phone: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      default: "",
    },
    profileImageUrl: {
      type: String,
      default: null,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    consultationFee: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    loginOtpCode: {
      type: String,
      default: null,
    },
    loginOtpExpiry: {
      type: Date,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

doctorSchema.index({
  firstName: "text",
  lastName: "text",
  specialization: "text",
  qualifications: "text",
  bio: "text",
});
doctorSchema.index({ specialization: 1, consultationFee: 1, averageRating: -1 });

module.exports = mongoose.model("Doctor", doctorSchema);
