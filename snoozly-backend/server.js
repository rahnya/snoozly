require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth');
const capsuleRoutes = require('./routes/capsules');
const reservationRoutes = require('./routes/reservations');

const app = express();
const PORT = process.env.PORT || 4000;

// ─── Security & utils ────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ─── Rate limit on auth endpoints ────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/auth/signin', authLimiter);
app.use('/api/auth/signup', authLimiter);

// ─── Routes ──────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    name: 'Snoozly API',
    version: '1.0.0',
    status: 'ok',
    docs: '/api/health',
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/capsules', capsuleRoutes);
app.use('/api/reservations', reservationRoutes);

// ─── 404 ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint introuvable', path: req.path });
});

// ─── Error handler ──────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Données invalides',
      details: Object.values(err.errors).map(e => e.message),
    });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'ID invalide' });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Cette valeur existe déjà' });
  }

  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' ? 'Erreur serveur' : err.message,
  });
});

// ─── Boot ────────────────────────────────────────────
async function start() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('▸ MongoDB connecté');

    app.listen(PORT, () => {
      console.log(`▸ Snoozly API en ligne sur http://localhost:${PORT}`);
      console.log(`  ENV: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (err) {
    console.error('▸ Erreur de démarrage:', err.message);
    process.exit(1);
  }
}

start();
