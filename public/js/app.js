import {
  initStudyTimer,
  startStudyTimer,
  stopStudyTimer,
  flushStudyTime,
  setTimerCategory,
  refreshGoalProgress,
} from './timer.js';
import {
  initUiPrefs,
  toggleFocusMode,
  openDisplayPrefsModal,
  formatPinyinHtml,
} from './uiPrefs.js';
import { renderAuthView } from './authView.js';

export { formatPinyinHtml, openDisplayPrefsModal };

import { renderDashboard } from './views/dashboard.js';
import { renderVocab } from './views/vocab.js';
import { renderSrs } from './views/srs.js';
import { renderGrammar } from './views/grammar.js';
import { renderDictation } from './views/dictation.js';
import { renderReading } from './views/reading.js';
import { renderPronunciation } from './views/pronunciation.js';
import { renderNews } from './views/news.js';
import { renderTextbooks } from './views/textbooks.js';
import { renderAdmin } from './views/admin.js';

const ROUTES = {
  dashboard: { title: 'Tổng quan học tập', sub: 'Lộ trình rõ ràng & theo dõi tiến độ tiếng Trung mỗi ngày', cat: 'general', render: renderDashboard },
  srs: { title: 'Ôn thẻ nhớ thông minh (SRS)', sub: 'Nhắc lại đúng lúc trước khi quên theo thuật toán SM-2', cat: 'srs', render: renderSrs },
  vocab: { title: 'Từ vựng của tôi', sub: 'Tra cứu, nạp nhanh bài học HSK 1–4B và đồng bộ thư mục tự động', cat: 'vocab', render: renderVocab },
  grammar: { title: 'Ngữ pháp & Bài tập', sub: 'Nắm chắc cấu trúc câu HSK 1–4B và tự sinh bài luyện tập 4 dạng', cat: 'grammar', render: renderGrammar },
  dictation: { title: 'Nghe chép chính tả (Dictation)', sub: 'Luyện nghe viết từng câu từ HSK 1 đến HSK 4B và video thực tế', cat: 'dictation', render: renderDictation },
  reading: { title: 'Bài đọc cá nhân hóa', sub: 'Tạo đoạn văn từ chính vốn từ vựng và ngữ pháp bạn đã học', cat: 'reading', render: renderReading },
  pronunciation: { title: 'Luyện phát âm & Thu âm', sub: 'Thu âm giọng đọc, xem sóng âm và đối chiếu giọng chuẩn', cat: 'pronunciation', render: renderPronunciation },
  news: { title: 'Báo tiếng Trung (3 ngày/bài)', sub: 'Đọc tin tức thực tế và bấm chọn từ mới để lưu vào thẻ nhớ', cat: 'news', render: renderNews },
  textbooks: { title: 'Giáo trình PDF (HSK 1–4B)', sub: 'Đọc giáo trình chuẩn song song với danh sách từ vựng từng bài', cat: 'textbooks', render: renderTextbooks },
  admin: { title: 'Quản trị Admin', sub: 'Kiểm soát truy cập, duyệt thành viên, thiết bị và chống spam', cat: 'general', render: renderAdmin },
};

export const BOOK_LEVELS = [
  { level: 1, label: 'HSK 1' },
  { level: 2, label: 'HSK 2' },
  { level: 3, label: 'HSK 3' },
  { level: 4, label: 'HSK 4A' },
  { level: 5, label: 'HSK 4B' },
];

export function bookLabel(level) {
  return BOOK_LEVELS.find((b) => b.level === Number(level))?.label || `HSK ${level}`;
}

export let currentRoute = 'dashboard';
export let currentUser = null;
let currentCleanup = null;
let authMeta = { hasUsers: true, registrationMode: 'open' };

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function api(path, options = {}) {
  const opts = { ...options };
  if (opts.body && typeof opts.body !== 'string') {
    opts.headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    opts.body = JSON.stringify(opts.body);
  }
  const res = await fetch(path, opts);
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !path.startsWith('/api/auth/')) {
    handleUnauthorized();
    throw new Error(data.error || 'Phiên đăng nhập đã hết hạn.');
  }
  if (!res.ok) {
    throw new Error(data.error || data.message || `Lỗi HTTP ${res.status}`);
  }
  return data;
}

