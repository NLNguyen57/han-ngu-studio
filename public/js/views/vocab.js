import { api, BOOK_LEVELS, bookLabel, escapeHtml, formatPinyinHtml, toast, tts, openModal, closeModal, refreshDueBadge } from '../app.js';

let activeSubTab = 'mine';
let filterHsk = 0;
let filterStatus = 'all';
let searchKeyword = '';
let curriculumHsk = 1;

const STATUS_LABEL = {
  new: ['Mới', 'badge-new'],
  learning: ['Đang học', 'badge-learning'],
  review: ['Đang ôn', 'badge-review'],
  mastered: ['Thành thạo', 'badge-mastered'],
};

export async function renderVocab(root, params = {}) {
  if (params?.tab && ['mine', 'curriculum', 'auto'].includes(params.tab)) {
    activeSubTab = params.tab;
  }
  root.innerHTML = `
    <div class="tabs">
      <button class="tab-btn ${activeSubTab === 'mine' ? 'active' : ''}" data-tab="mine">📚 Kho từ của tôi</button>
      <button class="tab-btn ${activeSubTab === 'curriculum' ? 'active' : ''}" data-tab="curriculum">🚀 Đẩy nhanh từ giáo trình HSK 1–4B</button>
      <button class="tab-btn ${activeSubTab === 'auto' ? 'active' : ''}" data-tab="auto">⚡ Tự động đẩy &amp; Thư mục Auto-Import</button>
    </div>
    <div id="vocab-tab-body"></div>
  `;

  root.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.onclick = () => {
      activeSubTab = btn.dataset.tab;
      renderVocab(root);
    };
  });

  const body = root.querySelector('#vocab-tab-body');
  if (activeSubTab === 'mine') await renderMyVocabTab(body);
  else if (activeSubTab === 'curriculum') await renderCurriculumTab(body);
  else await renderAutoImportTab(body);
}

async function renderMyVocabTab(container) {
  const qs = new URLSearchParams();
  if (filterHsk > 0) qs.set('hsk', String(filterHsk));
  if (filterStatus !== 'all') qs.set('status', filterStatus);
  if (searchKeyword) qs.set('search', searchKeyword);

  const { items } = await api(`/api/vocab?${qs.toString()}`);

  container.innerHTML = `
    <div class="card mb-3">
      <div class="flex-between gap-2">
        <div class="flex gap-2" style="flex:1;min-width:240px">
          <input class="input" id="v-search" placeholder="Tìm chữ Hán, Pinyin hoặc nghĩa tiếng Việt..." value="${escapeHtml(searchKeyword)}" />
          <select class="select" id="v-hsk" style="max-width:130px">
            <option value="0" ${filterHsk === 0 ? 'selected' : ''}>Tất cả HSK</option>
            ${BOOK_LEVELS.map((b) => `<option value="${b.level}" ${filterHsk === b.level ? 'selected' : ''}>${b.label}</option>`).join('')}
          </select>
          <select class="select" id="v-status" style="max-width:150px">
            <option value="all" ${filterStatus === 'all' ? 'selected' : ''}>Mọi trạng thái</option>
            <option value="new" ${filterStatus === 'new' ? 'selected' : ''}>Mới</option>
            <option value="learning" ${filterStatus === 'learning' ? 'selected' : ''}>Đang học</option>
            <option value="review" ${filterStatus === 'review' ? 'selected' : ''}>Đang ôn</option>
            <option value="mastered" ${filterStatus === 'mastered' ? 'selected' : ''}>Thành thạo</option>
          </select>
        </div>
        <button class="btn btn-primary" id="v-add-one">＋ Thêm 1 từ mới</button>
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>Danh sách từ vựng (${items.length} từ)</span>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Chữ Hán</th>
              <th>Pinyin</th>
              <th>Nghĩa tiếng Việt</th>
              <th>HSK / Bài</th>
              <th>Trạng thái SRS</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${items.length === 0 ? '<tr><td colspan="6" class="text-muted" style="text-align:center;padding:24px">Không có từ vựng nào khớp bộ lọc.</td></tr>' : items.map((w) => {
              const [stText, stCls] = STATUS_LABEL[w.status] || ['Mới', 'badge-new'];
              return `
                <tr>
                  <td><span class="zh" style="font-size:calc(20px * var(--zh-scale));font-weight:700">${escapeHtml(w.hanzi)}</span></td>
                  <td style="font-weight:600">${formatPinyinHtml(w.pinyin)}</td>
                  <td>
                    <div>${escapeHtml(w.meaning_vi)}</div>
                    ${w.example_zh ? `<div class="text-xs text-muted zh">${escapeHtml(w.example_zh)}</div>` : ''}
                  </td>
                  <td><span class="badge badge-hsk">${escapeHtml(bookLabel(w.hsk_level))} · B${w.lesson}</span></td>
                  <td>
                    <span class="badge ${stCls}">${stText}</span>
                    <div class="text-xs text-muted">Lặp: ${w.repetitions} · EF ${Number(w.ease_factor).toFixed(2)}</div>
                  </td>
                  <td>
                    <div class="flex gap-2">
                      <button class="btn-mini v-speak" data-zh="${escapeHtml(w.hanzi)}" title="Phát âm">🔊</button>
                      <button class="btn-mini v-edit" data-id="${w.id}" title="Chỉnh sửa">✏️</button>
                      <button class="btn-mini v-del" data-id="${w.id}" title="Xóa">🗑️</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  let searchTimer = null;
  container.querySelector('#v-search').oninput = (e) => {
    searchKeyword = e.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => renderMyVocabTab(container), 250);
  };
  container.querySelector('#v-hsk').onchange = (e) => {
    filterHsk = Number(e.target.value);
    renderMyVocabTab(container);
  };
  container.querySelector('#v-status').onchange = (e) => {
    filterStatus = e.target.value;
    renderMyVocabTab(container);
  };

  container.querySelectorAll('.v-speak').forEach((btn) => {
    btn.onclick = () => tts.speak(btn.dataset.zh);
  });

  container.querySelectorAll('.v-del').forEach((btn) => {
    btn.onclick = async () => {
      await api(`/api/vocab/${btn.dataset.id}`, { method: 'DELETE' });
      toast('Đã xóa từ vựng.');
      refreshDueBadge();
      renderMyVocabTab(container);
    };
  });

  container.querySelectorAll('.v-edit').forEach((btn) => {
    btn.onclick = () => {
      const word = items.find((x) => x.id === Number(btn.dataset.id));
      if (word) showVocabModal(word, () => renderMyVocabTab(container));
    };
  });

  container.querySelector('#v-add-one').onclick = () => showVocabModal(null, () => renderMyVocabTab(container));
}

