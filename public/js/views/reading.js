import { api, BOOK_LEVELS, escapeHtml, toast, tts } from '../app.js';

let readingsList = [];
let activeReading = null;
let showPinyin = false;
let showTranslation = false;
let selectedTokenInfo = null;
let quizAnswers = {};
let quizGraded = false;

export async function renderReading(root) {
  const { readings } = await api('/api/readings');
  readingsList = readings || [];
  if (!activeReading || !readingsList.some((r) => r.id === activeReading.id)) {
    activeReading = readingsList[0] || null;
  }
  renderUI(root);
}

function highlightPassageHtml(contentZh, usedVocab) {
  const words = [...(usedVocab || [])]
    .filter((w) => w.hanzi)
    .sort((a, b) => b.hanzi.length - a.hanzi.length);
  const wordMap = new Map(words.map((w) => [w.hanzi, w]));

  const paragraphs = String(contentZh || '').split(/\n\s*\n/).filter(Boolean);
  return paragraphs.map((para) => {
    const chars = Array.from(para);
    let html = '';
    let i = 0;
    while (i < chars.length) {
      let matched = null;
      for (const w of words) {
        const wChars = Array.from(w.hanzi);
        if (i + wChars.length <= chars.length) {
          const slice = chars.slice(i, i + wChars.length).join('');
          if (slice === w.hanzi) {
            matched = w;
            break;
          }
        }
      }
      if (matched) {
        html += `<span class="zh-token zh-token-learned rd-word" data-hanzi="${escapeHtml(matched.hanzi)}">${escapeHtml(matched.hanzi)}</span>`;
        i += Array.from(matched.hanzi).length;
      } else {
        html += escapeHtml(chars[i]);
        i += 1;
      }
    }
    return `<p class="zh-reader-para">${html}</p>`;
  }).join('');
}

