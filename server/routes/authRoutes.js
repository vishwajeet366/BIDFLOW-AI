/**
 * Auth Routes
 * POST /api/auth/register - Register new user
 * POST /api/auth/login    - Login
 * POST /api/auth/refresh  - Refresh token
 * GET  /api/auth/me       - Get current user
 */
const express = require('express');
const router = express.Router();
const { register, login, refreshToken, getMe } = require('../controllers/authController');
const auth = require('../middleware/auth');
const auditLog = require('../middleware/auditLogger');

router.post('/register', auditLog('REGISTER', 'User'), register);
router.post('/login', auditLog('LOGIN', 'User'), login);
router.post('/refresh', refreshToken);
router.get('/me', auth, getMe);

module.exports = router;
