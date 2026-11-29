const { getAllSettings, setSetting } = require('./db');

const CATEGORIES = ['story', 'cartoon', 'audio', 'short_film'];

const YOUTUBE_CHANNELS = {
  story: [
    { name: 'Mandarin Click', channelId: 'UCcvTOgUiplI80SPR73ogCEQ', defaultHsk: 3 },
  ],
  cartoon: [
    { name: 'Little Fox Chinese', channelId: 'UCipQJmg3yqouy6MRtPv_0Bg', defaultHsk: 2 },
    { name: 'Peppa Pig Chinese Official', channelId: 'UCRi0sw4PDw-C2C7fS9hrx5Q', defaultHsk: 2 },
  ],
  audio: [
    { name: 'Mandarin Corner', channelId: 'UC2fAiRQHRQT9aj9P_ijYeow', defaultHsk: 3 },
    { name: 'ChinesePodTV', channelId: 'UCRY8eBLd9tPFw5-JY7S7O8Q', defaultHsk: 2 },
  ],
  short_film: [
    { name: 'Comprehensible Chinese', channelId: 'UCsl1lX__xQ2IGf8c9r6xH8A', defaultHsk: 1 },
    { name: 'Shuoshuo Chinese', channelId: 'UC_Aiv9xguPQxZ6msnNoz3HQ', defaultHsk: 2 },
  ],
};

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function parseYoutubeFeedEntries(xml) {
  const entries = [];
  const blocks = String(xml || '').match(/<entry>[\s\S]*?<\/entry>/gi) || [];
  for (const block of blocks) {
    const videoId = ((block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/i) || [])[1] || '').trim();
    const title = decodeXmlEntities((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
    const published = ((block.match(/<published>([^<]+)<\/published>/i) || [])[1] || '').trim();
    const author = decodeXmlEntities((block.match(/<author>[\s\S]*?<name>([^<]+)<\/name>/i) || [])[1] || '');
    const desc = decodeXmlEntities((block.match(/<media:description[^>]*>([\s\S]*?)<\/media:description>/i) || [])[1] || '');
    if (videoId && title) {
      entries.push({ videoId, title, published, author, desc });
    }
  }
  return entries;
}

function estimateHskFromTitle(title, fallback = 2) {
  const m = String(title || '').match(/HSK\s*([1-6])/i);
  if (m) return Math.min(5, Math.max(1, Number(m[1])));
  if (/newcomer|beginner|day 1|lesson 1|hsk\s*1/i.test(title)) return 1;
  if (/intermediate/i.test(title)) return 3;
  if (/advanced/i.test(title)) return 5;
  return fallback;
}

function isPromoVideo(title) {
  return /black\s*friday|cyber\s*monday|% off|discount|sale ends|promo|giveaway/i.test(String(title || ''));
}

function parseYoutubeUrl(input) {
  const raw = String(input || '').trim();
  if (!raw) return '';
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
  const patterns = [
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = raw.match(re);
    if (m) return m[1];
  }
  return '';
}

function srtTimeToSec(ts) {
  const m = String(ts || '').trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  if (!m) return 0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
}

function parseSrtOrTextTranscript(rawText) {
  const text = String(rawText || '').replace(/\r\n/g, '\n').trim();
  if (!text) return [];

  // Kiểm tra định dạng SRT (có dấu -->)
  if (/-->/.test(text)) {
    const blocks = text.split(/\n\s*\n/);
    const segments = [];
    for (const block of blocks) {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      const timeIdx = lines.findIndex((l) => l.includes('-->'));
      if (timeIdx === -1) continue;
      const [startStr, endStr] = lines[timeIdx].split('-->');
      const start_sec = Math.floor(srtTimeToSec(startStr));
      const end_sec = Math.ceil(srtTimeToSec(endStr));
      const hanzi = lines.slice(timeIdx + 1).join(' ').replace(/<[^>]+>/g, '').trim();
      if (hanzi && /[\u4e00-\u9fff]/.test(hanzi)) {
        segments.push({ start_sec, end_sec, hanzi });
      }
    }
    if (segments.length > 0) return segments;
  }

  // Hỗ trợ dạng "[0:12] câu tiếng Trung" hoặc mỗi dòng 1 câu
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const segments = [];
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    let start_sec = i * 8;
    const tsMatch = line.match(/^\[?(\d{1,2}):(\d{2})\]?\s*(.+)$/);
    if (tsMatch) {
      start_sec = Number(tsMatch[1]) * 60 + Number(tsMatch[2]);
      line = tsMatch[3].trim();
    }
    if (line && /[\u4e00-\u9fff]/.test(line)) {
      segments.push({ start_sec, end_sec: start_sec + 8, hanzi: line });
    }
  }
  return segments;
}

