import { api, escapeHtml, toast, tts, diffChinese, refreshDueBadge } from '../app.js';

let currentLevel = 1; // 1..5 hoặc 'learned'
let sentences = [];
let sentenceIdx = 0;
let speed = 0.85;
let revealedChars = 0;
let showPinyinHint = false;
let showMeaningHint = false;
let lastResult = null;
let levelStats = null;

export async function renderDictation(root) {
  await loadDictationData();
  renderUI(root);

  const onKeyDown = (e) => {
    if (e.altKey && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      const s = sentences[sentenceIdx];
      if (s) tts.speak(s.hanzi, speed);
    }
  };
  window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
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

function renderUI(root) {
  const s = sentences[sentenceIdx];
  const voices = tts.getVoices();
  const perMap = new Map((levelStats?.per_level || []).map((x) => [x.hsk_level, x]));

  const charList = s ? Array.from(s.hanzi) : [];
  const partialMask = charList.map((ch, i) => {
    if (/[，。？！、,.?!\s]/.test(ch)) return ch;
    return i < revealedChars ? ch : '＿';
  }).join('');

  root.innerHTML = `
    <div class="card mb-3">
      <div class="flex-between">
        <div class="pill-group">
          ${[1, 2, 3, 4, 5].map((l) => {
            const st = perMap.get(l) || { practiced_sentences: 0, total_sentences: 20, avg_accuracy: 0 };
            return `
              <button class="pill ${currentLevel === l ? 'active' : ''}" data-lvl="${l}">
                HSK ${l} <span style="opacity:0.8">(${st.practiced_sentences}/${st.total_sentences})</span>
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
            <span class="badge badge-learning">HSK ${s.hsk_level} · Bài ${s.lesson} · ${escapeHtml(s.topic || '')}</span>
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

  root.querySelectorAll('.pill').forEach((p) => {
    p.onclick = async () => {
      const val = p.dataset.lvl;
      currentLevel = val === 'learned' ? 'learned' : Number(val);
      await loadDictationData();
      renderUI(root);
    };
  });

  if (!s) return;

  root.querySelector('#dic-play').onclick = () => tts.speak(s.hanzi, speed);
  root.querySelector('#dic-play-slow').onclick = () => tts.speak(s.hanzi, 0.65);
  root.querySelector('#dic-speed').oninput = (e) => {
    speed = Number(e.target.value);
    renderUI(root);
  };
  const voiceSel = root.querySelector('#dic-voice');
  if (voiceSel) {
    voiceSel.onchange = (e) => tts.setVoice(e.target.value);
  }

  root.querySelector('#dic-prev').onclick = () => {
    sentenceIdx = Math.max(0, sentenceIdx - 1);
    resetSentenceState();
    renderUI(root);
  };
  root.querySelector('#dic-next').onclick = () => {
    sentenceIdx = Math.min(sentences.length - 1, sentenceIdx + 1);
    resetSentenceState();
    renderUI(root);
  };

  root.querySelector('#dic-hint-char').onclick = () => {
    revealedChars = Math.min(charList.length, revealedChars + 1);
    renderUI(root);
  };
  root.querySelector('#dic-hint-pinyin').onclick = () => {
    showPinyinHint = !showPinyinHint;
    renderUI(root);
  };
  root.querySelector('#dic-hint-vi').onclick = () => {
    showMeaningHint = !showMeaningHint;
    renderUI(root);
  };

  root.querySelector('#dic-reveal-all').onclick = () => {
    revealedChars = charList.length;
    showPinyinHint = true;
    showMeaningHint = true;
    renderUI(root);
  };

  root.querySelector('#dic-check').onclick = async () => {
    const userInput = root.querySelector('#dic-input').value.trim();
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
    renderUI(root);
  };

  const mineBtn = root.querySelector('#dic-mine-missed');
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

  const next2 = root.querySelector('#dic-next-2');
  if (next2) {
    next2.onclick = () => {
      sentenceIdx += 1;
      resetSentenceState();
      renderUI(root);
    };
  }
}
