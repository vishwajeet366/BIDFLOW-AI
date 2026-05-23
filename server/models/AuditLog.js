/**
 * AuditLog Model
 * Tracks all significant actions in the system for compliance and debugging.
 * Automatically populated by the auditLogger middleware.
 */
const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  action: {
    type: String,
    required: true,
    // e.g., 'CREATE_TENDER', 'SUBMIT_BID', 'LOGIN', 'SCORE_BIDS'
  },
  resource: {
    type: String,
    default: '',
    // e.g., 'Tender', 'Bid', 'User'
  },
  resourceId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null,
  },
  details: {
    type: String,
    default: '',
  },
  ipAddress: {
    type: String,
    default: '',
  },
  userAgent: {
    type: String,
    default: '',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Index for time-range queries and user-specific lookups
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ user: 1, timestamp: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