export function toast(message, type = 'info') {
  const box = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type === 'success' ? 'toast-success' : type === 'error' ? 'toast-error' : ''}`;
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3800);
}

export function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.round(Number(totalSeconds || 0)));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h} giờ ${m} phút`;
  if (m > 0) return `${m} phút ${s} giây`;
  return `${s} giây`;
}

export function openModal(html) {
  const backdrop = document.getElementById('modal-backdrop');
  const dialog = document.getElementById('modal-dialog');
  dialog.innerHTML = html;
  backdrop.classList.remove('hidden');
  return dialog;
}

export function closeModal() {
  document.getElementById('modal-backdrop').classList.add('hidden');
  document.getElementById('modal-dialog').innerHTML = '';
}

// ---------------- Chinese TTS Manager ----------------
class ChineseTTS {
  constructor() {
    this.voices = [];
    this.selectedVoiceURI = localStorage.getItem('hns_voice_uri') || '';
    this.rate = Number(localStorage.getItem('hns_tts_rate') || 0.92);
    this._loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => this._loadVoices();
    }
  }

  _loadVoices() {
    if (!('speechSynthesis' in window)) return;
    const all = window.speechSynthesis.getVoices() || [];
    this.voices = all.filter((v) => /zh|cmn|chinese/i.test(v.lang) || /chinese|mandarin|huihui|xiaoxiao|kangkang|yaoyao/i.test(v.name));
  }

  getVoices() {
    if (this.voices.length === 0) this._loadVoices();
    return this.voices;
  }

  setRate(r) {
    this.rate = Number(r) || 0.92;
    localStorage.setItem('hns_tts_rate', String(this.rate));
  }

  setVoice(uri) {
    this.selectedVoiceURI = uri;
    localStorage.setItem('hns_voice_uri', uri);
  }

  stop() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  speak(text, rateOverride = null) {
    if (!text) return;
    if (!('speechSynthesis' in window)) {
      toast('Trình duyệt không hỗ trợ đọc giọng nói TTS.', 'error');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    utter.rate = rateOverride ?? this.rate;

    const voices = this.getVoices();
    const chosen = voices.find((v) => v.voiceURI === this.selectedVoiceURI)
      || voices.find((v) => v.lang.toLowerCase().includes('zh-cn'))
      || voices[0];
    if (chosen) utter.voice = chosen;

    window.speechSynthesis.speak(utter);
  }
}

export const tts = new ChineseTTS();

