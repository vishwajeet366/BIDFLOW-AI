/**
 * AI Bid Scoring Service
 * Multi-criteria weighted scoring algorithm that evaluates bids on:
 *   - Financial score (30%): How competitive is the bid amount?
 *   - Technical score (35%): Proposal quality and completeness
 *   - Experience score (20%): Contractor's track record
 *   - Compliance score (15%): Document completeness & requirement matching
 *
 * Output: Individual scores + composite AI score (0–100)
 */

// Technical keywords that indicate quality proposals
const QUALITY_KEYWORDS = [
  'methodology', 'timeline', 'milestone', 'deliverable', 'risk management',
  'quality assurance', 'testing', 'documentation', 'team', 'experience',
  'certification', 'compliance', 'standards', 'innovation', 'optimization',
  'scalable', 'maintenance', 'support', 'training', 'security',
  'performance', 'integration', 'analysis', 'design', 'implementation',
  'agile', 'scrum', 'project management', 'warranty', 'guarantee',
];

/**
 * Calculate the financial score based on bid amount vs budget range.
 * Bids closer to the minimum budget score higher (cost efficiency).
 * Bids outside the budget range are penalized.
 */
function calculateFinancialScore(bidAmount, budgetMin, budgetMax) {
  if (bidAmount < budgetMin * 0.5) {
    // Suspiciously low — might indicate quality issues
    return 40;
  }
  if (bidAmount > budgetMax * 1.2) {
    // Over budget
    return 10;
  }

  const budgetRange = budgetMax - budgetMin;
  if (budgetRange === 0) return 50;

  // Normalize: closer to min = better score
  const position = (bidAmount - budgetMin) / budgetRange;

  // Sweet spot: 10-40% of range scores highest
  if (position >= 0.1 && position <= 0.4) return 95;
  if (position < 0.1) return 75; // Very low — suspicious but not penalized much
  if (position <= 0.6) return 80;
  if (position <= 0.8) return 60;
  return 40; // Near or above max
}

/**
 * Calculate the technical score based on proposal content quality.
 * Checks for relevant keywords, length, and structure indicators.
 */
function calculateTechnicalScore(proposal) {
  if (!proposal || proposal.length < 50) return 15;

  let score = 0;
  const lowerProposal = proposal.toLowerCase();

  // Keyword matching (up to 50 points)
  let keywordMatches = 0;
  QUALITY_KEYWORDS.forEach((keyword) => {
    if (lowerProposal.includes(keyword)) keywordMatches++;
  });
  score += Math.min(50, (keywordMatches / QUALITY_KEYWORDS.length) * 100);

  // Proposal length score (up to 25 points)
  // Ideal range: 500-3000 characters
  if (proposal.length >= 500 && proposal.length <= 3000) {
    score += 25;
  } else if (proposal.length >= 200) {
    score += 15;
  } else {
    score += 5;
  }

  // Structure indicators (up to 25 points)
  const hasNumbers = /\d+/.test(proposal);
  const hasParagraphs = proposal.split('\n').length > 2;
  const hasSpecificTerms = /\b(phase|step|stage|week|month|day)\b/i.test(proposal);

  if (hasNumbers) score += 8;
  if (hasParagraphs) score += 9;
  if (hasSpecificTerms) score += 8;

  return Math.min(100, Math.round(score));
}

/**
 * Calculate experience score based on contractor's history.
 * Uses win rate, total bids, and vendor tier.
 */
function calculateExperienceScore(contractor) {
  if (!contractor) return 30;

  let score = 30; // Base score for new contractors

  // Win rate (up to 40 points)
  if (contractor.totalBidsSubmitted > 0) {
    const winRate = contractor.totalBidsWon / contractor.totalBidsSubmitted;
    score += Math.round(winRate * 40);
  }

  // Volume bonus (up to 15 points)
  if (contractor.totalBidsSubmitted >= 10) score += 15;
  else if (contractor.totalBidsSubmitted >= 5) score += 10;
  else if (contractor.totalBidsSubmitted >= 2) score += 5;

  // Vendor tier bonus (up to 15 points)
  const tierBonus = { Platinum: 15, Gold: 12, Silver: 8, Bronze: 3 };
  score += tierBonus[contractor.vendorTier] || 0;

  return Math.min(100, score);
}

/**
 * Calculate compliance score based on documents and requirements.
 */
function calculateComplianceScore(bid, tender) {
  let score = 40; // Base score

  // Document submission (up to 30 points)
  const docCount = (bid.documents && bid.documents.length) || 0;
  if (docCount >= 3) score += 30;
  else if (docCount >= 1) score += 15;

  // Requirement matching (up to 30 points)
  if (tender.requirements && tender.requirements.length > 0 && bid.proposal) {
    const lowerProposal = bid.proposal.toLowerCase();
    let matched = 0;
    tender.requirements.forEach((req) => {
      if (lowerProposal.includes(req.toLowerCase().split(' ')[0])) {
        matched++;
      }
    });
    const matchRate = matched / tender.requirements.length;
    score += Math.round(matchRate * 30);
  }

  return Math.min(100, score);
}

/**
 * Score a single bid against a tender.
 * Returns all individual scores and the weighted composite.
 */
function scoreBid(bid, tender, contractor) {
  const financial = calculateFinancialScore(bid.amount, tender.budget.min, tender.budget.max);
  const technical = calculateTechnicalScore(bid.proposal);
  const experience = calculateExperienceScore(contractor);
  const compliance = calculateComplianceScore(bid, tender);

  // Weighted composite: Financial 30%, Technical 35%, Experience 20%, Compliance 15%
  const overall = Math.round(
    financial * 0.3 + technical * 0.35 + experience * 0.2 + compliance * 0.15
  );

  return {
    financialScore: financial,
    technicalScore: technical,
    experienceScore: experience,
    complianceScore: compliance,
    aiScore: overall,
  };
}

/**
 * Score all bids for a tender.
 * @param {Array} bids - Array of bid documents (populated with contractor)
 * @param {Object} tender - The tender document
 * @returns {Array} Scored bids with analysis
 */
function scoreAllBids(bids, tender) {
  return bids.map((bid) => {
    const contractor = bid.contractor;
    const scores = scoreBid(bid, tender, contractor);

    // Generate strengths and weaknesses
    const strengths = [];
    const weaknesses = [];

    if (scores.financialScore >= 80) strengths.push('Competitive pricing');
    else if (scores.financialScore < 50) weaknesses.push('Pricing concerns');

    if (scores.technicalScore >= 70) strengths.push('Strong technical proposal');
    else if (scores.technicalScore < 40) weaknesses.push('Weak technical detail');

    if (scores.experienceScore >= 60) strengths.push('Proven track record');
    else if (scores.experienceScore < 35) weaknesses.push('Limited experience');

    if (scores.complianceScore >= 70) strengths.push('Good document compliance');
    else if (scores.complianceScore < 40) weaknesses.push('Missing documentation');

    return {
      bidId: bid._id,
      contractorId: contractor._id,
      scores,
      strengths,
      weaknesses,
    };
  });
}

module.exports = { scoreBid, scoreAllBids, calculateFinancialScore, calculateTechnicalScore };
