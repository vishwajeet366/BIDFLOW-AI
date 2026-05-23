/**
 * Bid Model
 * Represents a contractor's bid/proposal for a specific tender.
 * Includes AI-generated scores and fraud detection flags.
 */
const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema(
  {
    tender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tender',
      required: [true, 'Tender reference is required'],
    },
    contractor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Contractor reference is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Bid amount is required'],
      min: [0, 'Bid amount cannot be negative'],
    },
    proposal: {
      type: String,
      required: [true, 'Proposal description is required'],
      maxlength: [10000, 'Proposal cannot exceed 10000 characters'],
    },
    deliveryTimeline: {
      type: String,
      default: '',
    },
    documents: [
      {
        filename: String,
        originalName: String,
        path: String,
        size: Number,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    // AI-generated scores (populated by the scoring service)
    technicalScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },
    financialScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },
    experienceScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },
    complianceScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },
    aiScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },
    // Fraud detection results
    fraudFlag: {
      type: Boolean,
      default: false,
    },
    fraudReasons: [
      {
        type: String,
      },
    ],
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high', ''],
      default: 'low',
    },
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'accepted', 'rejected', 'withdrawn'],
      default: 'submitted',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Each contractor can only submit one bid per tender
bidSchema.index({ tender: 1, contractor: 1 }, { unique: true });
bidSchema.index({ tender: 1, aiScore: -1 });

module.exports = mongoose.model('Bid', bidSchema);
