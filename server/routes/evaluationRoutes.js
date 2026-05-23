/**
 * Evaluation Routes
 * AI scoring, comparison, fraud detection, and final selection.
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const auditLog = require('../middleware/auditLogger');
const {
  scoreBids, getEvaluation, compareBidsForTender,
  selectWinner, getFraudReport, evaluateAllVendors,
} = require('../controllers/evaluationController');

router.post('/score/:tenderId', auth, authorize('admin', 'evaluator'), auditLog('SCORE_BIDS', 'Evaluation'), scoreBids);
router.get('/:tenderId', auth, authorize('admin', 'evaluator'), getEvaluation);
router.post('/compare/:tenderId', auth, authorize('admin', 'evaluator'), compareBidsForTender);
router.post('/select/:tenderId', auth, authorize('admin'), auditLog('SELECT_WINNER', 'Evaluation'), selectWinner);
router.get('/fraud/:tenderId', auth, authorize('admin', 'evaluator'), getFraudReport);
router.get('/vendors/all', auth, authorize('admin'), evaluateAllVendors);

module.exports = router;
