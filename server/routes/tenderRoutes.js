/**
 * Tender Routes
 * All tender CRUD operations with appropriate auth and RBAC.
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const auditLog = require('../middleware/auditLogger');
const upload = require('../middleware/upload');
const {
  getTenders, getTender, createTender, updateTender,
  publishTender, closeTender, deleteTender, getTenderBids,
} = require('../controllers/tenderController');

// Public (or contractor) — list & view tenders
router.get('/', auth, getTenders);
router.get('/:id', auth, getTender);

// Admin only — CRUD
router.post('/', auth, authorize('admin'), upload.array('documents', 5), auditLog('CREATE_TENDER', 'Tender'), createTender);
router.put('/:id', auth, authorize('admin'), auditLog('UPDATE_TENDER', 'Tender'), updateTender);
router.patch('/:id/publish', auth, authorize('admin'), auditLog('PUBLISH_TENDER', 'Tender'), publishTender);
router.patch('/:id/close', auth, authorize('admin'), auditLog('CLOSE_TENDER', 'Tender'), closeTender);
router.delete('/:id', auth, authorize('admin'), auditLog('DELETE_TENDER', 'Tender'), deleteTender);

// Admin/Evaluator — get bids for a tender
router.get('/:id/bids', auth, authorize('admin', 'evaluator'), getTenderBids);

module.exports = router;
