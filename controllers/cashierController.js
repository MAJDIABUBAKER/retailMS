'use strict';

const { CashierBalance, User } = require('../models');
const { Op } = require('sequelize');

// ── GET /cashier ──────────────────────────────────────────────────────────────
exports.index = async (req, res) => {
  try {
    const currentUser  = req.session.user;
    const isDirector   = currentUser.roleName === 'Director';
    const branchFilter = isDirector ? {} : { branchName: currentUser.branchName };
    const { from, to } = req.query;

    const where = { ...branchFilter };
    if (from || to) {
      where.shiftDate = {};
      if (from) where.shiftDate[Op.gte] = from;
      if (to)   where.shiftDate[Op.lte] = to;
    }

    const shifts = await CashierBalance.findAll({
      where,
      include: [{ model: User, as: 'cashier', attributes: ['firstName', 'lastName'] }],
      order  : [['shiftDate', 'DESC'], ['openedAt', 'DESC']],
      limit  : 100,
    });

    // Check if current user has an open shift
    const myOpenShift = await CashierBalance.findOne({
      where: { userId: currentUser.id, branchName: currentUser.branchName || 'Main Branch', status: 'open' },
    });

    res.render('cashier/index', {
      title      : 'Cashier Shifts',
      shifts,
      myOpenShift,
      isDirector,
      filters    : { from: from || '', to: to || '' },
    });
  } catch (err) {
    console.error('[CashierController] index:', err);
    req.flash('error', 'Failed to load cashier shifts.');
    res.redirect('/dashboard');
  }
};

// ── POST /cashier/open ────────────────────────────────────────────────────────
exports.openShift = async (req, res) => {
  const { openingBalance } = req.body;
  const currentUser = req.session.user;
  const branchName  = currentUser.branchName || 'Main Branch';

  try {
    const existing = await CashierBalance.findOne({
      where: { userId: currentUser.id, branchName, status: 'open' },
    });
    if (existing) {
      req.flash('error', 'You already have an open shift. Close it before opening a new one.');
      return res.redirect('/cashier');
    }

    const today = new Date().toISOString().split('T')[0];
    await CashierBalance.create({
      userId        : currentUser.id,
      branchName,
      shiftDate     : today,
      openingBalance: parseFloat(openingBalance) || 0,
      status        : 'open',
      openedAt      : new Date(),
    });

    req.flash('success', `Shift opened with opening balance: ${parseFloat(openingBalance || 0).toFixed(2)}.`);
    res.redirect('/cashier');
  } catch (err) {
    console.error('[CashierController] openShift:', err);
    req.flash('error', 'Failed to open shift.');
    res.redirect('/cashier');
  }
};

// ── POST /cashier/:id/close ───────────────────────────────────────────────────
exports.closeShift = async (req, res) => {
  const { closingBalance, notes } = req.body;
  try {
    const shift = await CashierBalance.findByPk(req.params.id, {
      include: [{ model: User, as: 'cashier' }],
    });
    if (!shift) { req.flash('error', 'Shift not found.'); return res.redirect('/cashier'); }
    if (shift.status === 'closed') { req.flash('error', 'Shift is already closed.'); return res.redirect('/cashier'); }

    // Only owner or Director can close
    const currentUser = req.session.user;
    if (shift.userId !== currentUser.id && currentUser.roleName !== 'Director') {
      req.flash('error', 'You can only close your own shift.');
      return res.redirect('/cashier');
    }

    const closing = parseFloat(closingBalance) || 0;
    await shift.update({
      closingBalance: closing,
      status        : 'closed',
      closedAt      : new Date(),
      notes         : notes || null,
    });

    req.flash('success', `Shift closed. Closing balance: ${closing.toFixed(2)}.`);
    res.redirect('/cashier');
  } catch (err) {
    console.error('[CashierController] closeShift:', err);
    req.flash('error', 'Failed to close shift.');
    res.redirect('/cashier');
  }
};

// ── GET /cashier/:id ──────────────────────────────────────────────────────────
exports.show = async (req, res) => {
  try {
    const shift = await CashierBalance.findByPk(req.params.id, {
      include: [{ model: User, as: 'cashier', attributes: ['firstName', 'lastName', 'email'] }],
    });
    if (!shift) { req.flash('error', 'Shift not found.'); return res.redirect('/cashier'); }
    res.render('cashier/show', { title: 'Shift Details', shift });
  } catch (err) {
    req.flash('error', 'Failed to load shift.');
    res.redirect('/cashier');
  }
};
