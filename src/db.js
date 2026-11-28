const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const hsk12 = require('./seed/hsk1_2');
const hsk3 = require('./seed/hsk3');
const hsk45 = require('./seed/hsk4_5');
const buildSeedNews = require('./seed/newsSeed');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT_DIR, 'data');
const RECORDINGS_DIR = path.join(DATA_DIR, 'recordings');
const AUTO_IMPORT_DIR = path.join(ROOT_DIR, 'auto_import');
const AUTO_IMPORT_PROCESSED_DIR = path.join(AUTO_IMPORT_DIR, 'processed');
const DB_PATH = path.join(DATA_DIR, 'tiengtrung.db');

const DEFAULT_SETTINGS = {
  daily_goal_minutes: '30',
  news_interval_days: '3',
  pomodoro_work_min: '25',
  pomodoro_break_min: '5',
  last_news_fetch_at: '',
  ai_api_url: '',
  ai_api_key: '',
  ai_model: '',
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

function getColumnNames(db, tableName) {
  return db.prepare(`PRAGMA table_info(${tableName})`).all().map((c) => c.name);
}

function initSchema(db) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      user_id INTEGER NOT NULL,
      key TEXT NOT NULL,
      value TEXT NOT NULL,
      PRIMARY KEY (user_id, key)
    );

    CREATE TABLE IF NOT EXISTS user_news_state (
      user_id INTEGER NOT NULL,
      article_id INTEGER NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      mined_count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, article_id)
    );

    CREATE TABLE IF NOT EXISTS curriculum_vocab (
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
    );

    CREATE TABLE IF NOT EXISTS user_vocab (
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
    );

    CREATE TABLE IF NOT EXISTS srs_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 1,
      vocab_id INTEGER NOT NULL,
      quality INTEGER NOT NULL,
      prev_interval REAL NOT NULL,
      next_interval REAL NOT NULL,
      reviewed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS curriculum_grammar (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      pattern TEXT NOT NULL,
      title TEXT NOT NULL,
      hsk_level INTEGER NOT NULL DEFAULT 1,
      lesson INTEGER NOT NULL DEFAULT 1,
      explanation_vi TEXT NOT NULL,
      usage_note TEXT DEFAULT '',
      examples_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS user_grammar (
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
    );

    CREATE TABLE IF NOT EXISTS grammar_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 1,
      total_questions INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      hsk_filter TEXT DEFAULT 'all',
      details_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS dictation_sentences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hsk_level INTEGER NOT NULL,
      lesson INTEGER NOT NULL DEFAULT 1,
      topic TEXT DEFAULT '',
      hanzi TEXT NOT NULL,
      pinyin TEXT NOT NULL DEFAULT '',
      meaning_vi TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS dictation_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 1,
      sentence_id INTEGER NOT NULL,
      hsk_level INTEGER NOT NULL,
      user_input TEXT NOT NULL,
      target_hanzi TEXT NOT NULL,
      accuracy REAL NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS readings (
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
    );

    CREATE TABLE IF NOT EXISTS study_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 1,
      category TEXT NOT NULL DEFAULT 'general',
      duration_seconds INTEGER NOT NULL DEFAULT 0,
      started_at TEXT NOT NULL,
      ended_at TEXT NOT NULL,
      date_key TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS recordings (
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
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS news_articles (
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
    );

    CREATE TABLE IF NOT EXISTS import_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 1,
      filename TEXT NOT NULL,
      item_type TEXT NOT NULL DEFAULT 'vocab',
      added_count INTEGER NOT NULL DEFAULT 0,
      skipped_count INTEGER NOT NULL DEFAULT 0,
      imported_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

function migrateSchema(db) {
  // Kiểm tra nâng cấp user_vocab từ bản v1 (hanzi UNIQUE toàn cục -> UNIQUE(user_id, hanzi))
  const vocabCols = getColumnNames(db, 'user_vocab');
  if (!vocabCols.includes('user_id')) {
    db.exec('BEGIN');
    try {
      db.exec(`
        CREATE TABLE user_vocab_v2 (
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
        );

        INSERT INTO user_vocab_v2 (
          id, user_id, hanzi, pinyin, meaning_vi, pos, hsk_level, lesson,
          example_zh, example_pinyin, example_vi, source, notes, status,
          ease_factor, interval_days, repetitions, lapses, due_at, last_reviewed_at, created_at
        )
        SELECT
          id, 1, hanzi, pinyin, meaning_vi, pos, hsk_level, lesson,
          example_zh, example_pinyin, example_vi, source, notes, status,
          ease_factor, interval_days, repetitions, lapses, due_at, last_reviewed_at, created_at
        FROM user_vocab;

        DROP TABLE user_vocab;
        ALTER TABLE user_vocab_v2 RENAME TO user_vocab;
      `);
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  // Các bảng còn lại chỉ cần thêm cột user_id nếu nâng cấp từ v1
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
    const cols = getColumnNames(db, tbl);
    if (!cols.includes('user_id')) {
      db.exec(`ALTER TABLE ${tbl} ADD COLUMN user_id INTEGER NOT NULL DEFAULT 1`);
    }
  }

  // Tạo index theo user_id để truy vấn nhanh khi nhiều tài khoản
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_user_vocab_uid ON user_vocab(user_id);
    CREATE INDEX IF NOT EXISTS idx_user_vocab_due ON user_vocab(user_id, due_at);
    CREATE INDEX IF NOT EXISTS idx_user_grammar_uid ON user_grammar(user_id);
    CREATE INDEX IF NOT EXISTS idx_study_sessions_uid_date ON study_sessions(user_id, date_key);
    CREATE INDEX IF NOT EXISTS idx_recordings_uid ON recordings(user_id);
    CREATE INDEX IF NOT EXISTS idx_dictation_attempts_uid ON dictation_attempts(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
  `);
}

function seedIfNeeded(db) {
  const upsertSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    upsertSetting.run(k, v);
  }

  const vocabCount = db.prepare('SELECT COUNT(*) AS c FROM curriculum_vocab').get().c;
  if (vocabCount === 0) {
    const allVocab = [...hsk12.vocab, ...hsk3.vocab, ...hsk45.vocab];
    const insertVocab = db.prepare(`
      INSERT OR IGNORE INTO curriculum_vocab
      (hanzi, pinyin, meaning_vi, pos, hsk_level, lesson, example_zh, example_pinyin, example_vi)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const allGrammar = [...hsk12.grammar, ...hsk3.grammar, ...hsk45.grammar];
    const insertGrammar = db.prepare(`
      INSERT OR IGNORE INTO curriculum_grammar
      (code, pattern, title, hsk_level, lesson, explanation_vi, usage_note, examples_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const allDictation = [...hsk12.dictation, ...hsk3.dictation, ...hsk45.dictation];
    const insertDictation = db.prepare(`
      INSERT INTO dictation_sentences
      (hsk_level, lesson, topic, hanzi, pinyin, meaning_vi)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const newsList = buildSeedNews();
    const insertNews = db.prepare(`
      INSERT OR IGNORE INTO news_articles
      (title, source_name, source_url, published_at, fetched_at, content_zh, summary_vi, hsk_level_est, key_vocab_json, is_read, mined_count)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0)
    `);

    db.exec('BEGIN');
    try {
      for (const v of allVocab) {
        insertVocab.run(
          v.hanzi,
          v.pinyin ?? '',
          v.meaning_vi ?? '',
          v.pos ?? '',
          v.hsk_level ?? 1,
          v.lesson ?? 1,
          v.example_zh ?? '',
          v.example_pinyin ?? '',
          v.example_vi ?? ''
        );
      }

      for (const g of allGrammar) {
        insertGrammar.run(
          g.code,
          g.pattern,
          g.title,
          g.hsk_level ?? 1,
          g.lesson ?? 1,
          g.explanation_vi ?? '',
          g.usage_note ?? '',
          JSON.stringify(g.examples || [])
        );
      }

      for (const d of allDictation) {
        insertDictation.run(
          d.hsk_level ?? 1,
          d.lesson ?? 1,
          d.topic ?? '',
          d.hanzi,
          d.pinyin ?? '',
          d.meaning_vi ?? ''
        );
      }

      for (const n of newsList) {
        insertNews.run(
          n.title,
          n.source_name,
          n.source_url,
          n.published_at,
          n.published_at,
          n.content_zh,
          n.summary_vi ?? '',
          n.hsk_level_est ?? 4,
          JSON.stringify(n.key_vocab || [])
        );
      }

      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }
}

function seedStarterForUser(db, userId) {
  const uid = Number(userId);
  const nowIso = new Date().toISOString();

  const existingVocab = db.prepare('SELECT COUNT(*) AS c FROM user_vocab WHERE user_id = ?').get(uid).c;
  if (existingVocab === 0) {
    const starterVocab = db.prepare('SELECT * FROM curriculum_vocab WHERE hsk_level = 1 AND lesson <= 3 LIMIT 15').all();
    const insertUserVocab = db.prepare(`
      INSERT OR IGNORE INTO user_vocab
      (user_id, hanzi, pinyin, meaning_vi, pos, hsk_level, lesson, example_zh, example_pinyin, example_vi, source, notes, status, ease_factor, interval_days, repetitions, lapses, due_at, last_reviewed_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'curriculum_starter', '', 'new', 2.5, 0, 0, 0, ?, NULL, ?)
    `);
    for (const sv of starterVocab) {
      insertUserVocab.run(
        uid,
        sv.hanzi, sv.pinyin, sv.meaning_vi, sv.pos, sv.hsk_level, sv.lesson,
        sv.example_zh, sv.example_pinyin, sv.example_vi, nowIso, nowIso
      );
    }
  }

  const existingGrammar = db.prepare('SELECT COUNT(*) AS c FROM user_grammar WHERE user_id = ?').get(uid).c;
  if (existingGrammar === 0) {
    const starterGrammar = db.prepare('SELECT * FROM curriculum_grammar WHERE hsk_level = 1 LIMIT 4').all();
    const insertUserGrammar = db.prepare(`
      INSERT INTO user_grammar
      (user_id, code, pattern, title, hsk_level, lesson, explanation_vi, usage_note, examples_json, source, mastery_score, practice_count, last_practiced_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'curriculum_starter', 0, 0, NULL, ?)
    `);
    for (const sg of starterGrammar) {
      insertUserGrammar.run(
        uid,
        sg.code, sg.pattern, sg.title, sg.hsk_level, sg.lesson,
        sg.explanation_vi, sg.usage_note, sg.examples_json, nowIso
      );
    }
  }

  const upsertUserSetting = db.prepare('INSERT OR IGNORE INTO user_settings (user_id, key, value) VALUES (?, ?, ?)');
  for (const [k, v] of Object.entries(DEFAULT_USER_SETTINGS)) {
    upsertUserSetting.run(uid, k, v);
  }
}

function getAllSettings(db) {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const obj = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    obj[r.key] = r.value;
  }
  return obj;
}

function setSetting(db, key, value) {
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(
    key,
    value == null ? '' : String(value)
  );
}

function getUserSettings(db, userId) {
  const globalSettings = getAllSettings(db);
  const rows = db.prepare('SELECT key, value FROM user_settings WHERE user_id = ?').all(Number(userId));
  const merged = {
    ...DEFAULT_USER_SETTINGS,
    news_interval_days: globalSettings.news_interval_days,
    last_news_fetch_at: globalSettings.last_news_fetch_at,
  };
  for (const r of rows) {
    merged[r.key] = r.value;
  }
  return merged;
}

function setUserSetting(db, userId, key, value) {
  db.prepare(`
    INSERT INTO user_settings (user_id, key, value)
    VALUES (?, ?, ?)
    ON CONFLICT(user_id, key) DO UPDATE SET value = excluded.value
  `).run(Number(userId), key, value == null ? '' : String(value));
}

let cachedDb = null;

function getDb() {
  if (cachedDb) return cachedDb;
  ensureDirectories();
  const db = new DatabaseSync(DB_PATH);
  initSchema(db);
  migrateSchema(db);
  seedIfNeeded(db);
  cachedDb = db;
  return cachedDb;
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
