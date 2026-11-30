const PREFS_KEY = 'hns_ui_prefs';

const DEFAULT_PREFS = {
  theme: 'warm',
  fontScale: 'md',
  toneColors: true,
  focusMode: false,
};

const VALID_THEMES = new Set(['warm', 'light', 'dark']);
const VALID_SCALES = new Set(['sm', 'md', 'lg', 'xl']);

let currentPrefs = loadPrefs();
let initialized = false;
let onCloseSidebarHook = null;

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw);
    return {
      theme: VALID_THEMES.has(parsed.theme) ? parsed.theme : DEFAULT_PREFS.theme,
      fontScale: VALID_SCALES.has(parsed.fontScale) ? parsed.fontScale : DEFAULT_PREFS.fontScale,
      toneColors: typeof parsed.toneColors === 'boolean' ? parsed.toneColors : DEFAULT_PREFS.toneColors,
      focusMode: Boolean(parsed.focusMode),
    };
  } catch (_) {
    return { ...DEFAULT_PREFS };
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch (_) {}
}

function escapeText(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function applyPrefsToDom() {
  const root = document.documentElement;
  root.setAttribute('data-theme', currentPrefs.theme);
  root.setAttribute('data-font-scale', currentPrefs.fontScale);
  root.setAttribute('data-tone-colors', String(currentPrefs.toneColors));
  root.setAttribute('data-focus-mode', String(currentPrefs.focusMode));

  const focusBtn = document.getElementById('btn-focus-mode');
  if (focusBtn) {
    focusBtn.classList.toggle('active', currentPrefs.focusMode);
    focusBtn.setAttribute('aria-pressed', String(currentPrefs.focusMode));
    const label = focusBtn.querySelector('.btn-topbar-label');
    if (label) {
      label.textContent = currentPrefs.focusMode ? 'Thoát tập trung' : 'Tập trung';
    }
  }
}

export function getUiPrefs() {
  return { ...currentPrefs };
}

export function updateUiPrefs(partial = {}) {
  const next = { ...currentPrefs };
  if (partial.theme && VALID_THEMES.has(partial.theme)) next.theme = partial.theme;
  if (partial.fontScale && VALID_SCALES.has(partial.fontScale)) next.fontScale = partial.fontScale;
  if (typeof partial.toneColors === 'boolean') next.toneColors = partial.toneColors;
  if (typeof partial.focusMode === 'boolean') next.focusMode = partial.focusMode;
  currentPrefs = next;
  savePrefs(currentPrefs);
  applyPrefsToDom();
  return getUiPrefs();
}

export function toggleFocusMode(forceState) {
  const nextFocus = typeof forceState === 'boolean' ? forceState : !currentPrefs.focusMode;
  return updateUiPrefs({ focusMode: nextFocus }).focusMode;
}

export function initUiPrefs({ onCloseSidebar } = {}) {
  if (typeof onCloseSidebar === 'function') {
    onCloseSidebarHook = onCloseSidebar;
  }
  applyPrefsToDom();
  if (initialized) return;
  initialized = true;

  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || document.activeElement?.isContentEditable;

    if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'f') {
      if (isTyping) return;
      const appShell = document.getElementById('app-shell');
      if (appShell && !appShell.classList.contains('hidden')) {
        e.preventDefault();
        toggleFocusMode();
      }
      return;
    }

    if (e.key === 'Escape') {
      const popover = document.getElementById('display-popover');
      if (popover && !popover.classList.contains('hidden')) {
        popover.classList.add('hidden');
        return;
      }

      const sidebar = document.getElementById('sidebar');
      if (sidebar && sidebar.classList.contains('open')) {
        if (onCloseSidebarHook) {
          onCloseSidebarHook();
        } else {
          sidebar.classList.remove('open');
          document.getElementById('sidebar-backdrop')?.classList.add('hidden');
        }
        return;
      }

      const modal = document.getElementById('modal-backdrop');
      if (modal && !modal.classList.contains('hidden')) {
        modal.classList.add('hidden');
        const dialog = document.getElementById('modal-dialog');
        if (dialog) dialog.innerHTML = '';
        return;
      }

      if (currentPrefs.focusMode) {
        toggleFocusMode(false);
      }
    }
  });
}

