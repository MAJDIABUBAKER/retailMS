'use strict';

/**
 * Factory: restrict access to one or more roles.
 *
 * Usage:
 *   router.get('/admin', requireRole('Director'), handler)
 *   router.get('/mgr',   requireRole('Director', 'Branch Manager'), handler)
 */
const requireRole = (...allowedRoles) => (req, res, next) => {
  const user = req.session.user;

  if (!user) {
    req.flash('error', 'Session expired. Please log in again.');
    return res.redirect('/auth/login');
  }

  if (allowedRoles.includes(user.roleName)) {
    return next();
  }

  req.flash('error', 'You do not have permission to access this page.');
  return res.redirect('/dashboard');
};

/**
 * Factory: restrict to users owning a resource OR having elevated role.
 *
 * Usage:
 *   router.delete('/sales/:id', requireOwnerOrRole(sale.salesAgentId, 'Director'), handler)
 */
const requireOwnerOrRole = (resourceOwnerId, ...allowedRoles) => (req, res, next) => {
  const user = req.session.user;

  if (!user) {
    return res.redirect('/auth/login');
  }

  if (
    allowedRoles.includes(user.roleName) ||
    user.id === resourceOwnerId
  ) {
    return next();
  }

  req.flash('error', 'Access denied.');
  return res.redirect('/dashboard');
};

module.exports = { requireRole, requireOwnerOrRole };
