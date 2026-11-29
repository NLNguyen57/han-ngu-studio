import { api, BOOK_LEVELS, bookLabel, escapeHtml, toast, tts, diffChinese, openModal, closeModal, refreshDueBadge } from '../app.js';

let activeTab = 'hsk'; // 'hsk' | 'youtube'

// ---- Tab 1: Câu chuẩn HSK 1-5 ----
let currentLevel = 1; // 1..5 hoặc 'learned'
let sentences = [];
let sentenceIdx = 0;
let speed = 0.85;
let revealedChars = 0;
let showPinyinHint = false;
let showMeaningHint = false;
let lastResult = null;
let levelStats = null;

// ---- Tab 2: Video YouTube (3 ngày tự động) ----
const CAT_META = {
  all: 'Tất cả',
  story: '📖 Truyện',
  cartoon: '🧸 Hoạt hình ngắn',
  audio: '🎧 Audio',
  short_film: '🎬 Phim ngắn',
};

let videoList = [];
let videoStatus = null;
let videoCatFilter = 'all';
let selectedVideoId = null;
let selectedSegIdx = 0;
let segDiffResult = null;

let ytPlayer = null;
let ytApiPromise = null;
let ytCurrentLoadedId = '';
let subtitleCoverOn = false;
let pointA = null;
let pointB = null;
let abLoopActive = false;
let abLoopTimer = null;
let playbackRate = 1;

function loadYoutubeApi() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === 'function') prev();
      resolve(window.YT);
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    tag.onerror = () => resolve(null);
    document.head.appendChild(tag);
    setTimeout(() => resolve(window.YT || null), 6000);
  });
  return ytApiPromise;
}

function destroyYtPlayer() {
  if (abLoopTimer) {
    clearInterval(abLoopTimer);
    abLoopTimer = null;
  }
  if (ytPlayer) {
    try { ytPlayer.destroy(); } catch (_) {}
    ytPlayer = null;
  }
  ytCurrentLoadedId = '';
}

function fmtSec(sec) {
  const s = Math.max(0, Math.floor(Number(sec || 0)));
  const m = Math.floor(s / 60);
  const rem = String(s % 60).padStart(2, '0');
  return `${m}:${rem}`;
}

export async function renderDictation(root) {
  if (activeTab === 'youtube') {
    await loadVideoData();
  } else {
    await loadDictationData();
  }
  await renderView(root);

  const onKeyDown = (e) => {
    if (activeTab === 'hsk' && e.altKey && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      const s = sentences[sentenceIdx];
      if (s) tts.speak(s.hanzi, speed);
    }
  };
  window.addEventListener('keydown', onKeyDown);

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    destroyYtPlayer();
  };
}

async function loadDictationData() {
  const url = currentLevel === 'learned'
    ? '/api/dictation/sentences?mode=learned'
    : `/api/dictation/sentences?hsk_level=${currentLevel}`;
  const [data, stats] = await Promise.all([
    api(url),
    api('/api/dictation/stats'),
  ]);
  sentences = data.sentences || [];
  levelStats = stats;
  sentenceIdx = 0;
  resetSentenceState();
}

function resetSentenceState() {
  revealedChars = 0;
  showPinyinHint = false;
  showMeaningHint = false;
  lastResult = null;
}

async function loadVideoData() {
  const qs = videoCatFilter !== 'all' ? `?category=${videoCatFilter}` : '';
  const data = await api(`/api/dictation/videos${qs}`);
  videoList = data.videos || [];
  videoStatus = data.status;

  if (!selectedVideoId || !videoList.some((v) => v.id === selectedVideoId)) {
    selectedVideoId = videoList[0]?.id || null;
    selectedSegIdx = 0;
    segDiffResult = null;
    pointA = null;
    pointB = null;
    abLoopActive = false;
  }
}

async function renderView(root) {
  root.innerHTML = `
    <div class="tabs">
      <button class="tab-btn ${activeTab === 'hsk' ? 'active' : ''}" data-dtab="hsk">🎧 Câu chuẩn HSK 1–4B</button>
      <button class="tab-btn ${activeTab === 'youtube' ? 'active' : ''}" data-dtab="youtube">📺 Video YouTube (Truyện · Audio · Hoạt hình · 3 ngày)</button>
    </div>
    <div id="dictation-body"></div>
  `;

  root.querySelectorAll('[data-dtab]').forEach((btn) => {
    btn.onclick = async () => {
      activeTab = btn.dataset.dtab;
      if (activeTab === 'youtube') {
        await loadVideoData();
      } else {
        destroyYtPlayer();
        await loadDictationData();
      }
      await renderView(root);
    };
  });

  const body = root.querySelector('#dictation-body');
  if (activeTab === 'hsk') {
    destroyYtPlayer();
    renderHskTab(body);
  } else {
    await renderYoutubeTab(body);
  }
}

