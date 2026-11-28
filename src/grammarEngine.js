// Bộ sinh bài tập ngữ pháp tự động và chấm điểm từ kho ngữ pháp đã học của từng người dùng

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function tokenizeChineseFallback(sentence) {
  if (!sentence) return [];
  const chars = Array.from(sentence);
  const tokens = [];
  let i = 0;
  while (i < chars.length) {
    const ch = chars[i];
    if (/[，。？！、；：“”‘’（）,.?!\s]/.test(ch)) {
      if (ch.trim()) tokens.push(ch);
      i += 1;
      continue;
    }
    if (i + 1 < chars.length && !/[，。？！、；：“”‘’（）,.?!\s]/.test(chars[i + 1])) {
      tokens.push(ch + chars[i + 1]);
      i += 2;
    } else {
      tokens.push(ch);
      i += 1;
    }
  }
  return tokens;
}

function normalizeZh(text) {
  return String(text || '')
    .trim()
    .replace(/\s+/g, '')
    .replace(/[，,]/g, '，')
    .replace(/[。\.]/g, '。')
    .replace(/[？?]/g, '？')
    .replace(/[！!]/g, '！');
}

function stripPunctuationZh(text) {
  return normalizeZh(text).replace(/[，。？！、；：“”‘’（）]/g, '');
}

async function generateGrammarQuiz(db, userId, options = {}) {
  const uid = Number(userId);
  const hskLevel = Number(options.hsk_level || 0);
  const grammarIds = Array.isArray(options.grammar_ids) ? options.grammar_ids.map(Number).filter(Boolean) : [];
  const count = Math.min(20, Math.max(1, Number(options.count || 8)));
  const requestedTypes = Array.isArray(options.types) && options.types.length
    ? options.types
    : ['fill_blank', 'scramble', 'choice_usage', 'translate'];

  let rows = [];
  if (grammarIds.length > 0) {
    const placeholders = grammarIds.map(() => '?').join(',');
    rows = await db.all(`SELECT * FROM user_grammar WHERE user_id = ? AND id IN (${placeholders})`, [uid, ...grammarIds]);
  } else if (hskLevel > 0) {
    rows = await db.all('SELECT * FROM user_grammar WHERE user_id = ? AND hsk_level = ? ORDER BY id DESC', [uid, hskLevel]);
  } else {
    rows = await db.all('SELECT * FROM user_grammar WHERE user_id = ? ORDER BY mastery_score ASC, id DESC', [uid]);
  }

  if (rows.length === 0) {
    return { questions: [], error: 'Chưa có cấu trúc ngữ pháp nào phù hợp để tạo bài tập.' };
  }

  const allGrammarPool = await db.all('SELECT pattern, title, examples_json FROM curriculum_grammar');
  const distractorTargets = new Set();
  const allExamplesPool = [];

  for (const item of [...rows, ...allGrammarPool]) {
    try {
      const exs = JSON.parse(item.examples_json || '[]');
      for (const ex of exs) {
        if (ex.blank_target) distractorTargets.add(ex.blank_target);
        if (ex.zh) allExamplesPool.push({ ...ex, pattern: item.pattern, title: item.title });
      }
    } catch (_) {}
  }

  const parsedRows = rows.map((r) => {
    let examples = [];
    try {
      examples = JSON.parse(r.examples_json || '[]');
    } catch (_) {
      examples = [];
    }
    return { ...r, examples };
  }).filter((r) => r.examples.length > 0);

  if (parsedRows.length === 0) {
    return { questions: [], error: 'Các cấu trúc ngữ pháp đã chọn chưa có câu ví dụ.' };
  }

  const questions = [];
  const targetPool = Array.from(distractorTargets);

  for (let i = 0; i < count; i++) {
    const g = parsedRows[i % parsedRows.length];
    const ex = g.examples[Math.floor(i / parsedRows.length) % g.examples.length];
    const qType = requestedTypes[i % requestedTypes.length];

    if (qType === 'fill_blank' && ex.blank_target && ex.zh.includes(ex.blank_target)) {
      const promptZh = ex.zh.replace(ex.blank_target, '______');
      const distractors = shuffle(targetPool.filter((t) => t !== ex.blank_target && t.length <= 8)).slice(0, 3);
      while (distractors.length < 3) {
        const fallback = ['因为', '所以', '虽然', '但是', '已经', '正在'][distractors.length] || '非常';
        if (fallback !== ex.blank_target && !distractors.includes(fallback)) distractors.push(fallback);
        else distractors.push('的');
      }
      const choices = shuffle([ex.blank_target, ...distractors]);
      questions.push({
        id: `q-${i + 1}`,
        type: 'fill_blank',
        type_label: 'Điền khuyết',
        grammar_id: g.id,
        hsk_level: g.hsk_level,
        pattern: g.pattern,
        title: g.title,
        prompt_zh: promptZh,
        hint_vi: ex.vi || g.title,
        pinyin: ex.pinyin || '',
        choices,
        answer: ex.blank_target,
        full_zh: ex.zh,
        explanation_vi: g.explanation_vi,
      });
    } else if (qType === 'scramble') {
      const tokens = Array.isArray(ex.tokens) && ex.tokens.length >= 3
        ? ex.tokens
        : tokenizeChineseFallback(ex.zh);
      let scrambled = shuffle(tokens);
      if (scrambled.join('') === tokens.join('') && tokens.length > 1) {
        scrambled = [...tokens.slice(1), tokens[0]];
      }
      questions.push({
        id: `q-${i + 1}`,
        type: 'scramble',
        type_label: 'Sắp xếp câu',
        grammar_id: g.id,
        hsk_level: g.hsk_level,
        pattern: g.pattern,
        title: g.title,
        prompt_vi: ex.vi || '',
        tokens: scrambled,
        answer_tokens: tokens,
        answer: tokens.join(''),
        full_zh: ex.zh,
        pinyin: ex.pinyin || '',
        explanation_vi: g.explanation_vi,
      });
    } else if (qType === 'choice_usage') {
      const wrongOptions = shuffle(
        allExamplesPool.filter((other) => other.zh !== ex.zh && other.pattern !== g.pattern)
      )
        .slice(0, 3)
        .map((o) => o.zh);
      const choices = shuffle([ex.zh, ...wrongOptions]);
      questions.push({
        id: `q-${i + 1}`,
        type: 'choice_usage',
        type_label: 'Chọn câu đúng cấu trúc',
        grammar_id: g.id,
        hsk_level: g.hsk_level,
        pattern: g.pattern,
        title: g.title,
        prompt_vi: `Chọn câu tiếng Trung diễn đạt đúng nghĩa: "${ex.vi || g.title}" (dùng cấu trúc ${g.pattern})`,
        choices,
        answer: ex.zh,
        full_zh: ex.zh,
        pinyin: ex.pinyin || '',
        explanation_vi: g.explanation_vi,
      });
    } else {
      questions.push({
        id: `q-${i + 1}`,
        type: 'translate',
        type_label: 'Dịch Việt → Trung',
        grammar_id: g.id,
        hsk_level: g.hsk_level,
        pattern: g.pattern,
        title: g.title,
        prompt_vi: ex.vi || g.title,
        hint_pattern: g.pattern,
        answer: ex.zh,
        full_zh: ex.zh,
        pinyin: ex.pinyin || '',
        explanation_vi: g.explanation_vi,
      });
    }
  }

  return { questions };
}

