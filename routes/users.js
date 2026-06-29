'use strict';

const express    = require('express');
const router     = express.Router();
const ctrl       = require('../controllers/userController');
const { isAuthenticated } = require('../middleware/auth');
const { requireRole }     = require('../middleware/roleCheck');

const directorOnly = requireRole('Director');

router.get ('/',                    isAuthenticated, directorOnly, ctrl.index);
router.get ('/create',              isAuthenticated, directorOnly, ctrl.create);
router.post('/',                    isAuthenticated, directorOnly, ctrl.store);
router.get ('/:id/edit',            isAuthenticated, directorOnly, ctrl.edit);
router.put ('/:id',                 isAuthenticated, directorOnly, ctrl.update);
router.delete('/:id',              isAuthenticated, directorOnly, ctrl.destroy);
router.post('/:id/reset-password', isAuthenticated, directorOnly, ctrl.resetPassword);

module.exports = router;
