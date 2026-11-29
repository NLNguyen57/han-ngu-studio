const fs = require('node:fs');
const path = require('node:path');
const { createDbAdapter } = require('./dbAdapter');

const hsk1 = require('./seed/hsk1');
const hsk2 = require('./seed/hsk2');
const hsk3 = require('./seed/hsk3');
const hsk4a = require('./seed/hsk4a');
const hsk4b = require('./seed/hsk4b');
const buildSeedNews = require('./seed/newsSeed');
const buildSeedVideos = require('./seed/videoSeed');

const CURRICULUM_VERSION = 'hsk_1_4b_v2';

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT_DIR, 'data');
const RECORDINGS_DIR = path.join(DATA_DIR, 'recordings');
const AUTO_IMPORT_DIR = path.join(ROOT_DIR, 'auto_import');
const AUTO_IMPORT_PROCESSED_DIR = path.join(AUTO_IMPORT_DIR, 'processed');
const DB_PATH = path.join(DATA_DIR, 'tiengtrung.db');

const DEFAULT_SETTINGS = {
  daily_goal_minutes: '30',
  news_interval_days: '3',
  last_news_fetch_at: '',
  video_interval_days: '3',
  last_video_fetch_at: '',
  video_category_cursor: '0',
  pomodoro_work_min: '25',
  pomodoro_break_min: '5',
  ai_api_url: '',
  ai_api_key: '',
  ai_model: '',
  registration_mode: 'open',
  max_sessions_per_user: '2',
  rate_limit_enabled: '1',
  rate_limit_api_per_min: '120',
  rate_limit_auth_per_15m: '15',
};

const DEFAULT_USER_SETTINGS = {
  daily_goal_minutes: '30',
  pomodoro_work_min: '25',
  pomodoro_break_min: '5',
  ai_api_url: '',
  ai_api_key: '',
  ai_model: '',
};

