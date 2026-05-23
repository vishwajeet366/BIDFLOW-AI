/**
 * Evaluation Controller
 * Handles AI scoring, bid comparison, fraud detection, and final selection.
 */
const Bid = require('../models/Bid');
const Tender = require('../models/Tender');
const Evaluation = require('../models/Evaluation');
const User = require('../models/User');
const { scoreAllBids } = require('../services/ai/bidScoring');
const { analyzeAllBids } = require('../services/ai/fraudDetection');
const { compareBids } = require('../services/ai/bidComparison');
const { evaluateVendors } = require('../services/ai/vendorEvaluation');
const { sendNotification } = require('../services/notificationService');
const { sendBidStatusEmail } = require('../services/emailService');

/**
 * POST /api/evaluations/score/:tenderId
 * Run AI scoring on all bids for a tender.
 */
exports.scoreBids = async (req, res, next) => {
  try {
    const tender = await Tender.findById(req.params.tenderId);
    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found.' });
    }

    // Get all non-withdrawn bids with contractor details
    const bids = await Bid.find({
      tender: tender._id,
      status: { $ne: 'withdrawn' },
    }).populate('contractor', 'name email company vendorScore vendorTier totalBidsSubmitted totalBidsWon');

    if (bids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No bids to evaluate.',
      });
    }

    // Run AI scoring
    const scoredResults = scoreAllBids(bids, tender);

    // Update each bid with scores
    for (const result of scoredResults) {
      await Bid.findByIdAndUpdate(result.bidId, {
        technicalScore: result.scores.technicalScore,
        financialScore: result.scores.financialScore,
        experienceScore: result.scores.experienceScore,
        complianceScore: result.scores.complianceScore,
        aiScore: result.scores.aiScore,
        status: 'under_review',
      });
    }

    // Run fraud detection
    const fraudResults = analyzeAllBids(bids, tender);
    for (const result of fraudResults) {
      await Bid.findByIdAndUpdate(result.bidId, {
        fraudFlag: result.fraudFlag,
        fraudReasons: result.fraudReasons,
        riskLevel: result.riskLevel,
      });
    }

    // Create or update evaluation record
    const updatedBids = await Bid.find({
      tender: tender._id,
      status: { $ne: 'withdrawn' },
    }).populate('contractor', 'name email company');

    const comparison = compareBids(updatedBids);

    let evaluation = await Evaluation.findOne({ tender: tender._id });
    if (!evaluation) {
      evaluation = new Evaluation({ tender: tender._id });
    }

    evaluation.evaluator = req.user._id;
    evaluation.scoredBids = scoredResults.map((r) => ({
      bid: r.bidId,
      contractor: r.contractorId,
      scores: {
        technical: r.scores.technicalScore,
        financial: r.scores.financialScore,
        experience: r.scores.experienceScore,
        compliance: r.scores.complianceScore,
        overall: r.scores.aiScore,
      },
      strengths: r.strengths,
      weaknesses: r.weaknesses,
    }));
    evaluation.rankings = comparison.rankings.map((r) => ({
      rank: r.rank,
      bid: r.bidId,
      contractor: r.contractor.id,
      overallScore: r.overallScore,
    }));
    evaluation.comparisonData = comparison.radarData;
    evaluation.recommendation = {
      bidId: comparison.recommendation.bidId,
      contractorId: comparison.recommendation.contractorId,
      confidence: comparison.recommendation.confidence,
      reasoning: comparison.recommendation.reasoning,
    };
    evaluation.status = 'in_progress';
    await evaluation.save();

    res.status(200).json({
      success: true,
      message: `Scored ${bids.length} bids successfully.`,
      data: {
        evaluation,
        comparison,
        fraudResults,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/evaluations/:tenderId
 * Get evaluation results for a tender.
 */
exports.getEvaluation = async (req, res, next) => {
  try {
    const evaluation = await Evaluation.findOne({ tender: req.params.tenderId })
      .populate('tender', 'title category status budget')
      .populate('scoredBids.bid')
      .populate('scoredBids.contractor', 'name email company')
      .populate('rankings.contractor', 'name email company');

    if (!evaluation) {
      return res.status(404).json({
        success: false,
        message: 'No evaluation found for this tender. Run scoring first.',
      });
    }

    res.status(200).json({
      success: true,
      data: evaluation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/evaluations/compare/:tenderId
 * Generate smart bid comparison data.
 */
exports.compareBidsForTender = async (req, res, next) => {
  try {
    const bids = await Bid.find({
      tender: req.params.tenderId,
      status: { $ne: 'withdrawn' },
    }).populate('contractor', 'name email company vendorScore vendorTier');

    if (bids.length === 0) {
      return res.status(400).json({ success: false, message: 'No bids to compare.' });
    }

    const comparison = compareBids(bids);

    res.status(200).json({
      success: true,
      data: comparison,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/evaluations/select/:tenderId
 * Final selection — award the tender to a bid.
 */
exports.selectWinner = async (req, res, next) => {
  try {
    const { bidId } = req.body;
    const tender = await Tender.findById(req.params.tenderId);

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found.' });
    }

    const winningBid = await Bid.findById(bidId).populate('contractor');
    if (!winningBid) {
      return res.status(404).json({ success: false, message: 'Bid not found.' });
    }

    // Update tender
    tender.status = 'awarded';
    tender.awardedBid = bidId;
    tender.awardedTo = winningBid.contractor._id;
    await tender.save();

    // Update winning bid
    winningBid.status = 'accepted';
    await winningBid.save();

    // Reject other bids
    await Bid.updateMany(
      { tender: tender._id, _id: { $ne: bidId }, status: { $ne: 'withdrawn' } },
      { status: 'rejected' }
    );

    // Update evaluation
    await Evaluation.findOneAndUpdate(
      { tender: tender._id },
      { finalSelection: bidId, status: 'completed', completedAt: new Date() }
    );

    // Update winner's stats
    await User.findByIdAndUpdate(winningBid.contractor._id, {
      $inc: { totalBidsWon: 1 },
    });

    // Notify winner
    await sendNotification(winningBid.contractor._id, {
      title: '🎉 Congratulations! Tender Awarded',
      message: `Your bid for "${tender.title}" has been selected!`,
      type: 'success',
      link: `/tenders/${tender._id}`,
    });

    // Send email to winner
    sendBidStatusEmail(winningBid.contractor.email, tender.title, 'accepted');

    // Notify rejected bidders
    const rejectedBids = await Bid.find({
      tender: tender._id,
      _id: { $ne: bidId },
      status: 'rejected',
    }).populate('contractor', '_id email');

    for (const bid of rejectedBids) {
      await sendNotification(bid.contractor._id, {
        title: 'Bid Not Selected',
        message: `Your bid for "${tender.title}" was not selected.`,
        type: 'warning',
        link: `/tenders/${tender._id}`,
      });
      sendBidStatusEmail(bid.contractor.email, tender.title, 'rejected');
    }

    res.status(200).json({
      success: true,
      message: 'Tender awarded successfully.',
      data: { tender, winningBid },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/evaluations/fraud/:tenderId
 * Get fraud detection report for a tender's bids.
 */
exports.getFraudReport = async (req, res, next) => {
  try {
    const tender = await Tender.findById(req.params.tenderId);
    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found.' });
    }

    const bids = await Bid.find({
      tender: tender._id,
      status: { $ne: 'withdrawn' },
    }).populate('contractor', 'name email company');

    const fraudResults = analyzeAllBids(bids, tender);
    const flaggedCount = fraudResults.filter((r) => r.fraudFlag).length;

    res.status(200).json({
      success: true,
      data: {
        tenderId: tender._id,
        tenderTitle: tender.title,
        totalBids: bids.length,
        flaggedBids: flaggedCount,
        results: fraudResults,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/evaluations/vendors
 * Evaluate all contractors (vendor evaluation).
 */
exports.evaluateAllVendors = async (req, res, next) => {
  try {
    const contractors = await User.find({ role: 'contractor' });
    const results = evaluateVendors(contractors);

    res.status(200).json({
      success: true,
      data: results,
    });
  } catch (error) {
    next(error);
  }
};
