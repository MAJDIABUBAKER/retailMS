'use strict';

const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/saleController');
const { isAuthenticated } = require('../middleware/auth');
const { requireRole }     = require('../middleware/roleCheck');

const mgr = requireRole('Director', 'Branch Manager');

router.get ('/',          isAuthenticated, ctrl.index);
router.get ('/new',       isAuthenticated, ctrl.newSale);
router.post('/',          isAuthenticated, ctrl.store);
router.get ('/:id',       isAuthenticated, ctrl.show);
router.post('/:id/void',  isAuthenticated, mgr, ctrl.voidSale);

module.exports = router;