// ---------------- Tone-Colored Pinyin Parser ----------------
const TONE_MAP = {
  'ā': 1, 'ē': 1, 'ī': 1, 'ō': 1, 'ū': 1, 'ǖ': 1, 'Ā': 1, 'Ē': 1, 'Ī': 1, 'Ō': 1, 'Ū': 1, 'Ǖ': 1,
  'á': 2, 'é': 2, 'í': 2, 'ó': 2, 'ú': 2, 'ǘ': 2, 'Á': 2, 'É': 2, 'Í': 2, 'Ó': 2, 'Ú': 2, 'Ǘ': 2,
  'ǎ': 3, 'ě': 3, 'ǐ': 3, 'ǒ': 3, 'ǔ': 3, 'ǚ': 3, 'Ǎ': 3, 'Ě': 3, 'Ǐ': 3, 'Ǒ': 3, 'Ǔ': 3, 'Ǚ': 3,
  'à': 4, 'è': 4, 'ì': 4, 'ò': 4, 'ù': 4, 'ǜ': 4, 'À': 4, 'È': 4, 'Ì': 4, 'Ò': 4, 'Ù': 4, 'Ǜ': 4,
};

const CHAR_BASE_MAP = {
  'ā': 'a', 'á': 'a', 'ǎ': 'a', 'à': 'a', 'Ā': 'a', 'Á': 'a', 'Ǎ': 'a', 'À': 'a',
  'ē': 'e', 'é': 'e', 'ě': 'e', 'è': 'e', 'Ē': 'e', 'É': 'e', 'Ě': 'e', 'È': 'e',
  'ī': 'i', 'í': 'i', 'ǐ': 'i', 'ì': 'i', 'Ī': 'i', 'Í': 'i', 'Ǐ': 'i', 'Ì': 'i',
  'ō': 'o', 'ó': 'o', 'ǒ': 'o', 'ò': 'o', 'Ō': 'o', 'Ó': 'o', 'Ǒ': 'o', 'Ò': 'o',
  'ū': 'u', 'ú': 'u', 'ǔ': 'u', 'ù': 'u', 'Ū': 'u', 'Ú': 'u', 'Ǔ': 'u', 'Ù': 'u',
  'ǖ': 'v', 'ǘ': 'v', 'ǚ': 'v', 'ǜ': 'v', 'ü': 'v', 'Ǖ': 'v', 'Ǘ': 'v', 'Ǚ': 'v', 'Ǜ': 'v', 'Ü': 'v',
};

const VALID_PINYIN_SYLLABLE_RE = /^(?:[bpmf](?:a|o|e|ai|ei|ao|ou|an|en|ang|eng|i|ia|ie|iao|iu|ian|in|iang|ing|u)|[dt](?:a|e|ai|ei|ao|ou|an|en|ang|eng|i|ia|ie|iao|iu|ian|ing|u|uo|ui|uan|un|ong)|[nl](?:a|e|ai|ei|ao|ou|an|en|ang|eng|i|ia|ie|iao|iu|ian|in|iang|ing|u|uo|uan|un|ong|v|ve)|[gkh](?:a|e|ai|ei|ao|ou|an|en|ang|eng|u|ua|uo|uai|ui|uan|un|uang|ong)|[jqx](?:i|ia|ie|iao|iu|ian|in|iang|ing|iong|v|ve|van|vn|u|ue|uan|un)|(?:zh|ch|sh|r)(?:a|e|i|ai|ei|ao|ou|an|en|ang|eng|u|ua|uo|uai|ui|uan|un|uang|ong)|[zcs](?:a|e|i|ai|ei|ou|an|en|ang|eng|u|uo|ui|uan|un|ong)|y(?:a|e|o|i|u|an|ang|ao|in|ing|ong|ou|uan|ue|un)|w(?:a|o|u|ai|ei|an|en|ang|eng)|a|ai|an|ang|ao|e|ei|en|eng|er|o|ou|yo)$/;

