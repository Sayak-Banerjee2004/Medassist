const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const handlebars = require('handlebars');

class EmailService {
  constructor() {
    const emailUser = process.env.EMAIL_USER;
    const emailAppPassword = process.env.EMAIL_APP_PASSWORD;

    if (!emailUser || !emailAppPassword) {
      console.error(
        'Email service initialization failed: EMAIL_USER and EMAIL_APP_PASSWORD must be set in .env'
      );
      this.defaultTransporter = null;
      return;
    }

    this.defaultTransporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: emailUser,
        pass: emailAppPassword,
      },
    });

    this.defaultTransporter.verify((error, success) => {
      if (error) {
        console.error('Email service error:', error);
      } else {
        console.log('Email service is ready to send emails');
      }
    });
  }

  createTransporter(smtpConfig) {
    if (!smtpConfig) {
      return this.defaultTransporter;
    }

    if (!smtpConfig.user || !smtpConfig.pass) {
      console.warn('Incomplete custom SMTP configuration provided. Falling back to default transporter.');
      return this.defaultTransporter;
    }

    return nodemailer.createTransport({
      host: smtpConfig.host || 'smtp.gmail.com',
      port: smtpConfig.port || 465,
      secure: smtpConfig.secure !== undefined ? smtpConfig.secure : true,
      auth: {
        user: smtpConfig.user,
        pass: smtpConfig.pass,
      },
    });
  }

  // Load and compile email template
  loadTemplate(templateName, data) {
    try {
      const templatePath = path.join(__dirname, '../templates', `${templateName}.hbs`);
      const templateSource = fs.readFileSync(templatePath, 'utf8');
      const template = handlebars.compile(templateSource);
      return template(data);
    } catch (error) {
      console.error('Error loading template:', error);
      throw error;
    }
  }

  // Send email
  async sendEmail(to, subject, templateName, templateData, sendOptions = {}) {
    const { smtpConfig, from, supportEmail } = sendOptions;
    const transporter = this.createTransporter(smtpConfig);

    if (!transporter) {
      const error = new Error(
        'No email transporter is configured. Please set EMAIL_USER and EMAIL_APP_PASSWORD in .env or provide a valid smtpConfig.'
      );
      console.error(error);
      throw error;
    }

    try {
      const html = this.loadTemplate(templateName, {
        ...templateData,
        supportEmail: supportEmail || process.env.SUPPORT_EMAIL || 'support@medassist.com',
      });

      const mailOptions = {
        from:
          from ||
          (smtpConfig && smtpConfig.user) ||
          process.env.EMAIL_USER ||
          process.env.SUPPORT_EMAIL ||
          'support@medassist.com',
        to,
        subject,
        html,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', info.messageId);
      return info;
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }

  async sendRegistrationConfirmation(registrationData, sendOptions = {}) {
    const { to, name, role } = registrationData;

    const subject = 'Registration Successful - MedAssist';

    await this.sendEmail(to, subject, 'registration-confirmation', {
      name: name || 'User',
      role: role || 'user',
      supportEmail: process.env.SUPPORT_EMAIL || 'support@medassist.com',
    }, sendOptions);
  }

  async sendLoginOtp(loginData, sendOptions = {}) {
    const { to, name, otpCode } = loginData;
    const subject = 'Your MedAssist Login OTP';

    await this.sendEmail(to, subject, 'login-otp', {
      name: name || 'User',
      otpCode,
    }, sendOptions);
  }

  // Send appointment booking confirmation
  async sendBookingConfirmation(appointmentData) {
    const { patientEmail, patientName, doctorName, appointmentDate, timeSlot, reason } = appointmentData;

    const formattedDate = new Date(appointmentDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const subject = 'Appointment Booking Confirmation - MedAssist';

    await this.sendEmail(patientEmail, subject, 'booking-confirmation', {
      patientName,
      doctorName,
      appointmentDate: formattedDate,
      timeSlot: `${timeSlot.startTime} - ${timeSlot.endTime}`,
      reason: reason || 'Not specified',
      supportEmail: process.env.SUPPORT_EMAIL || 'support@medassist.com'
    });
  }

  // Send appointment approval notification
  async sendAppointmentApproval(appointmentData) {
    const { patientEmail, patientName, doctorName, appointmentDate, timeSlot, meetingLink } = appointmentData;

    const formattedDate = new Date(appointmentDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const subject = 'Appointment Approved - MedAssist';

    await this.sendEmail(patientEmail, subject, 'appointment-approved', {
      patientName,
      doctorName,
      appointmentDate: formattedDate,
      timeSlot: `${timeSlot.startTime} - ${timeSlot.endTime}`,
      meetingLink,
      supportEmail: process.env.SUPPORT_EMAIL || 'support@medassist.com'
    });
  }

  // Send appointment reminder (24 hours before)
  async sendAppointmentReminder(appointmentData) {
    const { patientEmail, patientName, doctorName, appointmentDate, timeSlot, meetingLink } = appointmentData;

    const formattedDate = new Date(appointmentDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const subject = 'Appointment Reminder - MedAssist';

    await this.sendEmail(patientEmail, subject, 'appointment-reminder', {
      patientName,
      doctorName,
      appointmentDate: formattedDate,
      timeSlot: `${timeSlot.startTime} - ${timeSlot.endTime}`,
      meetingLink,
      supportEmail: process.env.SUPPORT_EMAIL || 'support@medassist.com'
    });
  }

  // Send appointment cancellation notification
  async sendAppointmentCancellation(appointmentData) {
    const { patientEmail, patientName, doctorName, appointmentDate, timeSlot, reason } = appointmentData;

    const formattedDate = new Date(appointmentDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const subject = 'Appointment Cancelled - MedAssist';

    await this.sendEmail(patientEmail, subject, 'appointment-cancelled', {
      patientName,
      doctorName,
      appointmentDate: formattedDate,
      timeSlot: `${timeSlot.startTime} - ${timeSlot.endTime}`,
      reason: reason || 'Not specified',
      supportEmail: process.env.SUPPORT_EMAIL || 'support@medassist.com'
    });
  }
}

module.exports = new EmailService();