// ---------------- Character-level LCS Diff ----------------
export function diffChinese(userInput, targetText) {
  const clean = (s) => Array.from(String(s || '').trim().replace(/[\s，。？！、；：“”‘’（）,.?!;:"'()]/g, ''));
  const u = clean(userInput);
  const t = clean(targetText);

  if (t.length === 0) return { accuracy: 0, tokens: [] };

  const dp = Array.from({ length: u.length + 1 }, () => new Array(t.length + 1).fill(0));
  for (let i = 1; i <= u.length; i++) {
    for (let j = 1; j <= t.length; j++) {
      if (u[i - 1] === t[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
      else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }

  const tokens = [];
  let i = u.length;
  let j = t.length;
  let matches = 0;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && u[i - 1] === t[j - 1]) {
      tokens.push({ ch: t[j - 1], status: 'ok' });
      matches += 1;
      i -= 1;
      j -= 1;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      tokens.push({ ch: t[j - 1], status: 'missing' });
      j -= 1;
    } else {
      tokens.push({ ch: u[i - 1], status: 'wrong' });
      i -= 1;
    }
  }

  tokens.reverse();
  const accuracy = Math.round((matches / Math.max(t.length, u.length)) * 100);
  return { accuracy, tokens };
}

export async function refreshDueBadge() {
  if (!currentUser) return;
  try {
    const data = await api('/api/srs/queue?limit=100');
    const due = Number(data.due_count || 0);
    const badge = document.getElementById('nav-srs-due');
    if (badge) badge.textContent = String(due);
    const mobileBadge = document.getElementById('mobile-srs-due');
    if (mobileBadge) {
      mobileBadge.textContent = due > 99 ? '99+' : String(due);
      mobileBadge.classList.toggle('hidden', due <= 0);
    }
  } catch (_) {}
}

export function closeMobileSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebar-backdrop')?.classList.add('hidden');
}

export function openMobileSidebar() {
  document.getElementById('sidebar')?.classList.add('open');
  document.getElementById('sidebar-backdrop')?.classList.remove('hidden');
}

export async function refreshAdminPendingBadge() {
  const badge = document.getElementById('nav-admin-pending');
  if (!badge) return;
  if (!currentUser || currentUser.role !== 'admin') {
    badge.classList.add('hidden');
    return;
  }
  try {
    const data = await api('/api/admin/overview');
    const pending = Number(data?.summary?.pending_users || 0);
    badge.textContent = String(pending);
    badge.classList.toggle('hidden', pending <= 0);
  } catch (_) {}
}

export async function navigate(route, params = {}) {
  if (!currentUser) return;
  if (route === 'admin' && currentUser.role !== 'admin') {
    route = 'dashboard';
  }
  const def = ROUTES[route] || ROUTES.dashboard;
  currentRoute = ROUTES[route] ? route : 'dashboard';

  if (typeof currentCleanup === 'function') {
    try { currentCleanup(); } catch (_) {}
    currentCleanup = null;
  }

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.route === currentRoute);
  });
  document.querySelectorAll('.mobile-nav-item[data-route]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.route === currentRoute);
  });
  closeMobileSidebar();

  document.getElementById('page-heading').textContent = def.title;
  document.getElementById('page-subheading').textContent = def.sub;
  setTimerCategory(def.cat);

  const root = document.getElementById('view-root');
  root.innerHTML = '<div class="loading-box">Đang tải...</div>';

  try {
    const cleanup = await def.render(root, params);
    if (typeof cleanup === 'function') currentCleanup = cleanup;
    refreshDueBadge();
  } catch (err) {
    root.innerHTML = `<div class="card"><h3>Đã xảy ra lỗi</h3><p class="text-muted">${escapeHtml(err.message)}</p></div>`;
  }
}

async function showSettingsModal() {
  try {
    const { settings } = await api('/api/settings');
    const dialog = openModal(`
      <div class="flex-between mb-3">
        <h3 style="margin:0">⚙️ Cài đặt tài khoản học</h3>
        <button class="btn btn-ghost btn-sm" id="modal-close-x">✕</button>
      </div>
      <form id="settings-form" class="grid" style="gap:12px">
        <div class="grid grid-2">
          <div>
            <label class="label">Mục tiêu học mỗi ngày (phút)</label>
            <input class="input" type="number" min="5" max="300" name="daily_goal_minutes" value="${escapeHtml(settings.daily_goal_minutes)}" />
          </div>
          <div>
            <label class="label">Chu kỳ tự động cập nhật báo (ngày)</label>
            <input class="input" type="number" min="1" max="30" name="news_interval_days" value="${escapeHtml(settings.news_interval_days)}" />
          </div>
        </div>
        <div class="grid grid-2">
          <div>
            <label class="label">Pomodoro học (phút)</label>
            <input class="input" type="number" min="5" max="90" name="pomodoro_work_min" value="${escapeHtml(settings.pomodoro_work_min)}" />
          </div>
          <div>
            <label class="label">Pomodoro nghỉ (phút)</label>
            <input class="input" type="number" min="1" max="30" name="pomodoro_break_min" value="${escapeHtml(settings.pomodoro_break_min)}" />
          </div>
        </div>
        <hr style="border:none;border-top:1px solid var(--border);margin:4px 0" />
        <div class="text-sm text-muted">Tùy chọn nâng cao: Kết nối API tương thích OpenAI để tạo bài đọc bằng AI (nếu để trống, hệ thống dùng bộ sinh bài đọc thông minh offline).</div>
        <div>
          <label class="label">AI API URL (tùy chọn)</label>
          <input class="input" type="text" name="ai_api_url" placeholder="https://api.openai.com/v1/chat/completions" value="${escapeHtml(settings.ai_api_url)}" />
        </div>
        <div class="grid grid-2">
          <div>
            <label class="label">AI API Key</label>
            <input class="input" type="password" name="ai_api_key" value="${escapeHtml(settings.ai_api_key)}" />
          </div>
          <div>
            <label class="label">Tên Model</label>
            <input class="input" type="text" name="ai_model" placeholder="gpt-4o-mini" value="${escapeHtml(settings.ai_model)}" />
          </div>
        </div>
        <div class="flex-between mt-2">
          <button type="button" class="btn btn-outline" id="settings-cancel">Đóng</button>
          <button type="submit" class="btn btn-primary">Lưu cài đặt</button>
        </div>
      </form>
    `);

    dialog.querySelector('#modal-close-x').onclick = closeModal;
    dialog.querySelector('#settings-cancel').onclick = closeModal;
    dialog.querySelector('#settings-form').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = Object.fromEntries(fd.entries());
      await api('/api/settings', { method: 'PUT', body: payload });
      toast('Đã lưu cài đặt thành công!', 'success');
      refreshGoalProgress();
      closeModal();
    };
  } catch (err) {
    toast(err.message, 'error');
  }
}

