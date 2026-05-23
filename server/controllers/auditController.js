/**
 * Audit Controller
 * Retrieves audit logs for admin review.
 */
const AuditLog = require('../models/AuditLog');

/**
 * GET /api/audit-logs
 * Get audit logs with filtering and pagination (admin only).
 */
exports.getAuditLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 25, action, userId, startDate, endDate } = req.query;
    const filter = {};

    if (action) filter.action = { $regex: action, $options: 'i' };
    if (userId) filter.user = userId;

    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('user', 'name email role')
        .sort('-timestamp')
        .skip(skip)
        .limit(Number(limit)),
      AuditLog.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: logs,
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
