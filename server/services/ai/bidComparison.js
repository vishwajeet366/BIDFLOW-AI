/**
 * AI Bid Comparison Service
 * Generates side-by-side comparison data for evaluators:
 *   - Comparison matrix
 *   - Radar chart data
 *   - Strengths & weaknesses per bid
 *   - AI recommendation with confidence level
 */

/**
 * Generate a comparison matrix for all bids.
 * Each bid is compared across multiple dimensions.
 */
function generateComparisonMatrix(bids) {
  return bids.map((bid) => ({
    bidId: bid._id,
    contractor: {
      id: bid.contractor._id || bid.contractor,
      name: bid.contractor.name || 'Unknown',
      company: bid.contractor.company || '',
    },
    amount: bid.amount,
    scores: {
      technical: bid.technicalScore || 0,
      financial: bid.financialScore || 0,
      experience: bid.experienceScore || 0,
      compliance: bid.complianceScore || 0,
      overall: bid.aiScore || 0,
    },
    deliveryTimeline: bid.deliveryTimeline || 'Not specified',
    documentCount: (bid.documents || []).length,
    fraudFlag: bid.fraudFlag || false,
    riskLevel: bid.riskLevel || 'low',
    status: bid.status,
    submittedAt: bid.submittedAt,
  }));
}

/**
 * Generate radar chart data for visualization.
 * Creates datasets suitable for chart libraries (Recharts, Chart.js).
 */
function generateRadarData(bids) {
  const categories = ['Technical', 'Financial', 'Experience', 'Compliance'];

  // Each bid becomes a dataset line on the radar chart
  const datasets = bids.map((bid) => ({
    name: bid.contractor.name || bid.contractor.company || 'Bidder',
    bidId: bid._id,
    data: [
      { category: 'Technical', value: bid.technicalScore || 0 },
      { category: 'Financial', value: bid.financialScore || 0 },
      { category: 'Experience', value: bid.experienceScore || 0 },
      { category: 'Compliance', value: bid.complianceScore || 0 },
    ],
  }));

  return { categories, datasets };
}

/**
 * Generate AI recommendation based on scored bids.
 * Picks the best bid and calculates confidence.
 */
function generateRecommendation(bids) {
  if (!bids || bids.length === 0) {
    return {
      bidId: null,
      contractorId: null,
      confidence: 0,
      reasoning: 'No bids to evaluate.',
    };
  }

  // Sort by AI score descending
  const sorted = [...bids].sort((a, b) => (b.aiScore || 0) - (a.aiScore || 0));
  const best = sorted[0];
  const second = sorted[1];

  // Calculate confidence based on score gap
  let confidence = 50; // Base confidence
  if (second) {
    const gap = (best.aiScore || 0) - (second.aiScore || 0);
    confidence = Math.min(98, 50 + gap * 2);
  } else {
    confidence = 75; // Only one bid
  }

  // Reduce confidence if best bid has fraud flags
  if (best.fraudFlag) {
    confidence = Math.max(20, confidence - 30);
  }

  // Generate reasoning
  const reasons = [];
  if (best.aiScore >= 80) reasons.push('Excellent overall score');
  if (best.financialScore >= 80) reasons.push('competitive pricing');
  if (best.technicalScore >= 70) reasons.push('strong technical proposal');
  if (best.experienceScore >= 60) reasons.push('proven track record');
  if (best.complianceScore >= 70) reasons.push('complete documentation');
  if (best.fraudFlag) reasons.push('⚠️ but has fraud risk indicators');

  return {
    bidId: best._id,
    contractorId: best.contractor._id || best.contractor,
    contractorName: best.contractor.name || 'Unknown',
    confidence: Math.round(confidence),
    reasoning: `Recommended due to ${reasons.join(', ') || 'highest overall score'}.`,
    topScore: best.aiScore || 0,
  };
}

/**
 * Full comparison analysis for a tender's bids.
 */
function compareBids(bids) {
  const matrix = generateComparisonMatrix(bids);
  const radarData = generateRadarData(bids);
  const recommendation = generateRecommendation(bids);

  // Rankings
  const rankings = [...bids]
    .sort((a, b) => (b.aiScore || 0) - (a.aiScore || 0))
    .map((bid, index) => ({
      rank: index + 1,
      bidId: bid._id,
      contractor: {
        id: bid.contractor._id || bid.contractor,
        name: bid.contractor.name || 'Unknown',
        company: bid.contractor.company || '',
      },
      overallScore: bid.aiScore || 0,
    }));

  return {
    matrix,
    radarData,
    recommendation,
    rankings,
    totalBids: bids.length,
    averageScore: bids.length
      ? Math.round(bids.reduce((s, b) => s + (b.aiScore || 0), 0) / bids.length)
      : 0,
  };
}

module.exports = { compareBids, generateComparisonMatrix, generateRadarData, generateRecommendation };
