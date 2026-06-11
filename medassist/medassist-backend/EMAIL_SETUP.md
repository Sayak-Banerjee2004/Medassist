# Email Notification System Setup

This guide will help you set up the real-time email notification system for MedAssist appointments.

## Features

The email system sends automated notifications for:
- **Booking Confirmation**: Sent when a patient books an appointment
- **Appointment Approval**: Sent when a doctor approves a pending appointment
- **Appointment Reminders**: Sent 24 hours and 1 hour before confirmed appointments
- **Cancellation Notifications**: Sent when appointments are cancelled

## Prerequisites

1. **Gmail Account**: You'll need a Gmail account to send emails
2. **App Password**: Generate an app password for secure email sending

## Setup Instructions

### 1. Enable 2-Factor Authentication on Gmail

1. Go to your Google Account settings
2. Navigate to Security → 2-Step Verification
3. Enable 2-factor authentication if not already enabled

### 2. Generate App Password

1. Go to Google Account settings
2. Navigate to Security → 2-Step Verification → App passwords
3. Select "Mail" and "Other (custom name)"
4. Enter "MedAssist" as the custom name
5. Copy the generated 16-character password

### 3. Configure Environment Variables

Update your `.env` file in the backend directory:

```env
# Email Configuration
EMAIL_USER=your-email@gmail.com
EMAIL_APP_PASSWORD=your-16-character-app-password
SUPPORT_EMAIL=support@medassist.com
```

**Important**: Replace the placeholder values with your actual Gmail address and app password.

### 4. Email Templates

The system uses Handlebars templates located in `templates/` directory:
- `booking-confirmation.hbs` - Sent when appointment is booked
- `appointment-approved.hbs` - Sent when appointment is approved
- `appointment-reminder.hbs` - Sent as reminders
- `appointment-cancelled.hbs` - Sent when appointment is cancelled

### 5. Testing the Email System

1. Start the backend server: `npm run dev`
2. Book an appointment through the frontend
3. Check your email for the booking confirmation
4. Approve the appointment (if you have admin/doctor access)
5. Verify approval email is sent

## How It Works

### Automatic Email Triggers

1. **Booking**: Email sent immediately when appointment is created
2. **Approval**: Email sent when doctor approves pending appointment
3. **Reminders**: Scheduled emails sent 24 hours and 1 hour before appointments
4. **Cancellation**: Email sent when appointment status changes to cancelled

### Scheduler Service

The system uses `node-cron` to automatically send reminders:
- Checks every 6 hours for 24-hour reminders
- Checks every hour for 1-hour reminders
- Runs automatically when the server starts

## Troubleshooting

### Emails Not Sending

1. **Check Environment Variables**: Ensure `EMAIL_USER` and `EMAIL_APP_PASSWORD` are correctly set
2. **Verify App Password**: Make sure you're using the app password, not your regular password
3. **Check Gmail Settings**: Ensure "Less secure app access" is enabled or use app passwords
4. **Server Logs**: Check console for email service connection errors

### Common Issues

- **"Authentication failed"**: Wrong email or app password
- **"Invalid login"**: Using regular password instead of app password
- **"Daily sending limit"**: Gmail has sending limits for free accounts

## Security Notes

- Never commit email credentials to version control
- Use app passwords instead of regular passwords
- Consider using dedicated email services for production (SendGrid, Mailgun, etc.)

## Production Deployment

For production, consider using:
- **SendGrid**: Professional email service with better deliverability
- **Mailgun**: Alternative email service
- **AWS SES**: Amazon's email service
- **Custom SMTP**: Your own email server

Update the `emailService.js` transporter configuration accordingly.