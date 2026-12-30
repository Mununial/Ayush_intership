import express from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { store } from '../db/store.js';
import { validate } from '../middleware/errorHandler.js';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AUTH_COOKIE, clearAuthCookie, requireAuth, setAuthCookie, signToken } from '../middleware/auth.js';
import { asyncHandler, stripSensitiveUser } from '../utils/helpers.js';
import { sendWelcomeEmail } from '../config/mailer.js';

const router = express.Router();

const registerSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name is required.').max(120),
  email: z.string().trim().email('Valid email is required.').max(160),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
  phone: z.string().trim().max(30).optional().default(''),
  college: z.string().trim().max(180).optional().default(''),
  branch: z.string().trim().max(120).optional().default(''),
  semester: z.string().trim().max(60).optional().default(''),
  address: z.string().trim().max(255).optional().default(''),
});

router.post(
  '/register',
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const data = req.validated;
    const existing = await store.getUserByEmail(data.email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const password_hash = await bcrypt.hash(data.password, 12);
    const user = await store.createUser({
      ...data,
      password_hash,
      role: 'student',
      is_active: true,
    });
    const token = signToken(user);
    setAuthCookie(res, token);
    sendWelcomeEmail(user).catch((err) => console.error('[mailer] Welcome email error:', err.message));
    res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: stripSensitiveUser(user),
    });
  })
);

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

router.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.validated;
    const user = await store.getUserByEmail(email);
    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const token = signToken(user);
    setAuthCookie(res, token);
    res.json({
      message: 'Login successful.',
      token,
      user: stripSensitiveUser(user),
    });
  })
);

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out.' });
});

router.get('/session', asyncHandler(async (req, res) => {
  const authHeader = req.headers.authorization;
  const token =
    req.cookies?.[AUTH_COOKIE] ||
    (authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null);
  if (!token) return res.json({ authenticated: false, user: null });
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await store.getUserById(Number(payload.sub));
    if (!user || !user.is_active) {
      clearAuthCookie(res);
      return res.json({ authenticated: false, user: null });
    }
    return res.json({ authenticated: true, user: stripSensitiveUser(user) });
  } catch {
    clearAuthCookie(res);
    return res.json({ authenticated: false, user: null });
  }
}));

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(30).optional(),
  college: z.string().trim().max(180).optional(),
  branch: z.string().trim().max(120).optional(),
  semester: z.string().trim().max(60).optional(),
  address: z.string().trim().max(255).optional(),
});

router.patch(
  '/profile',
  requireAuth,
  validate(profileSchema),
  asyncHandler(async (req, res) => {
    const updated = await store.updateUser(req.user.id, req.validated);
    res.json({ user: stripSensitiveUser(updated), message: 'Profile updated.' });
  })
);

const passwordSchema = z.object({
  current_password: z.string().min(1),
  new_password: z.string().min(6, 'New password must be at least 6 characters.').max(128),
});

router.patch(
  '/password',
  requireAuth,
  validate(passwordSchema),
  asyncHandler(async (req, res) => {
    const user = await store.getUserById(req.user.id);
    const ok = await bcrypt.compare(req.validated.current_password, user.password_hash);
    if (!ok) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }
    const password_hash = await bcrypt.hash(req.validated.new_password, 12);
    await store.updateUser(req.user.id, { password_hash, must_change_password: false });
    res.json({ message: 'Password updated successfully.' });
  })
);

export default router;
