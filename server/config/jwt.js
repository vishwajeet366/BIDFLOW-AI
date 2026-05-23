/**
 * JWT Configuration
 * Centralized JWT secrets and expiry settings.
 */
module.exports = {
  secret: process.env.JWT_SECRET || 'bitflow_default_secret',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'bitflow_refresh_default',
  accessExpiry: process.env.JWT_EXPIRE || '1h',
  refreshExpiry: process.env.JWT_REFRESH_EXPIRE || '7d',
};
