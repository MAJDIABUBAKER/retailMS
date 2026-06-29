'use strict';

const express             = require('express');
const router              = express.Router();
const { isAuthenticated } = require('../middleware/auth');
const dashboardCtrl       = require('../controllers/dashboardController');

// ── Root redirect ─────────────────────────────────────────────────────────────
router.get('/', (req, res) => {
  if (req.session.userId) return res.redirect('/dashboard');
  return res.redirect('/auth/login');
});

// ── Dashboard ─────────────────────────────────────────────────────────────────
router.get('/dashboard', isAuthenticated, dashboardCtrl.index);

// ── Feature sub-routers ───────────────────────────────────────────────────────
router.use('/auth',          require('./auth'));
router.use('/users',         require('./users'));
router.use('/categories',    require('./categories'));
router.use('/products',      require('./products'));
router.use('/inventory',     require('./inventory'));
router.use('/procurements',  require('./procurements'));
router.use('/sales',         require('./sales'));
router.use('/cashier',       require('./cashier'));
router.use('/notifications', require('./notifications'));

module.exports = router;
