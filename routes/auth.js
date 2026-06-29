'use strict';

const express    = require('express');
const router     = express.Router();
const authCtrl   = require('../controllers/authController');
const { isAuthenticated, isGuest } = require('../middleware/auth');

// GET  /auth/login
router.get('/login', isGuest, authCtrl.getLogin);

// POST /auth/login
router.post('/login', isGuest, authCtrl.postLogin);

// GET  /auth/logout
router.get('/logout', isAuthenticated, authCtrl.logout);

// GET  /auth/profile
router.get('/profile', isAuthenticated, authCtrl.getProfile);

// POST /auth/profile
router.post('/profile', isAuthenticated, authCtrl.updateProfile);

// POST /auth/change-password
router.post('/change-password', isAuthenticated, authCtrl.changePassword);

module.exports = router;
