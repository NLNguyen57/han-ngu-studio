import { api, bookLabel, escapeHtml, formatDuration, navigate } from '../app.js';

const CAT_NAMES = {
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

export async function renderDashboard(root) {
  const data = await api('/api/dashboard');
  const { vocab_stats: vs, grammar_stats: gs, dictation_stats: ds, study_time: st, curriculum_progress: cp, news } = data;

  const goalSec = Math.max(300, (st.daily_goal_minutes || 30) * 60);
  const pctGoal = Math.min(100, Math.round((st.today_seconds / goalSec) * 100));
  const circumference = 2 * Math.PI * 36;
  const dashOffset = circumference - (pctGoal / 100) * circumference;

  const maxChartMin = Math.max(15, ...st.series_7d.map((d) => d.minutes));
  const totalCatSec = Math.max(1, st.by_category.reduce((s, c) => s + Number(c.seconds || 0), 0));

  const hoursLeft = news.status?.hours_remaining ?? 72;
  const newsCountdown = hoursLeft <= 0
    ? 'Sẵn sàng cập nhật bài mới ngay'
    : `Còn khoảng ${hoursLeft >= 24 ? `${Math.floor(hoursLeft / 24)} ngày ${Math.round(hoursLeft % 24)} giờ` : `${hoursLeft} giờ`} nữa tự cập nhật`;

  root.innerHTML = `
    <div class="card mb-3" style="background:linear-gradient(120deg, #FFFFFF 0%, #FDF6EC 100%)">
      <div class="flex-between">
        <div class="flex gap-3" style="align-items:center">
          <svg width="88" height="88" viewBox="0 0 88 88" aria-label="Mục tiêu hôm nay">
            <circle cx="44" cy="44" r="36" fill="none" stroke="#E8E1D5" stroke-width="8"></circle>
            <circle cx="44" cy="44" r="36" fill="none" stroke="#2E7D5B" stroke-width="8"
              stroke-linecap="round"
              stroke-dasharray="${circumference.toFixed(1)}"
              stroke-dashoffset="${dashOffset.toFixed(1)}"
              transform="rotate(-90 44 44)"></circle>
            <text x="44" y="48" text-anchor="middle" font-size="16" font-weight="800" fill="#1E2226">${pctGoal}%</text>
          </svg>
          <div>
            <div class="flex gap-2">
              <span class="badge badge-mastered">🔥 Chuỗi học: ${st.streak_days} ngày</span>
              <span class="badge badge-hsk">Mục tiêu: ${st.daily_goal_minutes} phút/ngày</span>
            </div>
            <h2 style="margin:6px 0 2px;font-size:20px">Chào mừng bạn trở lại Hán Ngữ Studio!</h2>
            <div class="text-sm text-muted">
              Hôm nay bạn đã học <strong>${formatDuration(st.today_seconds)}</strong> · Hiện có <strong>${vs.due_now}</strong> thẻ từ vựng cần ôn tập.
            </div>
          </div>
        </div>
        <div class="flex gap-2">
          <button class="btn btn-outline" id="dash-go-vocab">＋ Đẩy từ mới</button>
          <button class="btn btn-primary btn-lg" id="dash-go-srs">🎴 Ôn tập SRS ngay (${vs.due_now})</button>
        </div>
      </div>
    </div>

    <div class="grid grid-4 mb-3">
      <div class="kpi-card">
        <div class="kpi-label">Từ vựng đã học</div>
        <div class="kpi-value">${vs.total}</div>
        <div class="kpi-sub">Thuộc: ${vs.mastered} · Đang ôn: ${vs.review + vs.learning} · Mới: ${vs.new}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Cần ôn hôm nay (SRS)</div>
        <div class="kpi-value" style="color:var(--primary)">${vs.due_now}</div>
        <div class="kpi-sub">Thuật toán SM-2 tự động hẹn lịch</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Ngữ pháp đã nạp</div>
        <div class="kpi-value">${gs.total}</div>
        <div class="kpi-sub">Thành thạo TB: ${gs.avg_mastery}% · ${gs.attempts_count} bài tập</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Luyện nghe &amp; Đọc &amp; Thu âm</div>
        <div class="kpi-value">${ds.avg_accuracy}%</div>
        <div class="kpi-sub">${ds.total_attempts} lượt Dictation · ${data.readings_count} bài đọc · ${data.recordings_count} thu âm</div>
      </div>
    </div>

    <div class="grid grid-2 mb-3">
      <div class="card">
        <div class="card-title">
          <span>📈 Thời gian học 7 ngày qua</span>
          <span class="text-xs text-muted">Tổng: ${formatDuration(st.total_seconds)}</span>
        </div>
        <svg viewBox="0 0 420 155" width="100%" height="165" style="overflow:visible">
          ${st.series_7d.map((d, i) => {
            const x = 16 + i * 57;
            const barH = Math.max(4, Math.round((d.minutes / maxChartMin) * 100));
            const y = 122 - barH;
            return `
              <g>
                <text x="${x + 18}" y="${y - 6}" text-anchor="middle" font-size="11" fill="#5F6770">${d.minutes}p</text>
                <rect x="${x}" y="${y}" width="36" height="${barH}" rx="6" fill="${i === 6 ? '#C83E37' : '#E2A99E'}"></rect>
                <text x="${x + 18}" y="142" text-anchor="middle" font-size="11" fill="#5F6770">${escapeHtml(d.label)}</text>
              </g>
            `;
          }).join('')}
        </svg>
        <div class="mt-2">
          <div class="label">Phân bổ kỹ năng</div>
          ${st.by_category.length === 0
            ? '<div class="text-xs text-muted">Hãy học một vài phút để xem thống kê kỹ năng.</div>'
            : st.by_category.slice(0, 5).map((c) => {
                const p = Math.round((c.seconds / totalCatSec) * 100);
                return `
                  <div style="margin-bottom:6px">
                    <div class="flex-between text-xs">
                      <span>${escapeHtml(CAT_NAMES[c.category] || c.category)}</span>
                      <span>${formatDuration(c.seconds)} (${p}%)</span>
                    </div>
                    <div class="progress-track" style="height:6px;margin-top:3px">
                      <div class="progress-fill" style="width:${p}%;background:var(--primary)"></div>
                    </div>
                  </div>
                `;
              }).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>🎓 Tiến độ Giáo trình chuẩn HSK 1–4B</span>
          <button class="btn btn-ghost btn-sm" id="dash-go-textbooks">Mở PDF giáo trình →</button>
        </div>
        <div class="grid" style="gap:12px">
          ${cp.map((lvl) => {
            const vp = lvl.vocab_total ? Math.round((lvl.vocab_learned / lvl.vocab_total) * 100) : 0;
            const gp = lvl.grammar_total ? Math.round((lvl.grammar_learned / lvl.grammar_total) * 100) : 0;
            return `
              <div>
                <div class="flex-between text-sm">
                  <strong>${escapeHtml(lvl.label || bookLabel(lvl.hsk_level))}</strong>
                  <span class="text-xs text-muted">Từ vựng ${lvl.vocab_learned}/${lvl.vocab_total} (${vp}%) · Ngữ pháp ${lvl.grammar_learned}/${lvl.grammar_total} (${gp}%)</span>
                </div>
                <div class="progress-track" style="margin-top:5px">
                  <div class="progress-fill" style="width:${vp}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>📰 Bài báo tiếng Trung mới nhất (Cập nhật mỗi ${news.status?.interval_days || 3} ngày)</span>
        <span class="badge badge-hsk">${escapeHtml(newsCountdown)}</span>
      </div>
      ${news.latest ? `
        <div class="flex-between">
          <div style="max-width:780px">
            <div class="zh" style="font-size:20px;font-weight:700">${escapeHtml(news.latest.title)}</div>
            <div class="text-xs text-muted mt-2">${escapeHtml(news.latest.source_name)} · Ước tính HSK ${news.latest.hsk_level_est}</div>
            <p class="text-sm text-muted" style="margin:8px 0 0">${escapeHtml(news.latest.summary_vi)}</p>
          </div>
          <button class="btn btn-jade" id="dash-go-news">Đọc &amp; Đào từ vựng →</button>
        </div>
      ` : '<p class="text-muted">Chưa có bài báo nào.</p>'}
    </div>
  `;

  root.querySelector('#dash-go-srs').onclick = () => navigate('srs');
  root.querySelector('#dash-go-vocab').onclick = () => navigate('vocab');
  root.querySelector('#dash-go-textbooks').onclick = () => navigate('textbooks');
  const newsBtn = root.querySelector('#dash-go-news');
  if (newsBtn) newsBtn.onclick = () => navigate('news');
}
