import dotenv from 'dotenv';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

// Require explicit JWT secret in production; use ephemeral CSPRNG secret only in local dev preview.
let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.startsWith('CHANGE_ME')) {
  if (isProd) {
    throw new Error('JWT_SECRET must be set to a strong random value in production.');
  }
  jwtSecret = crypto.randomBytes(32).toString('hex');
  console.warn('[config] JWT_SECRET not set in .env — using an ephemeral dev secret (sessions reset on restart).');
}

export const env = {
  nodeEnv,
  isProd,
  port: Number(process.env.PORT || 5000),
  clientOrigin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  db: {
    host: process.env.DB_HOST || '',
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME || '',
    user: process.env.DB_USER || '',
    password: process.env.DB_PASSWORD || '',
    ssl: process.env.DB_SSL === 'true',
  },
  companyEmail: process.env.COMPANY_EMAIL || 'ayushtechbbsr@gmail.com',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE !== 'false',
    user: process.env.SMTP_USER || '',
    password: process.env.SMTP_PASSWORD || '',
    from: process.env.SMTP_FROM || `"Ayush Technologies" <${process.env.COMPANY_EMAIL || 'ayushtechbbsr@gmail.com'}>`,
  },
  seed: {
    adminName: process.env.SEED_ADMIN_NAME || 'Ayush Admin',
    adminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@ayushtechnologies.in',
    adminPassword: process.env.SEED_ADMIN_PASSWORD || '',
    studentName: process.env.SEED_STUDENT_NAME || 'Demo Student',
    studentEmail: process.env.SEED_STUDENT_EMAIL || 'student@ayushtechnologies.in',
    studentPassword: process.env.SEED_STUDENT_PASSWORD || '',
  },
  uploads: {
    resumeMaxBytes: Number(process.env.MAX_RESUME_SIZE_MB || 5) * 1024 * 1024,
    resourceMaxBytes: Number(process.env.MAX_RESOURCE_SIZE_MB || 20) * 1024 * 1024,
    resumesDir: path.resolve(__dirname, '../../uploads/resumes'),
    resourcesDir: path.resolve(__dirname, '../../uploads/resources'),
  },
  dataDir: path.resolve(__dirname, '../../data'),
};

export const useMySQL = Boolean(env.db.host && env.db.user && env.db.database);

if (isProd && !useMySQL) {
  throw new Error('Hostinger MySQL credentials (DB_HOST, DB_USER, DB_NAME, DB_PASSWORD) are required in production.');
}
