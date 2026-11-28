import { api, escapeHtml, toast, tts, diffChinese } from '../app.js';

let targetItem = { hanzi: '你好，很高兴认识你。', pinyin: 'Nǐ hǎo, hěn gāoxìng rènshi nǐ.', meaning_vi: 'Xin chào, rất vui được làm quen với bạn.', source: 'preset' };
let presets = [];
let recordings = [];

let isRecording = false;
let recSeconds = 0;
let recTimer = null;
let animFrameId = null;
let mediaStream = null;
let mediaRecorder = null;
let audioCtx = null;
let analyser = null;
let recordedChunks = [];
let recordedBlob = null;
let recordedBlobUrl = null;
let recordedMime = 'audio/webm';
let speechRec = null;
let liveTranscript = '';
let selectedRating = 5;

function cleanupAudioResources() {
  if (recTimer) { clearInterval(recTimer); recTimer = null; }
  if (animFrameId) { cancelAnimationFrame(animFrameId); animFrameId = null; }
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    try { mediaRecorder.stop(); } catch (_) {}
  }
  if (mediaStream) {
    mediaStream.getTracks().forEach((t) => t.stop());
    mediaStream = null;
  }
  if (audioCtx) {
    try { audioCtx.close(); } catch (_) {}
    audioCtx = null;
  }
  if (speechRec) {
    try { speechRec.stop(); } catch (_) {}
    speechRec = null;
  }
  isRecording = false;
}

