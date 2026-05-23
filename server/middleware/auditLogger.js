/**
 * Audit Logger Middleware
 * Automatically logs significant API actions to the AuditLog collection.
 * Usage: auditLog('CREATE_TENDER', 'Tender')
 */
const AuditLog = require('../models/AuditLog');

const auditLog = (action, resource = '') => {
  return async (req, res, next) => {
    // Store the original json method to intercept the response
    const originalJson = res.json.bind(res);

    res.json = function (body) {
      // Only log successful operations
      if (res.statusCode >= 200 && res.statusCode < 300) {
        AuditLog.create({
          user: req.user ? req.user._id : null,
          action,
          resource,
          resourceId: req.params.id || (body && body.data && body.data._id) || null,
          details: `${action} by ${req.user ? req.user.email : 'anonymous'}`,
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.headers['user-agent'] || '',
        }).catch((err) => {
          console.error('Audit log error:', err.message);
        });
      }

      return originalJson(body);
    };

    next();
  };
};

module.exports = auditLog;