function renderUI(root) {
  let usedVocab = [];
  let usedGrammar = [];
  let questions = [];
  if (activeReading) {
    try { usedVocab = JSON.parse(activeReading.used_vocab_json || '[]'); } catch (_) {}
    try { usedGrammar = JSON.parse(activeReading.used_grammar_json || '[]'); } catch (_) {}
    try { questions = JSON.parse(activeReading.questions_json || '[]'); } catch (_) {}
  }

  root.innerHTML = `
    <div class="card mb-3">
      <div class="card-title">🪄 Tự tạo bài đọc mới từ từ vựng &amp; ngữ pháp bạn đã học</div>
      <form id="rd-gen-form" class="flex-between gap-2" style="flex-wrap:wrap">
        <div class="flex gap-2" style="flex-wrap:wrap;flex:1">
          <select class="select" name="topic" style="max-width:190px">
            <option value="daily">Đời sống hằng ngày</option>
            <option value="study_work">Học tập &amp; Công việc</option>
            <option value="travel_food">Du lịch &amp; Ẩm thực</option>
            <option value="culture">Văn hóa &amp; Công nghệ</option>
          </select>
          <select class="select" name="hsk_level" style="max-width:150px">
            <option value="0">Trộn mọi HSK</option>
            ${BOOK_LEVELS.map((b) => `<option value="${b.level}">Ưu tiên ${b.label}</option>`).join('')}
          </select>
          <select class="select" name="length_mode" style="max-width:155px">
            <option value="short">Ngắn (~150 chữ)</option>
            <option value="medium" selected>Trung bình (~250 chữ)</option>
            <option value="long">Dài (~400 chữ)</option>
          </select>
          <label class="text-sm flex gap-2"><input type="checkbox" name="focus_due" checked /> Ưu tiên từ sắp đến hạn SRS</label>
          <label class="text-sm flex gap-2" title="Dùng OpenAI API nếu đã cấu hình trong Cài đặt"><input type="checkbox" name="use_ai" /> Dùng AI API (nếu có key)</label>
        </div>
        <button type="submit" class="btn btn-primary" id="rd-gen-btn">✨ Tạo bài đọc</button>
      </form>
    </div>

    <div class="grid" style="grid-template-columns:280px 1fr;gap:16px;align-items:start">
      <div class="card" style="max-height:680px;overflow-y:auto">
        <div class="card-title">📚 Bài đọc đã tạo (${readingsList.length})</div>
        ${readingsList.length === 0 ? '<p class="text-sm text-muted">Chưa có bài đọc nào. Hãy nhấn "Tạo bài đọc".</p>' : readingsList.map((r) => `
          <div class="rd-hist-item" data-id="${r.id}" style="padding:10px;border-radius:10px;cursor:pointer;margin-bottom:8px;border:1px solid ${activeReading?.id === r.id ? 'var(--primary)' : 'var(--border)'};background:${activeReading?.id === r.id ? 'var(--primary-soft)' : 'var(--surface)'}">
            <div class="zh" style="font-weight:700;font-size:14px">${escapeHtml(r.title)}</div>
            <div class="flex-between text-xs text-muted mt-2">
              <span>${r.completed ? '✓ Đã đọc' : 'Chưa xong'}</span>
              <span>${new Date(r.created_at).toLocaleDateString('vi-VN')}</span>
            </div>
          </div>
        `).join('')}
      </div>

      <div>
        ${!activeReading ? '<div class="card"><p class="text-muted">Chọn hoặc tạo một bài đọc mới để bắt đầu luyện đọc.</p></div>' : `
          <div class="card mb-3">
            <div class="flex-between mb-3">
              <div>
                <h2 class="zh" style="margin:0;font-size:22px">${escapeHtml(activeReading.title)}</h2>
                <div class="text-xs text-muted mt-2">Chế độ: ${escapeHtml(activeReading.length_mode)} · Từ vựng lồng ghép: ${usedVocab.length} · Ngữ pháp: ${usedGrammar.length}</div>
              </div>
              <div class="flex gap-2">
                <button class="btn btn-outline btn-sm" id="rd-speak-all">🔊 Đọc cả bài</button>
                <button class="btn btn-outline btn-sm" id="rd-stop-tts">⏹ Dừng đọc</button>
                <button class="btn btn-outline btn-sm" id="rd-toggle-py">${showPinyin ? 'Ẩn' : 'Hiện'} Pinyin</button>
                <button class="btn btn-outline btn-sm" id="rd-toggle-vi">${showTranslation ? 'Ẩn' : 'Hiện'} Dịch</button>
                <button class="btn btn-jade btn-sm" id="rd-mark-done">${activeReading.completed ? '✓ Đã hoàn thành' : 'Đánh dấu đã đọc'}</button>
              </div>
            </div>

            ${selectedTokenInfo ? `
              <div style="background:var(--jade-soft);border:1px solid var(--jade);padding:10px 14px;border-radius:10px;margin-bottom:14px" class="flex-between">
                <div>
                  <span class="zh" style="font-size:20px;font-weight:700">${escapeHtml(selectedTokenInfo.hanzi)}</span>
                  <span style="color:var(--primary);font-weight:600;margin-left:8px">${escapeHtml(selectedTokenInfo.pinyin)}</span>
                  <span style="margin-left:8px">— ${escapeHtml(selectedTokenInfo.meaning_vi)}</span>
                </div>
                <button class="btn btn-outline btn-sm" id="rd-speak-token">🔊 Nghe từ</button>
              </div>
            ` : '<div class="text-xs text-muted mb-2">Mẹo: Nhấn vào các từ gạch chân xanh lá để xem nhanh Pinyin &amp; nghĩa tiếng Việt.</div>'}

            <div>${highlightPassageHtml(activeReading.content_zh, usedVocab)}</div>

            ${showPinyin && activeReading.pinyin_text ? `
              <div style="background:var(--surface-soft);padding:14px;border-radius:10px;margin-top:12px">
                <div class="label">Phiên âm Pinyin</div>
                <div class="text-sm" style="white-space:pre-line">${escapeHtml(activeReading.pinyin_text)}</div>
              </div>
            ` : ''}

            ${showTranslation && activeReading.translation_vi ? `
              <div style="background:#FFFBEB;padding:14px;border-radius:10px;margin-top:12px;border:1px solid #FDE68A">
                <div class="label">Bản dịch tiếng Việt</div>
                <div class="text-sm" style="white-space:pre-line">${escapeHtml(activeReading.translation_vi)}</div>
              </div>
            ` : ''}

            <div class="mt-3" style="border-top:1px solid var(--border);padding-top:12px">
              <div class="label">Từ vựng &amp; Ngữ pháp đã lồng ghép trong bài</div>
              <div class="flex gap-2" style="flex-wrap:wrap">
                ${usedVocab.map((v) => `<span class="badge badge-mastered zh">${escapeHtml(v.hanzi)} (${escapeHtml(v.meaning_vi)})</span>`).join('')}
                ${usedGrammar.map((g) => `<span class="badge badge-hsk zh">🧩 ${escapeHtml(g.pattern)}</span>`).join('')}
              </div>
            </div>
          </div>

          ${questions.length > 0 ? `
            <div class="card">
              <div class="card-title">📝 Câu hỏi đọc hiểu (${questions.length} câu)</div>
              <div class="grid" style="gap:12px">
                ${questions.map((q, qi) => {
                  const chosen = quizAnswers[q.id];
                  return `
                    <div style="padding:12px;border:1px solid var(--border);border-radius:10px">
                      <div style="font-weight:600;margin-bottom:8px">Câu ${qi + 1}: ${escapeHtml(q.question)}</div>
                      <div class="pill-group">
                        ${(q.options || []).map((opt) => {
                          let cls = '';
                          if (quizGraded) {
                            if (opt === q.answer) cls = 'btn-jade';
                            else if (chosen === opt && opt !== q.answer) cls = 'btn-danger';
                          } else if (chosen === opt) {
                            cls = 'btn-primary';
                          }
                          return `<button type="button" class="btn btn-sm ${cls || 'btn-outline'} rd-q-opt" data-qid="${q.id}" data-opt="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`;
                        }).join('')}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
              <div style="margin-top:14px;text-align:right">
                <button class="btn btn-primary" id="rd-grade-quiz">✅ Kiểm tra câu trả lời</button>
              </div>
            </div>
          ` : ''}
        `}
      </div>
    </div>
  `;

  root.querySelector('#rd-gen-form').onsubmit = async (e) => {
    e.preventDefault();
    const btn = root.querySelector('#rd-gen-btn');
    btn.disabled = true;
    btn.textContent = 'Đang tạo...';
    try {
      const fd = new FormData(e.target);
      const res = await api('/api/readings/generate', {
        method: 'POST',
        body: {
          topic: fd.get('topic'),
          hsk_level: Number(fd.get('hsk_level')),
          length_mode: fd.get('length_mode'),
          focus_due: fd.get('focus_due') === 'on',
          use_ai: fd.get('use_ai') === 'on',
        },
      });
      activeReading = res.reading;
      readingsList.unshift(res.reading);
      quizAnswers = {};
      quizGraded = false;
      selectedTokenInfo = null;
      toast('Đã tạo bài đọc cá nhân hóa mới!', 'success');
      renderUI(root);
    } finally {
      btn.disabled = false;
    }
  };

  root.querySelectorAll('.rd-hist-item').forEach((el) => {
    el.onclick = () => {
      activeReading = readingsList.find((x) => x.id === Number(el.dataset.id)) || null;
      quizAnswers = {};
      quizGraded = false;
      selectedTokenInfo = null;
      renderUI(root);
    };
  });

  if (!activeReading) return;

  root.querySelector('#rd-speak-all').onclick = () => tts.speak(activeReading.content_zh);
  root.querySelector('#rd-stop-tts').onclick = () => tts.stop();
  root.querySelector('#rd-toggle-py').onclick = () => {
    showPinyin = !showPinyin;
    renderUI(root);
  };
  root.querySelector('#rd-toggle-vi').onclick = () => {
    showTranslation = !showTranslation;
    renderUI(root);
  };
  root.querySelector('#rd-mark-done').onclick = async () => {
    await api(`/api/readings/${activeReading.id}/complete`, { method: 'POST', body: {} });
    activeReading.completed = 1;
    toast('Đã đánh dấu hoàn thành bài đọc!', 'success');
    renderUI(root);
  };

  root.querySelectorAll('.rd-word').forEach((el) => {
    el.onclick = () => {
      const info = usedVocab.find((v) => v.hanzi === el.dataset.hanzi);
      if (info) {
        selectedTokenInfo = info;
        tts.speak(info.hanzi);
        renderUI(root);
      }
    };
  });

  const spTok = root.querySelector('#rd-speak-token');
  if (spTok && selectedTokenInfo) {
    spTok.onclick = () => tts.speak(selectedTokenInfo.hanzi);
  }

  root.querySelectorAll('.rd-q-opt').forEach((b) => {
    b.onclick = () => {
      if (quizGraded) return;
      quizAnswers[b.dataset.qid] = b.dataset.opt;
      renderUI(root);
    };
  });

  const gradeBtn = root.querySelector('#rd-grade-quiz');
  if (gradeBtn) {
    gradeBtn.onclick = () => {
      quizGraded = true;
      renderUI(root);
    };
  }
}
