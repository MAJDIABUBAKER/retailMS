'use strict';

const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/notificationController');
const { isAuthenticated } = require('../middleware/auth');

router.get   ('/',            isAuthenticated, ctrl.index);
router.post  ('/:id/read',    isAuthenticated, ctrl.markRead);
router.post  ('/read-all',    isAuthenticated, ctrl.markAllRead);
router.delete('/:id',         isAuthenticated, ctrl.destroy);
router.delete('/',            isAuthenticated, ctrl.destroyAll);

module.exports = router;
