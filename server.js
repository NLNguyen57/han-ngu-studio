const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { URL } = require('node:url');

const {
  ROOT_DIR,
  RECORDINGS_DIR,
  AUTO_IMPORT_DIR,
  getDb,
  setSetting,
  getUserSettings,
  setUserSetting,
} = require('./src/db');
const {
  extractToken,
  setSessionCookie,
  clearSessionCookie,
  createSession,
  deleteSession,
  getAuthenticatedUser,
  registerUser,
  loginUser,
  changePassword,
} = require('./src/auth');
const { calculateSM2, previewIntervals } = require('./src/srs');
const { generateGrammarQuiz, gradeGrammarQuiz } = require('./src/grammarEngine');
const { generateReading } = require('./src/readingEngine');
const {
  upsertUserVocabItems,
  upsertUserGrammarItems,
  smartParseAndPushVocab,
  scanAutoImportFolder,
  startWatcher,
} = require('./src/autoImporter');
const {
  getNewsStatus,
  shouldAutoFetch,
  fetchOnlineChineseArticle,
  annotateChineseText,
} = require('./src/newsFetcher');
const {
  CATEGORIES: VIDEO_CATEGORIES,
  parseYoutubeUrl,
  parseSrtOrTextTranscript,
  fetchOEmbedTitle,
  getVideoUpdateStatus,
  shouldAutoFetchVideo,
  fetchNewYoutubeVideo,
} = require('./src/videoFetcher');

const HOST = process.env.HOST || '0.0.0.0';
const PORT = Number(process.env.PORT || 3456);
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const TEXTBOOKS_DIR = process.env.TEXTBOOKS_DIR || 'C:\\Tiếngtrung';
const MAX_BODY_BYTES = 15 * 1024 * 1024;
const MAX_CLOUD_AUDIO_BYTES = 6 * 1024 * 1024;

const TEXTBOOKS = [
  {
    id: 'hsk1',
    hsk_level: 1,
    short_label: 'HSK 1',
    title: 'Giáo trình chuẩn HSK 1',
    subtitle: 'HSK Standard Course 1 (hsk-course-1.pdf)',
    filePath: path.join(TEXTBOOKS_DIR, 'hsk-course-1.pdf'),
  },
  {
    id: 'hsk2',
    hsk_level: 2,
    short_label: 'HSK 2',
    title: 'Giáo trình chuẩn HSK 2',
    subtitle: 'HSK Standard Course 2 (hsk-course-2.pdf)',
    filePath: path.join(TEXTBOOKS_DIR, 'hsk-course-2.pdf'),
  },
  {
    id: 'hsk3',
    hsk_level: 3,
    short_label: 'HSK 3',
    title: 'Giáo trình chuẩn HSK 3',
    subtitle: 'HSK Standard Course 3 (hsk-course-3.pdf)',
    filePath: path.join(TEXTBOOKS_DIR, 'hsk-course-3.pdf'),
  },
  {
    id: 'hsk4a',
    hsk_level: 4,
    short_label: 'HSK 4A',
    title: 'Giáo trình chuẩn HSK 4 (Tập 4A)',
    subtitle: 'HSK Standard Course 4A (hsk-course-4a.pdf)',
    filePath: path.join(TEXTBOOKS_DIR, 'hsk-course-4a.pdf'),
  },
  {
    id: 'hsk4b',
    hsk_level: 5,
    short_label: 'HSK 4B',
    title: 'Giáo trình chuẩn HSK 4 (Tập 4B)',
    subtitle: 'HSK Standard Course 4B (hsk-course-4b.pdf)',
    filePath: path.join(TEXTBOOKS_DIR, 'hsk-course-4b.pdf'),
  },
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.webm': 'audio/webm',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.mp4': 'audio/mp4',
  '.m4a': 'audio/mp4',
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Dữ liệu gửi lên vượt quá giới hạn 15MB.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (_) {
        reject(new Error('JSON không hợp lệ.'));
      }
    });
    req.on('error', reject);
  });
}

function streamRangeFile(req, res, filePath, contentType, extraHeaders = {}) {
  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const rangeHeader = req.headers.range;

  if (rangeHeader && rangeHeader.startsWith('bytes=')) {
    const parts = rangeHeader.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? Math.min(parseInt(parts[1], 10), fileSize - 1) : Math.min(start + 2 * 1024 * 1024 - 1, fileSize - 1);

    if (Number.isNaN(start) || start < 0 || start >= fileSize || end < start) {
      res.writeHead(416, { 'Content-Range': `bytes */${fileSize}` });
      res.end();
      return;
    }

    const chunkSize = end - start + 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': contentType,
      ...extraHeaders,
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': fileSize,
      'Accept-Ranges': 'bytes',
      'Content-Type': contentType,
      ...extraHeaders,
    });
    fs.createReadStream(filePath).pipe(res);
  }
}

function sendRangeBuffer(req, res, buf, contentType) {
  const totalSize = buf.length;
  const rangeHeader = req.headers.range;

  if (rangeHeader && rangeHeader.startsWith('bytes=')) {
    const parts = rangeHeader.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? Math.min(parseInt(parts[1], 10), totalSize - 1) : totalSize - 1;

    if (Number.isNaN(start) || start < 0 || start >= totalSize || end < start) {
      res.writeHead(416, { 'Content-Range': `bytes */${totalSize}` });
      res.end();
      return;
    }

    const chunk = buf.subarray(start, end + 1);
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${totalSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunk.length,
      'Content-Type': contentType,
    });
    res.end(chunk);
  } else {
    res.writeHead(200, {
      'Content-Length': totalSize,
      'Accept-Ranges': 'bytes',
      'Content-Type': contentType,
    });
    res.end(buf);
  }
}