function ensureDirectories() {
  for (const dir of [DATA_DIR, RECORDINGS_DIR, AUTO_IMPORT_DIR, AUTO_IMPORT_PROCESSED_DIR]) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function getColumnNames(db, tableName) {
  const rows = await db.all(`PRAGMA table_info(${tableName})`);
  return rows.map((c) => c.name);
}

async function initSchema(db) {
  await db.execStatements([
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member',
      status TEXT NOT NULL DEFAULT 'active',
      locked_reason TEXT DEFAULT '',
      last_login_at TEXT DEFAULT '',
      last_active_at TEXT DEFAULT '',
      last_ip TEXT DEFAULT '',
      last_user_agent TEXT DEFAULT '',
      invited_by_code TEXT DEFAULT '',
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      ip_address TEXT DEFAULT '',
      user_agent TEXT DEFAULT '',
      device_label TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      last_seen_at TEXT DEFAULT '',
      expires_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS user_settings (
      user_id INTEGER NOT NULL,
      key TEXT NOT NULL,
      value TEXT NOT NULL,
      PRIMARY KEY (user_id, key)
    )`,
    `CREATE TABLE IF NOT EXISTS user_news_state (
      user_id INTEGER NOT NULL,
      article_id INTEGER NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      mined_count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, article_id)
    )`,
    `CREATE TABLE IF NOT EXISTS curriculum_vocab (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hanzi TEXT NOT NULL UNIQUE,
      pinyin TEXT NOT NULL DEFAULT '',
      meaning_vi TEXT NOT NULL DEFAULT '',
      pos TEXT DEFAULT '',
      hsk_level INTEGER NOT NULL DEFAULT 1,
      lesson INTEGER NOT NULL DEFAULT 1,
      example_zh TEXT DEFAULT '',
      example_pinyin TEXT DEFAULT '',
      example_vi TEXT DEFAULT ''
    )`,
    `CREATE TABLE IF NOT EXISTS user_vocab (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 1,
      hanzi TEXT NOT NULL,
      pinyin TEXT NOT NULL DEFAULT '',
      meaning_vi TEXT NOT NULL DEFAULT '',
      pos TEXT DEFAULT '',
      hsk_level INTEGER NOT NULL DEFAULT 1,
      lesson INTEGER NOT NULL DEFAULT 1,
      example_zh TEXT DEFAULT '',
      example_pinyin TEXT DEFAULT '',
      example_vi TEXT DEFAULT '',
      source TEXT DEFAULT 'manual',
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      ease_factor REAL NOT NULL DEFAULT 2.5,
      interval_days REAL NOT NULL DEFAULT 0,
      repetitions INTEGER NOT NULL DEFAULT 0,
      lapses INTEGER NOT NULL DEFAULT 0,
      due_at TEXT NOT NULL,
      last_reviewed_at TEXT,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, hanzi)
    )`,
    `CREATE TABLE IF NOT EXISTS srs_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 1,
      vocab_id INTEGER NOT NULL,
      quality INTEGER NOT NULL,
      prev_interval REAL NOT NULL,
      next_interval REAL NOT NULL,
      reviewed_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS curriculum_grammar (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      pattern TEXT NOT NULL,
      title TEXT NOT NULL,
      hsk_level INTEGER NOT NULL DEFAULT 1,
      lesson INTEGER NOT NULL DEFAULT 1,
      explanation_vi TEXT NOT NULL,
      usage_note TEXT DEFAULT '',
      examples_json TEXT NOT NULL DEFAULT '[]'
    )`,
    `CREATE TABLE IF NOT EXISTS user_grammar (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 1,
      code TEXT,
      pattern TEXT NOT NULL,
      title TEXT NOT NULL,
      hsk_level INTEGER NOT NULL DEFAULT 1,
      lesson INTEGER NOT NULL DEFAULT 1,
      explanation_vi TEXT NOT NULL,
      usage_note TEXT DEFAULT '',
      examples_json TEXT NOT NULL DEFAULT '[]',
      source TEXT DEFAULT 'manual',
      mastery_score INTEGER NOT NULL DEFAULT 0,
      practice_count INTEGER NOT NULL DEFAULT 0,
      last_practiced_at TEXT,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS grammar_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 1,
      total_questions INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      hsk_filter TEXT DEFAULT 'all',
      details_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS dictation_sentences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hsk_level INTEGER NOT NULL,
      lesson INTEGER NOT NULL DEFAULT 1,
      topic TEXT DEFAULT '',
      hanzi TEXT NOT NULL,
      pinyin TEXT NOT NULL DEFAULT '',
      meaning_vi TEXT NOT NULL DEFAULT ''
    )`,
    `CREATE TABLE IF NOT EXISTS dictation_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 1,
      sentence_id INTEGER NOT NULL,
      hsk_level INTEGER NOT NULL,
      user_input TEXT NOT NULL,
      target_hanzi TEXT NOT NULL,
      accuracy REAL NOT NULL,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS dictation_videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      video_id TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      channel_name TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'story',
      hsk_level INTEGER NOT NULL DEFAULT 2,
      thumbnail_url TEXT DEFAULT '',
      description TEXT DEFAULT '',
      transcript_json TEXT NOT NULL DEFAULT '[]',
      published_at TEXT NOT NULL,
      fetched_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS user_video_dictation (
      user_id INTEGER NOT NULL,
      video_id INTEGER NOT NULL,
      user_transcript TEXT NOT NULL DEFAULT '',
      best_accuracy REAL NOT NULL DEFAULT 0,
      attempts_count INTEGER NOT NULL DEFAULT 0,
      completed INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, video_id)
    )`,
    `CREATE TABLE IF NOT EXISTS readings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 1,
      title TEXT NOT NULL,
      topic TEXT NOT NULL DEFAULT 'daily',
      hsk_level INTEGER DEFAULT 0,
      length_mode TEXT NOT NULL DEFAULT 'medium',
      content_zh TEXT NOT NULL,
      pinyin_text TEXT NOT NULL DEFAULT '',
      translation_vi TEXT NOT NULL DEFAULT '',
      used_vocab_json TEXT NOT NULL DEFAULT '[]',
      used_grammar_json TEXT NOT NULL DEFAULT '[]',
      questions_json TEXT NOT NULL DEFAULT '[]',
      completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS study_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 1,
      category TEXT NOT NULL DEFAULT 'general',
      duration_seconds INTEGER NOT NULL DEFAULT 0,
      started_at TEXT NOT NULL,
      ended_at TEXT NOT NULL,
      date_key TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS recordings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 1,
      hanzi TEXT NOT NULL,
      pinyin TEXT DEFAULT '',
      meaning_vi TEXT DEFAULT '',
      source TEXT DEFAULT 'studio',
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL DEFAULT 'audio/webm',
      duration_sec REAL NOT NULL DEFAULT 0,
      transcript TEXT DEFAULT '',
      rating INTEGER NOT NULL DEFAULT 0,
      notes TEXT DEFAULT '',
      audio_data TEXT DEFAULT '',
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS news_articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      source_name TEXT NOT NULL DEFAULT '',
      source_url TEXT NOT NULL UNIQUE,
      published_at TEXT NOT NULL,
      fetched_at TEXT NOT NULL,
      content_zh TEXT NOT NULL,
      summary_vi TEXT DEFAULT '',
      hsk_level_est INTEGER DEFAULT 4,
      key_vocab_json TEXT NOT NULL DEFAULT '[]',
      is_read INTEGER NOT NULL DEFAULT 0,
      mined_count INTEGER NOT NULL DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS import_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 1,
      filename TEXT NOT NULL,
      item_type TEXT NOT NULL DEFAULT 'vocab',
      added_count INTEGER NOT NULL DEFAULT 0,
      skipped_count INTEGER NOT NULL DEFAULT 0,
      imported_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS invite_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      note TEXT DEFAULT '',
      max_uses INTEGER NOT NULL DEFAULT 1,
      used_count INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_by INTEGER,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS access_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      user_id INTEGER,
      username TEXT DEFAULT '',
      ip_address TEXT DEFAULT '',
      user_agent TEXT DEFAULT '',
      device_label TEXT DEFAULT '',
      path TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'ok',
      detail TEXT DEFAULT '',
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS daily_traffic (
      date_key TEXT PRIMARY KEY,
      page_views INTEGER NOT NULL DEFAULT 0,
      api_requests INTEGER NOT NULL DEFAULT 0,
      unique_ips_json TEXT NOT NULL DEFAULT '[]',
      login_count INTEGER NOT NULL DEFAULT 0,
      rate_limited_count INTEGER NOT NULL DEFAULT 0
    )`,
  ]);
}

async function migrateSchema(db) {
  const vocabCols = await getColumnNames(db, 'user_vocab');
  if (!vocabCols.includes('user_id')) {
    await db.batch([
      {
        sql: `CREATE TABLE user_vocab_v2 (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL DEFAULT 1,
          hanzi TEXT NOT NULL,
          pinyin TEXT NOT NULL DEFAULT '',
          meaning_vi TEXT NOT NULL DEFAULT '',
          pos TEXT DEFAULT '',
          hsk_level INTEGER NOT NULL DEFAULT 1,
          lesson INTEGER NOT NULL DEFAULT 1,
          example_zh TEXT DEFAULT '',
          example_pinyin TEXT DEFAULT '',
          example_vi TEXT DEFAULT '',
          source TEXT DEFAULT 'manual',
          notes TEXT DEFAULT '',
          status TEXT NOT NULL DEFAULT 'new',
          ease_factor REAL NOT NULL DEFAULT 2.5,
          interval_days REAL NOT NULL DEFAULT 0,
          repetitions INTEGER NOT NULL DEFAULT 0,
          lapses INTEGER NOT NULL DEFAULT 0,
          due_at TEXT NOT NULL,
          last_reviewed_at TEXT,
          created_at TEXT NOT NULL,
          UNIQUE(user_id, hanzi)
        )`,
      },
      {
        sql: `INSERT INTO user_vocab_v2 (
          id, user_id, hanzi, pinyin, meaning_vi, pos, hsk_level, lesson,
          example_zh, example_pinyin, example_vi, source, notes, status,
          ease_factor, interval_days, repetitions, lapses, due_at, last_reviewed_at, created_at
        )
        SELECT
          id, 1, hanzi, pinyin, meaning_vi, pos, hsk_level, lesson,
          example_zh, example_pinyin, example_vi, source, notes, status,
          ease_factor, interval_days, repetitions, lapses, due_at, last_reviewed_at, created_at
        FROM user_vocab`,
      },
      { sql: 'DROP TABLE user_vocab' },
      { sql: 'ALTER TABLE user_vocab_v2 RENAME TO user_vocab' },
    ], { transactional: true });
  }

  const tablesToAlter = [
    'srs_reviews',
    'user_grammar',
    'grammar_attempts',
    'dictation_attempts',
    'readings',
    'study_sessions',
    'recordings',
    'import_logs',
  ];
  for (const tbl of tablesToAlter) {
    const cols = await getColumnNames(db, tbl);
    if (!cols.includes('user_id')) {
      await db.run(`ALTER TABLE ${tbl} ADD COLUMN user_id INTEGER NOT NULL DEFAULT 1`);
    }
  }

  const recCols = await getColumnNames(db, 'recordings');
  if (!recCols.includes('audio_data')) {
    await db.run("ALTER TABLE recordings ADD COLUMN audio_data TEXT DEFAULT ''");
  }

  const userCols = await getColumnNames(db, 'users');
  const userColDefs = [
    ['status', "TEXT NOT NULL DEFAULT 'active'"],
    ['locked_reason', "TEXT DEFAULT ''"],
    ['last_login_at', "TEXT DEFAULT ''"],
    ['last_active_at', "TEXT DEFAULT ''"],
    ['last_ip', "TEXT DEFAULT ''"],
    ['last_user_agent', "TEXT DEFAULT ''"],
    ['invited_by_code', "TEXT DEFAULT ''"],
  ];
  for (const [col, def] of userColDefs) {
    if (!userCols.includes(col)) {
      await db.run(`ALTER TABLE users ADD COLUMN ${col} ${def}`);
    }
  }

  const sessionCols = await getColumnNames(db, 'sessions');
  const sessionColDefs = [
    ['ip_address', "TEXT DEFAULT ''"],
    ['user_agent', "TEXT DEFAULT ''"],
    ['device_label', "TEXT DEFAULT ''"],
    ['last_seen_at', "TEXT DEFAULT ''"],
  ];
  for (const [col, def] of sessionColDefs) {
    if (!sessionCols.includes(col)) {
      await db.run(`ALTER TABLE sessions ADD COLUMN ${col} ${def}`);
    }
  }

  await db.execStatements([
    'CREATE INDEX IF NOT EXISTS idx_user_vocab_uid ON user_vocab(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_user_vocab_due ON user_vocab(user_id, due_at)',
    'CREATE INDEX IF NOT EXISTS idx_user_grammar_uid ON user_grammar(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_study_sessions_uid_date ON study_sessions(user_id, date_key)',
    'CREATE INDEX IF NOT EXISTS idx_recordings_uid ON recordings(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_dictation_attempts_uid ON dictation_attempts(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_user_video_dictation_uid ON user_video_dictation(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_access_logs_created ON access_logs(created_at)',
    'CREATE INDEX IF NOT EXISTS idx_access_logs_user ON access_logs(user_id, created_at)',
    'CREATE INDEX IF NOT EXISTS idx_access_logs_event ON access_logs(event_type, created_at)',
    'CREATE INDEX IF NOT EXISTS idx_invite_codes_code ON invite_codes(code)',
  ]);
}

async function seedIfNeeded(db) {
  const settingStmts = Object.entries(DEFAULT_SETTINGS).map(([k, v]) => ({
    sql: 'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
    params: [k, v],
  }));
  await db.batch(settingStmts, { transactional: false });

  const verRow = await db.get('SELECT value FROM settings WHERE key = ?', ['curriculum_version']);
  const vocabRow = await db.get('SELECT COUNT(*) AS c FROM curriculum_vocab');
  if (verRow?.value !== CURRICULUM_VERSION || Number(vocabRow?.c || 0) === 0) {
    // Xóa sạch giáo trình cũ (curriculum_*) để đồng bộ đúng 5 cuốn HSK 1-4B, giữ nguyên dữ liệu người dùng
    await db.batch(
      [
        { sql: 'DELETE FROM curriculum_vocab', params: [] },
        { sql: 'DELETE FROM curriculum_grammar', params: [] },
        { sql: 'DELETE FROM dictation_sentences', params: [] },
      ],
      { transactional: false }
    );

    const stmts = [];

    for (const v of [...hsk1.vocab, ...hsk2.vocab, ...hsk3.vocab, ...hsk4a.vocab, ...hsk4b.vocab]) {
      stmts.push({
        sql: `INSERT OR IGNORE INTO curriculum_vocab
          (hanzi, pinyin, meaning_vi, pos, hsk_level, lesson, example_zh, example_pinyin, example_vi)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        params: [
          v.hanzi,
          v.pinyin ?? '',
          v.meaning_vi ?? '',
          v.pos ?? '',
          v.hsk_level ?? 1,
          v.lesson ?? 1,
          v.example_zh ?? '',
          v.example_pinyin ?? '',
          v.example_vi ?? '',
        ],
      });
    }

    for (const g of [...hsk1.grammar, ...hsk2.grammar, ...hsk3.grammar, ...hsk4a.grammar, ...hsk4b.grammar]) {
      stmts.push({
        sql: `INSERT OR IGNORE INTO curriculum_grammar
          (code, pattern, title, hsk_level, lesson, explanation_vi, usage_note, examples_json)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        params: [
          g.code,
          g.pattern,
          g.title,
          g.hsk_level ?? 1,
          g.lesson ?? 1,
          g.explanation_vi ?? '',
          g.usage_note ?? '',
          JSON.stringify(g.examples || []),
        ],
      });
    }

    for (const d of [...hsk1.dictation, ...hsk2.dictation, ...hsk3.dictation, ...hsk4a.dictation, ...hsk4b.dictation]) {
      stmts.push({
        sql: `INSERT INTO dictation_sentences
          (hsk_level, lesson, topic, hanzi, pinyin, meaning_vi)
          VALUES (?, ?, ?, ?, ?, ?)`,
        params: [
          d.hsk_level ?? 1,
          d.lesson ?? 1,
          d.topic ?? '',
          d.hanzi,
          d.pinyin ?? '',
          d.meaning_vi ?? '',
        ],
      });
    }

    await db.batch(stmts, { transactional: false });
    await setSetting(db, 'curriculum_version', CURRICULUM_VERSION);
  }

  const newsRow = await db.get('SELECT COUNT(*) AS c FROM news_articles');
  if (Number(newsRow?.c || 0) === 0) {
    const newsStmts = buildSeedNews().map((n) => ({
      sql: `INSERT OR IGNORE INTO news_articles
        (title, source_name, source_url, published_at, fetched_at, content_zh, summary_vi, hsk_level_est, key_vocab_json, is_read, mined_count)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0)`,
      params: [
        n.title,
        n.source_name,
        n.source_url,
        n.published_at,
        n.published_at,
        n.content_zh,
        n.summary_vi ?? '',
        n.hsk_level_est ?? 4,
        JSON.stringify(n.key_vocab || []),
      ],
    }));
    await db.batch(newsStmts, { transactional: false });
  }

  // Seed dictation_videos độc lập để các DB hiện hữu vẫn tự bổ sung video khởi tạo
  const videoRow = await db.get('SELECT COUNT(*) AS c FROM dictation_videos');
  if (Number(videoRow?.c || 0) === 0) {
    const videoStmts = buildSeedVideos().map((v) => ({
      sql: `INSERT OR IGNORE INTO dictation_videos
        (video_id, title, channel_name, category, hsk_level, thumbnail_url, description, transcript_json, published_at, fetched_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      params: [
        v.video_id,
        v.title,
        v.channel_name ?? '',
        v.category ?? 'story',
        v.hsk_level ?? 2,
        v.thumbnail_url ?? '',
        v.description ?? '',
        JSON.stringify(v.transcript || []),
        v.published_at,
        v.published_at,
      ],
    }));
    await db.batch(videoStmts, { transactional: false });
  }
}

