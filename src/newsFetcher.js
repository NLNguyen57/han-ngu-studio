const { getAllSettings, setSetting } = require('./db');

const RSS_SOURCES = [
  { name: 'BBC 中文网', url: 'https://feeds.bbci.co.uk/zhongwen/simp/rss.xml' },
  { name: '中国新闻网', url: 'https://www.chinanews.com.cn/rss/scroll-news.xml' },
  { name: '德国之声中文网', url: 'https://rss.dw.com/xml/rss-chi-all' },
  { name: 'VOA 中文', url: 'https://www.voachinese.com/api/z$pqve$iqv' },
];

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseRssItems(xml) {
  const items = [];
  const itemMatches = String(xml || '').match(/<item[\s\S]*?<\/item>/gi) || [];
  for (const block of itemMatches.slice(0, 10)) {
    const title = decodeHtmlEntities((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
    const link = decodeHtmlEntities((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '');
    const desc = decodeHtmlEntities((block.match(/<description[^>]*>([\s\S]*?)<\/description>/i) || [])[1] || '');
    const pubDate = decodeHtmlEntities((block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i) || [])[1] || '');
    if (title && link && /[\u4e00-\u9fff]/.test(title)) {
      items.push({ title, link, desc, pubDate });
    }
  }
  return items;
}

async function fetchFullParagraphs(url) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'zh-CN,zh;q=0.9',
      },
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return '';
    const html = await res.text();
    const pMatches = html.match(/<p[^>]*>([\s\S]*?)<\/p>/gi) || [];
    const paras = [];
    for (const p of pMatches) {
      const clean = decodeHtmlEntities(p);
      const zhCount = (clean.match(/[\u4e00-\u9fff]/g) || []).length;
      if (zhCount >= 22 && !/版权|Copyright|cookie|订阅|分享/i.test(clean)) {
        paras.push(clean);
      }
      if (paras.length >= 6) break;
    }
    return paras.join('\n\n');
  } catch (_) {
    return '';
  }
}

async function extractKeyVocabFromText(db, text) {
  const rows = await db.all('SELECT hanzi, pinyin, meaning_vi, hsk_level FROM curriculum_vocab');
  const found = [];
  const seen = new Set();
  for (const r of rows) {
    if (text.includes(r.hanzi) && !seen.has(r.hanzi)) {
      seen.add(r.hanzi);
      found.push({
        hanzi: r.hanzi,
        pinyin: r.pinyin,
        meaning_vi: r.meaning_vi,
        hsk_level: r.hsk_level,
      });
      if (found.length >= 12) break;
    }
  }
  return found;
}

async function getNewsStatus(db) {
  const [settings, latestRow] = await Promise.all([
    getAllSettings(db),
    db.get('SELECT MAX(fetched_at) AS latest FROM news_articles'),
  ]);
  const intervalDays = Math.max(1, Number(settings.news_interval_days || 3));
  const lastFetchSetting = settings.last_news_fetch_at;
  const referenceIso = lastFetchSetting || latestRow?.latest || '';

  if (!referenceIso) {
    return {
      interval_days: intervalDays,
      last_fetch_at: null,
      next_fetch_at: new Date().toISOString(),
      hours_remaining: 0,
      due_now: true,
    };
  }

  const refMs = new Date(referenceIso).getTime();
  const nextMs = refMs + intervalDays * 86400 * 1000;
  const diffHours = Math.max(0, (nextMs - Date.now()) / (3600 * 1000));

  return {
    interval_days: intervalDays,
    last_fetch_at: referenceIso,
    next_fetch_at: new Date(nextMs).toISOString(),
    hours_remaining: Number(diffHours.toFixed(1)),
    due_now: Date.now() >= nextMs,
  };
}

async function shouldAutoFetch(db) {
  const st = await getNewsStatus(db);
  return st.due_now;
}

