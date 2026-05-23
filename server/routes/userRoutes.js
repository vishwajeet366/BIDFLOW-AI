/**
 * User Routes
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const { getUsers, updateProfile, getAnalytics } = require('../controllers/userController');

router.get('/', auth, authorize('admin'), getUsers);
router.put('/profile', auth, updateProfile);
router.get('/analytics', auth, authorize('admin'), getAnalytics);

module.exports = router;
