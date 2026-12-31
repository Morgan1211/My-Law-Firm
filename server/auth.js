import crypto from 'node:crypto';

export const DEMO_PASSWORD = 'admin@my-law-firm';
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || DEMO_PASSWORD;
}

export function isDemoAuth() {
  return !process.env.ADMIN_PASSWORD;
}

function getSecret() {
  return process.env.ADMIN_SECRET || `my-law-firm-admin::${getAdminPassword()}`;
}

function sign(payloadB64) {
  return crypto.createHmac('sha256', getSecret()).update(payloadB64).digest('base64url');
}

export function createToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + TOKEN_TTL_MS })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return false;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!verifyToken(token)) {
    return res.status(401).json({ error: 'Admin session expired. Please sign in again.' });
  }
  next();
}
