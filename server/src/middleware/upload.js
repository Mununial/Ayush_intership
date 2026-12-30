import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import fs from 'fs';
import { env } from '../config/env.js';

fs.mkdirSync(env.uploads.resumesDir, { recursive: true });
fs.mkdirSync(env.uploads.resourcesDir, { recursive: true });

const RESUME_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const RESUME_EXTS = new Set(['.pdf', '.doc', '.docx']);

const RESOURCE_EXTS = new Set(['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.txt', '.md', '.zip', '.png', '.jpg', '.jpeg']);

function createStorage(targetDir) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, targetDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const random = crypto.randomBytes(12).toString('hex');
      cb(null, `${Date.now()}-${random}${ext}`);
    },
  });
}

export const uploadResume = multer({
  storage: createStorage(env.uploads.resumesDir),
  limits: { fileSize: env.uploads.resumeMaxBytes },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!RESUME_EXTS.has(ext) || !RESUME_MIMES.has(file.mimetype)) {
      return cb(new Error('Only PDF, DOC, or DOCX resume files are allowed.'));
    }
    return cb(null, true);
  },
});

export const uploadResource = multer({
  storage: createStorage(env.uploads.resourcesDir),
  limits: { fileSize: env.uploads.resourceMaxBytes },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!RESOURCE_EXTS.has(ext)) {
      return cb(new Error('Unsupported resource file type. Allowed: PDF, DOC, DOCX, PPT, PPTX, TXT, MD, ZIP, PNG, JPG.'));
    }
    return cb(null, true);
  },
});
