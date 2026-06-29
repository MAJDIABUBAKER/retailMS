'use strict';

const { Notification } = require('../models');

// ── GET /notifications ────────────────────────────────────────────────────────
exports.index = async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      where : { userId: req.session.userId },
      order : [['createdAt', 'DESC']],
      limit : 100,
    });
    res.render('notifications/index', { title: 'Notifications', notifications });
  } catch (err) {
    req.flash('error', 'Failed to load notifications.');
    res.redirect('/dashboard');
  }
};

// ── POST /notifications/:id/read ──────────────────────────────────────────────
exports.markRead = async (req, res) => {
  try {
    const notif = await Notification.findOne({ where: { id: req.params.id, userId: req.session.userId } });
    if (notif) await notif.update({ isRead: true, readAt: new Date() });
    res.redirect(notif?.link || '/notifications');
  } catch (err) {
    req.flash('error', 'Failed to mark notification.');
    res.redirect('/notifications');
  }
};

// ── POST /notifications/read-all ──────────────────────────────────────────────
exports.markAllRead = async (req, res) => {
  try {
    await Notification.update(
      { isRead: true, readAt: new Date() },
      { where: { userId: req.session.userId, isRead: false } },
    );
    req.flash('success', 'All notifications marked as read.');
    res.redirect('/notifications');
  } catch (err) {
    req.flash('error', 'Failed to mark notifications.');
    res.redirect('/notifications');
  }
};

// ── DELETE /notifications/:id ─────────────────────────────────────────────────
exports.destroy = async (req, res) => {
  try {
    await Notification.destroy({ where: { id: req.params.id, userId: req.session.userId } });
    req.flash('success', 'Notification deleted.');
    res.redirect('/notifications');
  } catch (err) {
    req.flash('error', 'Failed to delete notification.');
    res.redirect('/notifications');
  }
};

// ── DELETE /notifications ─────────────────────────────────────────────────────
exports.destroyAll = async (req, res) => {
  try {
    await Notification.destroy({ where: { userId: req.session.userId } });
    req.flash('success', 'All notifications cleared.');
    res.redirect('/notifications');
  } catch (err) {
    req.flash('error', 'Failed to clear notifications.');
    res.redirect('/notifications');
  }
};
