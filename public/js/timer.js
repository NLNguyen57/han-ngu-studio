import { api, escapeHtml, formatDuration, openModal, closeModal, toast } from './app.js';

const CATEGORY_LABELS = {
  general: 'Tổng quan',
  srs: 'Ôn tập SRS',
  vocab: 'Từ vựng',
  grammar: 'Ngữ pháp',
  dictation: 'Dictation',
  reading: 'Đọc hiểu',
  pronunciation: 'Thu âm',
  news: 'Đọc báo',
  textbooks: 'Giáo trình',
};

let activeCategory = 'general';
let isTimerActive = false;
let isRunning = true;
let isIdlePaused = false;
let lastActivityAt = Date.now();
let sessionSeconds = 0;
let unsentSeconds = 0;
let sessionStartedAt = new Date().toISOString();

let todayBaseSeconds = 0;
let dailyGoalMinutes = 30;
let pomoWorkMin = 25;
let pomoBreakMin = 5;
let pomoEnabled = false;
let pomoPhase = 'work';
let pomoRemainingSec = 25 * 60;

let tickIntervalId = null;
let listenersBound = false;

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.7);
  } catch (_) {}
}

function fmtMMSS(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const rem = String(s % 60).padStart(2, '0');
  return `${m}:${rem}`;
}

function renderWidget() {
  const clock = document.getElementById('timer-clock');
  const dot = document.getElementById('timer-dot');
  const toggleBtn = document.getElementById('timer-toggle-btn');
  const pomoBadge = document.getElementById('timer-pomo-badge');
  const pomoBtn = document.getElementById('timer-pomo-btn');
  const fill = document.getElementById('timer-goal-fill');

  if (clock) clock.textContent = fmtMMSS(sessionSeconds);
  if (dot) dot.classList.toggle('paused', !isTimerActive || !isRunning || isIdlePaused);
  if (toggleBtn) toggleBtn.textContent = isRunning && !isIdlePaused ? '⏸' : '▶';

  if (pomoBadge && pomoBtn) {
    pomoBadge.classList.toggle('hidden', !pomoEnabled);
    pomoBtn.classList.toggle('active', pomoEnabled);
    pomoBadge.textContent = `${pomoPhase === 'work' ? '🍅' : '☕'} ${fmtMMSS(pomoRemainingSec)}`;
  }

  if (fill) {
    const totalToday = todayBaseSeconds + unsentSeconds;
    const pct = Math.min(100, Math.round((totalToday / (dailyGoalMinutes * 60)) * 100));
    fill.style.width = `${pct}%`;
  }
}

export async function refreshGoalProgress() {
  if (!isTimerActive) return;
  try {
    const stats = await api('/api/study-time/stats');
    todayBaseSeconds = stats.today_seconds || 0;
    dailyGoalMinutes = stats.daily_goal_minutes || 30;
    const { settings } = await api('/api/settings');
    pomoWorkMin = Math.max(5, Number(settings.pomodoro_work_min || 25));
    pomoBreakMin = Math.max(1, Number(settings.pomodoro_break_min || 5));
    if (!pomoEnabled) pomoRemainingSec = pomoWorkMin * 60;
    renderWidget();
  } catch (_) {}
}

export async function flushStudyTime(useBeacon = false) {
  if (!isTimerActive || unsentSeconds < 3) return;
  const secondsToSend = unsentSeconds;
  const payload = {
    category: activeCategory,
    duration_seconds: secondsToSend,
    started_at: sessionStartedAt,
    ended_at: new Date().toISOString(),
  };

  unsentSeconds = 0;
  sessionStartedAt = new Date().toISOString();
  todayBaseSeconds += secondsToSend;

  if (useBeacon && navigator.sendBeacon) {
    navigator.sendBeacon('/api/study-time/log', JSON.stringify(payload));
    return;
  }

  try {
    await api('/api/study-time/log', { method: 'POST', body: payload });
  } catch (_) {
    unsentSeconds += secondsToSend;
    todayBaseSeconds = Math.max(0, todayBaseSeconds - secondsToSend);
  }
}

export function setTimerCategory(category) {
  const nextCat = CATEGORY_LABELS[category] ? category : 'general';
  if (nextCat !== activeCategory) {
    flushStudyTime(false);
    activeCategory = nextCat;
  }
  const catEl = document.getElementById('timer-cat');
  if (catEl) catEl.textContent = CATEGORY_LABELS[activeCategory];
}

