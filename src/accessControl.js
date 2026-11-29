const bootIso = new Date().toISOString();

const SECURITY_DEFAULTS = {
  registration_mode: 'open',
  max_sessions_per_user: '2',
  rate_limit_enabled: '1',
  rate_limit_api_per_min: '120',
  rate_limit_auth_per_15m: '15',
};

let cachedSecurity = null;
let cachedSecurityAt = 0;
const SECURITY_CACHE_TTL_MS = 10_000;

const rateBuckets = new Map();
const rateLimitLogThrottle = new Map();
let blockedSinceBoot = 0;

const pendingTraffic = new Map();
let activeFlushPromise = null;
const sessionTouchMap = new Map();
let accessLogWrites = 0;

function getLocalDateKey(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getClientIp(req) {
  if (!req) return 'unknown';
  const xff = String(req.headers?.['x-forwarded-for'] || '').trim();
  let raw = '';
  if (xff) {
    raw = xff.split(',')[0].trim();
  } else if (req.headers?.['x-real-ip']) {
    raw = String(req.headers['x-real-ip']).trim();
  } else {
    raw = String(req.socket?.remoteAddress || req.connection?.remoteAddress || '').trim();
  }
  if (!raw) return 'unknown';
  if (raw.startsWith('::ffff:')) return raw.slice(7);
  if (raw === '::1') return '127.0.0.1';
  return raw;
}

function parseDeviceLabel(ua = '') {
  const s = String(ua || '');
  if (!s) return 'Trình duyệt khác';

  let browser = '';
  if (/Edg\//i.test(s)) browser = 'Edge';
  else if (/OPR\/|Opera/i.test(s)) browser = 'Opera';
  else if (/Chrome\/|CriOS\//i.test(s)) browser = 'Chrome';
  else if (/Firefox\/|FxiOS\//i.test(s)) browser = 'Firefox';
  else if (/Safari\//i.test(s)) browser = 'Safari';

  let os = '';
  if (/iPhone/i.test(s)) os = 'iPhone';
  else if (/iPad/i.test(s)) os = 'iPad';
  else if (/Android/i.test(s)) os = 'Android';
  else if (/Windows/i.test(s)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(s)) os = 'macOS';
  else if (/Linux/i.test(s)) os = 'Linux';

  if (browser && os) return `${browser} · ${os}`;
  if (browser) return browser;
  if (os) return os;
  return 'Trình duyệt khác';
}

function invalidateSecuritySettingsCache() {
  cachedSecurity = null;
  cachedSecurityAt = 0;
}

async function getSecuritySettings(db, forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedSecurity && now - cachedSecurityAt < SECURITY_CACHE_TTL_MS) {
    return cachedSecurity;
  }

  const rows = await db.all(
    `SELECT key, value FROM settings
     WHERE key IN ('registration_mode', 'max_sessions_per_user', 'rate_limit_enabled', 'rate_limit_api_per_min', 'rate_limit_auth_per_15m')`
  );
  const out = { ...SECURITY_DEFAULTS };
  for (const r of rows) {
    if (r && r.key && r.value !== undefined && r.value !== null) {
      out[r.key] = String(r.value);
    }
  }
  cachedSecurity = out;
  cachedSecurityAt = now;
  return out;
}

function checkRateLimit(bucket, ip, limit, windowMs) {
  const maxLimit = Number(limit || 0);
  if (!Number.isFinite(maxLimit) || maxLimit <= 0) {
    return { allowed: true, remaining: 9999, retryAfterSec: 0, limit: 0 };
  }

  const now = Date.now();
  const key = `${bucket}:${ip || 'unknown'}`;
  const cutoff = now - windowMs;
  const list = (rateBuckets.get(key) || []).filter((t) => t > cutoff);

  if (list.length >= maxLimit) {
    blockedSinceBoot += 1;
    rateBuckets.set(key, list);
    const oldest = list[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSec, limit: maxLimit };
  }

  list.push(now);
  rateBuckets.set(key, list);
  return {
    allowed: true,
    remaining: Math.max(0, maxLimit - list.length),
    retryAfterSec: 0,
    limit: maxLimit,
  };
}

function shouldLogRateLimit(ip) {
  const key = String(ip || 'unknown');
  const now = Date.now();
  const prev = rateLimitLogThrottle.get(key) || 0;
  if (now - prev < 60_000) return false;
  rateLimitLogThrottle.set(key, now);
  return true;
}

function getRateLimiterStats() {
  return {
    active_keys: rateBuckets.size,
    blocked_since_boot: blockedSinceBoot,
    since_iso: bootIso,
  };
}

function resetRateLimiter() {
  rateBuckets.clear();
  rateLimitLogThrottle.clear();
  blockedSinceBoot = 0;
}

// Dọn dẹp bộ đếm rate-limit định kỳ để tránh phình RAM
setInterval(() => {
  const cutoff = Date.now() - 20 * 60 * 1000;
  for (const [k, list] of rateBuckets.entries()) {
    const fresh = list.filter((t) => t > cutoff);
    if (fresh.length === 0) rateBuckets.delete(k);
    else rateBuckets.set(k, fresh);
  }
  const throttleCutoff = Date.now() - 10 * 60 * 1000;
  for (const [k, ts] of rateLimitLogThrottle.entries()) {
    if (ts < throttleCutoff) rateLimitLogThrottle.delete(k);
  }
  const touchCutoff = Date.now() - 30 * 60 * 1000;
  for (const [k, ts] of sessionTouchMap.entries()) {
    if (ts < touchCutoff) sessionTouchMap.delete(k);
  }
}, 5 * 60 * 1000).unref();

async function logAccessEvent(
  db,
  {
    event_type,
    user_id = null,
    username = '',
    req = null,
    ip_address = '',
    user_agent = '',
    path = '',
    status = 'ok',
    detail = '',
  }
) {
  const ip = ip_address || (req ? getClientIp(req) : '');
  const ua = (user_agent || String(req?.headers?.['user-agent'] || '')).slice(0, 300);
  const deviceLabel = parseDeviceLabel(ua);
  const reqPath = String(path || req?.url || '').split('?')[0].slice(0, 160);

  await db.run(
    `INSERT INTO access_logs
      (event_type, user_id, username, ip_address, user_agent, device_label, path, status, detail, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      String(event_type || 'event'),
      user_id != null ? Number(user_id) : null,
      String(username || '').slice(0, 64),
      String(ip || '').slice(0, 64),
      ua,
      deviceLabel,
      reqPath,
      String(status || 'ok').slice(0, 32),
      String(detail || '').slice(0, 500),
      new Date().toISOString(),
    ]
  );

  accessLogWrites += 1;
  if (accessLogWrites % 25 === 0) {
    const countRow = await db.get('SELECT COUNT(*) AS c FROM access_logs');
    if (Number(countRow?.c || 0) > 3000) {
      await db.run(
        'DELETE FROM access_logs WHERE id NOT IN (SELECT id FROM access_logs ORDER BY id DESC LIMIT 2000)'
      );
    }
  }
}

function recordTrafficHit({ type = 'api', ip = '' } = {}) {
  const dateKey = getLocalDateKey();
  let entry = pendingTraffic.get(dateKey);
  if (!entry) {
    entry = {
      page_views: 0,
      api_requests: 0,
      login_count: 0,
      rate_limited_count: 0,
      ips: new Set(),
    };
    pendingTraffic.set(dateKey, entry);
  }
  if (type === 'page') entry.page_views += 1;
  else if (type === 'login') entry.login_count += 1;
  else if (type === 'rate_limited') entry.rate_limited_count += 1;
  else entry.api_requests += 1;

  const cleanIp = String(ip || '').trim();
  if (cleanIp && cleanIp !== 'unknown' && entry.ips.size < 2000) {
    entry.ips.add(cleanIp);
  }
}

async function flushTraffic(db) {
  if (activeFlushPromise) return activeFlushPromise;

  activeFlushPromise = (async () => {
    if (pendingTraffic.size === 0) return;

    const snapshot = Array.from(pendingTraffic.entries());
    pendingTraffic.clear();

    for (const [dateKey, delta] of snapshot) {
      try {
        const existing = await db.get('SELECT * FROM daily_traffic WHERE date_key = ?', [dateKey]);
        let ipSet = new Set();
        if (existing?.unique_ips_json) {
          try {
            const arr = JSON.parse(existing.unique_ips_json);
            if (Array.isArray(arr)) ipSet = new Set(arr);
          } catch (_) {}
        }
        for (const ip of delta.ips) {
          if (ipSet.size >= 2000) break;
          ipSet.add(ip);
        }

        const nextPage = Number(existing?.page_views || 0) + delta.page_views;
        const nextApi = Number(existing?.api_requests || 0) + delta.api_requests;
        const nextLogin = Number(existing?.login_count || 0) + delta.login_count;
        const nextRl = Number(existing?.rate_limited_count || 0) + delta.rate_limited_count;
        const ipsJson = JSON.stringify(Array.from(ipSet));

        await db.run(
          `INSERT INTO daily_traffic
            (date_key, page_views, api_requests, unique_ips_json, login_count, rate_limited_count)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(date_key) DO UPDATE SET
             page_views = excluded.page_views,
             api_requests = excluded.api_requests,
             unique_ips_json = excluded.unique_ips_json,
             login_count = excluded.login_count,
             rate_limited_count = excluded.rate_limited_count`,
          [dateKey, nextPage, nextApi, ipsJson, nextLogin, nextRl]
        );
      } catch (err) {
        // Khôi phục delta chưa ghi được về bộ đệm để thử lại lần sau
        let cur = pendingTraffic.get(dateKey);
        if (!cur) {
          cur = {
            page_views: 0,
            api_requests: 0,
            login_count: 0,
            rate_limited_count: 0,
            ips: new Set(),
          };
          pendingTraffic.set(dateKey, cur);
        }
        cur.page_views += delta.page_views;
        cur.api_requests += delta.api_requests;
        cur.login_count += delta.login_count;
        cur.rate_limited_count += delta.rate_limited_count;
        for (const ip of delta.ips) {
          if (cur.ips.size >= 2000) break;
          cur.ips.add(ip);
        }
        console.warn('[Traffic Flush Warning]', err.message);
      }
    }
  })();

  try {
    await activeFlushPromise;
  } finally {
    activeFlushPromise = null;
  }
}

function startTrafficFlusher(db) {
  setInterval(() => {
    flushTraffic(db).catch(() => {});
  }, 30_000).unref();
}

async function touchSessionActivity(db, token, userId, req = null) {
  if (!token || !userId) return;
  const now = Date.now();
  const prev = sessionTouchMap.get(token) || 0;
  if (now - prev < 60_000) return;

  sessionTouchMap.set(token, now);
  if (sessionTouchMap.size > 5000) {
    const cutoff = now - 30 * 60 * 1000;
    for (const [k, ts] of sessionTouchMap.entries()) {
      if (ts < cutoff) sessionTouchMap.delete(k);
    }
  }

  const nowIso = new Date(now).toISOString();
  const ip = req ? getClientIp(req) : '';
  const ua = String(req?.headers?.['user-agent'] || '').slice(0, 300);
  const deviceLabel = parseDeviceLabel(ua);

  await db.batch(
    [
      {
        sql: `UPDATE sessions
              SET last_seen_at = ?, ip_address = ?, user_agent = ?, device_label = ?
              WHERE token = ?`,
        params: [nowIso, ip, ua, deviceLabel, token],
      },
      {
        sql: `UPDATE users
              SET last_active_at = ?, last_ip = ?, last_user_agent = ?
              WHERE id = ?`,
        params: [nowIso, ip, ua, Number(userId)],
      },
    ],
    { transactional: false }
  );
}

module.exports = {
  SECURITY_DEFAULTS,
  getLocalDateKey,
  getClientIp,
  parseDeviceLabel,
  getSecuritySettings,
  invalidateSecuritySettingsCache,
  checkRateLimit,
  shouldLogRateLimit,
  getRateLimiterStats,
  resetRateLimiter,
  logAccessEvent,
  recordTrafficHit,
  flushTraffic,
  startTrafficFlusher,
  touchSessionActivity,
};
