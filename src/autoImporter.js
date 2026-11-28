const fs = require('node:fs');
const path = require('node:path');
const { AUTO_IMPORT_DIR, AUTO_IMPORT_PROCESSED_DIR } = require('./db');

const VALID_EXTS = new Set(['.txt', '.csv', '.tsv', '.json']);
let watcherHandle = null;
let scanTimer = null;

async function buildCurriculumDict(db) {
  const rows = await db.all('SELECT * FROM curriculum_vocab');
  const map = new Map();
  let maxLen = 1;
  for (const r of rows) {
    map.set(r.hanzi, r);
    const len = Array.from(r.hanzi).length;
    if (len > maxLen) maxLen = len;
  }
  return { map, maxLen };
}

function extractChineseWords(text, dict) {
  const chars = Array.from(String(text || ''));
  const found = [];
  const seen = new Set();
  let i = 0;

  while (i < chars.length) {
    if (!/[\u4e00-\u9fff]/.test(chars[i])) {
      i += 1;
      continue;
    }
    let matched = null;
    for (let len = Math.min(dict.maxLen, chars.length - i); len >= 1; len--) {
      const candidate = chars.slice(i, i + len).join('');
      if (dict.map.has(candidate)) {
        matched = { word: candidate, len, info: dict.map.get(candidate) };
        break;
      }
    }
    if (matched) {
      if (!seen.has(matched.word)) {
        seen.add(matched.word);
        found.push(matched.info);
      }
      i += matched.len;
    } else {
      i += 1;
    }
  }
  return found;
}

async function upsertUserVocabItems(db, userId, items, source = 'auto_push') {
  const uid = Number(userId);
  const nowIso = new Date().toISOString();

  const [existingRows, currRows] = await Promise.all([
    db.all('SELECT hanzi FROM user_vocab WHERE user_id = ?', [uid]),
    db.all('SELECT * FROM curriculum_vocab'),
  ]);

  const existingSet = new Set(existingRows.map((r) => r.hanzi));
  const dictMap = new Map(currRows.map((r) => [r.hanzi, r]));

  let added = 0;
  let skipped = 0;
  const addedWords = [];
  const stmts = [];

  for (const raw of items) {
    const hanzi = String(raw.hanzi || '').trim();
    if (!hanzi) continue;
    if (existingSet.has(hanzi)) {
      skipped += 1;
      continue;
    }
    existingSet.add(hanzi);

    const dictRow = dictMap.get(hanzi);
    const pinyin = String(raw.pinyin || dictRow?.pinyin || '').trim();
    const meaning_vi = String(raw.meaning_vi || dictRow?.meaning_vi || 'Chưa có nghĩa (nhấn Sửa để bổ sung)').trim();
    const pos = String(raw.pos || dictRow?.pos || '').trim();
    const hsk_level = Number(raw.hsk_level || dictRow?.hsk_level || 1);
    const lesson = Number(raw.lesson || dictRow?.lesson || 1);
    const example_zh = String(raw.example_zh || dictRow?.example_zh || '').trim();
    const example_pinyin = String(raw.example_pinyin || dictRow?.example_pinyin || '').trim();
    const example_vi = String(raw.example_vi || dictRow?.example_vi || '').trim();
    const notes = String(raw.notes || '').trim();

    stmts.push({
      sql: `INSERT INTO user_vocab
        (user_id, hanzi, pinyin, meaning_vi, pos, hsk_level, lesson, example_zh, example_pinyin, example_vi, source, notes, status, ease_factor, interval_days, repetitions, lapses, due_at, last_reviewed_at, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', 2.5, 0, 0, 0, ?, NULL, ?)`,
      params: [
        uid,
        hanzi,
        pinyin,
        meaning_vi,
        pos,
        hsk_level,
        lesson,
        example_zh,
        example_pinyin,
        example_vi,
        raw.source || source,
        notes,
        nowIso,
        nowIso,
      ],
    });
    added += 1;
    addedWords.push({ hanzi, pinyin, meaning_vi, hsk_level });
  }

  if (stmts.length > 0) {
    await db.batch(stmts, { transactional: true });
  }

  return { added, skipped, addedWords };
}

