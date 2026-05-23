/**
 * Tender Model
 * Represents a tender/bid-request posted by an admin.
 * Tracks lifecycle from draft → published → closed → awarded.
 */
const mongoose = require('mongoose');

const tenderSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tender title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'IT & Software',
        'Construction',
        'Consulting',
        'Healthcare',
        'Education',
        'Manufacturing',
        'Transportation',
        'Energy',
        'Other',
      ],
    },
    budget: {
      min: {
        type: Number,
        required: [true, 'Minimum budget is required'],
        min: [0, 'Budget cannot be negative'],
      },
      max: {
        type: Number,
        required: [true, 'Maximum budget is required'],
      },
    },
    requirements: [
      {
        type: String,
        trim: true,
      },
    ],
    documents: [
      {
        filename: String,
        originalName: String,
        path: String,
        size: Number,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    status: {
      type: String,
      enum: ['draft', 'published', 'closed', 'awarded', 'cancelled'],
      default: 'draft',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedEvaluators: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    // The winning bid (set when tender is awarded)
    awardedBid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bid',
      default: null,
    },
    awardedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    closingDate: {
      type: Date,
      required: [true, 'Closing date is required'],
    },
    bidCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for filtering and sorting
tenderSchema.index({ status: 1, category: 1 });
tenderSchema.index({ closingDate: 1 });
tenderSchema.index({ createdBy: 1 });

module.exports = mongoose.model('Tender', tenderSchema);