function drawWaveformLoop(canvas) {
  if (!canvas || !analyser) return;
  const ctx = canvas.getContext('2d');
  const bufferLen = analyser.fftSize;
  const data = new Uint8Array(bufferLen);

  const draw = () => {
    if (!isRecording) return;
    animFrameId = requestAnimationFrame(draw);
    analyser.getByteTimeDomainData(data);

    ctx.fillStyle = '#1B2026';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#E66A5A';
    ctx.beginPath();

    const sliceWidth = canvas.width / bufferLen;
    let x = 0;
    for (let i = 0; i < bufferLen; i++) {
      const v = data[i] / 128.0;
      const y = (v * canvas.height) / 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      x += sliceWidth;
    }
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
  };
  draw();
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function renderPronunciation(root) {
  const [vocabRes, dicRes, recRes] = await Promise.all([
    api('/api/vocab'),
    api('/api/dictation/sentences?hsk_level=1'),
    api('/api/recordings'),
  ]);

  presets = [
    ...(vocabRes.items || []).slice(0, 12).map((v) => ({
      hanzi: v.hanzi,
      pinyin: v.pinyin,
      meaning_vi: v.meaning_vi,
      source: 'vocab',
    })),
    ...(dicRes.sentences || []).slice(0, 10).map((d) => ({
      hanzi: d.hanzi,
      pinyin: d.pinyin,
      meaning_vi: d.meaning_vi,
      source: 'dictation',
    })),
  ];
  recordings = recRes.recordings || [];

  renderUI(root);

  return () => {
    cleanupAudioResources();
    if (recordedBlobUrl) {
      URL.revokeObjectURL(recordedBlobUrl);
      recordedBlobUrl = null;
    }
  };
}

function renderUI(root) {
  const matchInfo = liveTranscript ? diffChinese(liveTranscript, targetItem.hanzi) : null;

  root.innerHTML = `
    <div class="grid grid-2 mb-3">
      <div class="card">
        <div class="card-title">🎯 Mẫu câu luyện phát âm</div>
        <div class="mb-3">
          <label class="label">Chọn nhanh từ vựng đã học / câu HSK</label>
          <select class="select" id="pr-preset-sel">
            <option value="">-- Chọn mẫu từ kho --</option>
            ${presets.map((p, i) => `<option value="${i}">${escapeHtml(p.hanzi)} (${escapeHtml(p.meaning_vi)})</option>`).join('')}
          </select>
        </div>

        <div class="grid grid-2 mb-3">
          <div>
            <label class="label">Hoặc nhập chữ Hán tùy ý</label>
            <input class="input zh" id="pr-hanzi-inp" value="${escapeHtml(targetItem.hanzi)}" />
          </div>
          <div>
            <label class="label">Pinyin tham khảo</label>
            <input class="input" id="pr-pinyin-inp" value="${escapeHtml(targetItem.pinyin)}" />
          </div>
        </div>

        <div style="background:var(--surface-soft);padding:18px;border-radius:14px;text-align:center">
          <div class="zh" style="font-size:34px;font-weight:700">${escapeHtml(targetItem.hanzi)}</div>
          <div style="color:var(--primary);font-weight:600;margin-top:4px">${escapeHtml(targetItem.pinyin)}</div>
          <div class="text-sm text-muted mt-2">${escapeHtml(targetItem.meaning_vi)}</div>
          <div class="flex gap-2 mt-3" style="justify-content:center">
            <button class="btn btn-outline" id="pr-listen-normal">🔊 Nghe giọng chuẩn</button>
            <button class="btn btn-outline" id="pr-listen-slow">🐢 Nghe chậm (0.65x)</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>🎙️ Phòng thu âm &amp; Sóng âm</span>
          <span class="badge ${isRecording ? 'badge-red' : 'badge-hsk'}">${isRecording ? `● Đang ghi ${recSeconds}s` : 'Sẵn sàng'}</span>
        </div>

        <canvas id="pr-waveform" class="waveform-canvas mb-3" width="520" height="92"></canvas>

        <div class="flex gap-2 mb-3" style="justify-content:center">
          <button class="btn ${isRecording ? 'btn-danger' : 'btn-primary'} btn-lg" id="pr-rec-toggle">
            ${isRecording ? '⏹ Dừng thu âm' : '🎙️ Bắt đầu thu âm'}
          </button>
          ${recordedBlobUrl ? `<button class="btn btn-outline" id="pr-ab-compare">🔁 Nghe Mẫu → Bản Thu</button>` : ''}
        </div>

        ${recordedBlobUrl ? `
          <div style="border:1px solid var(--border);border-radius:12px;padding:12px">
            <div class="label">Nghe lại bản thu của bạn (${recSeconds}s)</div>
            <audio id="pr-audio-player" controls src="${recordedBlobUrl}" class="w-full"></audio>

            ${liveTranscript ? `
              <div class="mt-2 text-sm">
                Nhận diện giọng nói: <strong class="zh">${escapeHtml(liveTranscript)}</strong>
                ${matchInfo ? `<span class="badge ${matchInfo.accuracy >= 75 ? 'badge-mastered' : 'badge-learning'}">Khớp ${matchInfo.accuracy}%</span>` : ''}
              </div>
            ` : ''}

            <div class="grid grid-2 mt-3">
              <div>
                <label class="label">Tự chấm điểm phát âm</label>
                <div class="pill-group">
                  ${[1, 2, 3, 4, 5].map((star) => `
                    <button type="button" class="pill pr-star ${selectedRating === star ? 'active' : ''}" data-s="${star}">${star} ★</button>
                  `).join('')}
                </div>
              </div>
              <div>
                <label class="label">Ghi chú thanh điệu</label>
                <input class="input" id="pr-notes" placeholder="VD: Cần bật hơi âm zh/ch..." />
              </div>
            </div>
            <button class="btn btn-jade w-full mt-3" id="pr-save-btn">💾 Lưu bản thu vào thư viện</button>
          </div>
        ` : '<div class="text-sm text-muted" style="text-align:center">Nhấn "Bắt đầu thu âm" và đọc rõ câu tiếng Trung ở bên trái.</div>'}
      </div>
    </div>

    <div class="card">
      <div class="card-title">🗂️ Thư viện bản thu đã lưu (${recordings.length})</div>
      ${recordings.length === 0 ? '<p class="text-sm text-muted">Chưa có bản thu âm nào được lưu.</p>' : `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Nội dung</th><th>Đánh giá &amp; Ghi chú</th><th>Phát lại</th><th>Ngày thu</th><th></th></tr>
            </thead>
            <tbody>
              ${recordings.map((r) => `
                <tr>
                  <td>
                    <div class="zh" style="font-size:17px;font-weight:700">${escapeHtml(r.hanzi)}</div>
                    <div class="text-xs text-muted">${escapeHtml(r.pinyin)} ${r.transcript ? `· Nhận diện: ${escapeHtml(r.transcript)}` : ''}</div>
                  </td>
                  <td>
                    <div>${'★'.repeat(r.rating || 0)}${'☆'.repeat(Math.max(0, 5 - (r.rating || 0)))}</div>
                    <div class="text-xs text-muted">${escapeHtml(r.notes)}</div>
                  </td>
                  <td><audio controls preload="none" src="/api/recordings/${r.id}/audio" style="height:34px;max-width:240px"></audio></td>
                  <td class="text-xs text-muted">${new Date(r.created_at).toLocaleString('vi-VN')}</td>
                  <td><button class="btn-mini pr-del-rec" data-id="${r.id}" title="Xóa bản thu">🗑️</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;

  root.querySelector('#pr-preset-sel').onchange = (e) => {
    const idx = e.target.value;
    if (idx === '') return;
    targetItem = { ...presets[Number(idx)] };
    liveTranscript = '';
    renderUI(root);
  };

  root.querySelector('#pr-hanzi-inp').oninput = (e) => {
    targetItem.hanzi = e.target.value;
    targetItem.source = 'custom';
  };
  root.querySelector('#pr-pinyin-inp').oninput = (e) => {
    targetItem.pinyin = e.target.value;
  };

  root.querySelector('#pr-listen-normal').onclick = () => tts.speak(targetItem.hanzi);
  root.querySelector('#pr-listen-slow').onclick = () => tts.speak(targetItem.hanzi, 0.65);

  const abBtn = root.querySelector('#pr-ab-compare');
  if (abBtn) {
    abBtn.onclick = () => {
      tts.speak(targetItem.hanzi);
      const player = root.querySelector('#pr-audio-player');
      setTimeout(() => {
        if (player) player.play().catch(() => {});
      }, 1700);
    };
  }

  root.querySelectorAll('.pr-star').forEach((b) => {
    b.onclick = () => {
      selectedRating = Number(b.dataset.s);
      renderUI(root);
    };
  });

  root.querySelector('#pr-rec-toggle').onclick = async () => {
    if (isRecording) {
      cleanupAudioResources();
      return;
    }

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordedChunks = [];
      liveTranscript = '';
      recSeconds = 0;

      const mimeCandidate = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';
      mediaRecorder = new MediaRecorder(mediaStream, { mimeType: mimeCandidate });
      recordedMime = mediaRecorder.mimeType || 'audio/webm';

      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordedChunks.push(ev.data);
      };

      mediaRecorder.onstop = () => {
        recordedBlob = new Blob(recordedChunks, { type: recordedMime });
        if (recordedBlobUrl) URL.revokeObjectURL(recordedBlobUrl);
        recordedBlobUrl = URL.createObjectURL(recordedBlob);
        cleanupAudioResources();
        renderUI(root);
      };

      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const srcNode = audioCtx.createMediaStreamSource(mediaStream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      srcNode.connect(analyser);

      // Tùy chọn SpeechRecognition zh-CN nếu trình duyệt hỗ trợ
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        try {
          speechRec = new SR();
          speechRec.lang = 'zh-CN';
          speechRec.interimResults = false;
          speechRec.onresult = (ev) => {
            liveTranscript = ev.results?.[0]?.[0]?.transcript || '';
          };
          speechRec.onerror = () => {};
          speechRec.start();
        } catch (_) {}
      }

      mediaRecorder.start();
      isRecording = true;
      renderUI(root);

      const canvas = root.querySelector('#pr-waveform');
      drawWaveformLoop(canvas);

      recTimer = setInterval(() => {
        recSeconds += 1;
        const badge = root.querySelector('.card-title .badge');
        if (badge) badge.textContent = `● Đang ghi ${recSeconds}s`;
      }, 1000);
    } catch (err) {
      cleanupAudioResources();
      toast('Không thể mở micro: ' + err.message, 'error');
    }
  };

  const saveBtn = root.querySelector('#pr-save-btn');
  if (saveBtn) {
    saveBtn.onclick = async () => {
      if (!recordedBlob) return;
      saveBtn.disabled = true;
      try {
        const b64 = await blobToBase64(recordedBlob);
        const notes = root.querySelector('#pr-notes')?.value || '';
        const res = await api('/api/recordings', {
          method: 'POST',
          body: {
            hanzi: targetItem.hanzi,
            pinyin: targetItem.pinyin,
            meaning_vi: targetItem.meaning_vi,
            source: targetItem.source || 'studio',
            audio_base64: b64,
            mime_type: recordedMime,
            duration_sec: recSeconds,
            transcript: liveTranscript,
            rating: selectedRating,
            notes,
          },
        });
        recordings.unshift(res.recording);
        toast('Đã lưu bản thu âm thành công!', 'success');
        renderUI(root);
      } finally {
        saveBtn.disabled = false;
      }
    };
  }

  root.querySelectorAll('.pr-del-rec').forEach((btn) => {
    btn.onclick = async () => {
      const id = Number(btn.dataset.id);
      await api(`/api/recordings/${id}`, { method: 'DELETE' });
      recordings = recordings.filter((r) => r.id !== id);
      toast('Đã xóa bản thu.');
      renderUI(root);
    };
  });
}
