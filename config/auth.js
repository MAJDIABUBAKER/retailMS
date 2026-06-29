require('dotenv').config();

module.exports = {
  session: {
    secret           : process.env.SESSION_SECRET || 'fallback_secret_change_me',
    resave           : false,
    saveUninitialized: false,
    cookie: {
      secure  : process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge  : parseInt(process.env.SESSION_MAX_AGE) || 86400000, // 24 h
    },
  },

  bcrypt: {
    rounds: parseInt(process.env.BCRYPT_ROUNDS) || 12,
  },

  roles: {
    DIRECTOR       : 'Director',
    BRANCH_MANAGER : 'Branch Manager',
    SALES_AGENT    : 'Sales Agent',
  },

  // Pages each role is redirected to after login
  redirectAfterLogin: {
    Director      : '/dashboard',
    'Branch Manager': '/dashboard',
    'Sales Agent' : '/sales/new',
  },
};
