'use strict';

const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/procurementController');
const { isAuthenticated } = require('../middleware/auth');
const { requireRole }     = require('../middleware/roleCheck');

const mgr = requireRole('Director', 'Branch Manager');

router.get ('/',                  isAuthenticated, mgr, ctrl.index);
router.get ('/create',            isAuthenticated, mgr, ctrl.create);
router.post('/',                  isAuthenticated, mgr, ctrl.store);
router.get ('/:id',               isAuthenticated, mgr, ctrl.show);
router.post('/:id/receive',       isAuthenticated, mgr, ctrl.receive);
router.post('/:id/cancel',        isAuthenticated, mgr, ctrl.cancel);

module.exports = router;