function showVocabModal(existing, onDone) {
  const isEdit = Boolean(existing);
  const w = existing || { hanzi: '', pinyin: '', meaning_vi: '', hsk_level: 1, lesson: 1, example_zh: '', example_pinyin: '', example_vi: '', notes: '' };

  const dialog = openModal(`
    <div class="flex-between mb-3">
      <h3 style="margin:0">${isEdit ? '✏️ Sửa từ vựng' : '＋ Thêm từ vựng mới vào SRS'}</h3>
      <button class="btn btn-ghost btn-sm" id="vm-x">✕</button>
    </div>
    <form id="vm-form" class="grid" style="gap:10px">
      <div class="grid grid-2">
        <div>
          <label class="label">Chữ Hán *</label>
          <input class="input zh" name="hanzi" required value="${escapeHtml(w.hanzi)}" placeholder="学习" />
        </div>
        <div>
          <label class="label">Pinyin</label>
          <input class="input" name="pinyin" value="${escapeHtml(w.pinyin)}" placeholder="xuéxí" />
        </div>
      </div>
      <div>
        <label class="label">Nghĩa tiếng Việt *</label>
        <input class="input" name="meaning_vi" required value="${escapeHtml(w.meaning_vi)}" placeholder="học tập" />
      </div>
      <div class="grid grid-2">
        <div>
          <label class="label">Trình độ HSK</label>
          <select class="select" name="hsk_level">
            ${BOOK_LEVELS.map((b) => `<option value="${b.level}" ${Number(w.hsk_level) === b.level ? 'selected' : ''}>${b.label}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="label">Bài học số</label>
          <input class="input" type="number" min="1" max="30" name="lesson" value="${escapeHtml(w.lesson)}" />
        </div>
      </div>
      <div>
        <label class="label">Câu ví dụ tiếng Trung</label>
        <input class="input zh" name="example_zh" value="${escapeHtml(w.example_zh)}" placeholder="我每天学习汉语。" />
      </div>
      <div class="grid grid-2">
        <div>
          <label class="label">Pinyin ví dụ</label>
          <input class="input" name="example_pinyin" value="${escapeHtml(w.example_pinyin)}" />
        </div>
        <div>
          <label class="label">Nghĩa ví dụ</label>
          <input class="input" name="example_vi" value="${escapeHtml(w.example_vi)}" />
        </div>
      </div>
      <div class="flex-between mt-2">
        <button type="button" class="btn btn-outline" id="vm-cancel">Hủy</button>
        <button type="submit" class="btn btn-primary">${isEdit ? 'Cập nhật' : 'Đẩy vào kho SRS'}</button>
      </div>
    </form>
  `);

  dialog.querySelector('#vm-x').onclick = closeModal;
  dialog.querySelector('#vm-cancel').onclick = closeModal;
  dialog.querySelector('#vm-form').onsubmit = async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    if (isEdit) {
      await api(`/api/vocab/${existing.id}`, { method: 'PUT', body: payload });
      toast('Đã cập nhật từ vựng.', 'success');
    } else {
      await api('/api/vocab/auto-push', { method: 'POST', body: { ...payload, source: 'manual' } });
      toast('Đã thêm từ vào kho SRS!', 'success');
    }
    closeModal();
    refreshDueBadge();
    onDone();
  };
}

async function renderCurriculumTab(container) {
  const { items } = await api(`/api/curriculum/vocab?hsk=${curriculumHsk}`);
  const byLesson = new Map();
  for (const w of items) {
    if (!byLesson.has(w.lesson)) byLesson.set(w.lesson, []);
    byLesson.get(w.lesson).push(w);
  }

  const curLabel = bookLabel(curriculumHsk);
  container.innerHTML = `
    <div class="card mb-3">
      <div class="flex-between">
        <div class="pill-group">
          ${BOOK_LEVELS.map((b) => `
            <button class="pill ${curriculumHsk === b.level ? 'active' : ''}" data-lvl="${b.level}">Giáo trình ${b.label}</button>
          `).join('')}
        </div>
        <button class="btn btn-primary btn-sm" id="push-whole-hsk">⚡ Đẩy toàn bộ ${curLabel} vào SRS</button>
      </div>
    </div>

    <div class="grid grid-2">
      ${Array.from(byLesson.entries()).map(([lesson, words]) => {
        const learnedCount = words.filter((w) => w.is_learned).length;
        const allLearned = learnedCount === words.length;
        return `
          <div class="card">
            <div class="card-title">
              <span>📖 ${curLabel} — Bài ${lesson} <span class="text-xs text-muted">(${learnedCount}/${words.length} từ đã đẩy)</span></span>
              <button class="btn ${allLearned ? 'btn-outline' : 'btn-jade'} btn-sm push-lesson-btn" data-lesson="${lesson}">
                ${allLearned ? '✓ Đã đẩy hết' : '＋ Đẩy cả bài'}
              </button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              ${words.map((w) => `
                <button class="token-chip curr-word-btn" data-hanzi="${escapeHtml(w.hanzi)}"
                  title="${escapeHtml(w.pinyin)} — ${escapeHtml(w.meaning_vi)}"
                  style="${w.is_learned ? 'border-color:var(--jade);background:var(--jade-soft);color:var(--jade)' : ''}">
                  ${escapeHtml(w.hanzi)}
                  <span class="text-xs text-muted" style="font-family:var(--font-sans)">${escapeHtml(w.meaning_vi)}</span>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  container.querySelectorAll('.pill').forEach((p) => {
    p.onclick = () => {
      curriculumHsk = Number(p.dataset.lvl);
      renderCurriculumTab(container);
    };
  });

  container.querySelector('#push-whole-hsk').onclick = async () => {
    const res = await api('/api/vocab/push-lesson', {
      method: 'POST',
      body: { hsk_level: curriculumHsk, lesson: 0, include_grammar: true },
    });
    toast(`Đã đẩy ${res.vocab_added} từ mới và ${res.grammar_added} cấu trúc ngữ pháp ${curLabel}!`, 'success');
    refreshDueBadge();
    renderCurriculumTab(container);
  };

  container.querySelectorAll('.push-lesson-btn').forEach((btn) => {
    btn.onclick = async () => {
      const lesson = Number(btn.dataset.lesson);
      const res = await api('/api/vocab/push-lesson', {
        method: 'POST',
        body: { hsk_level: curriculumHsk, lesson, include_grammar: true },
      });
      toast(`Bài ${lesson}: Thêm ${res.vocab_added} từ mới, ${res.grammar_added} ngữ pháp (bỏ qua ${res.vocab_skipped} từ đã có).`, 'success');
      refreshDueBadge();
      renderCurriculumTab(container);
    };
  });

  container.querySelectorAll('.curr-word-btn').forEach((btn) => {
    btn.onclick = async () => {
      tts.speak(btn.dataset.hanzi);
      const res = await api('/api/vocab/auto-push', {
        method: 'POST',
        body: { text: btn.dataset.hanzi, source: `curriculum_hsk${curriculumHsk}` },
      });
      if (res.added > 0) {
        toast(`Đã đẩy "${btn.dataset.hanzi}" vào kho ôn tập SRS!`, 'success');
        refreshDueBadge();
        renderCurriculumTab(container);
      }
    };
  });
}

async function renderAutoImportTab(container) {
  const { logs, folder } = await api('/api/auto-import/logs');

  container.innerHTML = `
    <div class="grid grid-2 mb-3">
      <div class="card">
        <div class="card-title">⚡ Tự động nhận diện &amp; Đẩy nhanh từ vựng</div>
        <p class="text-sm text-muted" style="margin-top:0">
          Dán trực tiếp một đoạn văn bản tiếng Trung bất kỳ (hệ thống tự tách từ khớp với từ điển HSK để điền Pinyin &amp; nghĩa), hoặc dán danh sách theo dạng <code>汉字 | pinyin | nghĩa | ví dụ</code>.
        </p>
        <textarea class="textarea zh" id="smart-push-input" rows="6" placeholder="Ví dụ 1 (văn bản tiếng Trung thô):&#10;今天我用电脑练习听写，提高汉语水平。&#10;&#10;Ví dụ 2 (danh sách):&#10;坚持 | jiānchí | kiên trì | 只要坚持下去就会成功。"></textarea>
        <div class="flex-between mt-3">
          <label class="btn btn-outline btn-sm" style="cursor:pointer">
            📂 Chọn file .txt / .csv / .json
            <input type="file" id="upload-vocab-file" accept=".txt,.csv,.tsv,.json" class="hidden" />
          </label>
          <button class="btn btn-primary" id="btn-smart-push">🚀 Phân tích &amp; Đẩy vào SRS</button>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>📁 Thư mục theo dõi tự động</span>
          <button class="btn btn-jade btn-sm" id="btn-scan-folder">🔄 Quét thư mục ngay</button>
        </div>
        <div style="background:var(--surface-soft);padding:12px;border-radius:10px;border:1px solid var(--border)">
          <div class="text-xs text-muted">Đường dẫn trên máy bạn:</div>
          <code style="font-size:13px;font-weight:700">${escapeHtml(folder)}</code>
        </div>
        <p class="text-sm text-muted mt-3">
          Chỉ cần lưu hoặc thả bất kỳ file <code>.txt</code>, <code>.csv</code>, <code>.json</code> chứa từ vựng mới học vào thư mục trên (xem mẫu trong <code>README.txt</code>), ứng dụng sẽ tự động đọc, thêm vào kho SRS và chuyển file sang thư mục <code>processed\</code>.
        </p>
      </div>
    </div>

    <div class="card">
      <div class="card-title">🕒 Lịch sử tự động nhập file</div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>Tên file</th><th>Loại</th><th>Đã thêm</th><th>Trùng bỏ qua</th><th>Thời gian</th></tr>
          </thead>
          <tbody>
            ${logs.length === 0 ? '<tr><td colspan="5" class="text-muted">Chưa có file nào được nhập tự động.</td></tr>' : logs.map((l) => `
              <tr>
                <td><strong>${escapeHtml(l.filename)}</strong></td>
                <td><span class="badge badge-hsk">${escapeHtml(l.item_type)}</span></td>
                <td style="color:var(--jade);font-weight:700">+${l.added_count}</td>
                <td>${l.skipped_count}</td>
                <td class="text-xs text-muted">${new Date(l.imported_at).toLocaleString('vi-VN')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelector('#btn-smart-push').onclick = async () => {
    const text = container.querySelector('#smart-push-input').value.trim();
    if (!text) return toast('Vui lòng nhập nội dung cần đẩy.', 'error');
    const res = await api('/api/vocab/auto-push', { method: 'POST', body: { text, source: 'smart_paste' } });
    toast(`Đã tự động đẩy ${res.added} từ mới vào SRS (bỏ qua ${res.skipped} từ đã có)!`, 'success');
    container.querySelector('#smart-push-input').value = '';
    refreshDueBadge();
  };

  container.querySelector('#upload-vocab-file').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    const res = await api('/api/vocab/auto-push', { method: 'POST', body: { text: content, source: `upload:${file.name}` } });
    toast(`File ${file.name}: đã đẩy ${res.added} từ mới (bỏ qua ${res.skipped} từ trùng).`, 'success');
    refreshDueBadge();
  };

  container.querySelector('#btn-scan-folder').onclick = async () => {
    const res = await api('/api/auto-import/scan', { method: 'POST', body: {} });
    if (res.processed.length === 0) {
      toast('Không có file mới nào trong thư mục auto_import.');
    } else {
      const totalAdded = res.processed.reduce((s, p) => s + (p.added || 0), 0);
      toast(`Đã xử lý ${res.processed.length} file, thêm ${totalAdded} mục mới!`, 'success');
      refreshDueBadge();
      renderAutoImportTab(container);
    }
  };
}