async function upsertUserGrammarItems(db, userId, items, source = 'auto_import') {
  const uid = Number(userId);
  const nowIso = new Date().toISOString();
  const existingRows = await db.all('SELECT pattern, title FROM user_grammar WHERE user_id = ?', [uid]);
  const existingSet = new Set(existingRows.map((r) => `${r.pattern}|||${r.title}`));

  let added = 0;
  let skipped = 0;
  const stmts = [];

  for (const raw of items) {
    const pattern = String(raw.pattern || '').trim();
    const title = String(raw.title || pattern).trim();
    if (!pattern) continue;
    const key = `${pattern}|||${title}`;
    if (existingSet.has(key)) {
      skipped += 1;
      continue;
    }
    existingSet.add(key);

    const examples = Array.isArray(raw.examples) ? raw.examples : [];
    stmts.push({
      sql: `INSERT INTO user_grammar
        (user_id, code, pattern, title, hsk_level, lesson, explanation_vi, usage_note, examples_json, source, mastery_score, practice_count, last_practiced_at, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, NULL, ?)`,
      params: [
        uid,
        raw.code || null,
        pattern,
        title,
        Number(raw.hsk_level || 1),
        Number(raw.lesson || 1),
        String(raw.explanation_vi || 'Mẫu câu tự thêm').trim(),
        String(raw.usage_note || '').trim(),
        JSON.stringify(examples),
        raw.source || source,
        nowIso,
      ],
    });
    added += 1;
  }

  if (stmts.length > 0) {
    await db.batch(stmts, { transactional: true });
  }

  return { added, skipped };
}

async function smartParseAndPushVocab(db, userId, rawText, source = 'smart_push') {
  const text = String(rawText || '').trim();
  if (!text) return { added: 0, skipped: 0, addedWords: [] };

  const dict = await buildCurriculumDict(db);

  if (text.startsWith('[') || text.startsWith('{')) {
    try {
      const parsed = JSON.parse(text);
      const arr = Array.isArray(parsed) ? parsed : (parsed.items || [parsed]);
      return await upsertUserVocabItems(db, userId, arr, source);
    } catch (_) {}
  }

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const parsedItems = [];
  const seenLocal = new Set();

  for (const line of lines) {
    if (line.startsWith('#') || line.startsWith('//')) continue;

    let parts = null;
    if (line.includes('|')) parts = line.split('|').map((s) => s.trim());
    else if (line.includes('\t')) parts = line.split('\t').map((s) => s.trim());
    else if (line.includes(',') && !/[\u4e00-\u9fff]{6,}/.test(line)) parts = line.split(',').map((s) => s.trim());

    if (parts && parts.length >= 2 && /[\u4e00-\u9fff]/.test(parts[0])) {
      const hanzi = parts[0].trim();
      if (hanzi.toLowerCase() === 'hanzi') continue;
      if (!seenLocal.has(hanzi)) {
        seenLocal.add(hanzi);
        parsedItems.push({
          hanzi,
          pinyin: parts[1] || '',
          meaning_vi: parts[2] || '',
          example_zh: parts[3] || '',
          hsk_level: parts[4] ? Number(parts[4]) : undefined,
        });
      }
      continue;
    }

    const pureZh = line.replace(/[^\u4e00-\u9fff]/g, '');
    if (pureZh && pureZh.length <= 6 && line.length <= 12 && !dict.map.has(pureZh)) {
      if (!seenLocal.has(pureZh)) {
        seenLocal.add(pureZh);
        parsedItems.push({ hanzi: pureZh });
      }
      continue;
    }

    const matchedWords = extractChineseWords(line, dict);
    for (const mw of matchedWords) {
      if (!seenLocal.has(mw.hanzi)) {
        seenLocal.add(mw.hanzi);
        parsedItems.push(mw);
      }
    }
  }

  return await upsertUserVocabItems(db, userId, parsedItems, source);
}

