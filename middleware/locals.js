'use strict';

const { Notification } = require('../models');

/**
 * Injects into res.locals for every EJS template:
 *   - currentUser  : the logged-in user object (or null)
 *   - success      : flash success message
 *   - error        : flash error message
 *   - unreadCount  : count of unread notifications
 *   - appName      : application name from .env
 */
module.exports = async (req, res, next) => {
  res.locals.appName     = process.env.APP_NAME || 'RetailMS';
  res.locals.currentUser = req.session.user     || null;
  res.locals.success     = req.flash('success');
  res.locals.error       = req.flash('error');
  res.locals.info        = req.flash('info');
  res.locals.unreadCount = 0;

  // Fetch unread notification count for authenticated users
  if (req.session.userId) {
    try {
      res.locals.unreadCount = await Notification.count({
        where: { userId: req.session.userId, isRead: false },
      });
    } catch (_) {
      // Non-blocking: ignore DB errors here
    }
  }

  next();
};
