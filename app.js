'use strict';

require('dotenv').config();

const express        = require('express');
const path           = require('path');
const session        = require('express-session');
const flash          = require('connect-flash');
const morgan         = require('morgan');
const methodOverride = require('method-override');
const db             = require('./models');

// ── Middleware ────────────────────────────────────────────────────────────────
const localsMiddleware = require('./middleware/locals');

// ── App Initialization ───────────────────────────────────────────────────────
const app  = express();
const PORT = process.env.PORT || 3000;

// ── View Engine ───────────────────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ── Static Files ──────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ── Body Parsing ──────────────────────────────────────────────────────────────
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.json({ limit: '10mb' }));

// ── Method Override ───────────────────────────────────────────────────────────
app.use(methodOverride('_method'));

// ── Logger ────────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ── SIMPLE SESSION (FIXED - NO SEQUELIZE STORE) ───────────────────────────────
app.use(session({
  secret: process.env.SESSION_SECRET || 'retailms_secret',
  resave: false,
  saveUninitialized: false,
}));

// ── Flash Messages ────────────────────────────────────────────────────────────
app.use(flash());

// ── Global Locals ─────────────────────────────────────────────────────────────
app.use(localsMiddleware);

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/', require('./routes/index'));

// ── 404 Handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render('errors/404', {
    title: 'Page Not Found',
    currentUser: req.session.user || null,
  });
});

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error('[GlobalError]', err.stack || err.message);

  const status = err.status || 500;

  res.status(status).render('errors/500', {
    title: 'Server Error',
    message: process.env.NODE_ENV === 'development'
      ? err.message
      : 'Something went wrong.',
    currentUser: req.session.user || null,
  });
});

// ── Start Server ──────────────────────────────────────────────────────────────
async function startServer() {
  try {
    await db.sequelize.authenticate();
    console.log('✅ Database connected successfully.');

    app.listen(PORT, () => {
      console.log(`\n🚀 RetailMS running at http://localhost:${PORT}`);
      console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
      console.log(`   Database    : ${process.env.DB_NAME}@${process.env.DB_HOST}:${process.env.DB_PORT || 5432}\n`);
    });

  } catch (err) {
    console.error('❌ Unable to connect to database:', err.message);
    process.exit(1);
  }
}

startServer();

module.exports = app;