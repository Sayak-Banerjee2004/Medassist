const cron = require('node-cron');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const emailService = require('./emailService');

class SchedulerService {
  constructor() {
    this.initJobs();
  }

  initJobs() {
    // Send appointment reminders 24 hours before
    cron.schedule('0 */6 * * *', async () => { // Run every 6 hours
      console.log('Checking for appointment reminders...');
      await this.sendAppointmentReminders();
    });

    // Send appointment reminders 1 hour before
    cron.schedule('0 * * * *', async () => { // Run every hour
      console.log('Checking for 1-hour appointment reminders...');
      await this.sendOneHourReminders();
    });

    console.log('Scheduler service initialized');
  }

  async sendAppointmentReminders() {
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const dayAfterTomorrow = new Date(tomorrow);
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

      // Find confirmed appointments for tomorrow
      const appointments = await Appointment.find({
        status: 'confirmed',
        appointmentDate: {
          $gte: tomorrow,
          $lt: dayAfterTomorrow
        }
      }).populate('doctorId', 'firstName lastName specialization email');

      for (const appointment of appointments) {
        try {
          const doctorName = `${appointment.doctorId.firstName} ${appointment.doctorId.lastName}`;

          await emailService.sendAppointmentReminder({
            patientEmail: appointment.patientEmail,
            patientName: appointment.patientName,
            doctorName,
            appointmentDate: appointment.appointmentDate,
            timeSlot: appointment.timeSlot,
            meetingLink: appointment.meetingLink
          });

          console.log(`Reminder sent for appointment ${appointment._id}`);
        } catch (error) {
          console.error(`Failed to send reminder for appointment ${appointment._id}:`, error);
        }
      }
    } catch (error) {
      console.error('Error sending appointment reminders:', error);
    }
  }

  async sendOneHourReminders() {
    try {
      const now = new Date();
      const oneHourFromNow = new Date(now.getTime() + (60 * 60 * 1000)); // 1 hour from now

      // Find confirmed appointments within the next hour
      const appointments = await Appointment.find({
        status: 'confirmed',
        appointmentDate: {
          $gte: now,
          $lte: oneHourFromNow
        }
      }).populate('doctorId', 'firstName lastName specialization email');

      for (const appointment of appointments) {
        try {
          const doctorName = `${appointment.doctorId.firstName} ${appointment.doctorId.lastName}`;

          await emailService.sendAppointmentReminder({
            patientEmail: appointment.patientEmail,
            patientName: appointment.patientName,
            doctorName,
            appointmentDate: appointment.appointmentDate,
            timeSlot: appointment.timeSlot,
            meetingLink: appointment.meetingLink
          });

          console.log(`1-hour reminder sent for appointment ${appointment._id}`);
        } catch (error) {
          console.error(`Failed to send 1-hour reminder for appointment ${appointment._id}:`, error);
        }
      }
    } catch (error) {
      console.error('Error sending 1-hour appointment reminders:', error);
    }
  }

  // Method to send immediate reminder (can be called manually)
  async sendImmediateReminder(appointmentId) {
    try {
      const appointment = await Appointment.findById(appointmentId)
        .populate('doctorId', 'firstName lastName specialization email');

      if (!appointment || appointment.status !== 'confirmed') {
        throw new Error('Appointment not found or not confirmed');
      }

      const doctorName = `${appointment.doctorId.firstName} ${appointment.doctorId.lastName}`;

      await emailService.sendAppointmentReminder({
        patientEmail: appointment.patientEmail,
        patientName: appointment.patientName,
        doctorName,
        appointmentDate: appointment.appointmentDate,
        timeSlot: appointment.timeSlot,
        meetingLink: appointment.meetingLink
      });

      console.log(`Immediate reminder sent for appointment ${appointment._id}`);
    } catch (error) {
      console.error('Error sending immediate reminder:', error);
      throw error;
    }
  }
}

module.exports = new SchedulerService();