'use strict';

const { User, Role } = require('../models');
const bcrypt         = require('bcryptjs');

// ── GET /users ────────────────────────────────────────────────────────────────
exports.index = async (req, res) => {
  try {
    const users = await User.findAll({
      include: [{ model: Role, as: 'role', attributes: ['name'] }],
      order  : [['createdAt', 'DESC']],
    });
    const roles = await Role.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
    res.render('users/index', { title: 'User Management', users, roles });
  } catch (err) {
    console.error('[UserController] index:', err);
    req.flash('error', 'Failed to load users.');
    res.redirect('/dashboard');
  }
};

// ── GET /users/create ─────────────────────────────────────────────────────────
exports.create = async (req, res) => {
  try {
    const roles = await Role.findAll({ where: { isActive: true } });
    res.render('users/create', { title: 'Create User', roles });
  } catch (err) {
    req.flash('error', 'Failed to load form.');
    res.redirect('/users');
  }
};

// ── POST /users ───────────────────────────────────────────────────────────────
exports.store = async (req, res) => {
  const { firstName, lastName, email, password, phone, branchName, roleId } = req.body;
  try {
    const existing = await User.findOne({ where: { email: email.toLowerCase() } });
    if (existing) {
      req.flash('error', 'A user with that email already exists.');
      return res.redirect('/users/create');
    }
    await User.create({ firstName, lastName, email: email.toLowerCase(), password, phone, branchName, roleId });
    req.flash('success', `User ${firstName} ${lastName} created successfully.`);
    res.redirect('/users');
  } catch (err) {
    console.error('[UserController] store:', err);
    req.flash('error', 'Failed to create user. ' + err.message);
    res.redirect('/users/create');
  }
};

// ── GET /users/:id/edit ───────────────────────────────────────────────────────
exports.edit = async (req, res) => {
  try {
    const user  = await User.findByPk(req.params.id, { include: [{ model: Role, as: 'role' }] });
    if (!user) { req.flash('error', 'User not found.'); return res.redirect('/users'); }
    const roles = await Role.findAll({ where: { isActive: true } });
    res.render('users/edit', { title: 'Edit User', user, roles });
  } catch (err) {
    req.flash('error', 'Failed to load user.');
    res.redirect('/users');
  }
};

// ── PUT /users/:id ────────────────────────────────────────────────────────────
exports.update = async (req, res) => {
  const { firstName, lastName, phone, branchName, roleId, isActive } = req.body;
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) { req.flash('error', 'User not found.'); return res.redirect('/users'); }
    await user.update({ firstName, lastName, phone, branchName, roleId, isActive: isActive === '1' });
    req.flash('success', 'User updated successfully.');
    res.redirect('/users');
  } catch (err) {
    console.error('[UserController] update:', err);
    req.flash('error', 'Failed to update user.');
    res.redirect(`/users/${req.params.id}/edit`);
  }
};

// ── DELETE /users/:id ─────────────────────────────────────────────────────────
exports.destroy = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) { req.flash('error', 'User not found.'); return res.redirect('/users'); }
    if (user.id === req.session.userId) {
      req.flash('error', 'You cannot delete your own account.');
      return res.redirect('/users');
    }
    await user.update({ isActive: false }); // soft delete
    req.flash('success', 'User deactivated successfully.');
    res.redirect('/users');
  } catch (err) {
    req.flash('error', 'Failed to deactivate user.');
    res.redirect('/users');
  }
};

// ── POST /users/:id/reset-password ───────────────────────────────────────────
exports.resetPassword = async (req, res) => {
  const { newPassword } = req.body;
  try {
    const user = await User.scope('withPassword').findByPk(req.params.id);
    if (!user) { req.flash('error', 'User not found.'); return res.redirect('/users'); }
    if (!newPassword || newPassword.length < 8) {
      req.flash('error', 'Password must be at least 8 characters.');
      return res.redirect('/users');
    }
    await user.update({ password: newPassword });
    req.flash('success', `Password reset for ${user.firstName} ${user.lastName}.`);
    res.redirect('/users');
  } catch (err) {
    req.flash('error', 'Failed to reset password.');
    res.redirect('/users');
  }
};
