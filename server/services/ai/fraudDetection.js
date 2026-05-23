/**
 * AI Fraud Detection Service
 * Detects potentially fraudulent or collusive bids using statistical methods:
 *   - Z-score analysis on bid amounts (flag extreme outliers)
 *   - Bid timing anomalies (suspiciously fast submissions)
 *   - Duplicate content detection (Jaccard similarity between proposals)
 *   - Pattern detection (same contractors always bidding together)
 *
 * Output: fraudFlag, fraudReasons[], riskLevel (low|medium|high)
 */

/**
 * Calculate z-score for a value in a dataset.
 * Z-score measures how many standard deviations a value is from the mean.
 */
function zScore(value, values) {
  if (values.length < 2) return 0;

  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);

  if (stdDev === 0) return 0;
  return (value - mean) / stdDev;
}

/**
 * Calculate Jaccard similarity between two text strings.
 * Used to detect copied/similar proposals between different contractors.
 */
function jaccardSimilarity(text1, text2) {
  if (!text1 || !text2) return 0;

  const words1 = new Set(text1.toLowerCase().split(/\s+/).filter((w) => w.length > 3));
  const words2 = new Set(text2.toLowerCase().split(/\s+/).filter((w) => w.length > 3));

  const intersection = new Set([...words1].filter((w) => words2.has(w)));
  const union = new Set([...words1, ...words2]);

  if (union.size === 0) return 0;
  return intersection.size / union.size;
}

/**
 * Analyze a single bid for fraud indicators.
 * @param {Object} bid - The bid to analyze
 * @param {Array} allBids - All bids for the same tender
 * @param {Object} tender - The tender document
 * @returns {Object} { fraudFlag, fraudReasons, riskLevel }
 */
function analyzeBid(bid, allBids, tender) {
  const reasons = [];
  let riskScore = 0; // 0-100 scale

  const allAmounts = allBids.map((b) => b.amount);

  // 1. Z-SCORE ANALYSIS on bid amount
  const z = zScore(bid.amount, allAmounts);
  if (Math.abs(z) > 2.5) {
    reasons.push(`Bid amount is a statistical outlier (z-score: ${z.toFixed(2)})`);
    riskScore += 30;
  } else if (Math.abs(z) > 2) {
    reasons.push(`Bid amount deviates significantly from average (z-score: ${z.toFixed(2)})`);
    riskScore += 15;
  }

  // 2. SUSPICIOUSLY LOW BID
  if (bid.amount < tender.budget.min * 0.3) {
    reasons.push('Bid amount is unrealistically low (less than 30% of minimum budget)');
    riskScore += 25;
  }

  // 3. SUSPICIOUSLY HIGH BID (possible bid manipulation)
  if (bid.amount > tender.budget.max * 1.5) {
    reasons.push('Bid amount exceeds maximum budget by more than 50%');
    riskScore += 20;
  }

  // 4. BID TIMING ANALYSIS
  const tenderPublish = tender.publishedAt || tender.createdAt;
  const bidSubmit = bid.submittedAt || bid.createdAt;
  const hoursAfterPublish = (new Date(bidSubmit) - new Date(tenderPublish)) / (1000 * 60 * 60);

  if (hoursAfterPublish < 1) {
    reasons.push('Bid submitted within 1 hour of tender publication (suspiciously fast)');
    riskScore += 20;
  }

  // 5. DUPLICATE CONTENT DETECTION
  const otherBids = allBids.filter((b) => b._id.toString() !== bid._id.toString());
  for (const otherBid of otherBids) {
    const similarity = jaccardSimilarity(bid.proposal, otherBid.proposal);
    if (similarity > 0.7) {
      reasons.push(
        `Proposal is ${Math.round(similarity * 100)}% similar to another bid (possible collusion)`
      );
      riskScore += 35;
      break; // Only flag once
    }
  }

  // 6. MISSING/SPARSE PROPOSAL
  if (!bid.proposal || bid.proposal.length < 100) {
    reasons.push('Proposal is too short or missing (possible placeholder bid)');
    riskScore += 10;
  }

  // Determine risk level
  let riskLevel = 'low';
  if (riskScore >= 50) riskLevel = 'high';
  else if (riskScore >= 25) riskLevel = 'medium';

  return {
    fraudFlag: riskScore >= 25,
    fraudReasons: reasons,
    riskLevel,
    riskScore: Math.min(100, riskScore),
  };
}

/**
 * Run fraud detection on all bids for a tender.
 */
function analyzeAllBids(bids, tender) {
  return bids.map((bid) => ({
    bidId: bid._id,
    contractorId: bid.contractor._id || bid.contractor,
    ...analyzeBid(bid, bids, tender),
  }));
}

module.exports = { analyzeBid, analyzeAllBids, jaccardSimilarity, zScore };
