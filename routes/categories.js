'use strict';

const express    = require('express');
const router     = express.Router();
const ctrl       = require('../controllers/categoryController');
const { isAuthenticated }            = require('../middleware/auth');
const { requireRole }                = require('../middleware/roleCheck');

const mgr = requireRole('Director', 'Branch Manager');

router.get ('/',         isAuthenticated, mgr,  ctrl.index);
router.get ('/create',   isAuthenticated, mgr,  ctrl.create);
router.post('/',         isAuthenticated, mgr,  ctrl.store);
router.get ('/:id/edit', isAuthenticated, mgr,  ctrl.edit);
router.put ('/:id',      isAuthenticated, mgr,  ctrl.update);
router.delete('/:id',   isAuthenticated, requireRole('Director'), ctrl.destroy);

module.exports = router;
