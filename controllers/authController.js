'use strict';

const { User, Role } = require('../models');
const { redirectAfterLogin } = require('../config/auth');

// ── GET /auth/login ───────────────────────────────────────────────────────────
exports.getLogin = (req, res) => {
  if (req.session.userId) return res.redirect('/dashboard');
  res.render('auth/login', { title: 'Sign In' });
};

// ── POST /auth/login ──────────────────────────────────────────────────────────
exports.postLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    req.flash('error', 'Email and password are required.');
    return res.redirect('/auth/login');
  }

  try {
    // Fetch user with password (use withPassword scope)
    const user = await User.scope('withPassword').findOne({
      where  : { email: email.trim().toLowerCase(), isActive: true },
      include: [{ model: Role, as: 'role' }],
    });

    if (!user) {
      req.flash('error', 'Invalid email or password.');
      return res.redirect('/auth/login');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      req.flash('error', 'Invalid email or password.');
      return res.redirect('/auth/login');
    }

    // Persist session
    req.session.userId = user.id;
    req.session.user   = {
      id        : user.id,
      firstName : user.firstName,
      lastName  : user.lastName,
      email     : user.email,
      avatarUrl : user.avatarUrl,
      branchName: user.branchName,
      roleId    : user.roleId,
      roleName  : user.role.name,
    };

    // Update last login timestamp
    await user.update({ lastLoginAt: new Date() });

    req.flash('success', `Welcome back, ${user.firstName}!`);

    const returnTo   = req.session.returnTo;
    const defaultUrl = redirectAfterLogin[user.role.name] || '/dashboard';
    delete req.session.returnTo;

    return res.redirect(returnTo || defaultUrl);
  } catch (err) {
    console.error('[AuthController] postLogin error:', err);
    req.flash('error', 'Something went wrong. Please try again.');
    return res.redirect('/auth/login');
  }
};

// ── GET /auth/logout ──────────────────────────────────────────────────────────
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error('[AuthController] session destroy error:', err);
    res.clearCookie('connect.sid');
    return res.redirect('/auth/login');
  });
};

// ── GET /auth/profile ─────────────────────────────────────────────────────────
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.session.userId, {
      include: [{ model: Role, as: 'role' }],
    });
    res.render('auth/profile', { title: 'My Profile', user });
  } catch (err) {
    console.error('[AuthController] getProfile error:', err);
    req.flash('error', 'Could not load profile.');
    res.redirect('/dashboard');
  }
};

// ── POST /auth/profile ────────────────────────────────────────────────────────
exports.updateProfile = async (req, res) => {
  const { firstName, lastName, phone } = req.body;

  try {
    const user = await User.findByPk(req.session.userId);
    await user.update({
      firstName: firstName?.trim(),
      lastName : lastName?.trim(),
      phone    : phone?.trim(),
    });

    // Refresh session
    req.session.user.firstName = user.firstName;
    req.session.user.lastName  = user.lastName;

    req.flash('success', 'Profile updated successfully.');
    res.redirect('/auth/profile');
  } catch (err) {
    console.error('[AuthController] updateProfile error:', err);
    req.flash('error', 'Could not update profile. Please try again.');
    res.redirect('/auth/profile');
  }
};

// ── POST /auth/change-password ────────────────────────────────────────────────
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (newPassword !== confirmPassword) {
    req.flash('error', 'New passwords do not match.');
    return res.redirect('/auth/profile');
  }

  if (newPassword.length < 8) {
    req.flash('error', 'Password must be at least 8 characters.');
    return res.redirect('/auth/profile');
  }

  try {
    const user = await User.scope('withPassword').findByPk(req.session.userId);
    const ok   = await user.comparePassword(currentPassword);

    if (!ok) {
      req.flash('error', 'Current password is incorrect.');
      return res.redirect('/auth/profile');
    }

    await user.update({ password: newPassword });
    req.flash('success', 'Password changed successfully.');
    return res.redirect('/auth/profile');
  } catch (err) {
    console.error('[AuthController] changePassword error:', err);
    req.flash('error', 'Could not change password. Please try again.');
    return res.redirect('/auth/profile');
  }
};
