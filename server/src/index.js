import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { env, useMySQL } from './config/env.js';
import { store, storeMode } from './db/store.js';
import { initMySQLSchemaAndSeed } from './db/initDb.js';
import { errorHandler } from './middleware/errorHandler.js';
import publicRoutes from './routes/public.js';
import authRoutes from './routes/auth.js';
import studentRoutes from './routes/student.js';
import adminRoutes from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set('trust proxy', 1);
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin(origin, cb) {
      if (!origin || env.clientOrigin.includes(origin) || !env.isProd) return cb(null, true);
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please wait a few minutes.' },
});

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions. Please try again shortly.' },
});

app.get('/api/health', async (_req, res) => {
  try {
    await store.ping();
    res.json({ status: 'ok', database: storeMode, timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ status: 'error', database: storeMode, error: err.message });
  }
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/enquiries', enquiryLimiter);
app.use('/api/internships/apply', enquiryLimiter);
app.use('/api', publicRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/admin', adminRoutes);

// Serve built React frontend in production (single-host Hostinger deployment + SPA fallback!)
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist, { index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.set('Cache-Control', 'no-store');
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use(errorHandler);

app.listen(env.port, async () => {
  console.log(`[server] Ayush Technologies API running on http://localhost:${env.port} (${env.nodeEnv}, db=${storeMode})`);
  try {
    await store.ping();
    console.log(`[server] Database connection verified (${storeMode}).`);
    if (useMySQL) {
      await initMySQLSchemaAndSeed();
    }
  } catch (err) {
    console.error(`[server] Database initialization failed (${storeMode}):`, err.message);
  }
});