async function showTimerStatsModal() {
  await flushStudyTime(false);
  const stats = await api('/api/study-time/stats');
  const maxMin = Math.max(10, ...stats.series_7d.map((d) => d.minutes));

  const dialog = openModal(`
    <div class="flex-between mb-3">
      <h3 style="margin:0">⏱️ Thống kê thời gian học tập</h3>
      <button class="btn btn-ghost btn-sm" id="t-close">✕</button>
    </div>
    <div class="grid grid-3 mb-3">
      <div class="kpi-card">
        <div class="kpi-label">Hôm nay</div>
        <div class="kpi-value" style="font-size:20px">${formatDuration(stats.today_seconds)}</div>
        <div class="kpi-sub">Mục tiêu: ${stats.daily_goal_minutes} phút</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Chuỗi liên tiếp</div>
        <div class="kpi-value" style="font-size:20px">🔥 ${stats.streak_days} ngày</div>
        <div class="kpi-sub">Liên tục mỗi ngày</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Tổng tích lũy</div>
        <div class="kpi-value" style="font-size:20px">${formatDuration(stats.total_seconds)}</div>
        <div class="kpi-sub">Tất cả kỹ năng</div>
      </div>
    </div>

    <div class="mb-3">
      <div class="label">7 ngày gần nhất (phút)</div>
      <div style="display:flex;align-items:flex-end;gap:8px;height:110px;padding:8px 0;border-bottom:1px solid var(--border)">
        ${stats.series_7d.map((d) => {
          const h = Math.max(6, Math.round((d.minutes / maxMin) * 84));
          return `
            <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px">
              <span class="text-xs text-muted">${d.minutes}p</span>
              <div style="width:100%;max-width:34px;height:${h}px;background:var(--primary);border-radius:6px 6px 2px 2px"></div>
              <span class="text-xs">${escapeHtml(d.label)}</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <div class="mb-3">
      <div class="label">Phân bổ theo kỹ năng</div>
      ${stats.by_category.length === 0 ? '<p class="text-sm text-muted">Chưa có dữ liệu.</p>' : stats.by_category.map((c) => `
        <div class="flex-between text-sm" style="padding:4px 0">
          <span>${escapeHtml(CATEGORY_LABELS[c.category] || c.category)}</span>
          <strong>${formatDuration(c.seconds)}</strong>
        </div>
      `).join('')}
    </div>

    <div class="flex-between">
      <button class="btn btn-outline btn-sm" id="t-reset-session">Đặt lại đồng hồ phiên</button>
      <button class="btn btn-primary btn-sm" id="t-done">Đóng</button>
    </div>
  `);

  dialog.querySelector('#t-close').onclick = closeModal;
  dialog.querySelector('#t-done').onclick = closeModal;
  dialog.querySelector('#t-reset-session').onclick = () => {
    sessionSeconds = 0;
    renderWidget();
    toast('Đã đặt lại đồng hồ phiên hiện tại.');
  };
}

export function initStudyTimer() {
  if (listenersBound) return;
  listenersBound = true;

  const markActivity = () => {
    lastActivityAt = Date.now();
    if (isIdlePaused && isRunning && isTimerActive) {
      isIdlePaused = false;
      renderWidget();
    }
  };

  for (const evt of ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']) {
    window.addEventListener(evt, markActivity, { passive: true });
  }

  document.getElementById('timer-toggle-btn').addEventListener('click', () => {
    isRunning = !isRunning;
    isIdlePaused = false;
    lastActivityAt = Date.now();
    if (!isRunning) flushStudyTime(false);
    renderWidget();
  });

  document.getElementById('timer-pomo-btn').addEventListener('click', () => {
    pomoEnabled = !pomoEnabled;
    if (pomoEnabled) {
      pomoPhase = 'work';
      pomoRemainingSec = pomoWorkMin * 60;
      toast(`Đã bật Pomodoro (${pomoWorkMin} phút học / ${pomoBreakMin} phút nghỉ).`, 'success');
    } else {
      toast('Đã tắt chế độ Pomodoro.');
    }
    renderWidget();
  });

  document.getElementById('timer-stats-btn').addEventListener('click', showTimerStatsModal);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushStudyTime(true);
    }
  });
  window.addEventListener('beforeunload', () => {
    flushStudyTime(true);
  });
}

export function startStudyTimer() {
  stopStudyTimer();
  isTimerActive = true;
  isRunning = true;
  isIdlePaused = false;
  lastActivityAt = Date.now();
  sessionSeconds = 0;
  unsentSeconds = 0;
  todayBaseSeconds = 0;
  pomoEnabled = false;
  sessionStartedAt = new Date().toISOString();

  refreshGoalProgress();
  renderWidget();

  tickIntervalId = setInterval(() => {
    if (!isTimerActive || !isRunning || document.visibilityState === 'hidden') return;
    if (Date.now() - lastActivityAt > 180 * 1000) {
      if (!isIdlePaused) {
        isIdlePaused = true;
        flushStudyTime(false);
        renderWidget();
      }
      return;
    }

    sessionSeconds += 1;
    unsentSeconds += 1;

    if (pomoEnabled) {
      pomoRemainingSec -= 1;
      if (pomoRemainingSec <= 0) {
        playChime();
        if (pomoPhase === 'work') {
          pomoPhase = 'break';
          pomoRemainingSec = pomoBreakMin * 60;
          toast(`Hết phiên tập trung! Hãy nghỉ ngơi ${pomoBreakMin} phút.`, 'success');
        } else {
          pomoPhase = 'work';
          pomoRemainingSec = pomoWorkMin * 60;
          toast(`Hết giờ nghỉ! Bắt đầu phiên học ${pomoWorkMin} phút mới.`, 'success');
        }
      }
    }

    if (unsentSeconds >= 30) {
      flushStudyTime(false);
    }
    renderWidget();
  }, 1000);
}

export function stopStudyTimer() {
  if (tickIntervalId) {
    clearInterval(tickIntervalId);
    tickIntervalId = null;
  }
  isTimerActive = false;
  sessionSeconds = 0;
  unsentSeconds = 0;
  todayBaseSeconds = 0;
  pomoEnabled = false;
  renderWidget();
}
