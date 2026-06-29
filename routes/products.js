'use strict';

const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/productController');
const { isAuthenticated }  = require('../middleware/auth');
const { requireRole }      = require('../middleware/roleCheck');

const allAuth = isAuthenticated;
const mgr     = requireRole('Director', 'Branch Manager');

router.get ('/',         allAuth, ctrl.index);
router.get ('/create',   allAuth, mgr, ctrl.create);
router.post('/',         allAuth, mgr, ctrl.store);
router.get ('/:id',      allAuth, ctrl.show);
router.get ('/:id/edit', allAuth, mgr, ctrl.edit);
router.put ('/:id',      allAuth, mgr, ctrl.update);
router.delete('/:id',   allAuth, requireRole('Director'), ctrl.destroy);

module.exports = router;
