/**
 * Tender Controller
 * CRUD operations for tenders (create, read, update, delete, publish, close).
 * Admin-only for write operations.
 */
const Tender = require('../models/Tender');
const Bid = require('../models/Bid');
const User = require('../models/User');
const { sendNotification, sendBulkNotification } = require('../services/notificationService');
const { sendTenderPublishedEmail } = require('../services/emailService');

/**
 * GET /api/tenders
 * List tenders with filtering, sorting, and pagination.
 * Public tenders are visible to all; drafts only to admins.
 */
exports.getTenders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, category, search, sort = '-createdAt' } = req.query;

    // Build filter
    const filter = {};

    // Non-admins can only see published tenders
    if (!req.user || req.user.role !== 'admin') {
      filter.status = 'published';
    } else if (status) {
      filter.status = status;
    }

    if (category) filter.category = category;

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [tenders, total] = await Promise.all([
      Tender.find(filter)
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      Tender.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: tenders,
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
 * GET /api/tenders/:id
 * Get a single tender with full details.
 */
exports.getTender = async (req, res, next) => {
  try {
    const tender = await Tender.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('assignedEvaluators', 'name email')
      .populate('awardedTo', 'name email company');

    if (!tender) {
      return res.status(404).json({
        success: false,
        message: 'Tender not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: tender,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/tenders
 * Create a new tender (admin only).
 */
exports.createTender = async (req, res, next) => {
  try {
    const {
      title, description, category, budget, requirements,
      closingDate, assignedEvaluators,
    } = req.body;

    const tender = await Tender.create({
      title,
      description,
      category,
      budget: {
        min: budget.min,
        max: budget.max,
      },
      requirements: requirements || [],
      closingDate,
      assignedEvaluators: assignedEvaluators || [],
      createdBy: req.user._id,
    });

    // Handle file uploads
    if (req.files && req.files.length > 0) {
      tender.documents = req.files.map((f) => ({
        filename: f.filename,
        originalName: f.originalname,
        path: f.path,
        size: f.size,
      }));
      await tender.save();
    }

    res.status(201).json({
      success: true,
      message: 'Tender created successfully.',
      data: tender,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/tenders/:id
 * Update an existing tender (admin only, draft or published).
 */
exports.updateTender = async (req, res, next) => {
  try {
    const tender = await Tender.findById(req.params.id);

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found.' });
    }

    if (tender.status === 'awarded' || tender.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: `Cannot update a tender that is ${tender.status}.`,
      });
    }

    // Update allowed fields
    const updates = ['title', 'description', 'category', 'budget', 'requirements', 'closingDate', 'assignedEvaluators'];
    updates.forEach((field) => {
      if (req.body[field] !== undefined) {
        tender[field] = req.body[field];
      }
    });

    await tender.save();

    res.status(200).json({
      success: true,
      message: 'Tender updated successfully.',
      data: tender,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/tenders/:id/publish
 * Publish a draft tender — makes it visible to contractors.
 */
exports.publishTender = async (req, res, next) => {
  try {
    const tender = await Tender.findById(req.params.id);

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found.' });
    }
    if (tender.status !== 'draft') {
      return res.status(400).json({
        success: false,
        message: `Cannot publish a tender with status '${tender.status}'.`,
      });
    }

    tender.status = 'published';
    tender.publishedAt = new Date();
    await tender.save();

    // Notify all contractors about the new tender
    const contractors = await User.find({ role: 'contractor' }, '_id email');
    const contractorIds = contractors.map((c) => c._id);
    await sendBulkNotification(contractorIds, {
      title: 'New Tender Available 📢',
      message: `"${tender.title}" has been published. Submit your bid before the deadline!`,
      type: 'info',
      link: `/tenders/${tender._id}`,
    });

    // Send email to first few contractors (for demo)
    for (const c of contractors.slice(0, 3)) {
      sendTenderPublishedEmail(c.email, tender.title);
    }

    res.status(200).json({
      success: true,
      message: 'Tender published successfully.',
      data: tender,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/tenders/:id/close
 * Close a published tender — no more bids accepted.
 */
exports.closeTender = async (req, res, next) => {
  try {
    const tender = await Tender.findById(req.params.id);

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found.' });
    }

    tender.status = 'closed';
    await tender.save();

    // Notify bidders
    const bids = await Bid.find({ tender: tender._id }).populate('contractor', '_id');
    const bidderIds = bids.map((b) => b.contractor._id);
    await sendBulkNotification(bidderIds, {
      title: 'Tender Closed',
      message: `"${tender.title}" has been closed. Evaluation will begin shortly.`,
      type: 'warning',
      link: `/tenders/${tender._id}`,
    });

    res.status(200).json({
      success: true,
      message: 'Tender closed successfully.',
      data: tender,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/tenders/:id
 * Delete a tender (admin only, only drafts).
 */
exports.deleteTender = async (req, res, next) => {
  try {
    const tender = await Tender.findById(req.params.id);

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found.' });
    }

    if (tender.status !== 'draft') {
      return res.status(400).json({
        success: false,
        message: 'Only draft tenders can be deleted.',
      });
    }

    await Tender.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Tender deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/tenders/:id/bids
 * Get all bids for a specific tender (admin/evaluator only).
 */
exports.getTenderBids = async (req, res, next) => {
  try {
    const bids = await Bid.find({ tender: req.params.id })
      .populate('contractor', 'name email company vendorScore vendorTier totalBidsSubmitted totalBidsWon')
      .sort('-aiScore');

    res.status(200).json({
      success: true,
      data: bids,
      total: bids.length,
    });
  } catch (error) {
    next(error);
  }
};