async function seedStarterForUser(db, userId) {
  const uid = Number(userId);
  const nowIso = new Date().toISOString();
  const stmts = [];

  const existingVocab = await db.get('SELECT COUNT(*) AS c FROM user_vocab WHERE user_id = ?', [uid]);
  if (Number(existingVocab?.c || 0) === 0) {
    const starterVocab = await db.all('SELECT * FROM curriculum_vocab WHERE hsk_level = 1 AND lesson <= 3 LIMIT 15');
    for (const sv of starterVocab) {
      stmts.push({
        sql: `INSERT OR IGNORE INTO user_vocab
          (user_id, hanzi, pinyin, meaning_vi, pos, hsk_level, lesson, example_zh, example_pinyin, example_vi, source, notes, status, ease_factor, interval_days, repetitions, lapses, due_at, last_reviewed_at, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'curriculum_starter', '', 'new', 2.5, 0, 0, 0, ?, NULL, ?)`,
        params: [
          uid,
          sv.hanzi, sv.pinyin, sv.meaning_vi, sv.pos, sv.hsk_level, sv.lesson,
          sv.example_zh, sv.example_pinyin, sv.example_vi, nowIso, nowIso,
        ],
      });
    }
  }

  const existingGrammar = await db.get('SELECT COUNT(*) AS c FROM user_grammar WHERE user_id = ?', [uid]);
  if (Number(existingGrammar?.c || 0) === 0) {
    const starterGrammar = await db.all('SELECT * FROM curriculum_grammar WHERE hsk_level = 1 LIMIT 4');
    for (const sg of starterGrammar) {
      stmts.push({
        sql: `INSERT INTO user_grammar
          (user_id, code, pattern, title, hsk_level, lesson, explanation_vi, usage_note, examples_json, source, mastery_score, practice_count, last_practiced_at, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'curriculum_starter', 0, 0, NULL, ?)`,
        params: [
          uid,
          sg.code, sg.pattern, sg.title, sg.hsk_level, sg.lesson,
          sg.explanation_vi, sg.usage_note, sg.examples_json, nowIso,
        ],
      });
    }
  }

  for (const [k, v] of Object.entries(DEFAULT_USER_SETTINGS)) {
    stmts.push({
      sql: 'INSERT OR IGNORE INTO user_settings (user_id, key, value) VALUES (?, ?, ?)',
      params: [uid, k, v],
    });
  }

  if (stmts.length > 0) {
    await db.batch(stmts, { transactional: true });
  }
}

