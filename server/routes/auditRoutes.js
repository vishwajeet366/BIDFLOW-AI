/**
 * Audit Log Routes (admin only)
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const { getAuditLogs } = require('../controllers/auditController');

router.get('/', auth, authorize('admin'), getAuditLogs);

module.exports = router;
