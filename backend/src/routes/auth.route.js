// API routes for user authentication (register, login)

const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getMe } = require('../controllers/auth.controller.js');
const { protect } = require('../middleware/auth.middleware.js');

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', registerUser);

// @route   POST /api/auth/login
// @desc    Authenticate user and get token
// @access  Public
router.post('/login', loginUser);

// @route   GET /api/auth/me
// @desc    Get current logged-in user's data
// @access  Private
router.get('/me', protect, getMe);

module.exports = router;