async function getAllSettings(db) {
  const rows = await db.all('SELECT key, value FROM settings');
  const obj = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    obj[r.key] = r.value;
  }
  return obj;
}

async function setSetting(db, key, value) {
  await db.run(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, value == null ? '' : String(value)]
  );
}

async function getUserSettings(db, userId) {
  const globalSettings = await getAllSettings(db);
  const rows = await db.all('SELECT key, value FROM user_settings WHERE user_id = ?', [Number(userId)]);
  const merged = {
    ...DEFAULT_USER_SETTINGS,
    news_interval_days: globalSettings.news_interval_days,
    last_news_fetch_at: globalSettings.last_news_fetch_at,
    video_interval_days: globalSettings.video_interval_days,
    last_video_fetch_at: globalSettings.last_video_fetch_at,
  };
  for (const r of rows) {
    merged[r.key] = r.value;
  }
  return merged;
}

async function setUserSetting(db, userId, key, value) {
  await db.run(
    `INSERT INTO user_settings (user_id, key, value)
     VALUES (?, ?, ?)
     ON CONFLICT(user_id, key) DO UPDATE SET value = excluded.value`,
    [Number(userId), key, value == null ? '' : String(value)]
  );
}

let initPromise = null;

async function getDb() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const tursoUrl = process.env.TURSO_DATABASE_URL || '';
    const tursoToken = process.env.TURSO_AUTH_TOKEN || '';
    if (!tursoUrl || !tursoToken) {
      ensureDirectories();
    }
    const db = createDbAdapter({ dbPath: DB_PATH, tursoUrl, tursoToken });
    await initSchema(db);
    await migrateSchema(db);
    await seedIfNeeded(db);
    return db;
  })();

  try {
    return await initPromise;
  } catch (err) {
    initPromise = null;
    throw err;
  }
}

module.exports = {
  ROOT_DIR,
  DATA_DIR,
  RECORDINGS_DIR,
  AUTO_IMPORT_DIR,
  AUTO_IMPORT_PROCESSED_DIR,
  DB_PATH,
  getDb,
  getAllSettings,
  setSetting,
  getUserSettings,
  setUserSetting,
  seedStarterForUser,
};
