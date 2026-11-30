import { api, escapeHtml, formatPinyinHtml, toast, tts, refreshDueBadge } from '../app.js';

let articles = [];
let newsStatus = null;
let selectedArticle = null;
let annotatedParas = [];
let pickedWord = null;
let showSummary = true;

export async function renderNews(root) {
  const data = await api('/api/news');
  articles = data.articles || [];
  newsStatus = data.status;

  const targetId = (selectedArticle && articles.some((a) => a.id === selectedArticle.id))
    ? selectedArticle.id
    : articles[0]?.id;
  if (targetId) {
    await loadArticleDetail(targetId);
  } else {
    selectedArticle = null;
    annotatedParas = [];
  }
  renderUI(root);
}

async function loadArticleDetail(id) {
  const detail = await api(`/api/news/${id}`);
  selectedArticle = detail.article;
  annotatedParas = detail.annotated_paragraphs || [];
  pickedWord = null;
}

function renderUI(root) {
  const hrs = newsStatus?.hours_remaining ?? 72;
  const countdownText = hrs <= 0
    ? 'Đã đến hạn cập nhật bài mới'
    : `Tự cập nhật sau ${hrs >= 24 ? `${Math.floor(hrs / 24)} ngày ${Math.round(hrs % 24)} giờ` : `${hrs} giờ`}`;

  let keyVocab = [];
  if (selectedArticle) {
    try { keyVocab = JSON.parse(selectedArticle.key_vocab_json || '[]'); } catch (_) {}
  }

  root.innerHTML = `
    <div class="card mb-3">
      <div class="flex-between">
        <div class="flex gap-2">
          <span class="badge badge-hsk">🕒 Chu kỳ tự động: <strong>${newsStatus?.interval_days || 3} ngày / bài</strong></span>
          <span class="badge badge-learning">${escapeHtml(countdownText)}</span>
        </div>
        <div class="flex gap-2">
          <select class="select" id="nw-interval-sel" style="width:auto">
            ${[1, 3, 5, 7].map((d) => `<option value="${d}" ${Number(newsStatus?.interval_days || 3) === d ? 'selected' : ''}>Mỗi ${d} ngày</option>`).join('')}
          </select>
          <button class="btn btn-primary" id="nw-fetch-now">🌐 Cập nhật bài mới từ mạng ngay</button>
        </div>
      </div>
    </div>

    <div class="split-sidebar-grid">
      <div class="card split-sidebar-col">
        <div class="card-title">📰 Danh sách bài báo (${articles.length})</div>
        ${articles.map((a) => `
          <div class="nw-item" data-id="${a.id}" style="padding:11px;border-radius:10px;cursor:pointer;margin-bottom:8px;border:1px solid ${selectedArticle?.id === a.id ? 'var(--primary)' : 'var(--border)'};background:${selectedArticle?.id === a.id ? 'var(--primary-soft)' : 'var(--surface)'}">
            <div class="zh" style="font-weight:700;font-size:15px">${escapeHtml(a.title)}</div>
            <div class="text-xs text-muted mt-2">${escapeHtml(a.source_name)} · HSK ~${a.hsk_level_est}</div>
            <div class="flex-between text-xs mt-2">
              <span>${a.is_read ? '✓ Đã đọc' : '● Mới'}</span>
              <span>Đã đẩy: ${a.mined_count} từ</span>
            </div>
          </div>
        `).join('')}
      </div>

      <div>
        ${!selectedArticle ? '<div class="card">Chưa có bài báo nào.</div>' : `
          <div class="card">
            <div class="flex-between mb-2">
              <span class="badge badge-hsk">${escapeHtml(selectedArticle.source_name)} · ${new Date(selectedArticle.published_at).toLocaleDateString('vi-VN')}</span>
              <div class="flex gap-2">
                <button class="btn btn-outline btn-sm" id="nw-tts-all">🔊 Nghe đọc báo</button>
                <button class="btn btn-outline btn-sm" id="nw-tts-stop">⏹ Dừng</button>
                <button class="btn btn-outline btn-sm" id="nw-toggle-sum">${showSummary ? 'Ẩn' : 'Hiện'} Tóm tắt</button>
                <button class="btn btn-jade btn-sm" id="nw-mark-read">${selectedArticle.is_read ? '✓ Đã đọc' : 'Đánh dấu đã đọc'}</button>
              </div>
            </div>

            <h2 class="zh" style="margin:8px 0 12px;font-size:calc(24px * var(--zh-scale))">${escapeHtml(selectedArticle.title)}</h2>

            ${showSummary && selectedArticle.summary_vi ? `
              <div style="background:var(--surface-soft);padding:12px 14px;border-radius:10px;margin-bottom:14px" class="text-sm">
                <strong>Tóm tắt:</strong> ${escapeHtml(selectedArticle.summary_vi)}
              </div>
            ` : ''}

            <div class="news-article-grid">
              <div>
                <div class="text-xs text-muted mb-2">
                  Ghi chú màu: <span class="zh-token-learned">Gạch xanh lá</span> = đã có trong kho SRS · <span class="zh-token-new-hsk">Gạch đứt cam</span> = từ HSK mới · Click từ hoặc bôi đen để đẩy vào SRS.
                </div>
                <div id="nw-article-body">
                  ${annotatedParas.map((tokens) => `
                    <p class="zh-reader-para">
                      ${tokens.map((tk) => {
                        if (!tk.isZh) return escapeHtml(tk.text);
                        const cls = tk.learned ? 'zh-token-learned' : (tk.known ? 'zh-token-new-hsk' : '');
                        return `<span class="zh-token ${cls} nw-tok" data-w="${escapeHtml(tk.text)}" data-py="${escapeHtml(tk.pinyin)}" data-vi="${escapeHtml(tk.meaning_vi)}" data-hsk="${tk.hsk_level}" data-learned="${tk.learned ? '1' : '0'}">${escapeHtml(tk.text)}</span>`;
                      }).join('')}
                    </p>
                  `).join('')}
                </div>
              </div>

              <div style="background:var(--surface-soft);padding:14px;border-radius:12px;border:1px solid var(--border);position:sticky;top:84px">
                <div style="font-weight:700;margin-bottom:8px">⛏️ Đào từ vựng từ bài báo</div>
                ${pickedWord ? `
                  <div class="card" style="padding:12px;margin-bottom:10px">
                    <div class="flex-between">
                      <div>
                        <span class="zh" style="font-size:calc(24px * var(--zh-scale));font-weight:700">${escapeHtml(pickedWord.hanzi)}</span>
                        ${pickedWord.pinyin ? `<div class="text-sm" style="font-weight:600">${formatPinyinHtml(pickedWord.pinyin)}</div>` : ''}
                      </div>
                      <button class="btn-mini" id="nw-speak-picked">🔊</button>
                    </div>
                    <input class="input mt-2" id="nw-mine-py" placeholder="Pinyin (tự điền hoặc nhập thêm)" value="${escapeHtml(pickedWord.pinyin)}" />
                    <input class="input mt-2" id="nw-mine-vi" placeholder="Nghĩa tiếng Việt..." value="${escapeHtml(pickedWord.meaning_vi)}" />
                    <button class="btn btn-primary w-full mt-2" id="nw-mine-btn">
                      ${pickedWord.learned ? '✓ Đã có trong SRS (Cập nhật?)' : '＋ Đẩy vào kho SRS'}
                    </button>
                  </div>
                ` : '<p class="text-xs text-muted">Click vào bất kỳ chữ/từ nào trong bài báo bên trái (hoặc bôi đen cụm từ) để tra và đẩy vào kho SRS.</p>'}

                <div class="label mt-3">Từ vựng nổi bật trong bài:</div>
                <div class="flex gap-2" style="flex-wrap:wrap">
                  ${keyVocab.map((kv) => `
                    <button class="token-chip nw-kv-btn" data-w="${escapeHtml(kv.hanzi)}" data-py="${escapeHtml(kv.pinyin)}" data-vi="${escapeHtml(kv.meaning_vi)}" data-hsk="${kv.hsk_level || 4}">
                      ${escapeHtml(kv.hanzi)}
                    </button>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>
        `}
      </div>
    </div>
  `;

  root.querySelector('#nw-interval-sel').onchange = async (e) => {
    await api('/api/settings', { method: 'PUT', body: { news_interval_days: e.target.value } });
    toast(`Đã đặt chu kỳ cập nhật báo mới: mỗi ${e.target.value} ngày.`, 'success');
    renderNews(root);
  };

  root.querySelector('#nw-fetch-now').onclick = async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = 'Đang kết nối RSS tiếng Trung...';
    try {
      const res = await api('/api/news/fetch-now', { method: 'POST', body: {} });
      if (res.ok && res.article) {
        toast(`Đã tải bài báo mới: ${res.article.title}`, 'success');
        selectedArticle = res.article;
        await loadArticleDetail(res.article.id);
        await renderNews(root);
      } else {
        toast(res.message || 'Không có bài mới trực tuyến lúc này.', 'error');
      }
    } finally {
      btn.disabled = false;
    }
  };

  root.querySelectorAll('.nw-item').forEach((el) => {
    el.onclick = async () => {
      await loadArticleDetail(Number(el.dataset.id));
      renderUI(root);
    };
  });

  if (!selectedArticle) return;

  root.querySelector('#nw-tts-all').onclick = () => tts.speak(selectedArticle.content_zh);
  root.querySelector('#nw-tts-stop').onclick = () => tts.stop();
  root.querySelector('#nw-toggle-sum').onclick = () => {
    showSummary = !showSummary;
    renderUI(root);
  };
  root.querySelector('#nw-mark-read').onclick = async () => {
    await api(`/api/news/${selectedArticle.id}/mark-read`, { method: 'POST', body: {} });
    selectedArticle.is_read = 1;
    const item = articles.find((x) => x.id === selectedArticle.id);
    if (item) item.is_read = 1;
    toast('Đã đánh dấu đã đọc!', 'success');
    renderUI(root);
  };

  root.querySelectorAll('.nw-tok, .nw-kv-btn').forEach((el) => {
    el.onclick = () => {
      pickedWord = {
        hanzi: el.dataset.w,
        pinyin: el.dataset.py || '',
        meaning_vi: el.dataset.vi || '',
        hsk_level: Number(el.dataset.hsk || 4),
        learned: el.dataset.learned === '1',
      };
      tts.speak(pickedWord.hanzi);
      renderUI(root);
    };
  });

  const articleBody = root.querySelector('#nw-article-body');
  if (articleBody) {
    articleBody.onmouseup = () => {
      const sel = window.getSelection()?.toString().trim() || '';
      if (sel.length >= 2 && sel.length <= 12 && /^[\u4e00-\u9fff]+$/.test(sel)) {
        pickedWord = { hanzi: sel, pinyin: '', meaning_vi: '', hsk_level: selectedArticle.hsk_level_est || 4, learned: false };
        renderUI(root);
      }
    };
  }

  const spBtn = root.querySelector('#nw-speak-picked');
  if (spBtn && pickedWord) spBtn.onclick = () => tts.speak(pickedWord.hanzi);

  const mineBtn = root.querySelector('#nw-mine-btn');
  if (mineBtn && pickedWord) {
    mineBtn.onclick = async () => {
      const py = root.querySelector('#nw-mine-py')?.value.trim() || '';
      const vi = root.querySelector('#nw-mine-vi')?.value.trim() || '';
      const res = await api(`/api/news/${selectedArticle.id}/mine-word`, {
        method: 'POST',
        body: { hanzi: pickedWord.hanzi, pinyin: py, meaning_vi: vi, hsk_level: pickedWord.hsk_level },
      });
      toast(res.added > 0 ? `Đã đẩy "${pickedWord.hanzi}" vào kho SRS!` : `"${pickedWord.hanzi}" đã có trong kho SRS.`, 'success');
      refreshDueBadge();
      await loadArticleDetail(selectedArticle.id);
      renderUI(root);
    };
  }
}