async function fetchOnlineChineseArticle(db, { force = false } = {}) {
  if (!force && !(await shouldAutoFetch(db))) {
    return { ok: true, skipped: true, reason: 'Chưa đến chu kỳ 3 ngày tiếp theo.' };
  }

  let lastError = 'Không thể kết nối tới các nguồn RSS tiếng Trung.';

  for (const src of RSS_SOURCES) {
    try {
      const res = await fetch(src.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
          Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
        },
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) {
        lastError = `${src.name} trả về mã ${res.status}`;
        continue;
      }

      const xml = await res.text();
      const items = parseRssItems(xml);

      for (const item of items) {
        const exists = await db.get('SELECT id FROM news_articles WHERE source_url = ?', [item.link]);
        if (exists) continue;

        let contentZh = item.desc;
        if (contentZh.length < 150) {
          const fullText = await fetchFullParagraphs(item.link);
          if (fullText.length > contentZh.length) {
            contentZh = fullText;
          }
        }
        if ((contentZh.match(/[\u4e00-\u9fff]/g) || []).length < 40) {
          contentZh = `${item.title}。\n\n${contentZh || item.title}`;
        }

        const keyVocab = await extractKeyVocabFromText(db, contentZh);
        const avgHsk = keyVocab.length > 0
          ? Math.round(keyVocab.reduce((a, b) => a + (b.hsk_level || 4), 0) / keyVocab.length)
          : 4;

        const nowIso = new Date().toISOString();
        let pubIso = nowIso;
        if (item.pubDate) {
          const parsedDate = new Date(item.pubDate);
          if (!Number.isNaN(parsedDate.getTime())) pubIso = parsedDate.toISOString();
        }

        const insertInfo = await db.run(
          `INSERT INTO news_articles
           (title, source_name, source_url, published_at, fetched_at, content_zh, summary_vi, hsk_level_est, key_vocab_json, is_read, mined_count)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0)`,
          [
            item.title,
            src.name,
            item.link,
            pubIso,
            nowIso,
            contentZh,
            `Bài báo cập nhật trực tuyến từ ${src.name}. Nhấn vào bất kỳ từ tiếng Trung nào để xem nghĩa HSK hoặc đẩy thẳng vào kho ôn tập SRS.`,
            avgHsk,
            JSON.stringify(keyVocab),
          ]
        );

        await setSetting(db, 'last_news_fetch_at', nowIso);
        const saved = await db.get('SELECT * FROM news_articles WHERE id = ?', [insertInfo.lastInsertRowid]);
        return { ok: true, article: saved };
      }
    } catch (err) {
      lastError = err.message || lastError;
    }
  }

  return {
    ok: false,
    offline: true,
    message: `Không lấy được bài mới trực tuyến (${lastError}). Bạn vẫn có thể đọc các bài báo đã lưu sẵn.`,
  };
}

async function annotateChineseText(db, userId, text) {
  const uid = Number(userId);
  const [userRows, currRows] = await Promise.all([
    db.all('SELECT hanzi, pinyin, meaning_vi, hsk_level, status FROM user_vocab WHERE user_id = ?', [uid]),
    db.all('SELECT hanzi, pinyin, meaning_vi, hsk_level FROM curriculum_vocab'),
  ]);

  const dict = new Map();
  let maxLen = 1;

  for (const r of currRows) {
    dict.set(r.hanzi, { ...r, learned: false, status: 'new_hsk' });
    const l = Array.from(r.hanzi).length;
    if (l > maxLen) maxLen = l;
  }
  for (const r of userRows) {
    dict.set(r.hanzi, { ...r, learned: true });
    const l = Array.from(r.hanzi).length;
    if (l > maxLen) maxLen = l;
  }

  const chars = Array.from(String(text || ''));
  const tokens = [];
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];
    if (!/[\u4e00-\u9fff]/.test(ch)) {
      tokens.push({ text: ch, isZh: false });
      i += 1;
      continue;
    }

    let matched = null;
    for (let len = Math.min(maxLen, chars.length - i); len >= 1; len--) {
      const cand = chars.slice(i, i + len).join('');
      if (dict.has(cand)) {
        matched = { word: cand, len, meta: dict.get(cand) };
        break;
      }
    }

    if (matched) {
      tokens.push({
        text: matched.word,
        isZh: true,
        known: true,
        learned: Boolean(matched.meta.learned),
        pinyin: matched.meta.pinyin || '',
        meaning_vi: matched.meta.meaning_vi || '',
        hsk_level: matched.meta.hsk_level || 0,
      });
      i += matched.len;
    } else {
      tokens.push({
        text: ch,
        isZh: true,
        known: false,
        learned: false,
        pinyin: '',
        meaning_vi: '',
        hsk_level: 0,
      });
      i += 1;
    }
  }

  return tokens;
}

module.exports = {
  getNewsStatus,
  shouldAutoFetch,
  fetchOnlineChineseArticle,
  annotateChineseText,
};