function detectTone(syllable) {
  let tone = 5;
  let marks = 0;
  for (const ch of syllable) {
    if (TONE_MAP[ch]) {
      tone = TONE_MAP[ch];
      marks += 1;
    }
  }
  return { tone, marks };
}

function normalizeSyllable(str) {
  let out = '';
  for (const ch of str) {
    out += CHAR_BASE_MAP[ch] || ch.toLowerCase();
  }
  return out;
}

function isValidSyllable(slice, atWordEnd) {
  const { marks } = detectTone(slice);
  if (marks > 1) return false;
  const base = normalizeSyllable(slice);
  if (VALID_PINYIN_SYLLABLE_RE.test(base)) return true;
  if (atWordEnd && base.length > 1 && base.endsWith('r') && VALID_PINYIN_SYLLABLE_RE.test(base.slice(0, -1))) {
    return true;
  }
  return false;
}

function splitPinyinWord(word) {
  const chars = Array.from(word);
  const n = chars.length;
  const memo = new Map();

  function solve(start) {
    if (start === n) return [];
    if (memo.has(start)) return memo.get(start);

    const maxLen = Math.min(n - start, 7);
    for (let len = maxLen; len >= 1; len -= 1) {
      const end = start + len;
      const slice = chars.slice(start, end).join('');
      if (!isValidSyllable(slice, end === n)) continue;
      const rest = solve(end);
      if (rest !== null) {
        const res = [slice, ...rest];
        memo.set(start, res);
        return res;
      }
    }

    memo.set(start, null);
    return null;
  }

  return solve(0);
}

export function formatPinyinHtml(pinyinStr) {
  const raw = String(pinyinStr ?? '');
  if (!raw) return '';

  const parts = raw.split(/([a-zA-ZāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛÜ]+)/);
  return parts.map((part, idx) => {
    if (!part) return '';
    if (idx % 2 === 0) return escapeText(part);

    const syllables = splitPinyinWord(part);
    if (!syllables) {
      const { tone, marks } = detectTone(part);
      if (marks === 1) {
        return `<span class="tone-${tone}">${escapeText(part)}</span>`;
      }
      return escapeText(part);
    }

    return syllables.map((syl) => {
      const { tone } = detectTone(syl);
      return `<span class="tone-${tone}">${escapeText(syl)}</span>`;
    }).join('');
  }).join('');
}

// ---------------- Display Preferences Modal ----------------
const THEME_OPTIONS = [
  { id: 'warm', name: 'Giấy ấm', desc: 'Dịu mắt, mặc định', swatchBg: '#FAF7F2', swatchCard: '#FFFFFF', swatchText: '#1E2226' },
  { id: 'light', name: 'Sáng tinh', desc: 'Tương phản rõ nét', swatchBg: '#F4F7FB', swatchCard: '#FFFFFF', swatchText: '#0F172A' },
  { id: 'dark', name: 'Tối dịu mắt', desc: 'Học ban đêm ít chói', swatchBg: '#12161C', swatchCard: '#1B212A', swatchText: '#E6EDF5' },
];

const SCALE_OPTIONS = [
  { id: 'sm', label: 'A-', title: 'Nhỏ' },
  { id: 'md', label: 'A', title: 'Vừa' },
  { id: 'lg', label: 'A+', title: 'Lớn' },
  { id: 'xl', label: 'A++', title: 'Rất lớn' },
];

