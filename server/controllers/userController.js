/**
 * User Controller
 * Manages user profiles and admin user management.
 */
const User = require('../models/User');

/**
 * GET /api/users
 * List all users (admin only). Can filter by role.
 */
exports.getUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(filter).sort('-createdAt').skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: users,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/users/profile
 * Update own profile.
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, company, phone } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (company) updates.company = company;
    if (phone) updates.phone = phone;

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics
 * Dashboard analytics data (admin only).
 */
exports.getAnalytics = async (req, res, next) => {
  try {
    const Tender = require('../models/Tender');
    const Bid = require('../models/Bid');
    const Evaluation = require('../models/Evaluation');

    const [
      totalUsers,
      totalContractors,
      totalTenders,
      publishedTenders,
      closedTenders,
      awardedTenders,
      totalBids,
      acceptedBids,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'contractor' }),
      Tender.countDocuments(),
      Tender.countDocuments({ status: 'published' }),
      Tender.countDocuments({ status: 'closed' }),
      Tender.countDocuments({ status: 'awarded' }),
      Bid.countDocuments(),
      Bid.countDocuments({ status: 'accepted' }),
    ]);

    // Category distribution
    const categoryDistribution = await Tender.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Monthly tender creation trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrend = await Tender.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          tenders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Average bid scores
    const avgScores = await Bid.aggregate([
      { $match: { aiScore: { $ne: null } } },
      {
        $group: {
          _id: null,
          avgTechnical: { $avg: '$technicalScore' },
          avgFinancial: { $avg: '$financialScore' },
          avgExperience: { $avg: '$experienceScore' },
          avgCompliance: { $avg: '$complianceScore' },
          avgOverall: { $avg: '$aiScore' },
        },
      },
    ]);

    // Recent activity
    const recentTenders = await Tender.find()
      .populate('createdBy', 'name')
      .sort('-createdAt')
      .limit(5)
      .select('title status category createdAt');

    const recentBids = await Bid.find()
      .populate('contractor', 'name')
      .populate('tender', 'title')
      .sort('-createdAt')
      .limit(5)
      .select('amount status createdAt');

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalContractors,
          totalTenders,
          publishedTenders,
          closedTenders,
          awardedTenders,
          totalBids,
          acceptedBids,
        },
        categoryDistribution: categoryDistribution.map((c) => ({
          name: c._id,
          value: c.count,
        })),
        monthlyTrend: monthlyTrend.map((m) => ({
          month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
          tenders: m.tenders,
        })),
        avgScores: avgScores[0] || {},
        recentTenders,
        recentBids,
      },
    });
  } catch (error) {
    next(error);
  }
};
