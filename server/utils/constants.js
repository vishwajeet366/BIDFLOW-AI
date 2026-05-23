/**
 * Constants used throughout the application
 */
module.exports = {
  ROLES: {
    ADMIN: 'admin',
    CONTRACTOR: 'contractor',
    EVALUATOR: 'evaluator',
  },

  TENDER_STATUS: {
    DRAFT: 'draft',
    PUBLISHED: 'published',
    CLOSED: 'closed',
    AWARDED: 'awarded',
    CANCELLED: 'cancelled',
  },

  BID_STATUS: {
    SUBMITTED: 'submitted',
    UNDER_REVIEW: 'under_review',
    ACCEPTED: 'accepted',
    REJECTED: 'rejected',
    WITHDRAWN: 'withdrawn',
  },

  CATEGORIES: [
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

  VENDOR_TIERS: {
    PLATINUM: { min: 85, label: 'Platinum' },
    GOLD: { min: 70, label: 'Gold' },
    SILVER: { min: 50, label: 'Silver' },
    BRONZE: { min: 0, label: 'Bronze' },
  },
};
