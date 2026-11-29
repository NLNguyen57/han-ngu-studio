const crypto = require('node:crypto');
const { seedStarterForUser } = require('./db');
const {
  getClientIp,
  parseDeviceLabel,
  getSecuritySettings,
  logAccessEvent,
  touchSessionActivity,
} = require('./accessControl');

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

async function createSession(db, userId, req = null) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const nowIso = now.toISOString();
  const expires = new Date(now.getTime() + SESSION_TTL_DAYS * 86400 * 1000);
  const ip = req ? getClientIp(req) : '';
  const ua = String(req?.headers?.['user-agent'] || '').slice(0, 300);
  const deviceLabel = parseDeviceLabel(ua);
  const uid = Number(userId);

  await db.run(
    `INSERT INTO sessions
      (token, user_id, ip_address, user_agent, device_label, created_at, last_seen_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [token, uid, ip, ua, deviceLabel, nowIso, nowIso, expires.toISOString()]
  );

  await db.run(
    `UPDATE users
     SET last_login_at = ?, last_active_at = ?, last_ip = ?, last_user_agent = ?
     WHERE id = ?`,
    [nowIso, nowIso, ip, ua, uid]
  );

  await db.run('DELETE FROM sessions WHERE user_id = ? AND expires_at <= ?', [uid, nowIso]);

  const sec = await getSecuritySettings(db);
  const maxSessions = Number(sec.max_sessions_per_user || 0);
  let evictedCount = 0;

  if (maxSessions > 0) {
    const activeRows = await db.all(
      'SELECT token, ip_address, device_label FROM sessions WHERE user_id = ? ORDER BY created_at DESC, rowid DESC',
      [uid]
    );
    const toEvict = activeRows.slice(maxSessions);
    if (toEvict.length > 0) {
      const userRow = await db.get('SELECT username FROM users WHERE id = ?', [uid]);
      for (const oldSess of toEvict) {
        await db.run('DELETE FROM sessions WHERE token = ?', [oldSess.token]);
        evictedCount += 1;
        await logAccessEvent(db, {
          event_type: 'session_evicted',
          user_id: uid,
          username: userRow?.username || '',
          req,
          status: 'info',
          detail: `Đá thiết bị cũ (${oldSess.device_label || 'Trình duyệt khác'} · ${oldSess.ip_address || 'unknown'}) do vượt giới hạn ${maxSessions} thiết bị`,
        });
      }
    }
  }

  return { token, evictedCount };
}

async function deleteSession(db, token) {
  if (!token) return;
  await db.run('DELETE FROM sessions WHERE token = ?', [token]);
}

async function getAuthenticatedUser(db, req) {
  const token = extractToken(req);
  if (!token) return null;

  const row = await db.get(
    `SELECT u.id, u.username, u.display_name, u.role, u.status, u.locked_reason, u.created_at, s.expires_at
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token = ?`,
    [token]
  );

  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await db.run('DELETE FROM sessions WHERE token = ?', [token]);
    return null;
  }

  if (row.status !== 'active') {
    await db.run('DELETE FROM sessions WHERE token = ?', [token]);
    return null;
  }

  touchSessionActivity(db, token, row.id, req).catch(() => {});

  return {
    id: row.id,
    username: row.username,
    display_name: row.display_name,
    role: row.role,
    status: row.status,
    created_at: row.created_at,
  };
}

async function registerUser(db, { username, display_name, password, invite_code }, req = null) {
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

  const existing = await db.get('SELECT id FROM users WHERE username = ?', [normUser]);
  if (existing) {
    throw new Error('Tên đăng nhập này đã được sử dụng.');
  }

  const countRow = await db.get('SELECT COUNT(*) AS c FROM users');
  const isFirstUser = Number(countRow?.c || 0) === 0;
  const role = isFirstUser ? 'admin' : 'member';

  let status = 'active';
  let usedInviteCode = '';

  if (!isFirstUser) {
    const sec = await getSecuritySettings(db);
    const mode = sec.registration_mode || 'open';

    if (mode === 'closed') {
      await logAccessEvent(db, {
        event_type: 'register_blocked',
        username: normUser,
        req,
        status: 'blocked',
        detail: 'Từ chối đăng ký vì hệ thống đang tạm đóng đăng ký mới',
      });
      throw new Error('Hệ thống đang tạm đóng đăng ký mới. Vui lòng liên hệ Quản trị viên.');
    }

    if (mode === 'invite') {
      const code = String(invite_code || '').trim().toUpperCase();
      if (!code) {
        await logAccessEvent(db, {
          event_type: 'register_blocked',
          username: normUser,
          req,
          status: 'blocked',
          detail: 'Thiếu mã mời khi đăng ký',
        });
        throw new Error('Vui lòng nhập Mã mời (Invite Code) do Quản trị viên cấp.');
      }

      const inv = await db.get('SELECT * FROM invite_codes WHERE code = ?', [code]);
      const expired = Boolean(inv?.expires_at && new Date(inv.expires_at).getTime() <= Date.now());
      const exhausted = Boolean(inv && Number(inv.max_uses) > 0 && Number(inv.used_count) >= Number(inv.max_uses));
      if (!inv || Number(inv.is_active) !== 1 || expired || exhausted) {
        await logAccessEvent(db, {
          event_type: 'register_blocked',
          username: normUser,
          req,
          status: 'blocked',
          detail: `Mã mời không hợp lệ hoặc đã hết hạn/hết lượt: ${code}`,
        });
        throw new Error('Mã mời không hợp lệ, đã hết lượt sử dụng hoặc đã hết hạn.');
      }

      await db.run('UPDATE invite_codes SET used_count = used_count + 1 WHERE id = ?', [inv.id]);
      usedInviteCode = code;
      status = 'active';
    } else if (mode === 'approval') {
      status = 'pending';
    }
  }

  const pwdHash = hashPassword(pwd);
  const nowIso = new Date().toISOString();
  const ip = req ? getClientIp(req) : '';
  const ua = String(req?.headers?.['user-agent'] || '').slice(0, 300);

  const info = await db.run(
    `INSERT INTO users
      (username, display_name, password_hash, role, status, last_ip, last_user_agent, invited_by_code, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [normUser, cleanDisplay, pwdHash, role, status, ip, ua, usedInviteCode, nowIso]
  );

  const userId = Number(info.lastInsertRowid);
  await seedStarterForUser(db, userId);

  const user = {
    id: userId,
    username: normUser,
    display_name: cleanDisplay,
    role,
    status,
    created_at: nowIso,
  };
  return { user, pendingApproval: status === 'pending' };
}

