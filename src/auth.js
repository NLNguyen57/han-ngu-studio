const crypto = require('node:crypto');
const { seedStarterForUser } = require('./db');

const SESSION_COOKIE = 'hns_session';
const SESSION_TTL_DAYS = 30;
const USERNAME_RE = /^[a-z0-9._-]{3,32}$/;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(String(password), salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch (_) {
    return false;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie;
  const cookies = {};
  if (!header) return cookies;
  for (const part of header.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(val);
    } catch (_) {
      cookies[key] = val;
    }
  }
  return cookies;
}

function extractToken(req) {
  const cookies = parseCookies(req);
  if (cookies[SESSION_COOKIE]) return cookies[SESSION_COOKIE];
  const authHeader = String(req.headers.authorization || '');
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }
  return '';
}

function isHttpsReq(req) {
  const xfProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return xfProto === 'https' || Boolean(req.socket?.encrypted);
}

function setSessionCookie(req, res, token) {
  const maxAge = SESSION_TTL_DAYS * 86400;
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${maxAge}`,
  ];
  if (isHttpsReq(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req, res) {
  const parts = [
    `${SESSION_COOKIE}=`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    'Max-Age=0',
  ];
  if (isHttpsReq(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function createSession(db, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_TTL_DAYS * 86400 * 1000);
  db.prepare(`
    INSERT INTO sessions (token, user_id, created_at, expires_at)
    VALUES (?, ?, ?, ?)
  `).run(token, userId, now.toISOString(), expires.toISOString());
  return token;
}

function deleteSession(db, token) {
  if (!token) return;
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

function getAuthenticatedUser(db, req) {
  const token = extractToken(req);
  if (!token) return null;

  const row = db.prepare(`
    SELECT u.id, u.username, u.display_name, u.role, u.created_at, s.expires_at
    FROM sessions s
    INNER JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
  `).get(token);

  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }

  return {
    id: row.id,
    username: row.username,
    display_name: row.display_name,
    role: row.role,
    created_at: row.created_at,
  };
}

function registerUser(db, { username, display_name, password }) {
  const normUser = String(username || '').trim().toLowerCase();
  const cleanDisplay = String(display_name || '').trim() || normUser;
  const pwd = String(password || '');

  if (!USERNAME_RE.test(normUser)) {
    throw new Error('Tên đăng nhập cần từ 3–32 ký tự (chữ thường không dấu, số, ., _, -).');
  }
  if (pwd.length < 6) {
    throw new Error('Mật khẩu cần ít nhất 6 ký tự.');
  }
  if (cleanDisplay.length > 50) {
    throw new Error('Tên hiển thị tối đa 50 ký tự.');
  }

  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(normUser);
  if (existing) {
    throw new Error('Tên đăng nhập này đã được sử dụng.');
  }

  const totalUsers = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  const role = totalUsers === 0 ? 'admin' : 'member';
  const pwdHash = hashPassword(pwd);
  const nowIso = new Date().toISOString();

  const info = db.prepare(`
    INSERT INTO users (username, display_name, password_hash, role, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(normUser, cleanDisplay, pwdHash, role, nowIso);

  const userId = Number(info.lastInsertRowid);
  seedStarterForUser(db, userId);

  return {
    id: userId,
    username: normUser,
    display_name: cleanDisplay,
    role,
    created_at: nowIso,
  };
}

function loginUser(db, { username, password }) {
  const normUser = String(username || '').trim().toLowerCase();
  const pwd = String(password || '');
  if (!normUser || !pwd) {
    throw new Error('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
  }

  const row = db.prepare('SELECT * FROM users WHERE username = ?').get(normUser);
  if (!row || !verifyPassword(pwd, row.password_hash)) {
    throw new Error('Sai tên đăng nhập hoặc mật khẩu.');
  }

  return {
    id: row.id,
    username: row.username,
    display_name: row.display_name,
    role: row.role,
    created_at: row.created_at,
  };
}

function changePassword(db, userId, currentPassword, newPassword) {
  const pwdOld = String(currentPassword || '');
  const pwdNew = String(newPassword || '');
  if (pwdNew.length < 6) {
    throw new Error('Mật khẩu mới phải có ít nhất 6 ký tự.');
  }

  const row = db.prepare('SELECT id, password_hash FROM users WHERE id = ?').get(userId);
  if (!row || !verifyPassword(pwdOld, row.password_hash)) {
    throw new Error('Mật khẩu hiện tại không đúng.');
  }

  const nextHash = hashPassword(pwdNew);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(nextHash, userId);
  return true;
}

module.exports = {
  SESSION_COOKIE,
  extractToken,
  setSessionCookie,
  clearSessionCookie,
  createSession,
  deleteSession,
  getAuthenticatedUser,
  registerUser,
  loginUser,
  changePassword,
};