function showChangePasswordModal() {
  const dialog = openModal(`
    <div class="flex-between mb-3">
      <h3 style="margin:0">🔑 Đổi mật khẩu</h3>
      <button class="btn btn-ghost btn-sm" id="cp-close">✕</button>
    </div>
    <form id="cp-form" class="grid" style="gap:12px">
      <div>
        <label class="label">Mật khẩu hiện tại</label>
        <input class="input" type="password" name="current_password" required />
      </div>
      <div>
        <label class="label">Mật khẩu mới (tối thiểu 6 ký tự)</label>
        <input class="input" type="password" name="new_password" required minlength="6" />
      </div>
      <div>
        <label class="label">Nhập lại mật khẩu mới</label>
        <input class="input" type="password" name="confirm_password" required minlength="6" />
      </div>
      <div class="flex-between mt-2">
        <button type="button" class="btn btn-outline" id="cp-cancel">Hủy</button>
        <button type="submit" class="btn btn-primary">Cập nhật mật khẩu</button>
      </div>
    </form>
  `);

  dialog.querySelector('#cp-close').onclick = closeModal;
  dialog.querySelector('#cp-cancel').onclick = closeModal;
  dialog.querySelector('#cp-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target).entries());
    if (fd.new_password !== fd.confirm_password) {
      return toast('Mật khẩu mới nhập lại không khớp.', 'error');
    }
    try {
      await api('/api/auth/change-password', {
        method: 'POST',
        body: { current_password: fd.current_password, new_password: fd.new_password },
      });
      toast('Đã đổi mật khẩu thành công!', 'success');
      closeModal();
    } catch (err) {
      toast(err.message, 'error');
    }
  };
}

function renderUserProfileCard(user) {
  const card = document.getElementById('user-profile-card');
  if (!card || !user) return;
  const initial = Array.from(user.display_name || user.username || 'U')[0].toUpperCase();
  const roleLabel = user.role === 'admin' ? 'Admin' : 'Thành viên';

  card.innerHTML = `
    <div class="user-row">
      <div class="user-avatar">${escapeHtml(initial)}</div>
      <div class="user-meta">
        <div class="user-name">${escapeHtml(user.display_name)}</div>
        <div class="user-handle">@${escapeHtml(user.username)} · ${roleLabel}</div>
      </div>
    </div>
    <div class="user-actions">
      <button class="btn btn-outline btn-sm" id="btn-change-pwd" style="padding:5px 6px;font-size:11.5px">🔑 Đổi MK</button>
      <button class="btn btn-outline btn-sm" id="btn-logout" style="padding:5px 6px;font-size:11.5px">🚪 Đăng xuất</button>
    </div>
  `;

  card.querySelector('#btn-change-pwd').onclick = showChangePasswordModal;
  card.querySelector('#btn-logout').onclick = async () => {
    await flushStudyTime(false);
    stopStudyTimer();
    try {
      await api('/api/auth/logout', { method: 'POST', body: {} });
    } catch (_) {}
    currentUser = null;
    if (typeof currentCleanup === 'function') {
      try { currentCleanup(); } catch (_) {}
      currentCleanup = null;
    }
    closeModal();
    toast('Đã đăng xuất.');
    showAuthScreen({ refresh: true });
  };
}

