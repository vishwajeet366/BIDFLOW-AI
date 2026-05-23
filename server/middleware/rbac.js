/**
 * Role-Based Access Control (RBAC) Middleware
 * Restricts route access based on user roles.
 * Usage: authorize('admin', 'evaluator')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    // req.user is set by the auth middleware
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user.role}' is not authorized for this resource.`,
      });
    }

    next();
  };
};

module.exports = authorize;