export function openDisplayPrefsModal(openModalFn, closeModalFn) {
  function renderContent() {
    const prefs = getUiPrefs();
    const dialog = openModalFn(`
      <div class="flex-between mb-3">
        <div>
          <h3 style="margin:0">🎨 Tùy chỉnh hiển thị &amp; Dễ đọc</h3>
          <div class="text-xs text-muted mt-2">Cài đặt tự động lưu trên trình duyệt của bạn</div>
        </div>
        <button class="btn btn-ghost btn-sm" id="dp-close" type="button" aria-label="Đóng">✕</button>
      </div>

      <div class="grid" style="gap:16px">
        <div>
          <div class="label">Chế độ nền</div>
          <div class="display-prefs-grid">
            ${THEME_OPTIONS.map((t) => `
              <button type="button" class="theme-choice ${prefs.theme === t.id ? 'active' : ''}" data-theme-choice="${t.id}">
                <span class="theme-swatch" style="background:${t.swatchBg};border-color:${t.swatchText}22">
                  <span class="theme-swatch-card" style="background:${t.swatchCard};color:${t.swatchText}">汉</span>
                </span>
                <span class="theme-choice-name">${t.name}</span>
                <span class="text-xs text-muted">${t.desc}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div>
          <div class="label">Cỡ chữ đọc (giao diện &amp; chữ Hán)</div>
          <div class="scale-choice-grid">
            ${SCALE_OPTIONS.map((s) => `
              <button type="button" class="scale-choice ${prefs.fontScale === s.id ? 'active' : ''}" data-scale-choice="${s.id}">
                <strong>${s.label}</strong>
                <span>${s.title}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="pref-toggle-card">
          <div class="flex-between">
            <div>
              <div style="font-weight:700">Màu thanh điệu Pinyin</div>
              <div class="text-xs text-muted">Tô màu 4 thanh điệu giúp phân biệt dấu nhanh hơn</div>
            </div>
            <button type="button" class="btn btn-sm ${prefs.toneColors ? 'btn-jade' : 'btn-outline'}" id="dp-toggle-tones">
              ${prefs.toneColors ? '✓ Đang bật' : 'Đang tắt'}
            </button>
          </div>
          <div class="tone-preview-box">
            <div class="zh" style="font-size:20px;font-weight:700">妈 · 麻 · 马 · 骂</div>
            <div style="font-size:16px;font-weight:600">${formatPinyinHtml('mā · má · mǎ · mà · nǐ hǎo')}</div>
            <div class="tone-legend">
              <span class="tone-1">● Thanh 1 (ngang)</span>
              <span class="tone-2">● Thanh 2 (sắc)</span>
              <span class="tone-3">● Thanh 3 (hỏi/nặng)</span>
              <span class="tone-4">● Thanh 4 (huyền)</span>
            </div>
          </div>
        </div>

        <div class="pref-toggle-card">
          <div class="flex-between">
            <div>
              <div style="font-weight:700">Chế độ Tập trung (Focus Mode)</div>
              <div class="text-xs text-muted">Ẩn thanh bên và căn giữa nội dung học (phím tắt Alt+F)</div>
            </div>
            <button type="button" class="btn btn-sm ${prefs.focusMode ? 'btn-primary' : 'btn-outline'}" id="dp-toggle-focus">
              ${prefs.focusMode ? '✓ Đang bật' : 'Đang tắt'}
            </button>
          </div>
        </div>

        <div class="flex-between">
          <button type="button" class="btn btn-ghost btn-sm" id="dp-reset">↺ Đặt lại mặc định</button>
          <button type="button" class="btn btn-primary" id="dp-done">Xong</button>
        </div>
      </div>
    `);

    dialog.querySelector('#dp-close').onclick = closeModalFn;
    dialog.querySelector('#dp-done').onclick = closeModalFn;

    dialog.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      btn.onclick = () => {
        updateUiPrefs({ theme: btn.dataset.themeChoice });
        renderContent();
      };
    });

    dialog.querySelectorAll('[data-scale-choice]').forEach((btn) => {
      btn.onclick = () => {
        updateUiPrefs({ fontScale: btn.dataset.scaleChoice });
        renderContent();
      };
    });

    dialog.querySelector('#dp-toggle-tones').onclick = () => {
      updateUiPrefs({ toneColors: !getUiPrefs().toneColors });
      renderContent();
    };

    dialog.querySelector('#dp-toggle-focus').onclick = () => {
      toggleFocusMode();
      renderContent();
    };

    dialog.querySelector('#dp-reset').onclick = () => {
      updateUiPrefs({ ...DEFAULT_PREFS });
      renderContent();
    };
  }

  renderContent();
}
