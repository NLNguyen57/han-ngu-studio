import { api, bookLabel, escapeHtml, toast, refreshDueBadge } from '../app.js';

let textbooks = [];
let activeId = 'hsk1';
const localPdfUrls = new Map();

export async function renderTextbooks(root) {
  const data = await api('/api/textbooks');
  textbooks = data.textbooks || [];
  if (!textbooks.find((t) => t.id === activeId) && textbooks.length > 0) {
    activeId = textbooks[0].id;
  }
  await renderUI(root);
}

async function renderUI(root) {
  const activeTb = textbooks.find((t) => t.id === activeId) || textbooks[0];
  const [currVocab, currGrammar] = await Promise.all([
    api(`/api/curriculum/vocab?hsk=${activeTb.hsk_level}`),
    api(`/api/curriculum/grammar?hsk=${activeTb.hsk_level}`),
  ]);

  const lessonsMap = new Map();
  for (const w of currVocab.items || []) {
    if (!lessonsMap.has(w.lesson)) lessonsMap.set(w.lesson, { vocab: [], grammar: [] });
    lessonsMap.get(w.lesson).vocab.push(w);
  }
  for (const g of currGrammar.items || []) {
    if (!lessonsMap.has(g.lesson)) lessonsMap.set(g.lesson, { vocab: [], grammar: [] });
    lessonsMap.get(g.lesson).grammar.push(g);
  }

  const tbLabel = activeTb.short_label || bookLabel(activeTb.hsk_level);
  const localBlobUrl = localPdfUrls.get(activeTb.id) || '';
  const pdfSrc = activeTb.available ? `/api/textbooks/${activeTb.id}/pdf` : localBlobUrl;

  root.innerHTML = `
    <div class="card mb-3">
      <div class="flex-between">
        <div class="pill-group">
          ${textbooks.map((tb) => `
            <button class="pill ${tb.id === activeTb.id ? 'active' : ''}" data-tb="${tb.id}">
              📕 ${escapeHtml(tb.short_label || `HSK ${tb.hsk_level}`)} ${tb.available ? `<span style="opacity:0.8">(${tb.file_size_mb} MB)</span>` : ''}
            </button>
          `).join('')}
        </div>
        <div class="flex gap-2">
          <label class="btn btn-outline btn-sm" style="cursor:pointer" title="Mở file PDF từ máy bạn (xem trực tiếp không cần tải lên server)">
            📂 Chọn PDF từ máy
            <input type="file" id="tb-local-pdf" accept="application/pdf" class="hidden" />
          </label>
          ${pdfSrc ? `<a class="btn btn-outline btn-sm" href="${pdfSrc}" target="_blank">↗ Mở PDF ở tab mới</a>` : ''}
        </div>
      </div>
    </div>

    <div class="textbook-split">
      <div class="card" style="padding:10px;display:flex;flex-direction:column">
        <div class="flex-between mb-2" style="padding:0 6px">
          <strong>${escapeHtml(activeTb.title)} — ${escapeHtml(activeTb.subtitle)}</strong>
          <span class="badge ${activeTb.available || localBlobUrl ? 'badge-mastered' : 'badge-learning'}">
            ${activeTb.available ? 'Đang truyền trực tiếp từ máy chủ' : (localBlobUrl ? 'Đang mở file PDF từ máy bạn' : 'Chế độ Cloud — Chọn PDF từ máy để đọc')}
          </span>
        </div>
        ${pdfSrc ? `
          <iframe class="pdf-frame" src="${pdfSrc}" title="${escapeHtml(activeTb.title)}"></iframe>
        ` : `
          <div class="loading-box" style="padding:40px 24px">
            <div style="font-size:38px;margin-bottom:8px">📕</div>
            <h3 style="margin:0 0 8px">Giáo trình PDF ${escapeHtml(activeTb.short_label || `HSK ${activeTb.hsk_level}`)} chưa có sẵn trên máy chủ</h3>
            <p class="text-sm text-muted" style="max-width:420px;margin:0 auto 16px">
              Khi chạy bản web online, bạn có thể chọn file PDF ngay trên máy tính/điện thoại của mình để xem trực tiếp bên cạnh danh sách bài học mà không cần upload lên mạng.
            </p>
            <label class="btn btn-primary" style="cursor:pointer">
              📂 Chọn file PDF ${escapeHtml(activeTb.short_label || `HSK ${activeTb.hsk_level}`)} từ máy bạn
              <input type="file" id="tb-local-pdf-center" accept="application/pdf" class="hidden" />
            </label>
          </div>
        `}
      </div>

      <div style="display:flex;flex-direction:column;gap:14px;overflow-y:auto;max-height:calc(100vh - 170px)">
        <div class="card">
          <div class="card-title">✍️ Ghi nhanh từ mới khi đọc giáo trình</div>
          <form id="tb-quick-word" class="grid" style="gap:8px">
            <div class="grid grid-2">
              <input class="input zh" name="hanzi" required placeholder="Chữ Hán (VD: 认真)" />
              <input class="input" name="pinyin" placeholder="Pinyin (rènzhēn)" />
            </div>
            <div class="grid grid-2">
              <input class="input" name="meaning_vi" required placeholder="Nghĩa tiếng Việt" />
              <input class="input" type="number" name="lesson" value="${activeTb.id === 'hsk4b' ? 11 : 1}" min="1" placeholder="Bài số" />
            </div>
            <button type="submit" class="btn btn-primary btn-sm">＋ Đẩy vào kho SRS (${escapeHtml(tbLabel)})</button>
          </form>
        </div>

        <div class="card">
          <div class="card-title">⚡ Đẩy nhanh bài học ${escapeHtml(tbLabel)}</div>
          <div class="grid" style="gap:10px">
            ${Array.from(lessonsMap.entries()).sort((a, b) => a[0] - b[0]).map(([lesson, data]) => {
              const learnedV = data.vocab.filter((x) => x.is_learned).length;
              return `
                <div style="border:1px solid var(--border);border-radius:10px;padding:10px">
                  <div class="flex-between">
                    <strong>Bài ${lesson}</strong>
                    <button class="btn btn-jade btn-sm tb-push-lesson" data-lesson="${lesson}">
                      ＋ Đẩy bài (${learnedV}/${data.vocab.length} từ · ${data.grammar.length} NP)
                    </button>
                  </div>
                  <div class="text-xs text-muted mt-2 zh">
                    ${data.vocab.slice(0, 8).map((v) => v.hanzi).join(' · ')}${data.vocab.length > 8 ? ' ...' : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  root.querySelectorAll('.pill').forEach((p) => {
    p.onclick = async () => {
      activeId = p.dataset.tb;
      await renderUI(root);
    };
  });

  const handleLocalFile = (file) => {
    if (!file) return;
    const prev = localPdfUrls.get(activeTb.id);
    if (prev) URL.revokeObjectURL(prev);
    localPdfUrls.set(activeTb.id, URL.createObjectURL(file));
    toast(`Đã mở file "${file.name}"!`, 'success');
    renderUI(root);
  };

  const fileInputTop = root.querySelector('#tb-local-pdf');
  if (fileInputTop) fileInputTop.onchange = (e) => handleLocalFile(e.target.files?.[0]);
  const fileInputCenter = root.querySelector('#tb-local-pdf-center');
  if (fileInputCenter) fileInputCenter.onchange = (e) => handleLocalFile(e.target.files?.[0]);

  root.querySelector('#tb-quick-word').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await api('/api/vocab/auto-push', {
      method: 'POST',
      body: {
        hanzi: fd.get('hanzi'),
        pinyin: fd.get('pinyin'),
        meaning_vi: fd.get('meaning_vi'),
        hsk_level: activeTb.hsk_level,
        lesson: Number(fd.get('lesson') || 1),
        source: `textbook_${activeTb.id}`,
      },
    });
    toast(`Đã đẩy từ "${fd.get('hanzi')}" vào SRS!`, 'success');
    e.target.reset();
    refreshDueBadge();
  };

  root.querySelectorAll('.tb-push-lesson').forEach((btn) => {
    btn.onclick = async () => {
      const lesson = Number(btn.dataset.lesson);
      const res = await api('/api/vocab/push-lesson', {
        method: 'POST',
        body: { hsk_level: activeTb.hsk_level, lesson, include_grammar: true },
      });
      toast(`${tbLabel} Bài ${lesson}: Đẩy ${res.vocab_added} từ & ${res.grammar_added} ngữ pháp!`, 'success');
      refreshDueBadge();
      renderUI(root);
    };
  });
}