async function processSingleFile(db, userId, filePath) {
  const uid = Number(userId || 1);
  const filename = path.basename(filePath);
  const ext = path.extname(filename).toLowerCase();
  if (!VALID_EXTS.has(ext) || filename.toLowerCase() === 'readme.txt') return null;

  const content = fs.readFileSync(filePath, 'utf8');
  let itemType = 'vocab';
  let result = { added: 0, skipped: 0 };

  if (ext === '.json') {
    const parsed = JSON.parse(content);
    if (filename.toLowerCase().startsWith('grammar') || parsed?.type === 'grammar') {
      itemType = 'grammar';
      const arr = Array.isArray(parsed) ? parsed : (parsed.items || [parsed]);
      result = await upsertUserGrammarItems(db, uid, arr, `file:${filename}`);
    } else {
      const arr = Array.isArray(parsed) ? parsed : (parsed.items || [parsed]);
      result = await upsertUserVocabItems(db, uid, arr, `file:${filename}`);
    }
  } else if (filename.toLowerCase().startsWith('grammar')) {
    itemType = 'grammar';
    const lines = content.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const grammarItems = lines.map((line) => {
      const [pattern, title, explanation_vi, exZh] = line.split('|').map((s) => s.trim());
      return {
        pattern,
        title: title || pattern,
        explanation_vi: explanation_vi || 'Ngữ pháp nhập tự động',
        examples: exZh ? [{ zh: exZh, pinyin: '', vi: title || '', blank_target: '', tokens: [] }] : [],
      };
    }).filter((g) => g.pattern);
    result = await upsertUserGrammarItems(db, uid, grammarItems, `file:${filename}`);
  } else {
    result = await smartParseAndPushVocab(db, uid, content, `file:${filename}`);
  }

  const nowIso = new Date().toISOString();
  await db.run(
    `INSERT INTO import_logs (user_id, filename, item_type, added_count, skipped_count, imported_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [uid, filename, itemType, result.added, result.skipped, nowIso]
  );

  fs.mkdirSync(AUTO_IMPORT_PROCESSED_DIR, { recursive: true });
  let dest = path.join(AUTO_IMPORT_PROCESSED_DIR, filename);
  if (fs.existsSync(dest)) {
    const stem = path.basename(filename, ext);
    dest = path.join(AUTO_IMPORT_PROCESSED_DIR, `${stem}_${Date.now()}${ext}`);
  }
  fs.renameSync(filePath, dest);

  return { filename, item_type: itemType, ...result };
}

async function scanAutoImportFolder(db, userId = 1) {
  const uid = Number(userId || 1);
  fs.mkdirSync(AUTO_IMPORT_DIR, { recursive: true });
  const entries = fs.readdirSync(AUTO_IMPORT_DIR, { withFileTypes: true });
  const processed = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const fullPath = path.join(AUTO_IMPORT_DIR, entry.name);
    try {
      const res = await processSingleFile(db, uid, fullPath);
      if (res) processed.push(res);
    } catch (err) {
      await db.run(
        `INSERT INTO import_logs (user_id, filename, item_type, added_count, skipped_count, imported_at)
         VALUES (?, ?, 'error', 0, 0, ?)`,
        [uid, `${entry.name} (${err.message})`, new Date().toISOString()]
      );
    }
  }
  return processed;
}

function startWatcher(db) {
  fs.mkdirSync(AUTO_IMPORT_DIR, { recursive: true });
  scanAutoImportFolder(db, 1).catch(() => {});

  if (watcherHandle) return;
  try {
    watcherHandle = fs.watch(AUTO_IMPORT_DIR, () => {
      if (scanTimer) clearTimeout(scanTimer);
      scanTimer = setTimeout(() => {
        scanAutoImportFolder(db, 1).catch(() => {});
      }, 600);
    });
  } catch (_) {}
}

module.exports = {
  upsertUserVocabItems,
  upsertUserGrammarItems,
  smartParseAndPushVocab,
  scanAutoImportFolder,
  startWatcher,
};
