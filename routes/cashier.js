'use strict';

const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/cashierController');
const { isAuthenticated } = require('../middleware/auth');
const { requireRole }     = require('../middleware/roleCheck');

const mgr = requireRole('Director', 'Branch Manager');

router.get ('/',          isAuthenticated, mgr, ctrl.index);
router.post('/open',      isAuthenticated, mgr, ctrl.openShift);
router.post('/:id/close', isAuthenticated, mgr, ctrl.closeShift);
router.get ('/:id',       isAuthenticated, mgr, ctrl.show);

module.exports = router;