async function fetchOEmbedTitle(videoId) {
  try {
    const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      title: String(data.title || '').trim(),
      channel_name: String(data.author_name || '').trim(),
    };
  } catch (_) {
    return null;
  }
}

async function getVideoUpdateStatus(db) {
  const [settings, latestRow] = await Promise.all([
    getAllSettings(db),
    db.get('SELECT MAX(fetched_at) AS latest FROM dictation_videos'),
  ]);
  const intervalDays = Math.max(1, Number(settings.video_interval_days || 3));
  const lastFetchSetting = settings.last_video_fetch_at;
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

async function shouldAutoFetchVideo(db) {
  const st = await getVideoUpdateStatus(db);
  return st.due_now;
}

async function fetchNewYoutubeVideo(db, { force = false, category = '' } = {}) {
  if (!force && !(await shouldAutoFetchVideo(db))) {
    return { ok: true, skipped: true, reason: 'Chưa đến chu kỳ 3 ngày tiếp theo.' };
  }

  const settings = await getAllSettings(db);
  const cursor = Number(settings.video_category_cursor || 0);
  const orderedCats = category && YOUTUBE_CHANNELS[category]
    ? [category, ...CATEGORIES.filter((c) => c !== category)]
    : CATEGORIES.map((_, idx) => CATEGORIES[(cursor + idx) % CATEGORIES.length]);

  const existingRows = await db.all('SELECT video_id FROM dictation_videos');
  const existingIds = new Set(existingRows.map((r) => r.video_id));
  let lastError = 'Không thể kết nối YouTube RSS.';

  for (const cat of orderedCats) {
    const channels = YOUTUBE_CHANNELS[cat] || [];
    for (const ch of channels) {
      try {
        const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${ch.channelId}`;
        const res = await fetch(feedUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
          },
          signal: AbortSignal.timeout(10000),
        });
        if (!res.ok) {
          lastError = `${ch.name} trả về mã ${res.status}`;
          continue;
        }
        const xml = await res.text();
        const entries = parseYoutubeFeedEntries(xml);

        for (const entry of entries) {
          if (existingIds.has(entry.videoId)) continue;
          if (isPromoVideo(entry.title)) continue;

          const nowIso = new Date().toISOString();
          const pubIso = entry.published && !Number.isNaN(new Date(entry.published).getTime())
            ? new Date(entry.published).toISOString()
            : nowIso;
          const hskLevel = estimateHskFromTitle(entry.title, ch.defaultHsk);
          const shortDesc = (entry.desc || '')
            .split('\n')
            .filter((l) => l.trim() && !/http|subscribe|patreon/i.test(l))
            .slice(0, 2)
            .join(' ')
            .slice(0, 240) || `Video luyện nghe chép chính tả từ kênh ${entry.author || ch.name}.`;

          const info = await db.run(
            `INSERT INTO dictation_videos
             (video_id, title, channel_name, category, hsk_level, thumbnail_url, description, transcript_json, published_at, fetched_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, '[]', ?, ?)`,
            [
              entry.videoId,
              entry.title,
              entry.author || ch.name,
              cat,
              hskLevel,
              `https://i.ytimg.com/vi/${entry.videoId}/mqdefault.jpg`,
              shortDesc,
              pubIso,
              nowIso,
            ]
          );

          await setSetting(db, 'last_video_fetch_at', nowIso);
          await setSetting(db, 'video_category_cursor', String((cursor + 1) % CATEGORIES.length));
          const saved = await db.get('SELECT * FROM dictation_videos WHERE id = ?', [info.lastInsertRowid]);
          return { ok: true, video: saved };
        }
      } catch (err) {
        lastError = err.message || lastError;
      }
    }
  }

  return {
    ok: false,
    offline: true,
    message: `Chưa lấy được video mới (${lastError}). Bạn vẫn có thể xem các video đã lưu hoặc dán link YouTube bất kỳ.`,
  };
}

module.exports = {
  CATEGORIES,
  parseYoutubeUrl,
  parseSrtOrTextTranscript,
  fetchOEmbedTitle,
  getVideoUpdateStatus,
  shouldAutoFetchVideo,
  fetchNewYoutubeVideo,
};
