'use strict';

/**
 * Ensures the user is authenticated.
 * Stores the intended URL and redirects to /auth/login if not.
 */
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.userId) {
    return next();
  }
  req.session.returnTo = req.originalUrl;
  req.flash('error', 'Please log in to access this page.');
  return res.redirect('/auth/login');
};

/**
 * Redirect already-authenticated users away from guest pages (login, register).
 */
const isGuest = (req, res, next) => {
  if (req.session && req.session.userId) {
    return res.redirect('/dashboard');
  }
  return next();
};

module.exports = { isAuthenticated, isGuest };
