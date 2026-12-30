import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { store } from '../db/store.js';
import { stripSensitiveUser } from '../utils/helpers.js';

export const AUTH_COOKIE = 'ayush_auth_token';

export function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, { path: '/' });
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token =
      req.cookies?.[AUTH_COOKIE] ||
      (authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null);

    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }

    const payload = jwt.verify(token, env.jwtSecret);
    const user = await store.getUserById(Number(payload.sub));
    if (!user || !user.is_active) {
      clearAuthCookie(res);
      return res.status(401).json({ error: 'Session is invalid or account is deactivated.' });
    }

    req.user = stripSensitiveUser(user);
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied for your account role.' });
    }
    return next();
  };
}