function handleUnauthorized() {
  if (!currentUser) return;
  currentUser = null;
  stopStudyTimer();
  if (typeof currentCleanup === 'function') {
    try { currentCleanup(); } catch (_) {}
    currentCleanup = null;
  }
  closeModal();
  showAuthScreen({ refresh: true });
}

async function showAuthScreen({
  hasUsers = authMeta.hasUsers,
  registrationMode = authMeta.registrationMode,
  refresh = false,
} = {}) {
  toggleFocusMode(false);
  closeMobileSidebar();
  const adminBtn = document.getElementById('nav-admin-btn');
  if (adminBtn) adminBtn.classList.add('hidden');

  const authEl = document.getElementById('auth-screen');
  const appEl = document.getElementById('app-shell');
  appEl.classList.add('hidden');
  authEl.classList.remove('hidden');

  renderAuthView(authEl, {
    hasUsers,
    registrationMode,
    onAuthenticated: (user) => enterAuthenticatedApp(user),
  });

  if (refresh) {
    try {
      const me = await api('/api/auth/me');
      authMeta = {
        hasUsers: Boolean(me.has_users),
        registrationMode: me.registration_mode || 'open',
      };
      if (!me.authenticated) {
        renderAuthView(authEl, {
          hasUsers: authMeta.hasUsers,
          registrationMode: authMeta.registrationMode,
          onAuthenticated: (user) => enterAuthenticatedApp(user),
        });
      }
    } catch (_) {}
  }
}

function enterAuthenticatedApp(user) {
  currentUser = user;
  document.getElementById('auth-screen').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');
  const adminBtn = document.getElementById('nav-admin-btn');
  if (adminBtn) adminBtn.classList.toggle('hidden', user.role !== 'admin');
  renderUserProfileCard(user);
  startStudyTimer();
  if (user.role === 'admin') {
    refreshAdminPendingBadge();
  }
  navigate('dashboard');
}

async function bootstrap() {
  initUiPrefs({ onCloseSidebar: closeMobileSidebar });

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.route));
  });

  document.querySelectorAll('.mobile-nav-item[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.route));
  });

  document.getElementById('mobile-more-btn')?.addEventListener('click', () => {
    const sidebar = document.getElementById('sidebar');
    if (sidebar?.classList.contains('open')) closeMobileSidebar();
    else openMobileSidebar();
  });

  document.getElementById('btn-mobile-menu').addEventListener('click', () => {
    const sidebar = document.getElementById('sidebar');
    if (sidebar?.classList.contains('open')) closeMobileSidebar();
    else openMobileSidebar();
  });

  document.getElementById('btn-close-sidebar')?.addEventListener('click', closeMobileSidebar);
  document.getElementById('sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);

  document.getElementById('btn-focus-mode')?.addEventListener('click', () => {
    const on = toggleFocusMode();
    toast(on ? 'Đã bật Chế độ Tập trung (nhấn Esc hoặc Alt+F để thoát).' : 'Đã tắt Chế độ Tập trung.');
  });

  document.getElementById('btn-display-prefs')?.addEventListener('click', () => {
    openDisplayPrefsModal(openModal, closeModal);
  });

  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });

  document.getElementById('btn-open-settings').addEventListener('click', showSettingsModal);

  initStudyTimer();

  try {
    const me = await api('/api/auth/me');
    authMeta = {
      hasUsers: Boolean(me.has_users),
      registrationMode: me.registration_mode || 'open',
    };
    if (me.authenticated && me.user) {
      enterAuthenticatedApp(me.user);
    } else {
      showAuthScreen({
        hasUsers: authMeta.hasUsers,
        registrationMode: authMeta.registrationMode,
      });
    }
  } catch (err) {
    showAuthScreen({ hasUsers: true, registrationMode: 'open' });
    toast('Không kết nối được máy chủ: ' + err.message, 'error');
  }
}

bootstrap();
