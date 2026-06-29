'use strict';

const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/inventoryController');
const { isAuthenticated } = require('../middleware/auth');
const { requireRole }     = require('../middleware/roleCheck');

const mgr = requireRole('Director', 'Branch Manager');

router.get ('/adjust/:productId', isAuthenticated, mgr, ctrl.adjustForm);
router.post('/adjust',            isAuthenticated, mgr, ctrl.adjust);
router.get ('/',                  isAuthenticated,      ctrl.index);

module.exports = router;