function getLocalDateKey(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function getStudyTimeStats(db, userId) {
  const uid = Number(userId);
  const todayKey = getLocalDateKey();

  const [settings, todayRow, totalAllRow, byDateRows, byCategory, recentSessions] = await Promise.all([
    getUserSettings(db, uid),
    db.get('SELECT COALESCE(SUM(duration_seconds), 0) AS total FROM study_sessions WHERE user_id = ? AND date_key = ?', [uid, todayKey]),
    db.get('SELECT COALESCE(SUM(duration_seconds), 0) AS total FROM study_sessions WHERE user_id = ?', [uid]),
    db.all(
      `SELECT date_key, SUM(duration_seconds) AS seconds
       FROM study_sessions
       WHERE user_id = ?
       GROUP BY date_key
       ORDER BY date_key DESC`,
      [uid]
    ),
    db.all(
      `SELECT category, SUM(duration_seconds) AS seconds, COUNT(*) AS sessions
       FROM study_sessions
       WHERE user_id = ?
       GROUP BY category
       ORDER BY seconds DESC`,
      [uid]
    ),
    db.all(
      `SELECT * FROM study_sessions
       WHERE user_id = ?
       ORDER BY id DESC LIMIT 12`,
      [uid]
    ),
  ]);

  const dailyGoalMin = Math.max(5, Number(settings.daily_goal_minutes || 30));
  const dateMap = new Map(byDateRows.map((r) => [r.date_key, Number(r.seconds || 0)]));

  let streak = 0;
  const cursor = new Date();
  if ((dateMap.get(todayKey) || 0) < 60) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (true) {
    const k = getLocalDateKey(cursor);
    if ((dateMap.get(k) || 0) >= 60) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  const series7d = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const k = getLocalDateKey(dt);
    series7d.push({
      date: k,
      label: `${dt.getDate()}/${dt.getMonth() + 1}`,
      seconds: dateMap.get(k) || 0,
      minutes: Math.round((dateMap.get(k) || 0) / 60),
    });
  }

  const series30d = [];
  for (let i = 29; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const k = getLocalDateKey(dt);
    series30d.push({
      date: k,
      minutes: Math.round((dateMap.get(k) || 0) / 60),
      seconds: dateMap.get(k) || 0,
    });
  }

  return {
    today_key: todayKey,
    today_seconds: Number(todayRow?.total || 0),
    total_seconds: Number(totalAllRow?.total || 0),
    daily_goal_minutes: dailyGoalMin,
    streak_days: streak,
    series_7d: series7d,
    series_30d: series30d,
    by_category: byCategory,
    recent_sessions: recentSessions,
  };
}

async function getDictationStats(db, userId) {
  const uid = Number(userId);
  const [totalsByLevel, attemptsByLevel] = await Promise.all([
    db.all('SELECT hsk_level, COUNT(*) AS total FROM dictation_sentences GROUP BY hsk_level ORDER BY hsk_level ASC'),
    db.all(
      `SELECT hsk_level,
              COUNT(*) AS attempts,
              COUNT(DISTINCT sentence_id) AS practiced_sentences,
              ROUND(AVG(accuracy), 1) AS avg_accuracy
       FROM dictation_attempts
       WHERE user_id = ?
       GROUP BY hsk_level`,
      [uid]
    ),
  ]);

  const attemptMap = new Map(attemptsByLevel.map((r) => [r.hsk_level, r]));
  const perLevel = [];
  let totalAttempts = 0;
  let weightedSum = 0;

  for (const t of totalsByLevel) {
    const att = attemptMap.get(t.hsk_level) || { attempts: 0, practiced_sentences: 0, avg_accuracy: 0 };
    totalAttempts += Number(att.attempts || 0);
    weightedSum += Number(att.attempts || 0) * Number(att.avg_accuracy || 0);
    perLevel.push({
      hsk_level: t.hsk_level,
      total_sentences: t.total,
      practiced_sentences: att.practiced_sentences || 0,
      attempts: att.attempts || 0,
      avg_accuracy: Number(att.avg_accuracy || 0),
    });
  }

  return {
    total_attempts: totalAttempts,
    avg_accuracy: totalAttempts > 0 ? Number((weightedSum / totalAttempts).toFixed(1)) : 0,
    per_level: perLevel,
  };
}

async function buildDashboardData(db, userId) {
  const uid = Number(userId);
  const nowIso = new Date().toISOString();

  const [
    vocabSummary,
    srsDueRow,
    grammarSummary,
    grammarAttRow,
    studyTime,
    dictationStats,
    cvTotalRows,
    cvLearnedRows,
    cgTotalRows,
    cgLearnedRows,
    latestNews,
    newsStatus,
    recRow,
    readRow,
  ] = await Promise.all([
    db.get(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS cnt_new,
              SUM(CASE WHEN status = 'learning' THEN 1 ELSE 0 END) AS cnt_learning,
              SUM(CASE WHEN status = 'review' THEN 1 ELSE 0 END) AS cnt_review,
              SUM(CASE WHEN status = 'mastered' THEN 1 ELSE 0 END) AS cnt_mastered
       FROM user_vocab WHERE user_id = ?`,
      [uid]
    ),
    db.get('SELECT COUNT(*) AS c FROM user_vocab WHERE user_id = ? AND due_at <= ?', [uid, nowIso]),
    db.get('SELECT COUNT(*) AS total, ROUND(AVG(mastery_score), 0) AS avg_score FROM user_grammar WHERE user_id = ?', [uid]),
    db.get('SELECT COUNT(*) AS c FROM grammar_attempts WHERE user_id = ?', [uid]),
    getStudyTimeStats(db, uid),
    getDictationStats(db, uid),
    db.all('SELECT hsk_level, COUNT(*) AS c FROM curriculum_vocab GROUP BY hsk_level'),
    db.all(
      `SELECT c.hsk_level, COUNT(*) AS c FROM curriculum_vocab c
       INNER JOIN user_vocab u ON u.hanzi = c.hanzi AND u.user_id = ?
       GROUP BY c.hsk_level`,
      [uid]
    ),
    db.all('SELECT hsk_level, COUNT(*) AS c FROM curriculum_grammar GROUP BY hsk_level'),
    db.all(
      `SELECT c.hsk_level, COUNT(*) AS c FROM curriculum_grammar c
       INNER JOIN user_grammar u ON u.code = c.code AND u.user_id = ?
       GROUP BY c.hsk_level`,
      [uid]
    ),
    db.get(
      `SELECT n.id, n.title, n.source_name, n.published_at, n.hsk_level_est, n.summary_vi,
              COALESCE(uns.is_read, 0) AS is_read
       FROM news_articles n
       LEFT JOIN user_news_state uns ON uns.article_id = n.id AND uns.user_id = ?
       ORDER BY n.published_at DESC, n.id DESC LIMIT 1`,
      [uid]
    ),
    getNewsStatus(db),
    db.get('SELECT COUNT(*) AS c FROM recordings WHERE user_id = ?', [uid]),
    db.get('SELECT COUNT(*) AS c FROM readings WHERE user_id = ?', [uid]),
  ]);

  const cvTotalMap = new Map(cvTotalRows.map((r) => [r.hsk_level, Number(r.c || 0)]));
  const cvLearnedMap = new Map(cvLearnedRows.map((r) => [r.hsk_level, Number(r.c || 0)]));
  const cgTotalMap = new Map(cgTotalRows.map((r) => [r.hsk_level, Number(r.c || 0)]));
  const cgLearnedMap = new Map(cgLearnedRows.map((r) => [r.hsk_level, Number(r.c || 0)]));

  const BOOK_LABELS = { 1: 'HSK 1', 2: 'HSK 2', 3: 'HSK 3', 4: 'HSK 4A', 5: 'HSK 4B' };
  const curriculumProgress = [];
  for (let lvl = 1; lvl <= 5; lvl++) {
    curriculumProgress.push({
      hsk_level: lvl,
      label: BOOK_LABELS[lvl],
      vocab_total: cvTotalMap.get(lvl) || 0,
      vocab_learned: cvLearnedMap.get(lvl) || 0,
      grammar_total: cgTotalMap.get(lvl) || 0,
      grammar_learned: cgLearnedMap.get(lvl) || 0,
    });
  }

  return {
    vocab_stats: {
      total: Number(vocabSummary?.total || 0),
      new: Number(vocabSummary?.cnt_new || 0),
      learning: Number(vocabSummary?.cnt_learning || 0),
      review: Number(vocabSummary?.cnt_review || 0),
      mastered: Number(vocabSummary?.cnt_mastered || 0),
      due_now: Number(srsDueRow?.c || 0),
    },
    grammar_stats: {
      total: Number(grammarSummary?.total || 0),
      avg_mastery: Number(grammarSummary?.avg_score || 0),
      attempts_count: Number(grammarAttRow?.c || 0),
    },
    dictation_stats: dictationStats,
    study_time: studyTime,
    curriculum_progress: curriculumProgress,
    news: {
      latest: latestNews || null,
      status: newsStatus,
    },
    recordings_count: Number(recRow?.c || 0),
    readings_count: Number(readRow?.c || 0),
  };
}

async function handleApi(req, res, urlObj) {
  const db = await getDb();
  const pathname = urlObj.pathname;
  const method = req.method.toUpperCase();

  // ---------------- PUBLIC HEALTH & AUTH ROUTES ----------------
  if (pathname === '/api/health' && method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      status: 'healthy',
      storage: db.isRemote ? 'turso-cloud' : 'local-sqlite',
      uptime: Math.round(process.uptime()),
    });
  }

  if (pathname === '/api/auth/me' && method === 'GET') {
    const [user, countRow] = await Promise.all([
      getAuthenticatedUser(db, req),
      db.get('SELECT COUNT(*) AS c FROM users'),
    ]);
    return sendJson(res, 200, {
      authenticated: Boolean(user),
      user,
      has_users: Number(countRow?.c || 0) > 0,
    });
  }

  if (pathname === '/api/auth/register' && method === 'POST') {
    const body = await readRequestBody(req);
    try {
      const user = await registerUser(db, body);
      const token = await createSession(db, user.id);
      setSessionCookie(req, res, token);
      return sendJson(res, 200, { ok: true, user });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    const body = await readRequestBody(req);
    try {
      const user = await loginUser(db, body);
      const token = await createSession(db, user.id);
      setSessionCookie(req, res, token);
      return sendJson(res, 200, { ok: true, user });
    } catch (err) {
      return sendJson(res, 401, { error: err.message });
    }
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    const token = extractToken(req);
    await deleteSession(db, token);
    clearSessionCookie(req, res);
    return sendJson(res, 200, { ok: true });
  }

  // ---------------- AUTHENTICATION GATE ----------------
  const user = await getAuthenticatedUser(db, req);
  if (!user) {
    return sendJson(res, 401, { error: 'Vui lòng đăng nhập để tiếp tục.' });
  }
  const userId = user.id;

  if (pathname === '/api/auth/change-password' && method === 'POST') {
    const body = await readRequestBody(req);
    try {
      await changePassword(db, userId, body.current_password, body.new_password);
      return sendJson(res, 200, { ok: true });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // ---------------- DASHBOARD ----------------
  if (pathname === '/api/dashboard' && method === 'GET') {
    return sendJson(res, 200, await buildDashboardData(db, userId));
  }

  // ---------------- TEXTBOOKS (PDF) ----------------
  if (pathname === '/api/textbooks' && method === 'GET') {
    const list = await Promise.all(TEXTBOOKS.map(async (tb) => {
      let available = false;
      let fileSizeMB = 0;
      try {
        const st = fs.statSync(tb.filePath);
        available = st.isFile();
        fileSizeMB = Number((st.size / (1024 * 1024)).toFixed(1));
      } catch (_) {}
      const lessons = await db.all(
        `SELECT lesson, COUNT(*) AS vocab_count
         FROM curriculum_vocab
         WHERE hsk_level = ?
         GROUP BY lesson
         ORDER BY lesson ASC`,
        [tb.hsk_level]
      );
      return {
        id: tb.id,
        hsk_level: tb.hsk_level,
        short_label: tb.short_label,
        title: tb.title,
        subtitle: tb.subtitle,
        available,
        file_size_mb: fileSizeMB,
        lessons,
      };
    }));
    return sendJson(res, 200, { textbooks: list });
  }

  const pdfMatch = pathname.match(/^\/api\/textbooks\/([a-z0-9]+)\/pdf$/);
  if (pdfMatch && method === 'GET') {
    const tb = TEXTBOOKS.find((t) => t.id === pdfMatch[1]);
    if (!tb || !fs.existsSync(tb.filePath)) {
      return sendJson(res, 404, { error: 'Không tìm thấy file PDF giáo trình.' });
    }
    const safeName = encodeURIComponent(path.basename(tb.filePath));
    return streamRangeFile(req, res, tb.filePath, 'application/pdf', {
      'Content-Disposition': `inline; filename*=UTF-8''${safeName}`,
      'Cache-Control': 'public, max-age=3600',
    });
  }

  // ---------------- VOCAB & AUTO-PUSH ----------------
  if (pathname === '/api/vocab' && method === 'GET') {
    const hsk = Number(urlObj.searchParams.get('hsk') || 0);
    const status = urlObj.searchParams.get('status') || '';
    const search = (urlObj.searchParams.get('search') || '').trim();
    const source = (urlObj.searchParams.get('source') || '').trim();

    const clauses = ['user_id = ?'];
    const params = [userId];
    if (hsk > 0) {
      clauses.push('hsk_level = ?');
      params.push(hsk);
    }
    if (status && status !== 'all') {
      clauses.push('status = ?');
      params.push(status);
    }
    if (source) {
      clauses.push('source LIKE ?');
      params.push(`%${source}%`);
    }
    if (search) {
      clauses.push('(hanzi LIKE ? OR pinyin LIKE ? OR meaning_vi LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const items = await db.all(`SELECT * FROM user_vocab WHERE ${clauses.join(' AND ')} ORDER BY id DESC`, params);
    return sendJson(res, 200, { items, total: items.length });
  }

  if (pathname === '/api/curriculum/vocab' && method === 'GET') {
    const hsk = Number(urlObj.searchParams.get('hsk') || 0);
    const where = hsk > 0 ? 'WHERE c.hsk_level = ?' : '';
    const params = hsk > 0 ? [userId, hsk] : [userId];
    const rows = await db.all(
      `SELECT c.*,
              CASE WHEN u.id IS NOT NULL THEN 1 ELSE 0 END AS is_learned,
              u.status AS user_status
       FROM curriculum_vocab c
       LEFT JOIN user_vocab u ON u.hanzi = c.hanzi AND u.user_id = ?
       ${where}
       ORDER BY c.hsk_level ASC, c.lesson ASC, c.id ASC`,
      params
    );
    return sendJson(res, 200, { items: rows });
  }

  if (pathname === '/api/vocab/push-lesson' && method === 'POST') {
    const body = await readRequestBody(req);
    const hskLevel = Number(body.hsk_level || 1);
    const lesson = Number(body.lesson || 0);
    const includeGrammar = body.include_grammar !== false;

    const vocabRows = lesson > 0
      ? await db.all('SELECT * FROM curriculum_vocab WHERE hsk_level = ? AND lesson = ?', [hskLevel, lesson])
      : await db.all('SELECT * FROM curriculum_vocab WHERE hsk_level = ?', [hskLevel]);

    const vocabRes = await upsertUserVocabItems(db, userId, vocabRows, `curriculum_hsk${hskLevel}_l${lesson || 'all'}`);

    let grammarRes = { added: 0, skipped: 0 };
    if (includeGrammar) {
      const grammarRows = lesson > 0
        ? await db.all('SELECT * FROM curriculum_grammar WHERE hsk_level = ? AND lesson = ?', [hskLevel, lesson])
        : await db.all('SELECT * FROM curriculum_grammar WHERE hsk_level = ?', [hskLevel]);
      const mapped = grammarRows.map((g) => ({
        ...g,
        examples: JSON.parse(g.examples_json || '[]'),
      }));
      grammarRes = await upsertUserGrammarItems(db, userId, mapped, `curriculum_hsk${hskLevel}`);
    }

    return sendJson(res, 200, {
      ok: true,
      vocab_added: vocabRes.added,
      vocab_skipped: vocabRes.skipped,
      grammar_added: grammarRes.added,
      grammar_skipped: grammarRes.skipped,
      added_words: vocabRes.addedWords,
    });
  }

  if (pathname === '/api/vocab/auto-push' && method === 'POST') {
    const body = await readRequestBody(req);
    const source = body.source || 'auto_push';
    let result;
    if (typeof body.text === 'string' && body.text.trim()) {
      result = await smartParseAndPushVocab(db, userId, body.text, source);
    } else if (Array.isArray(body.items)) {
      result = await upsertUserVocabItems(db, userId, body.items, source);
    } else if (body.hanzi) {
      result = await upsertUserVocabItems(db, userId, [body], source);
    } else {
      return sendJson(res, 400, { error: 'Vui lòng nhập từ vựng hoặc đoạn văn bản tiếng Trung.' });
    }
    return sendJson(res, 200, { ok: true, ...result });
  }

  const vocabIdMatch = pathname.match(/^\/api\/vocab\/(\d+)$/);
  if (vocabIdMatch && method === 'PUT') {
    const id = Number(vocabIdMatch[1]);
    const body = await readRequestBody(req);
    const existing = await db.get('SELECT * FROM user_vocab WHERE id = ? AND user_id = ?', [id, userId]);
    if (!existing) return sendJson(res, 404, { error: 'Không tìm thấy từ vựng.' });

    await db.run(
      `UPDATE user_vocab
       SET hanzi = ?, pinyin = ?, meaning_vi = ?, pos = ?, hsk_level = ?, lesson = ?,
           example_zh = ?, example_pinyin = ?, example_vi = ?, notes = ?
       WHERE id = ? AND user_id = ?`,
      [
        String(body.hanzi ?? existing.hanzi).trim(),
        String(body.pinyin ?? existing.pinyin).trim(),
        String(body.meaning_vi ?? existing.meaning_vi).trim(),
        String(body.pos ?? existing.pos).trim(),
        Number(body.hsk_level ?? existing.hsk_level),
        Number(body.lesson ?? existing.lesson),
        String(body.example_zh ?? existing.example_zh).trim(),
        String(body.example_pinyin ?? existing.example_pinyin).trim(),
        String(body.example_vi ?? existing.example_vi).trim(),
        String(body.notes ?? existing.notes).trim(),
        id,
        userId,
      ]
    );
    return sendJson(res, 200, { ok: true, item: await db.get('SELECT * FROM user_vocab WHERE id = ? AND user_id = ?', [id, userId]) });
  }

  if (vocabIdMatch && method === 'DELETE') {
    const id = Number(vocabIdMatch[1]);
    await db.run('DELETE FROM user_vocab WHERE id = ? AND user_id = ?', [id, userId]);
    return sendJson(res, 200, { ok: true });
  }

  // ---------------- AUTO IMPORT FOLDER ----------------
  if (pathname === '/api/auto-import/scan' && method === 'POST') {
    const processed = db.isRemote ? [] : await scanAutoImportFolder(db, userId);
    return sendJson(res, 200, { ok: true, processed, folder: AUTO_IMPORT_DIR });
  }

  if (pathname === '/api/auto-import/logs' && method === 'GET') {
    const logs = await db.all('SELECT * FROM import_logs WHERE user_id = ? ORDER BY id DESC LIMIT 30', [userId]);
    return sendJson(res, 200, { logs, folder: AUTO_IMPORT_DIR });
  }

  // ---------------- SRS (SM-2) ----------------
  if (pathname === '/api/srs/queue' && method === 'GET') {
    const hsk = Number(urlObj.searchParams.get('hsk') || 0);
    const limit = Math.min(100, Math.max(5, Number(urlObj.searchParams.get('limit') || 30)));
    const nowIso = new Date().toISOString();
    const todayPrefix = getLocalDateKey();

    const dueQuery = hsk > 0
      ? 'SELECT * FROM user_vocab WHERE user_id = ? AND due_at <= ? AND hsk_level = ? ORDER BY due_at ASC, id ASC LIMIT ?'
      : 'SELECT * FROM user_vocab WHERE user_id = ? AND due_at <= ? ORDER BY due_at ASC, id ASC LIMIT ?';

    const [dueCards, upcomingRow, reviewedRow] = await Promise.all([
      hsk > 0 ? db.all(dueQuery, [userId, nowIso, hsk, limit]) : db.all(dueQuery, [userId, nowIso, limit]),
      db.get('SELECT COUNT(*) AS c FROM user_vocab WHERE user_id = ? AND due_at > ?', [userId, nowIso]),
      db.get('SELECT COUNT(*) AS c FROM srs_reviews WHERE user_id = ? AND substr(reviewed_at, 1, 10) = ?', [userId, todayPrefix]),
    ]);

    const queue = dueCards.map((c) => ({
      ...c,
      interval_previews: previewIntervals(c),
    }));

    return sendJson(res, 200, {
      queue,
      due_count: queue.length,
      upcoming_count: Number(upcomingRow?.c || 0),
      reviewed_today: Number(reviewedRow?.c || 0),
    });
  }

  if (pathname === '/api/srs/review' && method === 'POST') {
    const body = await readRequestBody(req);
    const vocabId = Number(body.vocab_id);
    const quality = Number(body.quality);
    const card = await db.get('SELECT * FROM user_vocab WHERE id = ? AND user_id = ?', [vocabId, userId]);
    if (!card) return sendJson(res, 404, { error: 'Không tìm thấy thẻ từ vựng.' });

    const next = calculateSM2(card, quality);
    await db.batch([
      {
        sql: `UPDATE user_vocab
              SET ease_factor = ?, interval_days = ?, repetitions = ?, lapses = ?,
                  status = ?, due_at = ?, last_reviewed_at = ?
              WHERE id = ? AND user_id = ?`,
        params: [
          next.ease_factor,
          next.interval_days,
          next.repetitions,
          next.lapses,
          next.status,
          next.due_at,
          next.last_reviewed_at,
          vocabId,
          userId,
        ],
      },
      {
        sql: `INSERT INTO srs_reviews (user_id, vocab_id, quality, prev_interval, next_interval, reviewed_at)
              VALUES (?, ?, ?, ?, ?, ?)`,
        params: [userId, vocabId, quality, card.interval_days || 0, next.interval_days, next.last_reviewed_at],
      },
    ], { transactional: true });

    const updated = await db.get('SELECT * FROM user_vocab WHERE id = ? AND user_id = ?', [vocabId, userId]);
    return sendJson(res, 200, { ok: true, card: updated });
  }

  // ---------------- GRAMMAR & AUTO QUIZZES ----------------
  if (pathname === '/api/grammar' && method === 'GET') {
    const hsk = Number(urlObj.searchParams.get('hsk') || 0);
    const rows = hsk > 0
      ? await db.all('SELECT * FROM user_grammar WHERE user_id = ? AND hsk_level = ? ORDER BY id DESC', [userId, hsk])
      : await db.all('SELECT * FROM user_grammar WHERE user_id = ? ORDER BY id DESC', [userId]);
    const items = rows.map((r) => ({ ...r, examples: JSON.parse(r.examples_json || '[]') }));
    return sendJson(res, 200, { items });
  }

  if (pathname === '/api/curriculum/grammar' && method === 'GET') {
    const hsk = Number(urlObj.searchParams.get('hsk') || 0);
    const where = hsk > 0 ? 'WHERE c.hsk_level = ?' : '';
    const params = hsk > 0 ? [userId, hsk] : [userId];
    const rows = await db.all(
      `SELECT c.*,
              CASE WHEN u.id IS NOT NULL THEN 1 ELSE 0 END AS is_learned,
              u.mastery_score AS mastery_score
       FROM curriculum_grammar c
       LEFT JOIN user_grammar u ON u.code = c.code AND u.user_id = ?
       ${where}
       ORDER BY c.hsk_level ASC, c.lesson ASC, c.id ASC`,
      params
    );
    const items = rows.map((r) => ({ ...r, examples: JSON.parse(r.examples_json || '[]') }));
    return sendJson(res, 200, { items });
  }

  if (pathname === '/api/grammar/push-curriculum' && method === 'POST') {
    const body = await readRequestBody(req);
    let rows = [];
    if (Array.isArray(body.ids) && body.ids.length > 0) {
      const ids = body.ids.map(Number).filter(Boolean);
      const placeholders = ids.map(() => '?').join(',');
      rows = await db.all(`SELECT * FROM curriculum_grammar WHERE id IN (${placeholders})`, ids);
    } else if (body.hsk_level) {
      const hsk = Number(body.hsk_level);
      const lesson = Number(body.lesson || 0);
      rows = lesson > 0
        ? await db.all('SELECT * FROM curriculum_grammar WHERE hsk_level = ? AND lesson = ?', [hsk, lesson])
        : await db.all('SELECT * FROM curriculum_grammar WHERE hsk_level = ?', [hsk]);
    }
    const items = rows.map((g) => ({ ...g, examples: JSON.parse(g.examples_json || '[]') }));
    const resPush = await upsertUserGrammarItems(db, userId, items, 'curriculum');
    return sendJson(res, 200, { ok: true, ...resPush });
  }

  if (pathname === '/api/grammar' && method === 'POST') {
    const body = await readRequestBody(req);
    const pattern = String(body.pattern || '').trim();
    const title = String(body.title || pattern).trim();
    if (!pattern) return sendJson(res, 400, { error: 'Vui lòng nhập công thức ngữ pháp.' });

    const examples = Array.isArray(body.examples) && body.examples.length
      ? body.examples
      : (body.example_zh ? [{
          zh: String(body.example_zh).trim(),
          pinyin: String(body.example_pinyin || '').trim(),
          vi: String(body.example_vi || '').trim(),
          blank_target: String(body.blank_target || '').trim(),
          tokens: Array.isArray(body.tokens) ? body.tokens : [],
        }] : []);

    const resPush = await upsertUserGrammarItems(db, userId, [{
      pattern,
      title,
      hsk_level: Number(body.hsk_level || 1),
      lesson: Number(body.lesson || 1),
      explanation_vi: String(body.explanation_vi || '').trim() || 'Cấu trúc ngữ pháp đã học.',
      usage_note: String(body.usage_note || '').trim(),
      examples,
    }], 'manual');

    return sendJson(res, 200, { ok: true, ...resPush });
  }

  const grammarIdMatch = pathname.match(/^\/api\/grammar\/(\d+)$/);
  if (grammarIdMatch && method === 'DELETE') {
    await db.run('DELETE FROM user_grammar WHERE id = ? AND user_id = ?', [Number(grammarIdMatch[1]), userId]);
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/grammar/generate-quiz' && method === 'POST') {
    const body = await readRequestBody(req);
    const quiz = await generateGrammarQuiz(db, userId, body);
    if (quiz.error && quiz.questions.length === 0) {
      return sendJson(res, 400, quiz);
    }
    return sendJson(res, 200, quiz);
  }

  if (pathname === '/api/grammar/submit-quiz' && method === 'POST') {
    const body = await readRequestBody(req);
    const result = await gradeGrammarQuiz(db, userId, body.answers || [], body.hsk_filter || 'all');
    return sendJson(res, 200, result);
  }

  if (pathname === '/api/grammar/history' && method === 'GET') {
    const rows = await db.all('SELECT * FROM grammar_attempts WHERE user_id = ? ORDER BY id DESC LIMIT 20', [userId]);
    return sendJson(res, 200, { history: rows });
  }

  // ---------------- DICTATION (HSK 1-5) ----------------
  if (pathname === '/api/dictation/sentences' && method === 'GET') {
    const mode = urlObj.searchParams.get('mode') || 'hsk';
    const hskLevel = Number(urlObj.searchParams.get('hsk_level') || 1);

    if (mode === 'learned') {
      const learnedRows = await db.all(
        `SELECT id, hsk_level, lesson, 'Từ đã học' AS topic, example_zh AS hanzi, example_pinyin AS pinyin, example_vi AS meaning_vi
         FROM user_vocab
         WHERE user_id = ? AND example_zh != ''
         ORDER BY hsk_level ASC, id DESC
         LIMIT 40`,
        [userId]
      );
      return sendJson(res, 200, { sentences: learnedRows, mode: 'learned' });
    }

    const rows = await db.all(
      `SELECT s.*,
              (SELECT MAX(accuracy) FROM dictation_attempts a WHERE a.sentence_id = s.id AND a.user_id = ?) AS best_accuracy,
              (SELECT COUNT(*) FROM dictation_attempts a WHERE a.sentence_id = s.id AND a.user_id = ?) AS attempt_count
       FROM dictation_sentences s
       WHERE s.hsk_level = ?
       ORDER BY s.lesson ASC, s.id ASC`,
      [userId, userId, hskLevel]
    );
    return sendJson(res, 200, { sentences: rows, hsk_level: hskLevel, mode: 'hsk' });
  }

  if (pathname === '/api/dictation/attempt' && method === 'POST') {
    const body = await readRequestBody(req);
    const sentenceId = Number(body.sentence_id || 0);
    const hskLevel = Number(body.hsk_level || 1);
    const userInput = String(body.user_input || '');
    const targetHanzi = String(body.target_hanzi || '');
    const accuracy = Number(body.accuracy || 0);
    const nowIso = new Date().toISOString();

    await db.run(
      `INSERT INTO dictation_attempts (user_id, sentence_id, hsk_level, user_input, target_hanzi, accuracy, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, sentenceId, hskLevel, userInput, targetHanzi, accuracy, nowIso]
    );

    return sendJson(res, 200, { ok: true, stats: await getDictationStats(db, userId) });
  }

  if (pathname === '/api/dictation/stats' && method === 'GET') {
    return sendJson(res, 200, await getDictationStats(db, userId));
  }

  // ---------------- DICTATION VIDEOS (YOUTUBE 3-DAY AUTO) ----------------
  if (pathname === '/api/dictation/videos' && method === 'GET') {
    const category = String(urlObj.searchParams.get('category') || '').trim();
    const hasCat = VIDEO_CATEGORIES.includes(category);
    const whereClause = hasCat ? 'WHERE v.category = ?' : '';
    const params = hasCat ? [userId, category] : [userId];

    const [rows, status] = await Promise.all([
      db.all(
        `SELECT v.*,
                COALESCE(uvd.user_transcript, '') AS user_transcript,
                COALESCE(uvd.best_accuracy, 0) AS best_accuracy,
                COALESCE(uvd.attempts_count, 0) AS attempts_count,
                COALESCE(uvd.completed, 0) AS completed
         FROM dictation_videos v
         LEFT JOIN user_video_dictation uvd ON uvd.video_id = v.id AND uvd.user_id = ?
         ${whereClause}
         ORDER BY v.published_at DESC, v.id DESC`,
        params
      ),
      getVideoUpdateStatus(db),
    ]);

    const videos = rows.map((r) => {
      let transcript = [];
      try { transcript = JSON.parse(r.transcript_json || '[]'); } catch (_) {}
      return { ...r, transcript };
    });

    return sendJson(res, 200, { videos, status });
  }

  if (pathname === '/api/dictation/videos/fetch-now' && method === 'POST') {
    const body = await readRequestBody(req);
    const result = await fetchNewYoutubeVideo(db, { force: true, category: String(body.category || '') });
    if (result.video) {
      let transcript = [];
      try { transcript = JSON.parse(result.video.transcript_json || '[]'); } catch (_) {}
      result.video = { ...result.video, transcript };
    }
    return sendJson(res, 200, { ...result, status: await getVideoUpdateStatus(db) });
  }

  if (pathname === '/api/dictation/videos/add' && method === 'POST') {
    const body = await readRequestBody(req);
    const ytId = parseYoutubeUrl(body.url || body.video_id);
    if (!ytId) {
      return sendJson(res, 400, { error: 'Link hoặc ID YouTube không hợp lệ.' });
    }

    const existing = await db.get('SELECT * FROM dictation_videos WHERE video_id = ?', [ytId]);
    if (existing) {
      let transcript = [];
      try { transcript = JSON.parse(existing.transcript_json || '[]'); } catch (_) {}
      return sendJson(res, 200, { ok: true, already_exists: true, video: { ...existing, transcript } });
    }

    let title = String(body.title || '').trim();
    let channelName = String(body.channel_name || '').trim();
    if (!title || !channelName) {
      const meta = await fetchOEmbedTitle(ytId);
      if (meta) {
        if (!title && meta.title) title = meta.title;
        if (!channelName && meta.channel_name) channelName = meta.channel_name;
      }
    }
    if (!title) title = `Video YouTube (${ytId})`;
    if (!channelName) channelName = 'YouTube';

    const category = VIDEO_CATEGORIES.includes(body.category) ? body.category : 'story';
    const hskLevel = Math.min(5, Math.max(1, Number(body.hsk_level || 2)));
    const segments = parseSrtOrTextTranscript(body.transcript_text || '');
    const nowIso = new Date().toISOString();

    const info = await db.run(
      `INSERT INTO dictation_videos
       (video_id, title, channel_name, category, hsk_level, thumbnail_url, description, transcript_json, published_at, fetched_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        ytId,
        title,
        channelName,
        category,
        hskLevel,
        `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`,
        String(body.description || 'Video do người học tự thêm để luyện nghe chép chính tả.').trim(),
        JSON.stringify(segments),
        nowIso,
        nowIso,
      ]
    );

    const saved = await db.get('SELECT * FROM dictation_videos WHERE id = ?', [info.lastInsertRowid]);
    return sendJson(res, 200, { ok: true, video: { ...saved, transcript: segments } });
  }

  const videoTranscriptMatch = pathname.match(/^\/api\/dictation\/videos\/(\d+)\/transcript$/);
  if (videoTranscriptMatch && method === 'POST') {
    const vidDbId = Number(videoTranscriptMatch[1]);
    const body = await readRequestBody(req);
    const segments = parseSrtOrTextTranscript(body.transcript_text || '');
    if (segments.length === 0) {
      return sendJson(res, 400, { error: 'Không tìm thấy câu tiếng Trung hợp lệ trong phụ đề vừa dán.' });
    }
    await db.run('UPDATE dictation_videos SET transcript_json = ? WHERE id = ?', [JSON.stringify(segments), vidDbId]);
    return sendJson(res, 200, { ok: true, transcript: segments });
  }

  const videoProgressMatch = pathname.match(/^\/api\/dictation\/videos\/(\d+)\/save-progress$/);
  if (videoProgressMatch && method === 'POST') {
    const vidDbId = Number(videoProgressMatch[1]);
    const body = await readRequestBody(req);
    const existing = await db.get(
      'SELECT * FROM user_video_dictation WHERE user_id = ? AND video_id = ?',
      [userId, vidDbId]
    );
    const nowIso = new Date().toISOString();
    const userTranscript = body.user_transcript !== undefined
      ? String(body.user_transcript)
      : (existing?.user_transcript || '');
    const acc = body.accuracy !== undefined ? Number(body.accuracy) : Number(existing?.best_accuracy || 0);
    const bestAccuracy = Math.max(Number(existing?.best_accuracy || 0), acc);
    const attemptsCount = Number(existing?.attempts_count || 0) + (body.is_attempt ? 1 : 0);
    const completed = body.completed !== undefined ? (body.completed ? 1 : 0) : Number(existing?.completed || 0);

    await db.run(
      `INSERT INTO user_video_dictation (user_id, video_id, user_transcript, best_accuracy, attempts_count, completed, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, video_id) DO UPDATE SET
         user_transcript = excluded.user_transcript,
         best_accuracy = MAX(user_video_dictation.best_accuracy, excluded.best_accuracy),
         attempts_count = excluded.attempts_count,
         completed = excluded.completed,
         updated_at = excluded.updated_at`,
      [userId, vidDbId, userTranscript, bestAccuracy, attemptsCount, completed, nowIso]
    );

    const updated = await db.get(
      'SELECT * FROM user_video_dictation WHERE user_id = ? AND video_id = ?',
      [userId, vidDbId]
    );
    return sendJson(res, 200, { ok: true, progress: updated });
  }

  // ---------------- READINGS ----------------
  if (pathname === '/api/readings' && method === 'GET') {
    const rows = await db.all('SELECT * FROM readings WHERE user_id = ? ORDER BY id DESC LIMIT 30', [userId]);
    return sendJson(res, 200, { readings: rows });
  }

  if (pathname === '/api/readings/generate' && method === 'POST') {
    const body = await readRequestBody(req);
    const reading = await generateReading(db, userId, body);
    return sendJson(res, 200, { ok: true, reading });
  }

  const readingCompleteMatch = pathname.match(/^\/api\/readings\/(\d+)\/complete$/);
  if (readingCompleteMatch && method === 'POST') {
    await db.run('UPDATE readings SET completed = 1 WHERE id = ? AND user_id = ?', [Number(readingCompleteMatch[1]), userId]);
    return sendJson(res, 200, { ok: true });
  }

  const readingDelMatch = pathname.match(/^\/api\/readings\/(\d+)$/);
  if (readingDelMatch && method === 'DELETE') {
    await db.run('DELETE FROM readings WHERE id = ? AND user_id = ?', [Number(readingDelMatch[1]), userId]);
    return sendJson(res, 200, { ok: true });
  }

  // ---------------- STUDY TIME ----------------
  if (pathname === '/api/study-time/log' && method === 'POST') {
    const body = await readRequestBody(req);
    const duration = Math.round(Number(body.duration_seconds || 0));
    if (duration <= 0 || duration > 14400) {
      return sendJson(res, 400, { error: 'Thời lượng học không hợp lệ.' });
    }
    const category = String(body.category || 'general').slice(0, 40);
    const endedAt = body.ended_at ? new Date(body.ended_at) : new Date();
    const startedAt = body.started_at ? new Date(body.started_at) : new Date(endedAt.getTime() - duration * 1000);
    const dateKey = getLocalDateKey(endedAt);

    await db.run(
      `INSERT INTO study_sessions (user_id, category, duration_seconds, started_at, ended_at, date_key)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, category, duration, startedAt.toISOString(), endedAt.toISOString(), dateKey]
    );

    return sendJson(res, 200, { ok: true, stats: await getStudyTimeStats(db, userId) });
  }

  if (pathname === '/api/study-time/stats' && method === 'GET') {
    return sendJson(res, 200, await getStudyTimeStats(db, userId));
  }

  // ---------------- RECORDINGS (LƯU TRONG DB ĐỂ BỀN VỮNG TRÊN CLOUD) ----------------
  if (pathname === '/api/recordings' && method === 'GET') {
    const rows = await db.all(
      `SELECT id, user_id, hanzi, pinyin, meaning_vi, source, file_name, mime_type,
              duration_sec, transcript, rating, notes, created_at
       FROM recordings
       WHERE user_id = ?
       ORDER BY id DESC LIMIT 100`,
      [userId]
    );
    return sendJson(res, 200, { recordings: rows });
  }

  if (pathname === '/api/recordings' && method === 'POST') {
    const body = await readRequestBody(req);
    const hanzi = String(body.hanzi || '').trim();
    const audioB64 = String(body.audio_base64 || '').trim();
    if (!hanzi || !audioB64) {
      return sendJson(res, 400, { error: 'Thiếu nội dung chữ Hán hoặc dữ liệu âm thanh.' });
    }

    const cleanB64 = audioB64.replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(cleanB64, 'base64');
    if (buffer.length > MAX_CLOUD_AUDIO_BYTES) {
      return sendJson(res, 400, { error: 'Đoạn thu âm vượt quá 6MB.' });
    }

    const mimeType = String(body.mime_type || 'audio/webm');
    let ext = '.webm';
    if (mimeType.includes('ogg')) ext = '.ogg';
    else if (mimeType.includes('wav')) ext = '.wav';
    else if (mimeType.includes('mp4') || mimeType.includes('m4a')) ext = '.mp4';

    const fileName = `${crypto.randomUUID()}${ext}`;
    if (!db.isRemote) {
      fs.mkdirSync(RECORDINGS_DIR, { recursive: true });
      fs.writeFileSync(path.join(RECORDINGS_DIR, fileName), buffer);
    }

    const nowIso = new Date().toISOString();
    const info = await db.run(
      `INSERT INTO recordings
       (user_id, hanzi, pinyin, meaning_vi, source, file_name, mime_type, duration_sec, transcript, rating, notes, audio_data, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        hanzi,
        String(body.pinyin || '').trim(),
        String(body.meaning_vi || '').trim(),
        String(body.source || 'studio').trim(),
        fileName,
        mimeType,
        Number(body.duration_sec || 0),
        String(body.transcript || '').trim(),
        Number(body.rating || 0),
        String(body.notes || '').trim(),
        cleanB64,
        nowIso,
      ]
    );

    const saved = await db.get(
      `SELECT id, user_id, hanzi, pinyin, meaning_vi, source, file_name, mime_type,
              duration_sec, transcript, rating, notes, created_at
       FROM recordings WHERE id = ?`,
      [info.lastInsertRowid]
    );
    return sendJson(res, 200, { ok: true, recording: saved });
  }

  const recAudioMatch = pathname.match(/^\/api\/recordings\/(\d+)\/audio$/);
  if (recAudioMatch && method === 'GET') {
    const rec = await db.get('SELECT * FROM recordings WHERE id = ? AND user_id = ?', [Number(recAudioMatch[1]), userId]);
    if (!rec) return sendJson(res, 404, { error: 'Không tìm thấy bản thu âm.' });
    if (rec.audio_data) {
      const buf = Buffer.from(rec.audio_data, 'base64');
      return sendRangeBuffer(req, res, buf, rec.mime_type || 'audio/webm');
    }
    const fullPath = path.join(RECORDINGS_DIR, rec.file_name);
    if (!fs.existsSync(fullPath)) return sendJson(res, 404, { error: 'File âm thanh không tồn tại.' });
    return streamRangeFile(req, res, fullPath, rec.mime_type || 'audio/webm');
  }

  const recIdMatch = pathname.match(/^\/api\/recordings\/(\d+)$/);
  if (recIdMatch && method === 'PATCH') {
    const id = Number(recIdMatch[1]);
    const body = await readRequestBody(req);
    const existing = await db.get('SELECT * FROM recordings WHERE id = ? AND user_id = ?', [id, userId]);
    if (!existing) return sendJson(res, 404, { error: 'Không tìm thấy bản thu âm.' });
    await db.run('UPDATE recordings SET rating = ?, notes = ? WHERE id = ? AND user_id = ?', [
      body.rating !== undefined ? Number(body.rating) : existing.rating,
      body.notes !== undefined ? String(body.notes) : existing.notes,
      id,
      userId,
    ]);
    const updated = await db.get(
      `SELECT id, user_id, hanzi, pinyin, meaning_vi, source, file_name, mime_type,
              duration_sec, transcript, rating, notes, created_at
       FROM recordings WHERE id = ? AND user_id = ?`,
      [id, userId]
    );
    return sendJson(res, 200, { ok: true, recording: updated });
  }

  if (recIdMatch && method === 'DELETE') {
    const id = Number(recIdMatch[1]);
    const existing = await db.get('SELECT * FROM recordings WHERE id = ? AND user_id = ?', [id, userId]);
    if (existing) {
      if (!db.isRemote) {
        const fullPath = path.join(RECORDINGS_DIR, existing.file_name);
        if (fs.existsSync(fullPath)) {
          try { fs.unlinkSync(fullPath); } catch (_) {}
        }
      }
      await db.run('DELETE FROM recordings WHERE id = ? AND user_id = ?', [id, userId]);
    }
    return sendJson(res, 200, { ok: true });
  }

  // ---------------- CHINESE NEWS (3-DAY AUTO) ----------------
  if (pathname === '/api/news' && method === 'GET') {
    const [articles, status] = await Promise.all([
      db.all(
        `SELECT n.id, n.title, n.source_name, n.source_url, n.published_at, n.fetched_at,
                n.summary_vi, n.hsk_level_est, n.key_vocab_json,
                COALESCE(uns.is_read, 0) AS is_read,
                COALESCE(uns.mined_count, 0) AS mined_count
         FROM news_articles n
         LEFT JOIN user_news_state uns ON uns.article_id = n.id AND uns.user_id = ?
         ORDER BY n.published_at DESC, n.id DESC`,
        [userId]
      ),
      getNewsStatus(db),
    ]);
    return sendJson(res, 200, { articles, status });
  }

  if (pathname === '/api/news/fetch-now' && method === 'POST') {
    const result = await fetchOnlineChineseArticle(db, { force: true });
    return sendJson(res, 200, { ...result, status: await getNewsStatus(db) });
  }

  const newsReadMatch = pathname.match(/^\/api\/news\/(\d+)\/mark-read$/);
  if (newsReadMatch && method === 'POST') {
    const articleId = Number(newsReadMatch[1]);
    await db.run(
      `INSERT INTO user_news_state (user_id, article_id, is_read, mined_count)
       VALUES (?, ?, 1, 0)
       ON CONFLICT(user_id, article_id) DO UPDATE SET is_read = 1`,
      [userId, articleId]
    );
    return sendJson(res, 200, { ok: true });
  }

  const newsMineMatch = pathname.match(/^\/api\/news\/(\d+)\/mine-word$/);
  if (newsMineMatch && method === 'POST') {
    const articleId = Number(newsMineMatch[1]);
    const body = await readRequestBody(req);
    const hanzi = String(body.hanzi || '').trim();
    if (!hanzi) return sendJson(res, 400, { error: 'Thiếu từ cần đẩy vào SRS.' });

    const resPush = await upsertUserVocabItems(db, userId, [{
      hanzi,
      pinyin: body.pinyin || '',
      meaning_vi: body.meaning_vi || '',
      hsk_level: body.hsk_level || 4,
      example_zh: body.example_zh || '',
    }], `news:${articleId}`);

    if (resPush.added > 0) {
      await db.run(
        `INSERT INTO user_news_state (user_id, article_id, is_read, mined_count)
         VALUES (?, ?, 0, ?)
         ON CONFLICT(user_id, article_id) DO UPDATE SET mined_count = mined_count + excluded.mined_count`,
        [userId, articleId, resPush.added]
      );
    }
    return sendJson(res, 200, { ok: true, ...resPush });
  }

  const newsIdMatch = pathname.match(/^\/api\/news\/(\d+)$/);
  if (newsIdMatch && method === 'GET') {
    const articleId = Number(newsIdMatch[1]);
    const article = await db.get(
      `SELECT n.*,
              COALESCE(uns.is_read, 0) AS is_read,
              COALESCE(uns.mined_count, 0) AS mined_count
       FROM news_articles n
       LEFT JOIN user_news_state uns ON uns.article_id = n.id AND uns.user_id = ?
       WHERE n.id = ?`,
      [userId, articleId]
    );
    if (!article) return sendJson(res, 404, { error: 'Không tìm thấy bài báo.' });
    const paragraphs = String(article.content_zh || '').split(/\n\s*\n/).filter(Boolean);
    const annotated_paragraphs = await Promise.all(paragraphs.map((p) => annotateChineseText(db, userId, p)));
    return sendJson(res, 200, { article, annotated_paragraphs });
  }

  // ---------------- SETTINGS ----------------
  if (pathname === '/api/settings' && method === 'GET') {
    return sendJson(res, 200, { settings: await getUserSettings(db, userId) });
  }

  if (pathname === '/api/settings' && method === 'PUT') {
    const body = await readRequestBody(req);
    const userKeys = [
      'daily_goal_minutes',
      'pomodoro_work_min',
      'pomodoro_break_min',
      'ai_api_url',
      'ai_api_key',
      'ai_model',
    ];
    for (const k of userKeys) {
      if (body[k] !== undefined) await setUserSetting(db, userId, k, body[k]);
    }
    if (body.news_interval_days !== undefined) {
      await setSetting(db, 'news_interval_days', body.news_interval_days);
    }
    if (body.video_interval_days !== undefined) {
      await setSetting(db, 'video_interval_days', body.video_interval_days);
    }
    return sendJson(res, 200, { ok: true, settings: await getUserSettings(db, userId) });
  }

  return sendJson(res, 404, { error: 'API không tồn tại.' });
}

function serveStaticFile(req, res, pathname) {
  let targetPath = pathname === '/' ? '/index.html' : pathname;
  try {
    targetPath = decodeURIComponent(targetPath);
  } catch (_) {}

  const fullPath = path.resolve(PUBLIC_DIR, `.${targetPath}`);
  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  let fileToServe = fullPath;
  if (!fs.existsSync(fileToServe) || fs.statSync(fileToServe).isDirectory()) {
    fileToServe = path.join(PUBLIC_DIR, 'index.html');
  }

  const ext = path.extname(fileToServe).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': mime,
    'Cache-Control': 'no-cache',
  });
  fs.createReadStream(fileToServe).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, `http://${req.headers.host || `localhost:${PORT}`}`);
    if (urlObj.pathname.startsWith('/api/')) {
      await handleApi(req, res, urlObj);
      return;
    }
    serveStaticFile(req, res, urlObj.pathname);
  } catch (err) {
    console.error('[Server Error]', err);
    if (!res.headersSent) {
      sendJson(res, 500, { error: err.message || 'Lỗi máy chủ nội bộ.' });
    }
  }
});

async function start() {
  const db = await getDb();

  if (!db.isRemote && process.env.DISABLE_AUTO_IMPORT !== '1') {
    try {
      startWatcher(db);
    } catch (err) {
      console.warn('[AutoImport] Không thể bật theo dõi thư mục:', err.message);
    }
  }

  setTimeout(() => {
    shouldAutoFetch(db)
      .then((due) => (due ? fetchOnlineChineseArticle(db) : null))
      .catch(() => {});
  }, 5000).unref();

  setTimeout(() => {
    shouldAutoFetchVideo(db)
      .then((due) => (due ? fetchNewYoutubeVideo(db) : null))
      .catch(() => {});
  }, 8000).unref();

  setInterval(() => {
    shouldAutoFetch(db)
      .then((due) => (due ? fetchOnlineChineseArticle(db) : null))
      .catch(() => {});
    shouldAutoFetchVideo(db)
      .then((due) => (due ? fetchNewYoutubeVideo(db) : null))
      .catch(() => {});
  }, 60 * 60 * 1000).unref();

  server.listen(PORT, HOST, () => {
    console.log(`Hán Ngữ Studio [${db.isRemote ? 'Turso Cloud' : 'Local SQLite'}] đang chạy tại http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Không thể khởi động server:', err);
  process.exit(1);
});
