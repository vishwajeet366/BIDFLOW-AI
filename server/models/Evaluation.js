/**
 * Evaluation Model
 * Stores the evaluation results for all bids on a specific tender.
 * Includes rankings, AI analysis, and final selection.
 */
const mongoose = require('mongoose');

const evaluationSchema = new mongoose.Schema(
  {
    tender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tender',
      required: true,
    },
    evaluator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    // Scored bids with individual analysis
    scoredBids: [
      {
        bid: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Bid',
        },
        contractor: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        scores: {
          technical: Number,
          financial: Number,
          experience: Number,
          compliance: Number,
          overall: Number,
        },
        strengths: [String],
        weaknesses: [String],
        comments: String,
      },
    ],
    // Ranked list (bid IDs in order of overall score)
    rankings: [
      {
        rank: Number,
        bid: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Bid',
        },
        contractor: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        overallScore: Number,
      },
    ],
    // Comparison data for radar charts
    comparisonData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    // AI recommendation
    recommendation: {
      bidId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bid',
        default: null,
      },
      contractorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
      },
      confidence: {
        type: Number,
        default: 0,
      },
      reasoning: {
        type: String,
        default: '',
      },
    },
    // Final selection by evaluator/admin
    finalSelection: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bid',
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed'],
      default: 'pending',
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

evaluationSchema.index({ tender: 1 }, { unique: true });

module.exports = mongoose.model('Evaluation', evaluationSchema);
