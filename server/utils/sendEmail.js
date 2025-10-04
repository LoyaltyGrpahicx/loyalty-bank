const nodemailer = require('nodemailer');

// Create a transporter object using the default SMTP transport
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: process.env.SMTP_PORT || 587,
    auth: {
        user: process.env.SMTP_USER || 'user@example.com', // Update with your email
        pass: process.env.SMTP_PASS || 'password' // Update with your password
    }
});

// For development: log the email content instead of sending
if (process.env.NODE_ENV === 'development') {
    console.log('Email sending is in development mode. Emails will be logged to console.');
}

// Send email function
const sendEmail = async (options) => {
    // In development, log the email instead of sending it
    if (process.env.NODE_ENV === 'development') {
        console.log('--- EMAIL SENDING (DEVELOPMENT) ---');
        console.log('To:', options.email);
        console.log('Subject:', options.subject);
        console.log('Message:', options.message);
        console.log('----------------------------------');
        return { message: 'Email logged (development mode)' };
    }

    // In production, send the actual email
    const mailOptions = {
        from: `"Loyalty Bank" <${process.env.FROM_EMAIL || 'noreply@loyaltybank.com'}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
        html: options.html || options.message // Use HTML if provided, otherwise use text
    };

    try {
        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error) {
        console.error('Error sending email:', error);
        throw new Error('Email could not be sent');
    }
};

module.exports = sendEmail;
