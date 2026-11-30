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
  const remainMin = Math.max(1, Math.ceil((goalSec - (st.today_seconds || 0)) / 60));
  const circumference = 2 * Math.PI * 36;
  const dashOffset = circumference - (pctGoal / 100) * circumference;

  const maxChartMin = Math.max(15, ...st.series_7d.map((d) => d.minutes));
  const totalCatSec = Math.max(1, st.by_category.reduce((s, c) => s + Number(c.seconds || 0), 0));

  const hoursLeft = news.status?.hours_remaining ?? 72;
  const newsCountdown = hoursLeft <= 0
    ? 'Sẵn sàng cập nhật bài mới ngay'
    : `Còn khoảng ${hoursLeft >= 24 ? `${Math.floor(hoursLeft / 24)} ngày ${Math.round(hoursLeft % 24)} giờ` : `${hoursLeft} giờ`} nữa tự cập nhật`;

  const isBrandNew = Number(vs.total || 0) === 0;
  const srsDoneToday = !isBrandNew && Number(vs.due_now || 0) === 0;
  const goalDoneToday = pctGoal >= 100;
  const skillDoneToday = (Number(ds.total_attempts || 0) + Number(data.readings_count || 0) + Number(data.recordings_count || 0)) > 0;

  root.innerHTML = `
    <div class="card mb-3" style="background:var(--hero-gradient)">
      <div class="flex-between">
        <div class="flex gap-3" style="align-items:center">
          <svg width="88" height="88" viewBox="0 0 88 88" aria-label="Mục tiêu hôm nay" style="flex-shrink:0">
            <circle cx="44" cy="44" r="36" fill="none" stroke="var(--border)" stroke-width="8"></circle>
            <circle cx="44" cy="44" r="36" fill="none" stroke="var(--jade)" stroke-width="8"
              stroke-linecap="round"
              stroke-dasharray="${circumference.toFixed(1)}"
              stroke-dashoffset="${dashOffset.toFixed(1)}"
              transform="rotate(-90 44 44)"></circle>
            <text x="44" y="49" text-anchor="middle" font-size="16" font-weight="800" fill="var(--text)">${pctGoal}%</text>
          </svg>
          <div>
            <div class="flex gap-2" style="flex-wrap:wrap">
              <span class="badge badge-mastered">🔥 Chuỗi học: ${st.streak_days} ngày</span>
              <span class="badge badge-hsk">Mục tiêu: ${st.daily_goal_minutes} phút/ngày</span>
            </div>
            <h2 style="margin:6px 0 4px;font-size:calc(20px * var(--font-scale))">
              ${isBrandNew ? 'Chào mừng bạn đến với Hán Ngữ Studio!' : 'Chào mừng bạn trở lại Hán Ngữ Studio!'}
            </h2>
            <div class="text-sm text-muted">
              ${isBrandNew
                ? 'Hãy bắt đầu với 3 bước đơn giản bên dưới để nạp bài học HSK 1 đầu tiên.'
                : `Hôm nay bạn đã học <strong>${formatDuration(st.today_seconds)}</strong> · Hiện có <strong>${vs.due_now}</strong> thẻ từ vựng cần ôn tập.`}
            </div>
          </div>
        </div>
        <div class="flex gap-2" style="flex-wrap:wrap">
          <button class="btn btn-outline" id="dash-go-vocab">＋ Đẩy từ mới</button>
          <button class="btn btn-primary btn-lg" id="dash-go-srs">🎴 Ôn tập SRS ngay (${vs.due_now})</button>
        </div>
      </div>
    </div>

    <div class="today-plan-card mb-3">
      <div class="card-title">
        <span>${isBrandNew ? '🧭 Hôm nay làm gì? — Bắt đầu học trong 3 bước đơn giản' : '🧭 Hôm nay làm gì? — Kế hoạch học tập hôm nay'}</span>
        <span class="badge badge-hsk">${isBrandNew ? 'Hướng dẫn cho người mới' : `${[srsDoneToday, goalDoneToday, skillDoneToday].filter(Boolean).length}/3 gợi ý`}</span>
      </div>
      ${isBrandNew ? `
        <div class="plan-steps-grid">
          <div class="plan-step">
            <div>
              <div class="plan-step-head">
                <span class="plan-step-num">1</span>
                <strong>Nạp Bài 1 HSK 1</strong>
              </div>
              <p class="text-xs text-muted" style="margin:8px 0 0">Đẩy nhanh từ vựng &amp; ngữ pháp chuẩn từ giáo trình chỉ với 1 click.</p>
            </div>
            <button class="btn btn-primary btn-sm w-full" id="plan-step-curriculum">🚀 Mở giáo trình HSK 1 →</button>
          </div>
          <div class="plan-step">
            <div>
              <div class="plan-step-head">
                <span class="plan-step-num">2</span>
                <strong>Ôn 10 thẻ từ vựng</strong>
              </div>
              <p class="text-xs text-muted" style="margin:8px 0 0">Lật thẻ, nghe phát âm chuẩn và chấm mức độ nhớ theo SM-2.</p>
            </div>
            <button class="btn btn-outline btn-sm w-full" id="plan-step-srs">🎴 Vào ôn thẻ nhớ →</button>
          </div>
          <div class="plan-step">
            <div>
              <div class="plan-step-head">
                <span class="plan-step-num">3</span>
                <strong>Nghe chép 1 câu ngắn</strong>
              </div>
              <p class="text-xs text-muted" style="margin:8px 0 0">Làm quen phản xạ nghe và gõ lại chữ Hán theo tốc độ chậm.</p>
            </div>
            <button class="btn btn-outline btn-sm w-full" id="plan-step-dictation">🎧 Luyện nghe chép →</button>
          </div>
        </div>
      ` : `
        <div class="plan-steps-grid">
          <div class="plan-step ${srsDoneToday ? 'is-done' : ''}">
            <div>
              <div class="plan-step-head">
                <span class="plan-step-num">${srsDoneToday ? '✓' : '1'}</span>
                <strong>Ôn thẻ nhớ đến hạn</strong>
              </div>
              <p class="text-xs text-muted" style="margin:8px 0 0">
                ${srsDoneToday
                  ? 'Tuyệt vời! Bạn đã hoàn thành toàn bộ thẻ đến hạn.'
                  : `Còn <strong>${vs.due_now}</strong> thẻ đang chờ bạn ôn lại trước khi quên.`}
              </p>
            </div>
            <button class="btn ${srsDoneToday ? 'btn-outline' : 'btn-primary'} btn-sm w-full" id="plan-step-srs">
              ${srsDoneToday ? '✓ Đã xong — Ôn thêm hoặc xem từ' : `🎴 Ôn ngay (${vs.due_now} thẻ)`}
            </button>
          </div>

          <div class="plan-step ${goalDoneToday ? 'is-done' : ''}">
            <div>
              <div class="plan-step-head">
                <span class="plan-step-num">${goalDoneToday ? '✓' : '2'}</span>
                <strong>Mục tiêu ${st.daily_goal_minutes} phút/ngày</strong>
              </div>
              <p class="text-xs text-muted" style="margin:8px 0 0">
                ${goalDoneToday
                  ? `Đã đạt ${pctGoal}% mục tiêu hôm nay (${formatDuration(st.today_seconds)}).`
                  : `Đã đạt ${pctGoal}%. Còn khoảng <strong>${remainMin} phút</strong> nữa là hoàn thành.`}
              </p>
            </div>
            <button class="btn ${goalDoneToday ? 'btn-jade' : 'btn-outline'} btn-sm w-full" id="plan-step-vocab">
              ${goalDoneToday ? '🎉 Đã đạt mục tiêu hôm nay' : '📚 Đẩy thêm bài học mới →'}
            </button>
          </div>

          <div class="plan-step">
            <div>
              <div class="plan-step-head">
                <span class="plan-step-num">3</span>
                <strong>Luyện thêm 1 kỹ năng</strong>
              </div>
              <p class="text-xs text-muted" style="margin:8px 0 0">Kết hợp nghe chép, tạo bài đọc cá nhân hoặc đọc báo tiếng Trung.</p>
            </div>
            <div class="flex gap-2" style="flex-wrap:wrap">
              <button class="btn btn-outline btn-sm" id="plan-skill-dictation">🎧 Nghe chép</button>
              <button class="btn btn-outline btn-sm" id="plan-skill-reading">📖 Tạo bài đọc</button>
              <button class="btn btn-outline btn-sm" id="plan-skill-news">📰 Đọc báo</button>
            </div>
          </div>
        </div>
      `}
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
                <text x="${x + 18}" y="${y - 6}" text-anchor="middle" font-size="11" fill="var(--text-muted)">${d.minutes}p</text>
                <rect x="${x}" y="${y}" width="36" height="${barH}" rx="6" fill="var(--primary)" fill-opacity="${i === 6 ? '1' : '0.42'}"></rect>
                <text x="${x + 18}" y="142" text-anchor="middle" font-size="11" fill="var(--text-muted)">${escapeHtml(d.label)}</text>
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
            <div class="zh" style="font-size:calc(20px * var(--zh-scale));font-weight:700">${escapeHtml(news.latest.title)}</div>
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

  root.querySelector('#plan-step-curriculum')?.addEventListener('click', () => navigate('vocab', { tab: 'curriculum' }));
  root.querySelector('#plan-step-srs')?.addEventListener('click', () => navigate('srs'));
  root.querySelector('#plan-step-dictation')?.addEventListener('click', () => navigate('dictation'));
  root.querySelector('#plan-step-vocab')?.addEventListener('click', () => navigate('vocab', { tab: 'curriculum' }));
  root.querySelector('#plan-skill-dictation')?.addEventListener('click', () => navigate('dictation'));
  root.querySelector('#plan-skill-reading')?.addEventListener('click', () => navigate('reading'));
  root.querySelector('#plan-skill-news')?.addEventListener('click', () => navigate('news'));
}
