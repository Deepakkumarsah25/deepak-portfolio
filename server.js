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
const { connectDB } = require('./config/db');
const { seedDatabaseIfEmpty } = require('./config/seed');
const portfolioRoutes = require('./routes/portfolioRoutes');
const data = require('./data/portfolioData');

const app = express();
const PORT = process.env.PORT || 3000;

// View Engine Setup (EJS with separated views/layouts, views/partials, views/pages)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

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

async function startServer() {
  const connected = await connectDB();
  if (connected) {
    try {
      await seedDatabaseIfEmpty();
    } catch (err) {
      console.error('[DB] Seed warning:', err.message);
    }
  }

  app.listen(PORT, () => {
    console.log(`Portfolio server running at http://localhost:${PORT}`);
  });
}

startServer();
