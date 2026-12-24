const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load .env from portfolio/.env or parent d:/port/.env
const localEnvPath = path.join(__dirname, '.env');
const parentEnvPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(localEnvPath)) {
  dotenv.config({ path: localEnvPath });
} else if (fs.existsSync(parentEnvPath)) {
  dotenv.config({ path: parentEnvPath });
}

const express = require('express');
const { connectDB, getDbStatus } = require('./config/db');
const { seedDatabaseIfEmpty } = require('./config/seed');
const portfolioRoutes = require('./routes/portfolioRoutes');
const data = require('./data/portfolioData');

const app = express();
const PORT = process.env.PORT || 3000;

let seedChecked = false;

// View Engine Setup (EJS with separated views/layouts, views/partials, views/pages)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Ensure MongoDB connection is ready on every serverless / local request before routes execute
app.use(async (req, res, next) => {
  // Always serve fresh dynamic portfolio pages & API responses so Admin edits reflect immediately
  if (!req.path.match(/\.(css|js|png|jpg|jpeg|webp|svg|ico|woff2?|mp4)$/i)) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  }

  try {
    const connected = getDbStatus() || (await connectDB());
    if (connected && !seedChecked) {
      seedChecked = true;
      await seedDatabaseIfEmpty().catch((err) => {
        console.error('[DB] Seed warning:', err.message);
      });
    }
  } catch (err) {
    console.error('[Server] DB middleware error:', err.message);
  }
  return next();
});

// Routes
app.use('/', portfolioRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).render('pages/404', {
    activePage: '',
    pageTitle: '404 — Page Not Found',
    profile: data.profile,
    bgVideoUrl: data.getBgVideoUrl(),
    currentPath: req.path,
  });
});

if (!process.env.VERCEL) {
  (async () => {
    const connected = await connectDB();
    if (connected && !seedChecked) {
      seedChecked = true;
      await seedDatabaseIfEmpty().catch((err) => {
        console.error('[DB] Seed warning:', err.message);
      });
    }
    app.listen(PORT, () => {
      console.log(`Portfolio server running at http://localhost:${PORT}`);
    });
  })();
}

module.exports = app;
