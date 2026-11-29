import { api, BOOK_LEVELS, bookLabel, escapeHtml, toast, tts } from '../app.js';

let subTab = 'learned';
let grammarHsk = 0;
let currGrammarHsk = 1;
let quizState = null;

export async function renderGrammar(root) {
  root.innerHTML = `
    <div class="tabs">
      <button class="tab-btn ${subTab === 'learned' ? 'active' : ''}" data-tab="learned">📘 Ngữ pháp đã học</button>
      <button class="tab-btn ${subTab === 'push' ? 'active' : ''}" data-tab="push">➕ Đẩy giáo trình &amp; Tự thêm</button>
      <button class="tab-btn ${subTab === 'quiz' ? 'active' : ''}" data-tab="quiz">✍️ Tự tạo bài tập ngữ pháp</button>
    </div>
    <div id="grammar-body"></div>
  `;

  root.querySelectorAll('.tab-btn').forEach((b) => {
    b.onclick = () => {
      subTab = b.dataset.tab;
      renderGrammar(root);
    };
  });

  const body = root.querySelector('#grammar-body');
  if (subTab === 'learned') await renderLearnedGrammar(body);
  else if (subTab === 'push') await renderPushGrammar(body);
  else await renderGrammarQuizTab(body);
}

async function renderLearnedGrammar(container) {
  const { items } = await api(`/api/grammar?hsk=${grammarHsk}`);

  container.innerHTML = `
    <div class="card mb-3">
      <div class="flex-between">
        <div class="pill-group">
          <button class="pill ${grammarHsk === 0 ? 'active' : ''}" data-h="0">Tất cả (${items.length})</button>
          ${BOOK_LEVELS.map((b) => `<button class="pill ${grammarHsk === b.level ? 'active' : ''}" data-h="${b.level}">${b.label}</button>`).join('')}
        </div>
        <button class="btn btn-primary btn-sm" id="g-quick-quiz">✍️ Tạo bài tập ngay</button>
      </div>
    </div>

    <div class="grid grid-2">
      ${items.length === 0 ? '<div class="card">Chưa có cấu trúc ngữ pháp nào ở cấp độ này.</div>' : items.map((g) => `
        <div class="card">
          <div class="flex-between">
            <span class="badge badge-hsk">${escapeHtml(bookLabel(g.hsk_level))} · Bài ${g.lesson}</span>
            <div class="flex gap-2">
              <span class="badge ${g.mastery_score >= 70 ? 'badge-mastered' : 'badge-learning'}">Thành thạo: ${g.mastery_score}%</span>
              <button class="btn-mini g-del" data-id="${g.id}" title="Xóa">🗑️</button>
            </div>
          </div>
          <div class="zh" style="font-size:20px;font-weight:700;color:var(--primary);margin:8px 0 2px">${escapeHtml(g.pattern)}</div>
          <div style="font-weight:700;margin-bottom:6px">${escapeHtml(g.title)}</div>
          <p class="text-sm text-muted" style="margin:0 0 8px">${escapeHtml(g.explanation_vi)}</p>
          ${g.usage_note ? `<div class="text-xs" style="background:var(--amber-soft);padding:6px 10px;border-radius:8px;margin-bottom:8px">⚠️ ${escapeHtml(g.usage_note)}</div>` : ''}
          ${(g.examples || []).map((ex) => `
            <div style="background:var(--surface-soft);padding:8px 10px;border-radius:8px;margin-top:6px">
              <div class="flex-between">
                <span class="zh" style="font-size:15px;font-weight:600">${escapeHtml(ex.zh)}</span>
                <button class="btn-mini g-speak" data-zh="${escapeHtml(ex.zh)}">🔊</button>
              </div>
              <div class="text-xs text-muted">${escapeHtml(ex.pinyin)}</div>
              <div class="text-xs">${escapeHtml(ex.vi)}</div>
            </div>
          `).join('')}
        </div>
      `).join('')}
    </div>
  `;

  container.querySelectorAll('.pill').forEach((p) => {
    p.onclick = () => {
      grammarHsk = Number(p.dataset.h);
      renderLearnedGrammar(container);
    };
  });
  container.querySelector('#g-quick-quiz').onclick = () => {
    subTab = 'quiz';
    renderGrammar(container.parentElement);
  };
  container.querySelectorAll('.g-speak').forEach((b) => {
    b.onclick = () => tts.speak(b.dataset.zh);
  });
  container.querySelectorAll('.g-del').forEach((b) => {
    b.onclick = async () => {
      await api(`/api/grammar/${b.dataset.id}`, { method: 'DELETE' });
      toast('Đã xóa cấu trúc ngữ pháp.');
      renderLearnedGrammar(container);
    };
  });
}