// ============================================================================
// TAB 1: HSK 1-5 SENTENCE DICTATION
// ============================================================================
function renderHskTab(container) {
  const s = sentences[sentenceIdx];
  const voices = tts.getVoices();
  const perMap = new Map((levelStats?.per_level || []).map((x) => [x.hsk_level, x]));

  const charList = s ? Array.from(s.hanzi) : [];
  const partialMask = charList.map((ch, i) => {
    if (/[，。？！、,.?!\s]/.test(ch)) return ch;
    return i < revealedChars ? ch : '＿';
  }).join('');

  container.innerHTML = `
    <div class="card mb-3">
      <div class="flex-between">
        <div class="pill-group">
          ${BOOK_LEVELS.map((b) => {
            const st = perMap.get(b.level) || { practiced_sentences: 0, total_sentences: 20, avg_accuracy: 0 };
            return `
              <button class="pill ${currentLevel === b.level ? 'active' : ''}" data-lvl="${b.level}">
                ${b.label} <span style="opacity:0.8">(${st.practiced_sentences}/${st.total_sentences})</span>
              </button>
            `;
          }).join('')}
          <button class="pill ${currentLevel === 'learned' ? 'active' : ''}" data-lvl="learned">Từ đã học</button>
        </div>
        <div class="text-sm text-muted">
          Độ chính xác TB toàn bộ: <strong>${levelStats?.avg_accuracy || 0}%</strong>
        </div>
      </div>
    </div>

    ${!s ? '<div class="card">Chưa có câu nghe chép nào cho mục này. Hãy đẩy thêm từ vựng có câu ví dụ.</div>' : `
      <div class="card" style="max-width:860px;margin:0 auto">
        <div class="flex-between mb-3">
          <div>
            <span class="badge badge-hsk">Câu ${sentenceIdx + 1} / ${sentences.length}</span>
            <span class="badge badge-learning">${escapeHtml(bookLabel(s.hsk_level))} · Bài ${s.lesson} · ${escapeHtml(s.topic || '')}</span>
            ${s.best_accuracy ? `<span class="badge badge-mastered">Điểm cao nhất: ${Math.round(s.best_accuracy)}%</span>` : ''}
          </div>
          <div class="flex gap-2">
            <button class="btn btn-outline btn-sm" id="dic-prev" ${sentenceIdx === 0 ? 'disabled' : ''}>← Câu trước</button>
            <button class="btn btn-outline btn-sm" id="dic-next" ${sentenceIdx >= sentences.length - 1 ? 'disabled' : ''}>Câu sau →</button>
          </div>
        </div>

        <div style="background:var(--surface-soft);padding:18px;border-radius:14px;border:1px solid var(--border)" class="mb-3">
          <div class="flex-between gap-2">
            <div class="flex gap-2">
              <button class="btn btn-primary btn-lg" id="dic-play">🔊 Nghe câu (Alt+P)</button>
              <button class="btn btn-outline" id="dic-play-slow">🐢 Nghe chậm (0.65x)</button>
            </div>
            <div class="flex gap-2" style="flex-wrap:wrap">
              <label class="text-xs text-muted">Tốc độ: <strong>${speed}x</strong>
                <input type="range" id="dic-speed" min="0.55" max="1.15" step="0.05" value="${speed}" style="vertical-align:middle;width:95px" />
              </label>
              ${voices.length > 0 ? `
                <select class="select" id="dic-voice" style="width:auto;max-width:200px;padding:5px 8px;font-size:12.5px">
                  ${voices.map((v) => `<option value="${escapeHtml(v.voiceURI)}" ${tts.selectedVoiceURI === v.voiceURI ? 'selected' : ''}>${escapeHtml(v.name)}</option>`).join('')}
                </select>
              ` : ''}
            </div>
          </div>

          <div class="flex gap-2 mt-3" style="flex-wrap:wrap">
            <button class="btn btn-outline btn-sm" id="dic-hint-char">💡 Mở thêm 1 chữ (${revealedChars}/${charList.length})</button>
            <button class="btn btn-outline btn-sm" id="dic-hint-pinyin">${showPinyinHint ? 'Ẩn' : 'Hiện'} Pinyin</button>
            <button class="btn btn-outline btn-sm" id="dic-hint-vi">${showMeaningHint ? 'Ẩn' : 'Hiện'} Nghĩa tiếng Việt</button>
          </div>

          ${revealedChars > 0 ? `<div class="zh mt-3" style="font-size:20px;letter-spacing:2px">${escapeHtml(partialMask)}</div>` : ''}
          ${showPinyinHint ? `<div class="mt-2" style="color:var(--primary);font-weight:600">${escapeHtml(s.pinyin)}</div>` : ''}
          ${showMeaningHint ? `<div class="mt-2 text-sm">Nghĩa: <strong>${escapeHtml(s.meaning_vi)}</strong></div>` : ''}
        </div>

        <div>
          <label class="label">Gõ lại chính xác câu tiếng Trung bạn nghe được:</label>
          <textarea class="textarea zh" id="dic-input" rows="3" style="font-size:22px" placeholder="Nhập chữ Hán tại đây...">${escapeHtml(lastResult?.user_input || '')}</textarea>
          <div class="flex-between mt-3">
            <button class="btn btn-ghost" id="dic-reveal-all">👁 Xem đáp án</button>
            <button class="btn btn-jade btn-lg" id="dic-check">✅ Kiểm tra chính tả</button>
          </div>
        </div>

        ${lastResult ? `
          <div class="mt-4" style="border-top:1px solid var(--border);padding-top:16px">
            <div class="flex-between mb-2">
              <strong style="font-size:16px">Độ chính xác: <span style="color:${lastResult.accuracy >= 85 ? 'var(--jade)' : 'var(--primary)'}">${lastResult.accuracy}%</span></strong>
              <span class="text-xs text-muted">Xanh lá: đúng · Đỏ gạch: dư/sai · Vàng: còn thiếu</span>
            </div>
            <div class="diff-box mb-3">
              ${lastResult.tokens.map((t) => `<span class="diff-char diff-${t.status}">${escapeHtml(t.ch)}</span>`).join('')}
            </div>
            <div style="background:var(--surface-soft);padding:12px 14px;border-radius:10px">
              <div class="zh" style="font-size:19px;font-weight:700">${escapeHtml(s.hanzi)}</div>
              <div class="text-sm" style="color:var(--primary)">${escapeHtml(s.pinyin)}</div>
              <div class="text-sm text-muted">${escapeHtml(s.meaning_vi)}</div>
            </div>
            <div class="flex-between mt-3">
              <button class="btn btn-outline btn-sm" id="dic-mine-missed">＋ Đẩy các từ trong câu vào SRS</button>
              ${sentenceIdx < sentences.length - 1 ? '<button class="btn btn-primary" id="dic-next-2">Làm câu tiếp theo →</button>' : ''}
            </div>
          </div>
        ` : ''}
      </div>
    `}
  `;

  container.querySelectorAll('.pill').forEach((p) => {
    p.onclick = async () => {
      const val = p.dataset.lvl;
      currentLevel = val === 'learned' ? 'learned' : Number(val);
      await loadDictationData();
      renderHskTab(container);
    };
  });

  if (!s) return;

  container.querySelector('#dic-play').onclick = () => tts.speak(s.hanzi, speed);
  container.querySelector('#dic-play-slow').onclick = () => tts.speak(s.hanzi, 0.65);
  container.querySelector('#dic-speed').oninput = (e) => {
    speed = Number(e.target.value);
    renderHskTab(container);
  };
  const voiceSel = container.querySelector('#dic-voice');
  if (voiceSel) voiceSel.onchange = (e) => tts.setVoice(e.target.value);

  container.querySelector('#dic-prev').onclick = () => {
    sentenceIdx = Math.max(0, sentenceIdx - 1);
    resetSentenceState();
    renderHskTab(container);
  };
  container.querySelector('#dic-next').onclick = () => {
    sentenceIdx = Math.min(sentences.length - 1, sentenceIdx + 1);
    resetSentenceState();
    renderHskTab(container);
  };

  container.querySelector('#dic-hint-char').onclick = () => {
    revealedChars = Math.min(charList.length, revealedChars + 1);
    renderHskTab(container);
  };
  container.querySelector('#dic-hint-pinyin').onclick = () => {
    showPinyinHint = !showPinyinHint;
    renderHskTab(container);
  };
  container.querySelector('#dic-hint-vi').onclick = () => {
    showMeaningHint = !showMeaningHint;
    renderHskTab(container);
  };
  container.querySelector('#dic-reveal-all').onclick = () => {
    revealedChars = charList.length;
    showPinyinHint = true;
    showMeaningHint = true;
    renderHskTab(container);
  };

  container.querySelector('#dic-check').onclick = async () => {
    const userInput = container.querySelector('#dic-input').value.trim();
    if (!userInput) return toast('Hãy gõ nội dung bạn nghe được trước khi kiểm tra.', 'error');
    const diff = diffChinese(userInput, s.hanzi);
    lastResult = { ...diff, user_input: userInput };

    const res = await api('/api/dictation/attempt', {
      method: 'POST',
      body: {
        sentence_id: s.id,
        hsk_level: s.hsk_level,
        user_input: userInput,
        target_hanzi: s.hanzi,
        accuracy: diff.accuracy,
      },
    });
    levelStats = res.stats;
    renderHskTab(container);
  };

  const mineBtn = container.querySelector('#dic-mine-missed');
  if (mineBtn) {
    mineBtn.onclick = async () => {
      const res = await api('/api/vocab/auto-push', {
        method: 'POST',
        body: { text: s.hanzi, source: `dictation_hsk${s.hsk_level}` },
      });
      toast(`Đã trích xuất & đẩy ${res.added} từ mới từ câu này vào SRS!`, 'success');
      refreshDueBadge();
    };
  }

  const next2 = container.querySelector('#dic-next-2');
  if (next2) {
    next2.onclick = () => {
      sentenceIdx += 1;
      resetSentenceState();
      renderHskTab(container);
    };
  }
}

