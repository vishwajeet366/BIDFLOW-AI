/**
 * Bid Routes
 * Contractor bid submission and management.
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const auditLog = require('../middleware/auditLogger');
const upload = require('../middleware/upload');
const {
  submitBid, getMyBids, getBid, updateBid, withdrawBid, verifyDocuments,
} = require('../controllers/bidController');

router.post('/', auth, authorize('contractor'), upload.array('documents', 5), auditLog('SUBMIT_BID', 'Bid'), submitBid);
router.get('/my', auth, authorize('contractor'), getMyBids);
router.get('/:id', auth, getBid);
router.put('/:id', auth, authorize('contractor'), auditLog('UPDATE_BID', 'Bid'), updateBid);
router.delete('/:id', auth, authorize('contractor'), auditLog('WITHDRAW_BID', 'Bid'), withdrawBid);
router.post('/:id/verify-documents', auth, authorize('admin', 'evaluator'), verifyDocuments);

module.exports = router;