async function renderPushGrammar(container) {
  const { items } = await api(`/api/curriculum/grammar?hsk=${currGrammarHsk}`);

  container.innerHTML = `
    <div class="grid grid-2 mb-3">
      <div class="card">
        <div class="card-title">
          <span>📖 Giáo trình ngữ pháp HSK 1–4B</span>
          <button class="btn btn-jade btn-sm" id="gp-push-level">⚡ Đẩy toàn bộ ${escapeHtml(bookLabel(currGrammarHsk))}</button>
        </div>
        <div class="pill-group mb-3">
          ${BOOK_LEVELS.map((b) => `<button class="pill ${currGrammarHsk === b.level ? 'active' : ''}" data-lvl="${b.level}">${b.label}</button>`).join('')}
        </div>
        <div class="grid" style="gap:10px;max-height:520px;overflow-y:auto">
          ${items.map((g) => `
            <div style="border:1px solid var(--border);border-radius:10px;padding:12px">
              <div class="flex-between">
                <strong class="zh" style="color:var(--primary)">${escapeHtml(g.pattern)}</strong>
                <button class="btn ${g.is_learned ? 'btn-outline' : 'btn-primary'} btn-sm gp-one" data-id="${g.id}" ${g.is_learned ? 'disabled' : ''}>
                  ${g.is_learned ? '✓ Đã đẩy' : '＋ Đẩy vào kho'}
                </button>
              </div>
              <div class="text-sm" style="font-weight:600">${escapeHtml(g.title)}</div>
              <div class="text-xs text-muted mt-2">${escapeHtml(g.explanation_vi)}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-title">✏️ Tự đẩy cấu trúc ngữ pháp mới</div>
        <form id="g-custom-form" class="grid" style="gap:10px">
          <div class="grid grid-2">
            <div>
              <label class="label">Công thức mẫu câu *</label>
              <input class="input zh" name="pattern" required placeholder="比如：不仅……，而且……" />
            </div>
            <div>
              <label class="label">Tên / Ý nghĩa ngắn *</label>
              <input class="input" name="title" required placeholder="Không những... mà còn..." />
            </div>
          </div>
          <div class="grid grid-2">
            <div>
              <label class="label">Cấp độ HSK</label>
              <select class="select" name="hsk_level">
                ${BOOK_LEVELS.map((b) => `<option value="${b.level}">${b.label}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="label">Bài số</label>
              <input class="input" type="number" name="lesson" value="1" min="1" />
            </div>
          </div>
          <div>
            <label class="label">Giải thích cách dùng</label>
            <textarea class="textarea" name="explanation_vi" style="min-height:70px" placeholder="Giải thích cấu trúc và lưu ý khi đặt câu..."></textarea>
          </div>
          <div>
            <label class="label">Câu ví dụ tiếng Trung *</label>
            <input class="input zh" name="example_zh" required placeholder="他不仅聪明，而且很努力。" />
          </div>
          <div class="grid grid-2">
            <div>
              <label class="label">Từ khóa để tạo bài điền khuyết</label>
              <input class="input zh" name="blank_target" placeholder="不仅" />
            </div>
            <div>
              <label class="label">Dịch nghĩa ví dụ</label>
              <input class="input" name="example_vi" placeholder="Anh ấy không chỉ thông minh mà còn rất chăm chỉ." />
            </div>
          </div>
          <button type="submit" class="btn btn-primary mt-2">＋ Đẩy ngữ pháp vào kho học</button>
        </form>
      </div>
    </div>
  `;

  container.querySelectorAll('.pill').forEach((p) => {
    p.onclick = () => {
      currGrammarHsk = Number(p.dataset.lvl);
      renderPushGrammar(container);
    };
  });

  container.querySelector('#gp-push-level').onclick = async () => {
    const res = await api('/api/grammar/push-curriculum', { method: 'POST', body: { hsk_level: currGrammarHsk } });
    toast(`Đã đẩy ${res.added} cấu trúc ngữ pháp ${bookLabel(currGrammarHsk)}!`, 'success');
    renderPushGrammar(container);
  };

  container.querySelectorAll('.gp-one').forEach((btn) => {
    btn.onclick = async () => {
      const res = await api('/api/grammar/push-curriculum', { method: 'POST', body: { ids: [Number(btn.dataset.id)] } });
      toast(`Đã thêm ${res.added} cấu trúc ngữ pháp!`, 'success');
      renderPushGrammar(container);
    };
  });

  container.querySelector('#g-custom-form').onsubmit = async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    await api('/api/grammar', { method: 'POST', body: payload });
    toast('Đã đẩy cấu trúc ngữ pháp mới vào kho học!', 'success');
    e.target.reset();
  };
}

async function renderGrammarQuizTab(container) {
  const [{ items: learned }, { history }] = await Promise.all([
    api('/api/grammar'),
    api('/api/grammar/history'),
  ]);

  if (!quizState) {
    container.innerHTML = `
      <div class="grid grid-2">
        <div class="card">
          <div class="card-title">⚙️ Cấu hình tự tạo bài tập từ ngữ pháp đã học</div>
          <form id="gq-config-form" class="grid" style="gap:12px">
            <div class="grid grid-2">
              <div>
                <label class="label">Chọn trình độ đã học</label>
                <select class="select" name="hsk_level">
                  <option value="0">Tất cả ngữ pháp đã học (${learned.length} mẫu)</option>
                  ${BOOK_LEVELS.map((b) => `<option value="${b.level}">Chỉ ${b.label}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="label">Số câu hỏi</label>
                <select class="select" name="count">
                  <option value="5">5 câu</option>
                  <option value="8" selected>8 câu</option>
                  <option value="12">12 câu</option>
                </select>
              </div>
            </div>
            <div>
              <label class="label">Dạng bài tập muốn trộn</label>
              <div class="flex gap-3" style="flex-wrap:wrap">
                <label><input type="checkbox" name="types" value="fill_blank" checked /> Điền khuyết</label>
                <label><input type="checkbox" name="types" value="scramble" checked /> Sắp xếp câu</label>
                <label><input type="checkbox" name="types" value="choice_usage" checked /> Trắc nghiệm ngữ cảnh</label>
                <label><input type="checkbox" name="types" value="translate" checked /> Dịch Việt → Trung</label>
              </div>
            </div>
            <button type="submit" class="btn btn-primary btn-lg">🧩 Tạo bài tập ngay</button>
          </form>
        </div>

        <div class="card">
          <div class="card-title">📊 Lịch sử làm bài gần đây</div>
          ${history.length === 0 ? '<p class="text-sm text-muted">Chưa có lịch sử làm bài tập ngữ pháp.</p>' : `
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Kết quả</th><th>Bộ lọc</th><th>Ngày làm</th></tr></thead>
                <tbody>
                  ${history.slice(0, 8).map((h) => `
                    <tr>
                      <td><strong>${h.correct_count}/${h.total_questions}</strong> (${Math.round((h.correct_count / Math.max(1, h.total_questions)) * 100)}%)</td>
                      <td>${h.hsk_filter === '0' || h.hsk_filter === 'all' ? 'Tất cả' : escapeHtml(bookLabel(h.hsk_filter))}</td>
                      <td class="text-xs text-muted">${new Date(h.created_at).toLocaleString('vi-VN')}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>
    `;

    container.querySelector('#gq-config-form').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const types = fd.getAll('types');
      if (types.length === 0) return toast('Chọn ít nhất 1 dạng bài tập.', 'error');
      const hsk_level = Number(fd.get('hsk_level'));
      const count = Number(fd.get('count'));
      const res = await api('/api/grammar/generate-quiz', {
        method: 'POST',
        body: { hsk_level, count, types },
      });
      quizState = {
        hsk_level,
        questions: res.questions,
        answers: new Map(),
        scrambleSelected: new Map(),
        result: null,
      };
      renderGrammarQuizTab(container);
    };
    return;
  }

  // Hiển thị kết quả sau khi nộp bài
  if (quizState.result) {
    const r = quizState.result;
    container.innerHTML = `
      <div class="card mb-3" style="text-align:center">
        <h2 style="margin:0 0 6px">Kết quả bài tập: ${r.correct_count} / ${r.total_questions} câu đúng (${r.accuracy}%)</h2>
        <p class="text-muted">Điểm thành thạo của các cấu trúc ngữ pháp vừa luyện đã được cập nhật.</p>
        <div class="flex gap-2" style="justify-content:center">
          <button class="btn btn-primary" id="gq-new">Tạo bộ đề mới</button>
        </div>
      </div>

      <div class="grid" style="gap:12px">
        ${r.details.map((d, i) => `
          <div class="card" style="border-left:5px solid ${d.is_correct ? 'var(--jade)' : 'var(--primary)'}">
            <div class="flex-between">
              <strong>Câu ${i + 1} · ${escapeHtml(d.pattern)}</strong>
              <span class="badge ${d.is_correct ? 'badge-mastered' : 'badge-red'}">${d.is_correct ? '✓ Chính xác' : '✕ Chưa đúng'}</span>
            </div>
            <div class="mt-2 text-sm">Bạn trả lời: <strong class="zh">${escapeHtml(d.user_answer || '(Bỏ trống)')}</strong></div>
            <div class="mt-2 text-sm">Đáp án chuẩn: <strong class="zh" style="color:var(--jade)">${escapeHtml(d.full_zh)}</strong> <button class="btn-mini gq-speak" data-zh="${escapeHtml(d.full_zh)}">🔊</button></div>
            ${d.pinyin ? `<div class="text-xs text-muted">${escapeHtml(d.pinyin)}</div>` : ''}
            <div class="text-xs text-muted mt-2">${escapeHtml(d.explanation_vi)}</div>
          </div>
        `).join('')}
      </div>
    `;
    container.querySelector('#gq-new').onclick = () => {
      quizState = null;
      renderGrammarQuizTab(container);
    };
    container.querySelectorAll('.gq-speak').forEach((b) => {
      b.onclick = () => tts.speak(b.dataset.zh);
    });
    return;
  }

  // Render bài tập đang làm
  container.innerHTML = `
    <div class="flex-between mb-3">
      <strong>Bài tập tự tạo (${quizState.questions.length} câu)</strong>
      <button class="btn btn-outline btn-sm" id="gq-abort">← Đổi cấu hình</button>
    </div>

    <div class="grid" style="gap:14px">
      ${quizState.questions.map((q, idx) => {
        if (q.type === 'fill_blank') {
          const picked = quizState.answers.get(q.id) || '';
          return `
            <div class="card">
              <div class="flex-between mb-2">
                <span class="badge badge-hsk">Câu ${idx + 1} · ${escapeHtml(q.type_label)} · ${escapeHtml(bookLabel(q.hsk_level))}</span>
                <span class="text-xs text-muted">${escapeHtml(q.pattern)}</span>
              </div>
              <div class="zh" style="font-size:20px;font-weight:700;margin-bottom:6px">${escapeHtml(q.prompt_zh)}</div>
              <div class="text-sm text-muted mb-3">Gợi ý nghĩa: ${escapeHtml(q.hint_vi)}</div>
              <div class="pill-group">
                ${q.choices.map((ch) => `
                  <button type="button" class="pill gq-choice ${picked === ch ? 'active' : ''}" data-qid="${q.id}" data-val="${escapeHtml(ch)}">
                    <span class="zh">${escapeHtml(ch)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `;
        }

        if (q.type === 'scramble') {
          const pickedIndices = quizState.scrambleSelected.get(q.id) || [];
          const chosenTokens = pickedIndices.map((ti) => ({ ti, text: q.tokens[ti] }));
          return `
            <div class="card">
              <div class="flex-between mb-2">
                <span class="badge badge-hsk">Câu ${idx + 1} · ${escapeHtml(q.type_label)} · ${escapeHtml(bookLabel(q.hsk_level))}</span>
                <span class="text-xs text-muted">${escapeHtml(q.pattern)}</span>
              </div>
              <div class="text-sm mb-2">Nghĩa tiếng Việt: <strong>${escapeHtml(q.prompt_vi)}</strong></div>
              <div class="label">Câu của bạn (click thẻ để bỏ chọn):</div>
              <div class="scramble-zone mb-3" data-qid="${q.id}">
                ${chosenTokens.length === 0 ? '<span class="text-xs text-muted">Click các mảnh từ bên dưới theo đúng thứ tự...</span>' : chosenTokens.map((ct, pos) => `
                  <span class="token-chip gq-unpick" data-qid="${q.id}" data-pos="${pos}">${escapeHtml(ct.text)}</span>
                `).join('')}
              </div>
              <div class="flex gap-2" style="flex-wrap:wrap">
                ${q.tokens.map((tk, ti) => {
                  const used = pickedIndices.includes(ti);
                  return `<button type="button" class="token-chip gq-pick ${used ? 'hidden' : ''}" data-qid="${q.id}" data-ti="${ti}">${escapeHtml(tk)}</button>`;
                }).join('')}
              </div>
            </div>
          `;
        }

        if (q.type === 'choice_usage') {
          const picked = quizState.answers.get(q.id) || '';
          return `
            <div class="card">
              <div class="flex-between mb-2">
                <span class="badge badge-hsk">Câu ${idx + 1} · ${escapeHtml(q.type_label)} · ${escapeHtml(bookLabel(q.hsk_level))}</span>
              </div>
              <div class="text-sm mb-3"><strong>${escapeHtml(q.prompt_vi)}</strong></div>
              <div class="grid" style="gap:8px">
                ${q.choices.map((ch) => `
                  <button type="button" class="btn ${picked === ch ? 'btn-primary' : 'btn-outline'} gq-choice" style="justify-content:flex-start;text-align:left" data-qid="${q.id}" data-val="${escapeHtml(ch)}">
                    <span class="zh" style="font-size:16px">${escapeHtml(ch)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `;
        }

        // translate
        const val = quizState.answers.get(q.id) || '';
        return `
          <div class="card">
            <div class="flex-between mb-2">
              <span class="badge badge-hsk">Câu ${idx + 1} · ${escapeHtml(q.type_label)} · ${escapeHtml(bookLabel(q.hsk_level))}</span>
              <span class="badge badge-learning">Dùng cấu trúc: ${escapeHtml(q.hint_pattern)}</span>
            </div>
            <div class="text-sm mb-2">Dịch sang tiếng Trung: <strong>${escapeHtml(q.prompt_vi)}</strong></div>
            <input class="input zh gq-translate" data-qid="${q.id}" value="${escapeHtml(val)}" placeholder="Nhập câu tiếng Trung của bạn..." />
          </div>
        `;
      }).join('')}
    </div>

    <div style="margin-top:18px;text-align:right">
      <button class="btn btn-primary btn-lg" id="gq-submit">✅ Nộp bài &amp; Chấm điểm</button>
    </div>
  `;

  container.querySelector('#gq-abort').onclick = () => {
    quizState = null;
    renderGrammarQuizTab(container);
  };

  container.querySelectorAll('.gq-choice').forEach((b) => {
    b.onclick = () => {
      quizState.answers.set(b.dataset.qid, b.dataset.val);
      renderGrammarQuizTab(container);
    };
  });

  container.querySelectorAll('.gq-pick').forEach((b) => {
    b.onclick = () => {
      const qid = b.dataset.qid;
      const ti = Number(b.dataset.ti);
      const arr = quizState.scrambleSelected.get(qid) || [];
      arr.push(ti);
      quizState.scrambleSelected.set(qid, arr);
      const q = quizState.questions.find((x) => x.id === qid);
      quizState.answers.set(qid, arr.map((i) => q.tokens[i]).join(''));
      renderGrammarQuizTab(container);
    };
  });

  container.querySelectorAll('.gq-unpick').forEach((b) => {
    b.onclick = () => {
      const qid = b.dataset.qid;
      const pos = Number(b.dataset.pos);
      const arr = quizState.scrambleSelected.get(qid) || [];
      arr.splice(pos, 1);
      quizState.scrambleSelected.set(qid, arr);
      const q = quizState.questions.find((x) => x.id === qid);
      quizState.answers.set(qid, arr.map((i) => q.tokens[i]).join(''));
      renderGrammarQuizTab(container);
    };
  });

  container.querySelectorAll('.gq-translate').forEach((inp) => {
    inp.oninput = () => {
      quizState.answers.set(inp.dataset.qid, inp.value);
    };
  });

  container.querySelector('#gq-submit').onclick = async () => {
    const payloadAnswers = quizState.questions.map((q) => ({
      ...q,
      user_answer: quizState.answers.get(q.id) || '',
    }));
    quizState.result = await api('/api/grammar/submit-quiz', {
      method: 'POST',
      body: { answers: payloadAnswers, hsk_filter: String(quizState.hsk_level) },
    });
    renderGrammarQuizTab(container);
  };
}
