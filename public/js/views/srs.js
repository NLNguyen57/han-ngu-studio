import { api, BOOK_LEVELS, bookLabel, escapeHtml, formatPinyinHtml, toast, tts, navigate, refreshDueBadge } from '../app.js';

let queue = [];
let idx = 0;
let flipped = false;
let showPinyin = true;
let sessionReviewed = 0;
let hskFilter = 0;

// Quick inline pronunciation recorder state
let recStream = null;
let mediaRecorder = null;
let audioChunks = [];
let lastBlobUrl = null;
let isRecording = false;

function stopMicStream() {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    try { mediaRecorder.stop(); } catch (_) {}
  }
  if (recStream) {
    recStream.getTracks().forEach((t) => t.stop());
    recStream = null;
  }
  isRecording = false;
}

export async function renderSrs(root) {
  await loadQueue();
  renderCard(root);

  const onKeyDown = (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    const card = queue[idx];
    if (!card) return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (!flipped) {
        flipped = true;
        renderCard(root);
      }
    } else if (e.key.toLowerCase() === 'r') {
      tts.speak(card.hanzi);
    } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
      const map = { 1: 1, 2: 3, 3: 4, 4: 5 };
      submitReview(root, card.id, map[e.key]);
    }
  };

  window.addEventListener('keydown', onKeyDown);

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    stopMicStream();
    if (lastBlobUrl) {
      URL.revokeObjectURL(lastBlobUrl);
      lastBlobUrl = null;
    }
  };
}

async function loadQueue() {
  const data = await api(`/api/srs/queue?hsk=${hskFilter}&limit=40`);
  queue = data.queue || [];
  idx = 0;
  flipped = false;
  if (lastBlobUrl) {
    URL.revokeObjectURL(lastBlobUrl);
    lastBlobUrl = null;
  }
}

async function submitReview(root, vocabId, quality) {
  stopMicStream();
  await api('/api/srs/review', { method: 'POST', body: { vocab_id: vocabId, quality } });
  sessionReviewed += 1;

  if (quality === 1) {
    // Đẩy lại vào cuối phiên để ôn lại ngay trong phiên như Anki
    const current = queue[idx];
    queue.push({ ...current, repetitions: 0 });
  }
  idx += 1;
  flipped = false;
  if (lastBlobUrl) {
    URL.revokeObjectURL(lastBlobUrl);
    lastBlobUrl = null;
  }
  refreshDueBadge();
  renderCard(root);
}