async function loginUser(db, { username, password }) {
  const normUser = String(username || '').trim().toLowerCase();
  const pwd = String(password || '');
  if (!normUser || !pwd) {
    const err = new Error('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
    err.statusCode = 400;
    err.logEvent = 'login_fail';
    throw err;
  }

  const row = await db.get('SELECT * FROM users WHERE username = ?', [normUser]);
  if (!row || !verifyPassword(pwd, row.password_hash)) {
    const err = new Error('Sai tên đăng nhập hoặc mật khẩu.');
    err.statusCode = 401;
    err.logEvent = 'login_fail';
    throw err;
  }

  if (row.status === 'pending') {
    const err = new Error('Tài khoản của bạn đang chờ Quản trị viên duyệt.');
    err.statusCode = 403;
    err.logEvent = 'login_blocked';
    throw err;
  }

  if (row.status === 'locked') {
    const reasonText = row.locked_reason ? `: ${row.locked_reason}` : '.';
    const err = new Error(`Tài khoản của bạn đã bị khóa${reasonText}`);
    err.statusCode = 403;
    err.logEvent = 'login_blocked';
    throw err;
  }

  return {
    id: row.id,
    username: row.username,
    display_name: row.display_name,
    role: row.role,
    status: row.status,
    created_at: row.created_at,
  };
}

async function changePassword(db, userId, currentPassword, newPassword) {
  const pwdOld = String(currentPassword || '');
  const pwdNew = String(newPassword || '');
  if (pwdNew.length < 6) {
    throw new Error('Mật khẩu mới phải có ít nhất 6 ký tự.');
  }

  const row = await db.get('SELECT id, password_hash FROM users WHERE id = ?', [Number(userId)]);
  if (!row || !verifyPassword(pwdOld, row.password_hash)) {
    throw new Error('Mật khẩu hiện tại không đúng.');
  }

  const nextHash = hashPassword(pwdNew);
  await db.run('UPDATE users SET password_hash = ? WHERE id = ?', [nextHash, Number(userId)]);
  return true;
}

async function forceLogoutUser(db, targetUserId) {
  const info = await db.run('DELETE FROM sessions WHERE user_id = ?', [Number(targetUserId)]);
  return Number(info.changes || 0);
}

async function adminResetPassword(db, targetUserId, newPassword) {
  const pwdNew = String(newPassword || '');
  if (pwdNew.length < 6) {
    throw new Error('Mật khẩu mới phải có ít nhất 6 ký tự.');
  }
  const uid = Number(targetUserId);
  const row = await db.get('SELECT id FROM users WHERE id = ?', [uid]);
  if (!row) {
    throw new Error('Không tìm thấy người dùng.');
  }
  const nextHash = hashPassword(pwdNew);
  await db.run('UPDATE users SET password_hash = ? WHERE id = ?', [nextHash, uid]);
  await db.run('DELETE FROM sessions WHERE user_id = ?', [uid]);
  return true;
}

module.exports = {
  SESSION_COOKIE,
  hashPassword,
  extractToken,
  setSessionCookie,
  clearSessionCookie,
  createSession,
  deleteSession,
  getAuthenticatedUser,
  registerUser,
  loginUser,
  changePassword,
  forceLogoutUser,
  adminResetPassword,
};
