const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const axios = require("axios");
const Doctor = require("../models/Doctor");
const User = require("../models/User");
const emailService = require("../utils/emailService");

const router = express.Router();

const isValidEmail = (email) => {
  if (typeof email !== "string") return false;
  const normalized = email.trim();
  if (normalized.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(normalized);
};

const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const getUserModelByRole = (role) => {
  return role === "doctor" ? Doctor : User;
};

// VERIFY CAPTCHA
const verifyCaptcha = async (captchaResponse) => {
  try {
    const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    if (!secretKey) {
      console.warn("RECAPTCHA_SECRET_KEY not set, skipping verification");
      return true; // For development, allow if no key
    }

    const response = await axios.post(
      `https://www.google.com/recaptcha/api/siteverify?secret=${secretKey}&response=${captchaResponse}`
    );

    return response.data.success;
  } catch (error) {
    console.error("CAPTCHA verification error:", error);
    return false;
  }
};

// CHECK EMAIL EXISTS
router.post("/check-email", async (req, res) => {
  try {
    const { email, role } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "Invalid email address" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    let existingUser = null;

    if (role === "doctor") {
      existingUser = await Doctor.findOne({ email: normalizedEmail });
    } else {
      existingUser = await User.findOne({ email: normalizedEmail });
    }

    if (existingUser) {
      return res.status(200).json({ exists: true, message: "Email already exists" });
    }

    res.status(200).json({ exists: false, message: "Email is available" });

  } catch (error) {
    res.status(500).json({ message: "Error checking email" });
  }
});

// REGISTER (for testing)
router.post("/register", async (req, res) => {
  try {
    const {
      email,
      password,
      firstName = "Doctor",
      lastName = "User",
      specialization = "General Practice",
      yearsOfExperience = 0,
      consultationFee = 0,
      phone = "",
      captchaResponse,
    } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "Invalid email address" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Verify CAPTCHA
    const isCaptchaValid = await verifyCaptcha(captchaResponse);
    if (!isCaptchaValid) {
      return res.status(400).json({ message: "CAPTCHA verification failed" });
    }

    const existingDoctor = await Doctor.findOne({ email: normalizedEmail });
    if (existingDoctor) {
      return res.status(409).json({ message: "Doctor already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const doctor = new Doctor({
      email: normalizedEmail,
      password: hashedPassword,
      firstName,
      lastName,
      specialization,
      yearsOfExperience,
      consultationFee,
      phone,
    });

    await doctor.save();

    let emailSent = false;
    try {
      await emailService.sendRegistrationConfirmation({
        to: normalizedEmail,
        name: `${firstName} ${lastName}`.trim(),
        role: "doctor",
      });
      emailSent = true;
    } catch (e) {
      emailSent = false;
    }

    res.status(201).json({ message: "Doctor registered", doctorId: doctor._id, emailSent });

  } catch (error) {
    res.status(500).json({ message: "Error registering doctor" });
  }
});

// REGISTER USER
router.post("/register-user", async (req, res) => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      phone = "",
      dateOfBirth,
      address = "",
      captchaResponse,
    } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ message: "Email, password, firstName, and lastName are required" });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "Invalid email address" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Verify CAPTCHA
    const isCaptchaValid = await verifyCaptcha(captchaResponse);
    if (!isCaptchaValid) {
      return res.status(400).json({ message: "CAPTCHA verification failed" });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      email: normalizedEmail,
      password: hashedPassword,
      firstName,
      lastName,
      phone,
      dateOfBirth,
      address,
    });

    await user.save();

    let emailSent = false;
    try {
      await emailService.sendRegistrationConfirmation({
        to: normalizedEmail,
        name: `${firstName} ${lastName}`.trim(),
        role: "user",
      });
      emailSent = true;
    } catch (e) {
      emailSent = false;
    }

    res.status(201).json({ message: "User registered", userId: user._id, emailSent });

  } catch (error) {
    res.status(500).json({ message: "Error registering user" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!isValidEmail(normalizedEmail) || !password) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const userRole = role === "doctor" ? "doctor" : "user";
    const Model = getUserModelByRole(userRole);

    const user = await Model.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const otpCode = generateOtp();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    user.loginOtpCode = otpCode;
    user.loginOtpExpiry = otpExpiry;
    await user.save();

    const { emailConfig = {} } = req.body;
    const smtpConfig = emailConfig.emailUser && emailConfig.emailAppPassword ? {
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      user: emailConfig.emailUser,
      pass: emailConfig.emailAppPassword,
    } : null;

    const sendOptions = {
      smtpConfig,
      from: emailConfig.emailUser,
      supportEmail: emailConfig.supportEmail,
    };

    try {
      await emailService.sendLoginOtp({
        to: normalizedEmail,
        name: `${user.firstName || "User"} ${user.lastName || ""}`.trim(),
        otpCode,
      }, sendOptions);
    } catch (error) {
      console.error("Failed to send login OTP:", error);

      const authError = error && (error.code === "EAUTH" || /BadCredentials/i.test(error.message));
      const noTransporterError = error && /No email transporter is configured/i.test(error.message);
      const message = authError
        ? "Unable to send OTP email: invalid email credentials. Check EMAIL_USER and EMAIL_APP_PASSWORD."
        : noTransporterError
          ? "Unable to send OTP email: email service is not configured. Check your .env settings."
          : "Unable to send OTP email";

      return res.status(500).json({ message });
    }

    res.status(200).json({
      requiresOtp: true,
      message: "OTP sent to your email. Enter it to complete login.",
      role: userRole,
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Login error" });
  }
});

router.post("/verify-otp", async (req, res) => {
  try {
    const { email, role, otp } = req.body;
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const userRole = role === "doctor" ? "doctor" : "user";

    if (!isValidEmail(normalizedEmail) || !otp) {
      return res.status(400).json({ message: "Invalid OTP verification request" });
    }

    const Model = getUserModelByRole(userRole);
    const user = await Model.findOne({ email: normalizedEmail });
    if (!user || !user.loginOtpCode || !user.loginOtpExpiry) {
      return res.status(400).json({ message: "OTP not found or expired" });
    }

    const now = new Date();
    if (user.loginOtpExpiry < now || user.loginOtpCode !== otp.trim()) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    user.loginOtpCode = null;
    user.loginOtpExpiry = null;
    await user.save();

    const token = jwt.sign(
      { id: user._id, role: userRole },
      process.env.JWT_SECRET || "SECRET_KEY",
      { expiresIn: "1d" }
    );

    if (userRole === "doctor") {
      return res.status(200).json({
        token,
        role: "doctor",
        doctorId: user._id,
        doctor: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          specialization: user.specialization,
        },
      });
    }

    res.status(200).json({
      token,
      role: userRole,
      userId: user._id,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("OTP verification error:", error);
    res.status(500).json({ message: "OTP verification error" });
  }
});

// Existing fallback login route removed in favor of OTP flow.

module.exports = router;