function renderCard(root) {
  const card = queue[idx];
  const remaining = Math.max(0, queue.length - idx);

  const headerBar = `
    <div class="flex-between mb-3">
      <div class="flex gap-2">
        <span class="badge badge-hsk">Cần ôn còn lại: <strong>${remaining}</strong></span>
        <span class="badge badge-mastered">Đã ôn phiên này: <strong>${sessionReviewed}</strong></span>
      </div>
      <div class="flex gap-2">
        <select class="select" id="srs-hsk-filter" style="width:auto">
          <option value="0" ${hskFilter === 0 ? 'selected' : ''}>Tất cả HSK</option>
          ${BOOK_LEVELS.map((b) => `<option value="${b.level}" ${hskFilter === b.level ? 'selected' : ''}>Chỉ ${b.label}</option>`).join('')}
        </select>
        <button class="btn btn-outline btn-sm" id="srs-toggle-pinyin">${showPinyin ? 'Ẩn Pinyin' : 'Hiện Pinyin'}</button>
      </div>
    </div>
  `;

  if (!card) {
    root.innerHTML = `
      <div class="srs-stage">
        ${headerBar}
        <div class="card" style="text-align:center;padding:44px 28px">
          <div style="font-size:48px">🎉</div>
          <h2 style="margin:10px 0 6px">Hoàn thành phiên ôn tập SRS!</h2>
          <p class="text-muted">Bạn đã xử lý xong toàn bộ thẻ đến hạn ôn tập${hskFilter ? ` cho ${bookLabel(hskFilter)}` : ''}. Thuật toán SM-2 đã tự động lên lịch cho lần ôn tiếp theo.</p>
          <div class="flex gap-2" style="justify-content:center;margin-top:20px">
            <button class="btn btn-outline" id="srs-go-vocab">＋ Đẩy thêm từ mới</button>
            <button class="btn btn-primary" id="srs-go-reading">📖 Tạo bài đọc từ từ đã học</button>
          </div>
        </div>
      </div>
    `;
    root.querySelector('#srs-hsk-filter').onchange = async (e) => {
      hskFilter = Number(e.target.value);
      await loadQueue();
      renderCard(root);
    };
    root.querySelector('#srs-toggle-pinyin').onclick = () => {
      showPinyin = !showPinyin;
      renderCard(root);
    };
    root.querySelector('#srs-go-vocab').onclick = () => navigate('vocab');
    root.querySelector('#srs-go-reading').onclick = () => navigate('reading');
    return;
  }

  const pv = card.interval_previews || { 1: '10 phút', 3: '1 ngày', 4: '1 ngày', 5: '4 ngày' };

  root.innerHTML = `
    <div class="srs-stage">
      ${headerBar}

      <div class="flashcard">
        <div>
          <div class="flex-between">
            <span class="badge badge-hsk">${escapeHtml(bookLabel(card.hsk_level))} · Bài ${card.lesson}</span>
            <div class="flex gap-2">
              <button class="btn btn-outline btn-sm" id="srs-speak-btn" title="Phím R">🔊 Nghe mẫu (R)</button>
              <button class="btn ${isRecording ? 'btn-danger' : 'btn-outline'} btn-sm" id="srs-rec-btn">
                ${isRecording ? '⏹ Dừng thu' : '🎙️ Thu âm thử'}
              </button>
            </div>
          </div>

          <div class="flashcard-hanzi">${escapeHtml(card.hanzi)}</div>
          <div class="flashcard-pinyin ${showPinyin ? '' : 'hidden'}">${formatPinyinHtml(card.pinyin)}</div>
          ${lastBlobUrl ? `
            <div style="text-align:center;margin-top:10px">
              <audio controls src="${lastBlobUrl}" style="height:34px;max-width:280px"></audio>
            </div>
          ` : ''}
        </div>

        ${flipped ? `
          <div class="flashcard-back">
            <div class="flashcard-meaning">${escapeHtml(card.meaning_vi)}</div>
            ${card.example_zh ? `
              <div style="background:var(--surface-soft);padding:12px 14px;border-radius:12px;text-align:center">
                <div class="zh" style="font-size:calc(18px * var(--zh-scale));font-weight:600">${escapeHtml(card.example_zh)}</div>
                ${card.example_pinyin ? `<div class="text-sm mt-2" style="font-weight:500">${formatPinyinHtml(card.example_pinyin)}</div>` : ''}
                ${card.example_vi ? `<div class="text-sm text-muted mt-2">${escapeHtml(card.example_vi)}</div>` : ''}
                <button class="btn btn-ghost btn-sm mt-2" id="srs-speak-ex">🔊 Nghe câu ví dụ</button>
              </div>
            ` : ''}

            <div class="srs-rating-grid">
              <button class="srs-rate-btn srs-rate-again" data-q="1">
                <strong>1 · Quên</strong><span>${escapeHtml(pv[1])}</span>
              </button>
              <button class="srs-rate-btn srs-rate-hard" data-q="3">
                <strong>2 · Khó</strong><span>${escapeHtml(pv[3])}</span>
              </button>
              <button class="srs-rate-btn srs-rate-good" data-q="4">
                <strong>3 · Tốt</strong><span>${escapeHtml(pv[4])}</span>
              </button>
              <button class="srs-rate-btn srs-rate-easy" data-q="5">
                <strong>4 · Dễ</strong><span>${escapeHtml(pv[5])}</span>
              </button>
            </div>
          </div>
        ` : `
          <div style="text-align:center;margin-top:24px">
            <button class="btn btn-primary btn-lg" id="srs-flip-btn" style="min-width:240px">Hiện đáp án (Space)</button>
            <div class="text-xs text-muted mt-2">Phím tắt: Space để lật · 1–4 để chấm điểm · R để nghe phát âm</div>
          </div>
        `}
      </div>

      <div class="tone-legend srs-tone-legend">
        <span class="tone-1">● Thanh 1</span>
        <span class="tone-2">● Thanh 2</span>
        <span class="tone-3">● Thanh 3</span>
        <span class="tone-4">● Thanh 4</span>
        <span class="tone-5">● Thanh nhẹ</span>
      </div>
    </div>
  `;

  root.querySelector('#srs-hsk-filter').onchange = async (e) => {
    hskFilter = Number(e.target.value);
    await loadQueue();
    renderCard(root);
  };
  root.querySelector('#srs-toggle-pinyin').onclick = () => {
    showPinyin = !showPinyin;
    renderCard(root);
  };
  root.querySelector('#srs-speak-btn').onclick = () => tts.speak(card.hanzi);

  const exBtn = root.querySelector('#srs-speak-ex');
  if (exBtn) exBtn.onclick = () => tts.speak(card.example_zh);

  const flipBtn = root.querySelector('#srs-flip-btn');
  if (flipBtn) {
    flipBtn.onclick = () => {
      flipped = true;
      renderCard(root);
    };
  }

  root.querySelectorAll('.srs-rate-btn').forEach((b) => {
    b.onclick = () => submitReview(root, card.id, Number(b.dataset.q));
  });

  root.querySelector('#srs-rec-btn').onclick = async () => {
    if (isRecording) {
      stopMicStream();
      renderCard(root);
      return;
    }
    try {
      recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = [];
      mediaRecorder = new MediaRecorder(recStream);
      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunks.push(ev.data);
      };
      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
        if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
        lastBlobUrl = URL.createObjectURL(blob);
        if (recStream) {
          recStream.getTracks().forEach((t) => t.stop());
          recStream = null;
        }
        isRecording = false;
        renderCard(root);
      };
      mediaRecorder.start();
      isRecording = true;
      renderCard(root);
    } catch (err) {
      toast('Không truy cập được micro: ' + err.message, 'error');
    }
  };
}