// ============================================================================
// TAB 2: YOUTUBE VIDEO DICTATION STUDIO (3-DAY AUTO UPDATER)
// ============================================================================
async function mountYoutubePlayer(container, youtubeVideoId) {
  const host = container.querySelector('#yt-player-host');
  if (!host || !youtubeVideoId) return;

  if (ytPlayer && ytCurrentLoadedId === youtubeVideoId && host.querySelector('iframe')) {
    return;
  }

  destroyYtPlayer();
  host.innerHTML = '<div id="yt-iframe-target"></div>';

  const YT = await loadYoutubeApi();
  if (YT && YT.Player) {
    ytCurrentLoadedId = youtubeVideoId;
    ytPlayer = new YT.Player('yt-iframe-target', {
      videoId: youtubeVideoId,
      playerVars: {
        rel: 0,
        modestbranding: 1,
        cc_load_policy: 0,
        hl: 'zh-CN',
      },
      events: {
        onReady: () => {
          try { ytPlayer.setPlaybackRate(playbackRate); } catch (_) {}
        },
      },
    });

    abLoopTimer = setInterval(() => {
      if (!abLoopActive || pointA === null || pointB === null || pointB <= pointA) return;
      if (!ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return;
      try {
        const cur = ytPlayer.getCurrentTime();
        if (cur >= pointB || cur < pointA - 0.5) {
          ytPlayer.seekTo(pointA, true);
        }
      } catch (_) {}
    }, 250);
  } else {
    // Fallback iframe chuẩn nếu CDN iframe_api bị chặn
    host.innerHTML = `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(youtubeVideoId)}?rel=0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
  }
}

function ytSeekAndPlay(sec) {
  if (ytPlayer && typeof ytPlayer.seekTo === 'function') {
    ytPlayer.seekTo(Math.max(0, sec), true);
    ytPlayer.playVideo();
  } else {
    toast('Trình phát chưa sẵn sàng, hãy bấm Play trực tiếp trên video.');
  }
}

function ytGetTime() {
  if (ytPlayer && typeof ytPlayer.getCurrentTime === 'function') {
    return ytPlayer.getCurrentTime() || 0;
  }
  return 0;
}

function updateAbControlsDom(container) {
  const wrap = container.querySelector('#ab-bar-wrap');
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="flex gap-2" style="flex-wrap:wrap">
      <button class="btn btn-outline btn-sm" id="yt-play-pause">⏯ Phát/Tạm dừng</button>
      <button class="btn btn-outline btn-sm" id="yt-rew-3">↺ -3s</button>
      <button class="btn btn-outline btn-sm" id="yt-rew-5">↺ -5s</button>
      <button class="btn ${subtitleCoverOn ? 'btn-primary' : 'btn-outline'} btn-sm" id="yt-sub-cover-btn">
        ${subtitleCoverOn ? '👁 Hiện phụ đề' : '🙈 Che phụ đề video'}
      </button>
    </div>

    <div class="flex gap-2" style="flex-wrap:wrap">
      <select class="select" id="yt-speed-sel" style="width:auto;padding:5px 8px;font-size:12.5px">
        ${[0.5, 0.75, 0.9, 1, 1.25].map((r) => `<option value="${r}" ${playbackRate === r ? 'selected' : ''}>Tốc độ ${r}x</option>`).join('')}
      </select>
      <button class="btn btn-outline btn-sm" id="yt-set-a">Đặt A ${pointA !== null ? `(${fmtSec(pointA)})` : ''}</button>
      <button class="btn btn-outline btn-sm" id="yt-set-b">Đặt B ${pointB !== null ? `(${fmtSec(pointB)})` : ''}</button>
      <button class="btn ${abLoopActive ? 'btn-jade' : 'btn-outline'} btn-sm" id="yt-toggle-ab" ${pointA === null || pointB === null ? 'disabled' : ''}>
        🔁 ${abLoopActive ? 'Đang lặp A–B' : 'Lặp A–B'}
      </button>
      ${(pointA !== null || pointB !== null) ? '<button class="btn btn-ghost btn-sm" id="yt-clear-ab">✕ Xóa A–B</button>' : ''}
    </div>
  `;

  wrap.querySelector('#yt-play-pause').onclick = () => {
    if (!ytPlayer || typeof ytPlayer.getPlayerState !== 'function') return;
    if (ytPlayer.getPlayerState() === 1) ytPlayer.pauseVideo();
    else ytPlayer.playVideo();
  };
  wrap.querySelector('#yt-rew-3').onclick = () => ytSeekAndPlay(ytGetTime() - 3);
  wrap.querySelector('#yt-rew-5').onclick = () => ytSeekAndPlay(ytGetTime() - 5);
  wrap.querySelector('#yt-sub-cover-btn').onclick = () => {
    subtitleCoverOn = !subtitleCoverOn;
    const curtain = container.querySelector('#yt-sub-cover');
    if (curtain) curtain.classList.toggle('hidden', !subtitleCoverOn);
    updateAbControlsDom(container);
  };
  wrap.querySelector('#yt-speed-sel').onchange = (e) => {
    playbackRate = Number(e.target.value);
    if (ytPlayer && typeof ytPlayer.setPlaybackRate === 'function') {
      ytPlayer.setPlaybackRate(playbackRate);
    }
  };
  wrap.querySelector('#yt-set-a').onclick = () => {
    pointA = Math.floor(ytGetTime());
    if (pointB !== null && pointB <= pointA) pointB = null;
    updateAbControlsDom(container);
  };
  wrap.querySelector('#yt-set-b').onclick = () => {
    const t = Math.ceil(ytGetTime());
    if (pointA === null) pointA = Math.max(0, t - 6);
    if (t <= pointA) {
      toast('Điểm B phải sau điểm A.', 'error');
      return;
    }
    pointB = t;
    abLoopActive = true;
    ytSeekAndPlay(pointA);
    updateAbControlsDom(container);
  };
  wrap.querySelector('#yt-toggle-ab').onclick = () => {
    abLoopActive = !abLoopActive;
    if (abLoopActive && pointA !== null) ytSeekAndPlay(pointA);
    updateAbControlsDom(container);
  };
  const clr = wrap.querySelector('#yt-clear-ab');
  if (clr) {
    clr.onclick = () => {
      pointA = null;
      pointB = null;
      abLoopActive = false;
      updateAbControlsDom(container);
    };
  }
}

function renderSegBox(container, vid) {
  const segWrap = container.querySelector('#yt-seg-wrap');
  if (!segWrap) return;
  const segs = vid.transcript || [];
  const seg = segs[selectedSegIdx];

  if (segs.length === 0) {
    segWrap.innerHTML = `
      <div class="flex-between">
        <div>
          <strong>Chép theo từng câu (Tùy chọn)</strong>
          <div class="text-xs text-muted">Dán phụ đề tiếng Trung hoặc file .SRT của video để chấm chính tả từng câu tự động.</div>
        </div>
        <button class="btn btn-outline btn-sm" id="yt-paste-srt-btn">📋 Dán phụ đề / SRT</button>
      </div>
    `;
    segWrap.querySelector('#yt-paste-srt-btn').onclick = () => showPasteTranscriptModal(container, vid);
    return;
  }

  segWrap.innerHTML = `
    <div class="flex-between mb-2">
      <div>
        <strong>Chép mẫu theo từng câu (${selectedSegIdx + 1}/${segs.length})</strong>
        <span class="badge badge-hsk" style="margin-left:6px">Mốc ${fmtSec(seg.start_sec)}</span>
      </div>
      <div class="flex gap-2">
        <button class="btn btn-outline btn-sm" id="yt-seg-play">▶ Nghe đoạn (${fmtSec(seg.start_sec)})</button>
        <button class="btn btn-outline btn-sm" id="yt-seg-prev" ${selectedSegIdx === 0 ? 'disabled' : ''}>← Trước</button>
        <button class="btn btn-outline btn-sm" id="yt-seg-next" ${selectedSegIdx >= segs.length - 1 ? 'disabled' : ''}>Sau →</button>
        <button class="btn btn-ghost btn-sm" id="yt-paste-srt-btn">📋 Sửa/Dán SRT</button>
      </div>
    </div>

    <div class="flex gap-2">
      <input class="input zh" id="yt-seg-input" placeholder="Nghe đoạn video và gõ lại câu tiếng Trung..." value="${escapeHtml(segDiffResult?.user_input || '')}" />
      <button class="btn btn-jade" id="yt-seg-check">✅ Chấm câu</button>
    </div>

    ${segDiffResult ? `
      <div class="mt-2">
        <div class="flex-between mb-2">
          <strong class="text-sm">Kết quả: <span style="color:${segDiffResult.accuracy >= 85 ? 'var(--jade)' : 'var(--primary)'}">${segDiffResult.accuracy}%</span></strong>
          <button class="btn btn-outline btn-sm" id="yt-seg-mine">＋ Đẩy từ câu này vào SRS</button>
        </div>
        <div class="diff-box">${segDiffResult.tokens.map((t) => `<span class="diff-char diff-${t.status}">${escapeHtml(t.ch)}</span>`).join('')}</div>
        <div class="text-xs text-muted mt-2 zh">Đáp án chuẩn: <strong>${escapeHtml(seg.hanzi)}</strong></div>
      </div>
    ` : ''}
  `;

  segWrap.querySelector('#yt-paste-srt-btn').onclick = () => showPasteTranscriptModal(container, vid);
  segWrap.querySelector('#yt-seg-play').onclick = () => {
    pointA = Math.max(0, Number(seg.start_sec || 0));
    pointB = Math.max(pointA + 3, Number(seg.end_sec || pointA + 10));
    abLoopActive = true;
    ytSeekAndPlay(pointA);
    updateAbControlsDom(container);
  };
  segWrap.querySelector('#yt-seg-prev').onclick = () => {
    selectedSegIdx = Math.max(0, selectedSegIdx - 1);
    segDiffResult = null;
    renderSegBox(container, vid);
  };
  segWrap.querySelector('#yt-seg-next').onclick = () => {
    selectedSegIdx = Math.min(segs.length - 1, selectedSegIdx + 1);
    segDiffResult = null;
    renderSegBox(container, vid);
  };
  segWrap.querySelector('#yt-seg-check').onclick = async () => {
    const val = segWrap.querySelector('#yt-seg-input').value.trim();
    if (!val) return toast('Nhập câu tiếng Trung trước khi chấm.', 'error');
    const diff = diffChinese(val, seg.hanzi);
    segDiffResult = { ...diff, user_input: val };
    await api(`/api/dictation/videos/${vid.id}/save-progress`, {
      method: 'POST',
      body: { accuracy: diff.accuracy, is_attempt: true },
    });
    vid.best_accuracy = Math.max(Number(vid.best_accuracy || 0), diff.accuracy);
    renderSegBox(container, vid);
  };
  const mineSeg = segWrap.querySelector('#yt-seg-mine');
  if (mineSeg) {
    mineSeg.onclick = async () => {
      const res = await api('/api/vocab/auto-push', {
        method: 'POST',
        body: { text: seg.hanzi, source: `video:${vid.video_id}` },
      });
      toast(`Đã đẩy ${res.added} từ mới vào SRS!`, 'success');
      refreshDueBadge();
    };
  }
}

async function renderYoutubeTab(container) {
  const hrs = videoStatus?.hours_remaining ?? 72;
  const countdownText = hrs <= 0
    ? 'Đến hạn cập nhật video mới'
    : `Tự cập nhật sau ${hrs >= 24 ? `${Math.floor(hrs / 24)} ngày ${Math.round(hrs % 24)} giờ` : `${hrs} giờ`}`;

  const selectedVideo = videoList.find((v) => v.id === selectedVideoId) || videoList[0] || null;

  container.innerHTML = `
    <div class="card mb-3">
      <div class="flex-between mb-2">
        <div class="flex gap-2">
          <span class="badge badge-hsk">🕒 Chu kỳ video: <strong>Mỗi ${videoStatus?.interval_days || 3} ngày / video</strong></span>
          <span class="badge badge-learning">${escapeHtml(countdownText)}</span>
        </div>
        <div class="flex gap-2" style="flex-wrap:wrap">
          <select class="select" id="yt-interval-sel" style="width:auto">
            ${[1, 3, 5, 7].map((d) => `<option value="${d}" ${Number(videoStatus?.interval_days || 3) === d ? 'selected' : ''}>Mỗi ${d} ngày</option>`).join('')}
          </select>
          <select class="select" id="yt-fetch-cat" style="width:auto">
            <option value="">Xoay vòng 4 thể loại</option>
            <option value="story">📖 Truyện</option>
            <option value="cartoon">🧸 Hoạt hình ngắn</option>
            <option value="audio">🎧 Audio</option>
            <option value="short_film">🎬 Phim ngắn</option>
          </select>
          <button class="btn btn-primary btn-sm" id="yt-fetch-now">🌐 Cập nhật video mới ngay</button>
          <button class="btn btn-outline btn-sm" id="yt-add-custom">＋ Thêm link YouTube</button>
        </div>
      </div>

      <div class="pill-group">
        ${Object.entries(CAT_META).map(([k, label]) => `
          <button class="pill yt-cat-pill ${videoCatFilter === k ? 'active' : ''}" data-cat="${k}">${label}</button>
        `).join('')}
      </div>
    </div>

    <div class="video-layout">
      <div class="card video-list-col">
        <div class="card-title">🎬 Danh sách video (${videoList.length})</div>
        ${videoList.length === 0 ? '<p class="text-sm text-muted">Chưa có video nào trong thể loại này.</p>' : videoList.map((v) => `
          <div class="video-card-item ${selectedVideo?.id === v.id ? 'active' : ''}" data-vid="${v.id}">
            <img class="video-thumb" src="${escapeHtml(v.thumbnail_url || `https://i.ytimg.com/vi/${v.video_id}/mqdefault.jpg`)}" alt="" />
            <div style="min-width:0;flex:1">
              <div class="zh" style="font-size:13.5px;font-weight:700;line-height:1.35">${escapeHtml(v.title)}</div>
              <div class="text-xs text-muted mt-2">${escapeHtml(v.channel_name)} · ${escapeHtml(bookLabel(v.hsk_level))}</div>
              <div class="flex gap-2 mt-2" style="flex-wrap:wrap">
                <span class="badge badge-hsk">${escapeHtml(CAT_META[v.category] || v.category)}</span>
                ${v.completed ? '<span class="badge badge-mastered">✓ Hoàn thành</span>' : (v.best_accuracy > 0 ? `<span class="badge badge-learning">${Math.round(v.best_accuracy)}%</span>` : '')}
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <div>
        ${!selectedVideo ? '<div class="card">Chọn một video bên trái hoặc bấm "Cập nhật video mới ngay".</div>' : `
          <div class="card mb-3">
            <div class="flex-between mb-2">
              <div>
                <h2 class="zh" style="margin:0;font-size:19px">${escapeHtml(selectedVideo.title)}</h2>
                <div class="text-xs text-muted mt-2">${escapeHtml(selectedVideo.channel_name)} · ${escapeHtml(CAT_META[selectedVideo.category] || selectedVideo.category)} · ${escapeHtml(bookLabel(selectedVideo.hsk_level))}</div>
              </div>
              <a class="btn btn-ghost btn-sm" href="https://www.youtube.com/watch?v=${encodeURIComponent(selectedVideo.video_id)}" target="_blank">↗ Mở YouTube</a>
            </div>

            <div class="yt-wrap">
              <div id="yt-player-host"></div>
              <div id="yt-sub-cover" class="yt-subtitle-cover ${subtitleCoverOn ? '' : 'hidden'}">
                🙈 Đã che vùng phụ đề — Tập trung nghe &amp; chép chính tả
              </div>
            </div>

            <div id="ab-bar-wrap" class="ab-bar"></div>

            ${selectedVideo.description ? `<p class="text-sm text-muted mt-3" style="margin-bottom:0">${escapeHtml(selectedVideo.description)}</p>` : ''}
          </div>

          <div class="card mb-3" id="yt-seg-wrap"></div>

          <div class="card">
            <div class="card-title">
              <span>✍️ Sổ chép chính tả tự do theo video</span>
              <button class="btn btn-outline btn-sm" id="yt-insert-ts">⏱ Chèn mốc giờ hiện tại</button>
            </div>
            <textarea class="textarea zh" id="yt-free-notes" rows="5" style="font-size:17px" placeholder="Nghe từng câu trong video, bấm ↺ -3s hoặc đặt vòng lặp A–B rồi chép tiếng Trung vào đây...">${escapeHtml(selectedVideo.user_transcript || '')}</textarea>
            <div class="flex-between mt-3" style="flex-wrap:wrap;gap:8px">
              <button class="btn btn-outline btn-sm" id="yt-mine-free">⛏️ Đẩy từ mới trong bài chép vào SRS</button>
              <div class="flex gap-2">
                <button class="btn btn-outline" id="yt-save-free">💾 Lưu bài chép</button>
                <button class="btn btn-jade" id="yt-done-video">${selectedVideo.completed ? '✓ Đã hoàn thành' : '✓ Đánh dấu hoàn thành'}</button>
              </div>
            </div>
          </div>
        `}
      </div>
    </div>
  `;

  container.querySelector('#yt-interval-sel').onchange = async (e) => {
    await api('/api/settings', { method: 'PUT', body: { video_interval_days: e.target.value } });
    toast(`Đã đặt chu kỳ cập nhật video mới: mỗi ${e.target.value} ngày.`, 'success');
    await loadVideoData();
    await renderYoutubeTab(container);
  };

  container.querySelector('#yt-fetch-now').onclick = async (e) => {
    const btn = e.currentTarget;
    const cat = container.querySelector('#yt-fetch-cat').value;
    btn.disabled = true;
    btn.textContent = 'Đang tìm video YouTube...';
    try {
      const res = await api('/api/dictation/videos/fetch-now', { method: 'POST', body: { category: cat } });
      if (res.ok && res.video) {
        toast(`Đã cập nhật video mới: ${res.video.title}`, 'success');
        selectedVideoId = res.video.id;
        selectedSegIdx = 0;
        segDiffResult = null;
        await loadVideoData();
        await renderYoutubeTab(container);
      } else {
        toast(res.message || 'Chưa tìm thấy video mới lúc này.', 'error');
      }
    } finally {
      btn.disabled = false;
    }
  };

  container.querySelector('#yt-add-custom').onclick = () => showAddYoutubeModal(container);

  container.querySelectorAll('.yt-cat-pill').forEach((p) => {
    p.onclick = async () => {
      videoCatFilter = p.dataset.cat;
      await loadVideoData();
      await renderYoutubeTab(container);
    };
  });

  container.querySelectorAll('.video-card-item').forEach((el) => {
    el.onclick = async () => {
      selectedVideoId = Number(el.dataset.vid);
      selectedSegIdx = 0;
      segDiffResult = null;
      pointA = null;
      pointB = null;
      abLoopActive = false;
      await renderYoutubeTab(container);
    };
  });

  if (!selectedVideo) return;

  await mountYoutubePlayer(container, selectedVideo.video_id);
  updateAbControlsDom(container);
  renderSegBox(container, selectedVideo);

  container.querySelector('#yt-insert-ts').onclick = () => {
    const ta = container.querySelector('#yt-free-notes');
    const stamp = `[${fmtSec(ytGetTime())}] `;
    const pos = ta.selectionStart ?? ta.value.length;
    ta.value = ta.value.slice(0, pos) + stamp + ta.value.slice(pos);
    ta.focus();
  };

  container.querySelector('#yt-save-free').onclick = async () => {
    const val = container.querySelector('#yt-free-notes').value;
    await api(`/api/dictation/videos/${selectedVideo.id}/save-progress`, {
      method: 'POST',
      body: { user_transcript: val },
    });
    selectedVideo.user_transcript = val;
    toast('Đã lưu bài chép chính tả!', 'success');
  };

  container.querySelector('#yt-done-video').onclick = async () => {
    const val = container.querySelector('#yt-free-notes').value;
    const nextDone = selectedVideo.completed ? 0 : 1;
    await api(`/api/dictation/videos/${selectedVideo.id}/save-progress`, {
      method: 'POST',
      body: { user_transcript: val, completed: Boolean(nextDone) },
    });
    selectedVideo.completed = nextDone;
    selectedVideo.user_transcript = val;
    toast(nextDone ? 'Đã đánh dấu hoàn thành video!' : 'Đã bỏ đánh dấu hoàn thành.', 'success');
    await renderYoutubeTab(container);
  };

  container.querySelector('#yt-mine-free').onclick = async () => {
    const val = container.querySelector('#yt-free-notes').value.trim();
    if (!val) return toast('Hãy chép ít nhất 1 câu tiếng Trung trước khi đẩy từ vào SRS.', 'error');
    const res = await api('/api/vocab/auto-push', {
      method: 'POST',
      body: { text: val, source: `video:${selectedVideo.video_id}` },
    });
    toast(`Đã tự động tách & đẩy ${res.added} từ mới vào SRS!`, 'success');
    refreshDueBadge();
  };
}

function showAddYoutubeModal(container) {
  const dialog = openModal(`
    <div class="flex-between mb-3">
      <h3 style="margin:0">＋ Thêm video YouTube luyện Dictation</h3>
      <button class="btn btn-ghost btn-sm" id="ay-close">✕</button>
    </div>
    <form id="ay-form" class="grid" style="gap:10px">
      <div>
        <label class="label">Link hoặc ID YouTube *</label>
        <input class="input" name="url" required placeholder="https://www.youtube.com/watch?v=... hoặc https://youtu.be/..." />
      </div>
      <div>
        <label class="label">Tiêu đề (để trống sẽ tự lấy từ YouTube)</label>
        <input class="input" name="title" placeholder="VD: Truyện ngắn HSK 3..." />
      </div>
      <div class="grid grid-2">
        <div>
          <label class="label">Thể loại</label>
          <select class="select" name="category">
            <option value="story">📖 Truyện</option>
            <option value="cartoon">🧸 Hoạt hình ngắn</option>
            <option value="audio">🎧 Audio</option>
            <option value="short_film">🎬 Phim ngắn</option>
          </select>
        </div>
        <div>
          <label class="label">Trình độ HSK</label>
          <select class="select" name="hsk_level">
            ${BOOK_LEVELS.map((b) => `<option value="${b.level}" ${b.level === 2 ? 'selected' : ''}>${b.label}</option>`).join('')}
          </select>
        </div>
      </div>
      <div>
        <label class="label">Phụ đề SRT hoặc danh sách câu (tùy chọn)</label>
        <textarea class="textarea zh" name="transcript_text" rows="4" placeholder="Dán phụ đề .SRT hoặc mỗi dòng 1 câu tiếng Trung để chấm tự động..."></textarea>
      </div>
      <div class="flex-between mt-2">
        <button type="button" class="btn btn-outline" id="ay-cancel">Hủy</button>
        <button type="submit" class="btn btn-primary" id="ay-save">Thêm video</button>
      </div>
    </form>
  `);

  dialog.querySelector('#ay-close').onclick = closeModal;
  dialog.querySelector('#ay-cancel').onclick = closeModal;
  dialog.querySelector('#ay-form').onsubmit = async (e) => {
    e.preventDefault();
    const btn = dialog.querySelector('#ay-save');
    btn.disabled = true;
    try {
      const payload = Object.fromEntries(new FormData(e.target).entries());
      const res = await api('/api/dictation/videos/add', { method: 'POST', body: payload });
      selectedVideoId = res.video.id;
      selectedSegIdx = 0;
      segDiffResult = null;
      closeModal();
      toast('Đã thêm video YouTube vào thư viện Dictation!', 'success');
      await loadVideoData();
      await renderYoutubeTab(container);
    } catch (err) {
      toast(err.message, 'error');
      btn.disabled = false;
    }
  };
}

function showPasteTranscriptModal(container, vid) {
  const existingText = (vid.transcript || []).map((s) => `[${fmtSec(s.start_sec)}] ${s.hanzi}`).join('\n');
  const dialog = openModal(`
    <div class="flex-between mb-3">
      <h3 style="margin:0">📋 Dán phụ đề / SRT cho video</h3>
      <button class="btn btn-ghost btn-sm" id="pt-close">✕</button>
    </div>
    <form id="pt-form" class="grid" style="gap:10px">
      <div class="text-xs text-muted">
        Hỗ trợ dán nguyên nội dung file <strong>.SRT</strong>, định dạng <code>[0:12] Câu tiếng Trung</code>, hoặc mỗi dòng một câu tiếng Trung.
      </div>
      <textarea class="textarea zh" name="transcript_text" rows="8" required placeholder="[0:05] 你好，今天天气怎么样？">${escapeHtml(existingText)}</textarea>
      <div class="flex-between mt-2">
        <button type="button" class="btn btn-outline" id="pt-cancel">Hủy</button>
        <button type="submit" class="btn btn-primary">Lưu &amp; Chia đoạn luyện chép</button>
      </div>
    </form>
  `);

  dialog.querySelector('#pt-close').onclick = closeModal;
  dialog.querySelector('#pt-cancel').onclick = closeModal;
  dialog.querySelector('#pt-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await api(`/api/dictation/videos/${vid.id}/transcript`, {
        method: 'POST',
        body: { transcript_text: fd.get('transcript_text') },
      });
      vid.transcript = res.transcript;
      selectedSegIdx = 0;
      segDiffResult = null;
      closeModal();
      toast(`Đã tách ${res.transcript.length} đoạn câu tiếng Trung!`, 'success');
      renderSegBox(container, vid);
    } catch (err) {
      toast(err.message, 'error');
    }
  };
}