function charOverlapRatio(a, b) {
  const s1 = Array.from(stripPunctuationZh(a));
  const s2 = Array.from(stripPunctuationZh(b));
  if (s2.length === 0) return 0;
  if (s1.join('') === s2.join('')) return 1;
  const dp = Array.from({ length: s1.length + 1 }, () => new Array(s2.length + 1).fill(0));
  for (let i = 1; i <= s1.length; i++) {
    for (let j = 1; j <= s2.length; j++) {
      if (s1[i - 1] === s2[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
      else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[s1.length][s2.length] / Math.max(s1.length, s2.length);
}

async function gradeGrammarQuiz(db, userId, answers = [], hskFilter = 'all') {
  const uid = Number(userId);
  const nowIso = new Date().toISOString();
  const details = [];
  let correctCount = 0;

  const grammarDeltas = new Map();

  for (const ans of answers) {
    const userVal = String(ans.user_answer || '').trim();
    const expected = String(ans.answer || '').trim();
    let isCorrect = false;
    let score = 0;

    if (ans.type === 'translate') {
      const ratio = charOverlapRatio(userVal, expected);
      score = Math.round(ratio * 100);
      isCorrect = ratio >= 0.85;
    } else if (ans.type === 'scramble') {
      isCorrect = stripPunctuationZh(userVal) === stripPunctuationZh(expected);
      score = isCorrect ? 100 : Math.round(charOverlapRatio(userVal, expected) * 100);
    } else {
      isCorrect = normalizeZh(userVal) === normalizeZh(expected);
      score = isCorrect ? 100 : 0;
    }

    if (isCorrect) correctCount += 1;

    details.push({
      id: ans.id,
      type: ans.type,
      grammar_id: ans.grammar_id,
      pattern: ans.pattern,
      user_answer: userVal,
      expected_answer: expected,
      full_zh: ans.full_zh || expected,
      pinyin: ans.pinyin || '',
      explanation_vi: ans.explanation_vi || '',
      is_correct: isCorrect,
      score,
    });

    if (ans.grammar_id) {
      const gid = Number(ans.grammar_id);
      if (!grammarDeltas.has(gid)) grammarDeltas.set(gid, { ok: 0, total: 0 });
      const st = grammarDeltas.get(gid);
      st.total += 1;
      if (isCorrect) st.ok += 1;
    }
  }

  const userGrammarRows = await db.all('SELECT id, mastery_score FROM user_grammar WHERE user_id = ?', [uid]);
  const grammarMap = new Map(userGrammarRows.map((r) => [r.id, r]));

  const stmts = [];
  for (const [gid, st] of grammarDeltas.entries()) {
    const row = grammarMap.get(gid);
    if (!row) continue;
    const delta = st.ok * 15 - (st.total - st.ok) * 5;
    const nextMastery = Math.max(0, Math.min(100, Number(row.mastery_score || 0) + delta));
    stmts.push({
      sql: `UPDATE user_grammar
            SET practice_count = practice_count + 1,
                mastery_score = ?,
                last_practiced_at = ?
            WHERE id = ? AND user_id = ?`,
      params: [nextMastery, nowIso, gid, uid],
    });
  }

  stmts.push({
    sql: `INSERT INTO grammar_attempts (user_id, total_questions, correct_count, hsk_filter, details_json, created_at)
          VALUES (?, ?, ?, ?, ?, ?)`,
    params: [uid, answers.length, correctCount, String(hskFilter || 'all'), JSON.stringify(details), nowIso],
  });

  await db.batch(stmts, { transactional: true });

  return {
    total_questions: answers.length,
    correct_count: correctCount,
    accuracy: answers.length > 0 ? Math.round((correctCount / answers.length) * 100) : 0,
    details,
  };
}

module.exports = {
  generateGrammarQuiz,
  gradeGrammarQuiz,
};
