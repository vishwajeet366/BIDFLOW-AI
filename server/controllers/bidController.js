/**
 * Bid Controller
 * Handles bid submission, retrieval, update, and withdrawal.
 * Contractors can submit one bid per tender.
 */
const Bid = require('../models/Bid');
const Tender = require('../models/Tender');
const User = require('../models/User');
const { sendNotification } = require('../services/notificationService');
const { verifyBidDocuments } = require('../services/ai/documentVerify');

/**
 * POST /api/bids
 * Submit a new bid for a tender (contractor only).
 */
exports.submitBid = async (req, res, next) => {
  try {
    const { tenderId, amount, proposal, deliveryTimeline } = req.body;

    // Verify tender exists and is open
    const tender = await Tender.findById(tenderId);
    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found.' });
    }
    if (tender.status !== 'published') {
      return res.status(400).json({
        success: false,
        message: 'This tender is not accepting bids.',
      });
    }
    if (new Date() > new Date(tender.closingDate)) {
      return res.status(400).json({
        success: false,
        message: 'The deadline for this tender has passed.',
      });
    }

    // Check for existing bid
    const existingBid = await Bid.findOne({
      tender: tenderId,
      contractor: req.user._id,
    });
    if (existingBid) {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted a bid for this tender.',
      });
    }

    // Create bid
    const bid = await Bid.create({
      tender: tenderId,
      contractor: req.user._id,
      amount,
      proposal,
      deliveryTimeline: deliveryTimeline || '',
    });

    // Handle file uploads
    if (req.files && req.files.length > 0) {
      bid.documents = req.files.map((f) => ({
        filename: f.filename,
        originalName: f.originalname,
        path: f.path,
        size: f.size,
      }));
      await bid.save();
    }

    // Update tender bid count
    tender.bidCount = (tender.bidCount || 0) + 1;
    await tender.save();

    // Update contractor stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { totalBidsSubmitted: 1 },
    });

    // Notify admin about new bid
    await sendNotification(tender.createdBy, {
      title: 'New Bid Received 📥',
      message: `${req.user.name} submitted a bid of $${amount.toLocaleString()} for "${tender.title}".`,
      type: 'info',
      link: `/admin/tenders/${tender._id}`,
    });

    res.status(201).json({
      success: true,
      message: 'Bid submitted successfully.',
      data: bid,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bids/my
 * Get all bids submitted by the current contractor.
 */
exports.getMyBids = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const filter = { contractor: req.user._id };
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const [bids, total] = await Promise.all([
      Bid.find(filter)
        .populate('tender', 'title category status closingDate budget')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit)),
      Bid.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: bids,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bids/:id
 * Get a single bid's full details.
 */
exports.getBid = async (req, res, next) => {
  try {
    const bid = await Bid.findById(req.params.id)
      .populate('tender', 'title category status budget requirements closingDate')
      .populate('contractor', 'name email company vendorScore vendorTier');

    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid not found.' });
    }

    // Contractors can only see their own bids
    if (
      req.user.role === 'contractor' &&
      bid.contractor._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.status(200).json({
      success: true,
      data: bid,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/bids/:id
 * Update a bid (contractor only, before deadline).
 */
exports.updateBid = async (req, res, next) => {
  try {
    const bid = await Bid.findById(req.params.id).populate('tender');

    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid not found.' });
    }

    if (bid.contractor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (bid.status !== 'submitted') {
      return res.status(400).json({
        success: false,
        message: 'Can only update bids with "submitted" status.',
      });
    }

    const { amount, proposal, deliveryTimeline } = req.body;
    if (amount) bid.amount = amount;
    if (proposal) bid.proposal = proposal;
    if (deliveryTimeline) bid.deliveryTimeline = deliveryTimeline;

    await bid.save();

    res.status(200).json({
      success: true,
      message: 'Bid updated successfully.',
      data: bid,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/bids/:id
 * Withdraw a bid (contractor only).
 */
exports.withdrawBid = async (req, res, next) => {
  try {
    const bid = await Bid.findById(req.params.id);

    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid not found.' });
    }

    if (bid.contractor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    bid.status = 'withdrawn';
    await bid.save();

    // Decrement tender bid count
    await Tender.findByIdAndUpdate(bid.tender, { $inc: { bidCount: -1 } });

    res.status(200).json({
      success: true,
      message: 'Bid withdrawn successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/bids/:id/verify-documents
 * Run document verification on a bid's uploaded files.
 */
exports.verifyDocuments = async (req, res, next) => {
  try {
    const bid = await Bid.findById(req.params.id).populate('tender');

    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid not found.' });
    }

    const report = verifyBidDocuments(bid.documents, bid.tender);

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};
