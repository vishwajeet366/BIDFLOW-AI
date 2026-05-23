/**
 * AI Vendor Evaluation Service
 * Evaluates contractors based on their historical performance:
 *   - Win rate across tenders
 *   - Bid accuracy (how close bids are to final costs)
 *   - Submission consistency
 *   - Volume and activity
 *
 * Assigns a vendor tier: Bronze, Silver, Gold, Platinum
 */

/**
 * Calculate a vendor's overall evaluation score.
 * @param {Object} contractor - User document with vendor fields
 * @returns {Object} { score, tier, breakdown }
 */
function evaluateVendor(contractor) {
  const breakdown = {};

  // 1. Win Rate (0-30 points)
  if (contractor.totalBidsSubmitted > 0) {
    const winRate = contractor.totalBidsWon / contractor.totalBidsSubmitted;
    breakdown.winRate = {
      value: Math.round(winRate * 100),
      score: Math.round(winRate * 30),
      label: `${Math.round(winRate * 100)}% win rate`,
    };
  } else {
    breakdown.winRate = { value: 0, score: 5, label: 'No bid history' };
  }

  // 2. Activity Level (0-25 points)
  const bids = contractor.totalBidsSubmitted || 0;
  let activityScore = 0;
  if (bids >= 20) activityScore = 25;
  else if (bids >= 10) activityScore = 20;
  else if (bids >= 5) activityScore = 15;
  else if (bids >= 2) activityScore = 10;
  else activityScore = 5;

  breakdown.activity = {
    value: bids,
    score: activityScore,
    label: `${bids} total bids submitted`,
  };

  // 3. Profile Completeness (0-20 points)
  let profileScore = 0;
  if (contractor.company) profileScore += 5;
  if (contractor.phone) profileScore += 5;
  if (contractor.name) profileScore += 5;
  if (contractor.isVerified) profileScore += 5;

  breakdown.profile = {
    value: profileScore,
    score: profileScore,
    label: `${profileScore}/20 profile completeness`,
  };

  // 4. Vendor Score from past evaluations (0-25 points)
  const pastScore = contractor.vendorScore || 0;
  breakdown.reputation = {
    value: pastScore,
    score: Math.round((pastScore / 100) * 25),
    label: `${pastScore}/100 reputation score`,
  };

  // Calculate total
  const totalScore =
    breakdown.winRate.score +
    breakdown.activity.score +
    breakdown.profile.score +
    breakdown.reputation.score;

  // Determine tier
  let tier = 'Bronze';
  if (totalScore >= 85) tier = 'Platinum';
  else if (totalScore >= 70) tier = 'Gold';
  else if (totalScore >= 50) tier = 'Silver';

  return {
    score: Math.min(100, totalScore),
    tier,
    breakdown,
  };
}

/**
 * Evaluate multiple vendors.
 */
function evaluateVendors(contractors) {
  return contractors.map((c) => ({
    contractorId: c._id,
    name: c.name,
    company: c.company,
    ...evaluateVendor(c),
  }));
}

module.exports = { evaluateVendor, evaluateVendors };
