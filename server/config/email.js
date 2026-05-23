/**
 * Email Configuration
 * Uses Nodemailer with Ethereal (test SMTP) by default.
 * Replace with real SMTP credentials for production.
 */
const nodemailer = require('nodemailer');

let transporter = null;

/**
 * Initialize the email transporter.
 * Creates an Ethereal test account if no SMTP config is provided.
 */
const getTransporter = async () => {
  if (transporter) return transporter;

  // Use Ethereal for testing — emails are captured but not actually sent
  const testAccount = await nodemailer.createTestAccount();

  transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });

  console.log('📧 Email transporter ready (Ethereal test mode)');
  console.log(`   Preview URL base: https://ethereal.email`);
  return transporter;
};

module.exports = { getTransporter };
