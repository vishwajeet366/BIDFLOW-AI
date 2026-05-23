/**
 * Email Service
 * Sends email notifications for critical events using Nodemailer.
 */
const { getTransporter } = require('../config/email');
const nodemailer = require('nodemailer');

/**
 * Send an email.
 * @param {Object} options - { to, subject, html }
 */
const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = await getTransporter();

    const info = await transporter.sendMail({
      from: '"BitFlow Tenders" <noreply@bitflow.com>',
      to,
      subject,
      html,
    });

    // Log the preview URL for Ethereal test emails
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`📧 Email preview: ${previewUrl}`);
    }

    return info;
  } catch (error) {
    console.error('Email service error:', error.message);
  }
};

/**
 * Send tender published notification email.
 */
const sendTenderPublishedEmail = (email, tenderTitle) =>
  sendEmail({
    to: email,
    subject: `New Tender Available: ${tenderTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #e2e8f0; padding: 32px; border-radius: 12px;">
        <h1 style="color: #34d399; margin-bottom: 16px;">🏗️ New Tender Published</h1>
        <p style="font-size: 16px; line-height: 1.6;">A new tender <strong>"${tenderTitle}"</strong> is now available for bidding on BitFlow.</p>
        <a href="http://localhost:5173/tenders" style="display: inline-block; margin-top: 24px; padding: 12px 24px; background: #10b981; color: white; text-decoration: none; border-radius: 8px; font-weight: bold;">View Tender →</a>
        <p style="margin-top: 32px; font-size: 12px; color: #94a3b8;">— BitFlow Tender Management System</p>
      </div>
    `,
  });

/**
 * Send bid status update email.
 */
const sendBidStatusEmail = (email, tenderTitle, status) =>
  sendEmail({
    to: email,
    subject: `Bid Update: ${tenderTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #e2e8f0; padding: 32px; border-radius: 12px;">
        <h1 style="color: #34d399; margin-bottom: 16px;">📋 Bid Status Update</h1>
        <p style="font-size: 16px; line-height: 1.6;">Your bid for <strong>"${tenderTitle}"</strong> has been updated to: <strong style="color: #fbbf24;">${status.toUpperCase()}</strong></p>
        <a href="http://localhost:5173/my-bids" style="display: inline-block; margin-top: 24px; padding: 12px 24px; background: #10b981; color: white; text-decoration: none; border-radius: 8px; font-weight: bold;">View My Bids →</a>
        <p style="margin-top: 32px; font-size: 12px; color: #94a3b8;">— BitFlow Tender Management System</p>
      </div>
    `,
  });

module.exports = { sendEmail, sendTenderPublishedEmail, sendBidStatusEmail };
