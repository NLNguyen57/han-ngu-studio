import {
  api,
  currentUser,
  escapeHtml,
  formatDuration,
  toast,
  openModal,
  closeModal,
  refreshAdminPendingBadge,
} from '../app.js';

let activeTab = 'overview'; // 'overview' | 'users' | 'access' | 'logs'
let userStatusFilter = 'all';
let userSearch = '';
let logEventFilter = 'all';
let logSearch = '';

const EVENT_LABELS = {
  login_ok: ['Đăng nhập OK', 'badge-mastered'],
  login_fail: ['Sai mật khẩu', 'badge-locked'],
  login_blocked: ['Chặn đăng nhập', 'badge-locked'],
  register_ok: ['Đăng ký OK', 'badge-mastered'],
  register_pending: ['Chờ duyệt ĐK', 'badge-pending'],
  register_blocked: ['Chặn đăng ký', 'badge-locked'],
  logout: ['Đăng xuất', 'badge-new'],
  session_evicted: ['Đá thiết bị cũ', 'badge-pending'],
  force_logout: ['Admin ép thoát', 'badge-locked'],
  rate_limited: ['Chặn Spam (429)', 'badge-locked'],
  admin_action: ['Thao tác Admin', 'badge-hsk'],
};

function fmtTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return escapeHtml(iso);
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function fmtMins(seconds) {
  const sec = Number(seconds || 0);
  if (sec <= 0) return '0 phút';
  if (sec < 60) return `${sec}s`;
  return `${Math.round(sec / 60)} phút`;
}

export async function renderAdmin(root) {
  root.innerHTML = `
    <div class="tabs mb-3">
      <button class="tab-btn ${activeTab === 'overview' ? 'active' : ''}" data-atab="overview">📊 Tổng quan &amp; Lượng ra vào</button>
      <button class="tab-btn ${activeTab === 'users' ? 'active' : ''}" data-atab="users">👥 Quản lý tài khoản</button>
      <button class="tab-btn ${activeTab === 'access' ? 'active' : ''}" data-atab="access">🎟️ Mã mời &amp; Chính sách</button>
      <button class="tab-btn ${activeTab === 'logs' ? 'active' : ''}" data-atab="logs">📜 Nhật ký đăng nhập &amp; Truy cập</button>
    </div>
    <div id="admin-tab-body"><div class="loading-box">Đang tải dữ liệu quản trị...</div></div>
  `;

  root.querySelectorAll('[data-atab]').forEach((btn) => {
    btn.onclick = () => {
      activeTab = btn.dataset.atab;
      renderAdmin(root);
    };
  });

  const body = root.querySelector('#admin-tab-body');
  if (activeTab === 'overview') await renderOverviewTab(body);
  else if (activeTab === 'users') await renderUsersTab(body);
  else if (activeTab === 'access') await renderAccessTab(body);
  else await renderLogsTab(body);
}

// ============================================================================
// TAB 1: TỔNG QUAN & TRAFFIC
// ============================================================================
async function renderOverviewTab(container) {
  const data = await api('/api/admin/overview');
  const s = data.summary || {};
  const tr = data.traffic || {};
  const todayTr = tr.today || {};
  const t7 = tr.last_7d || {};
  const t30 = tr.last_30d || {};
  const series = tr.series_14d || [];
  const activeUsers = data.active_today_users || [];
  const rl = data.rate_limiter || {};

  const maxReq = Math.max(
    10,
    ...series.map((d) => Number(d.page_views || 0) + Number(d.api_requests || 0))
  );

  container.innerHTML = `
    <div class="grid grid-4 mb-3">
      <div class="kpi-card">
        <div class="kpi-label">Tổng thành viên</div>
        <div class="kpi-value">${s.total_users || 0}</div>
        <div class="kpi-sub">Hoạt động: ${s.active_users || 0} · Chờ duyệt: <strong>${s.pending_users || 0}</strong> · Khóa: ${s.locked_users || 0}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Đang online &amp; Thiết bị</div>
        <div class="kpi-value" style="color:var(--jade)">${s.online_now_count || 0} <span class="text-sm text-muted">người</span></div>
        <div class="kpi-sub">Tổng phiên đăng nhập: ${s.active_sessions_count || 0} · ĐK mới 7 ngày: +${s.new_users_7d || 0}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Lượng truy cập hôm nay</div>
        <div class="kpi-value">${todayTr.unique_ips || 0} <span class="text-sm text-muted">IP</span></div>
        <div class="kpi-sub">Trang: ${todayTr.page_views || 0} · API: ${todayTr.api_requests || 0} · 7N: ${t7.unique_ips || 0} IP / 30N: ${t30.unique_ips || 0} IP</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Học tập &amp; Chống spam</div>
        <div class="kpi-value" style="color:var(--primary)">${fmtMins(s.study_seconds_today)}</div>
        <div class="kpi-sub">${s.studying_today_count || 0} người học hôm nay · 7N: ${fmtMins(s.study_seconds_7d)} · Chặn spam: ${rl.blocked_since_boot || 0}</div>
      </div>
    </div>

    <div class="card mb-3">
      <div class="card-title">
        <span>📈 Biểu đồ lượng truy cập 14 ngày gần nhất</span>
        <div class="flex gap-2">
          <span class="badge badge-hsk">Hôm nay: ${todayTr.login_count || 0} lượt ĐN · 30 ngày: ${t30.page_views || 0} lượt mở web</span>
          <button class="btn btn-outline btn-sm" id="adm-refresh-ov">🔄 Làm mới</button>
        </div>
      </div>
      <div class="traffic-chart">
        ${series.map((d) => {
          const total = Number(d.page_views || 0) + Number(d.api_requests || 0);
          const pct = total > 0 ? Math.max(6, Math.round((total / maxReq) * 100)) : 2;
          const shortDate = d.date.slice(5);
          const tip = `${d.date}: ${d.unique_ips} IP · ${d.page_views} mở trang · ${d.api_requests} API · ${d.login_count} đăng nhập · ${d.rate_limited_count} chặn spam`;
          return `
            <div class="traffic-bar-col" title="${escapeHtml(tip)}">
              <div class="traffic-bar-val">${d.unique_ips || 0}</div>
              <div class="traffic-bar-wrap">
                <div class="traffic-bar" style="height:${pct}%"></div>
              </div>
              <div class="traffic-date">${escapeHtml(shortDate)}</div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="text-xs text-muted mt-2">
        Số trên đỉnh cột là số <strong>IP duy nhất trong ngày</strong>; chiều cao cột theo tổng lượt mở trang + yêu cầu API (di chuột vào cột để xem chi tiết).
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>🟢 Hoạt động hôm nay &amp; Đang online (${activeUsers.length})</span>
        <button class="btn btn-ghost btn-sm" id="adm-go-users">Quản lý tất cả tài khoản →</button>
      </div>
      ${activeUsers.length === 0 ? '<p class="text-sm text-muted">Chưa có hoạt động nào trong hôm nay.</p>' : `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Tài khoản</th>
                <th>Trạng thái</th>
                <th>Phiên ĐN</th>
                <th>Học hôm nay</th>
                <th>IP gần nhất</th>
                <th>Hoạt động cuối</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              ${activeUsers.map((u) => `
                <tr>
                  <td>
                    <div class="flex gap-2">
                      <span class="online-dot ${u.is_online ? 'is-on' : ''}"></span>
                      <div>
                        <strong>${escapeHtml(u.display_name)}</strong>
                        <div class="text-xs text-muted">@${escapeHtml(u.username)} ${u.role === 'admin' ? '· Admin' : ''}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="badge ${u.is_online ? 'badge-mastered' : 'badge-new'}">
                      ${u.is_online ? 'Đang online' : 'Offline'}
                    </span>
                  </td>
                  <td><strong>${u.active_sessions}</strong> thiết bị</td>
                  <td>${formatDuration(u.study_seconds_today)}</td>
                  <td class="text-xs">${escapeHtml(u.last_ip || '—')}</td>
                  <td class="text-xs text-muted">${fmtTime(u.last_active_at)}</td>
                  <td>
                    ${u.id !== currentUser?.id && u.active_sessions > 0 ? `
                      <button class="btn btn-outline btn-sm adm-ov-kick" data-uid="${u.id}" data-uname="${escapeHtml(u.username)}">🔌 Ép thoát</button>
                    ` : '<span class="text-xs text-muted">—</span>'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;

  container.querySelector('#adm-refresh-ov').onclick = () => renderOverviewTab(container);
  container.querySelector('#adm-go-users').onclick = () => {
    activeTab = 'users';
    const root = container.closest('#view-root');
    if (root) renderAdmin(root);
  };
  container.querySelectorAll('.adm-ov-kick').forEach((btn) => {
    btn.onclick = async () => {
      const res = await api(`/api/admin/users/${btn.dataset.uid}/force-logout`, { method: 'POST', body: {} });
      toast(`Đã ép đăng xuất @${btn.dataset.uname} (${res.removed} phiên).`, 'success');
      renderOverviewTab(container);
    };
  });
}

// ============================================================================
// TAB 2: QUẢN LÝ TÀI KHOẢN & THIẾT BỊ
// ============================================================================
async function renderUsersTab(container) {
  const qs = new URLSearchParams();
  qs.set('status', userStatusFilter);
  if (userSearch) qs.set('search', userSearch);
  const { users } = await api(`/api/admin/users?${qs.toString()}`);

  const STATUS_BADGE = {
    active: ['Hoạt động', 'badge-mastered'],
    pending: ['Chờ duyệt', 'badge-pending'],
    locked: ['Đã khóa', 'badge-locked'],
  };

  container.innerHTML = `
    <div class="card mb-3">
      <div class="flex-between gap-2">
        <div class="pill-group">
          <button class="pill ${userStatusFilter === 'all' ? 'active' : ''}" data-ust="all">Tất cả (${users.length})</button>
          <button class="pill ${userStatusFilter === 'active' ? 'active' : ''}" data-ust="active">Hoạt động</button>
          <button class="pill ${userStatusFilter === 'pending' ? 'active' : ''}" data-ust="pending">⏳ Chờ duyệt</button>
          <button class="pill ${userStatusFilter === 'locked' ? 'active' : ''}" data-ust="locked">🔒 Đã khóa</button>
        </div>
        <div class="flex gap-2" style="min-width:260px">
          <input class="input" id="adm-user-search" placeholder="Tìm username, tên, IP..." value="${escapeHtml(userSearch)}" />
          <button class="btn btn-outline btn-sm" id="adm-user-find">Tìm</button>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Thành viên</th>
              <th>Trạng thái</th>
              <th>Thiết bị đang đăng nhập</th>
              <th>Học tập &amp; Từ vựng</th>
              <th>IP / Hoạt động cuối</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${users.length === 0 ? '<tr><td colspan="6" class="text-muted" style="text-align:center;padding:24px">Không có tài khoản nào khớp bộ lọc.</td></tr>' : users.map((u) => {
              const [stText, stCls] = STATUS_BADGE[u.status] || ['Hoạt động', 'badge-mastered'];
              const isSelf = u.id === currentUser?.id;
              return `
                <tr>
                  <td>
                    <div class="flex gap-2">
                      <span class="online-dot ${u.is_online ? 'is-on' : ''}"></span>
                      <div>
                        <strong>${escapeHtml(u.display_name)}</strong>
                        <div class="text-xs text-muted">
                          @${escapeHtml(u.username)} ${u.role === 'admin' ? '<span class="badge badge-hsk">Admin</span>' : ''}
                          ${u.invited_by_code ? ` · Mã: ${escapeHtml(u.invited_by_code)}` : ''}
                        </div>
                        <div class="text-xs text-muted">Tạo: ${fmtTime(u.created_at)}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="badge ${stCls}">${stText}</span>
                    ${u.locked_reason ? `<div class="text-xs text-muted mt-2">Lý do: ${escapeHtml(u.locked_reason)}</div>` : ''}
                  </td>
                  <td>
                    ${u.sessions.length === 0 ? '<span class="text-xs text-muted">Không có phiên</span>' : `
                      <div style="display:flex;flex-direction:column;gap:4px">
                        ${u.sessions.slice(0, 3).map((sess) => `
                          <span class="device-pill" title="Đăng nhập: ${fmtTime(sess.created_at)}">
                            💻 ${escapeHtml(sess.device_label)} · ${escapeHtml(sess.ip_address || '—')}
                          </span>
                        `).join('')}
                        ${u.sessions.length > 3 ? `<span class="text-xs text-muted">+${u.sessions.length - 3} phiên nữa</span>` : ''}
                      </div>
                    `}
                  </td>
                  <td>
                    <div class="text-sm"><strong>${u.vocab_count}</strong> từ</div>
                    <div class="text-xs text-muted">Hôm nay: ${fmtMins(u.study_seconds_today)} · Tổng: ${fmtMins(u.study_seconds_total)}</div>
                  </td>
                  <td>
                    <div class="text-xs">${escapeHtml(u.last_ip || '—')}</div>
                    <div class="text-xs text-muted">${fmtTime(u.last_active_at || u.last_login_at)}</div>
                  </td>
                  <td>
                    <div class="flex gap-2" style="flex-wrap:wrap">
                      ${u.status === 'pending' ? `
                        <button class="btn btn-jade btn-sm adm-u-approve" data-uid="${u.id}" data-uname="${escapeHtml(u.username)}">✓ Duyệt</button>
                      ` : ''}
                      ${!isSelf && u.status !== 'locked' ? `
                        <button class="btn btn-outline btn-sm adm-u-lock" data-uid="${u.id}" data-uname="${escapeHtml(u.username)}">🔒 Khóa</button>
                      ` : ''}
                      ${u.status === 'locked' ? `
                        <button class="btn btn-jade btn-sm adm-u-unlock" data-uid="${u.id}" data-uname="${escapeHtml(u.username)}">🔓 Mở khóa</button>
                      ` : ''}
                      ${!isSelf && u.active_sessions > 0 ? `
                        <button class="btn btn-outline btn-sm adm-u-kick" data-uid="${u.id}" data-uname="${escapeHtml(u.username)}">🔌 Ép thoát</button>
                      ` : ''}
                      ${!isSelf ? `
                        <button class="btn btn-ghost btn-sm adm-u-pwd" data-uid="${u.id}" data-uname="${escapeHtml(u.username)}">🔑 Đổi MK</button>
                      ` : ''}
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

  container.querySelectorAll('[data-ust]').forEach((p) => {
    p.onclick = () => {
      userStatusFilter = p.dataset.ust;
      renderUsersTab(container);
    };
  });

  const doSearch = () => {
    userSearch = container.querySelector('#adm-user-search').value.trim();
    renderUsersTab(container);
  };
  container.querySelector('#adm-user-find').onclick = doSearch;
  container.querySelector('#adm-user-search').onkeydown = (e) => {
    if (e.key === 'Enter') doSearch();
  };

  container.querySelectorAll('.adm-u-approve, .adm-u-unlock').forEach((btn) => {
    btn.onclick = async () => {
      await api(`/api/admin/users/${btn.dataset.uid}/status`, {
        method: 'POST',
        body: { status: 'active' },
      });
      toast(`Đã kích hoạt tài khoản @${btn.dataset.uname}!`, 'success');
      refreshAdminPendingBadge();
      renderUsersTab(container);
    };
  });

  container.querySelectorAll('.adm-u-lock').forEach((btn) => {
    btn.onclick = () => {
      const uid = btn.dataset.uid;
      const uname = btn.dataset.uname;
      const dialog = openModal(`
        <div class="flex-between mb-3">
          <h3 style="margin:0">🔒 Khóa tài khoản @${escapeHtml(uname)}</h3>
          <button class="btn btn-ghost btn-sm" id="lock-x">✕</button>
        </div>
        <form id="lock-form" class="grid" style="gap:12px">
          <div>
            <label class="label">Lý do khóa (hiển thị cho người dùng khi đăng nhập)</label>
            <input class="input" name="locked_reason" placeholder="VD: Chia sẻ tài khoản / Vi phạm quy định..." />
          </div>
          <div class="flex-between">
            <button type="button" class="btn btn-outline" id="lock-cancel">Hủy</button>
            <button type="submit" class="btn btn-danger">Xác nhận khóa &amp; Ép đăng xuất</button>
          </div>
        </form>
      `);
      dialog.querySelector('#lock-x').onclick = closeModal;
      dialog.querySelector('#lock-cancel').onclick = closeModal;
      dialog.querySelector('#lock-form').onsubmit = async (e) => {
        e.preventDefault();
        const reason = new FormData(e.target).get('locked_reason') || '';
        await api(`/api/admin/users/${uid}/status`, {
          method: 'POST',
          body: { status: 'locked', locked_reason: reason },
        });
        toast(`Đã khóa tài khoản @${uname} và thu hồi toàn bộ phiên đăng nhập.`, 'success');
        closeModal();
        refreshAdminPendingBadge();
        renderUsersTab(container);
      };
    };
  });

  container.querySelectorAll('.adm-u-kick').forEach((btn) => {
    btn.onclick = async () => {
      const res = await api(`/api/admin/users/${btn.dataset.uid}/force-logout`, { method: 'POST', body: {} });
      toast(`Đã ép đăng xuất @${btn.dataset.uname} (${res.removed} phiên).`, 'success');
      renderUsersTab(container);
    };
  });

  container.querySelectorAll('.adm-u-pwd').forEach((btn) => {
    btn.onclick = () => {
      const uid = btn.dataset.uid;
      const uname = btn.dataset.uname;
      const dialog = openModal(`
        <div class="flex-between mb-3">
          <h3 style="margin:0">🔑 Đặt lại mật khẩu cho @${escapeHtml(uname)}</h3>
          <button class="btn btn-ghost btn-sm" id="rp-x">✕</button>
        </div>
        <form id="rp-form" class="grid" style="gap:12px">
          <div>
            <label class="label">Mật khẩu mới (tối thiểu 6 ký tự)</label>
            <input class="input" type="password" name="new_password" required minlength="6" placeholder="Nhập mật khẩu mới..." />
          </div>
          <div class="flex-between">
            <button type="button" class="btn btn-outline" id="rp-cancel">Hủy</button>
            <button type="submit" class="btn btn-primary">Lưu &amp; Đăng xuất các thiết bị cũ</button>
          </div>
        </form>
      `);
      dialog.querySelector('#rp-x').onclick = closeModal;
      dialog.querySelector('#rp-cancel').onclick = closeModal;
      dialog.querySelector('#rp-form').onsubmit = async (e) => {
        e.preventDefault();
        const new_password = new FormData(e.target).get('new_password');
        await api(`/api/admin/users/${uid}/reset-password`, {
          method: 'POST',
          body: { new_password },
        });
        toast(`Đã đặt lại mật khẩu mới cho @${uname}!`, 'success');
        closeModal();
        renderUsersTab(container);
      };
    };
  });
}

// ============================================================================
// TAB 3: MÃ MỜI & CHÍNH SÁCH TRUY CẬP
// ============================================================================
async function renderAccessTab(container) {
  const [ov, invRes] = await Promise.all([
    api('/api/admin/overview'),
    api('/api/admin/invites'),
  ]);
  const sec = ov.security_settings || {};
  const rl = ov.rate_limiter || {};
  const invites = invRes.invites || [];

  container.innerHTML = `
    <div class="grid grid-2 mb-3">
      <div class="card">
        <div class="card-title">🛡️ Chính sách ra vào &amp; Chống chia sẻ tài khoản</div>
        <form id="adm-policy-form" class="grid" style="gap:12px">
          <div>
            <label class="label">Chế độ đăng ký tài khoản mới</label>
            <select class="select" name="registration_mode">
              <option value="open" ${sec.registration_mode === 'open' ? 'selected' : ''}>Mở tự do — Ai cũng đăng ký và vào học ngay</option>
              <option value="approval" ${sec.registration_mode === 'approval' ? 'selected' : ''}>Chờ Admin duyệt — Đăng ký xong phải chờ bạn duyệt</option>
              <option value="invite" ${sec.registration_mode === 'invite' ? 'selected' : ''}>Bắt buộc Mã mời (Invite Code) mới tạo được tài khoản</option>
              <option value="closed" ${sec.registration_mode === 'closed' ? 'selected' : ''}>Đóng đăng ký — Chỉ tài khoản sẵn có mới vào được</option>
            </select>
          </div>

          <div class="grid grid-2">
            <div>
              <label class="label">Giới hạn thiết bị / 1 tài khoản</label>
              <select class="select" name="max_sessions_per_user">
                <option value="1" ${sec.max_sessions_per_user === '1' ? 'selected' : ''}>1 thiết bị (đá ngay máy cũ)</option>
                <option value="2" ${sec.max_sessions_per_user === '2' ? 'selected' : ''}>2 thiết bị (máy tính + điện thoại)</option>
                <option value="3" ${sec.max_sessions_per_user === '3' ? 'selected' : ''}>3 thiết bị</option>
                <option value="5" ${sec.max_sessions_per_user === '5' ? 'selected' : ''}>5 thiết bị</option>
                <option value="0" ${sec.max_sessions_per_user === '0' ? 'selected' : ''}>Không giới hạn</option>
              </select>
            </div>
            <div>
              <label class="label">Chống spam / Rate Limit</label>
              <select class="select" name="rate_limit_enabled">
                <option value="1" ${sec.rate_limit_enabled === '1' ? 'selected' : ''}>Bật (Khuyến nghị)</option>
                <option value="0" ${sec.rate_limit_enabled === '0' ? 'selected' : ''}>Tắt</option>
              </select>
            </div>
          </div>

          <div class="grid grid-2">
            <div>
              <label class="label">Giới hạn yêu cầu API / phút / IP</label>
              <input class="input" type="number" min="10" max="5000" name="rate_limit_api_per_min" value="${escapeHtml(sec.rate_limit_api_per_min || '120')}" />
            </div>
            <div>
              <label class="label">Giới hạn đăng nhập &amp; ĐK / 15 phút / IP</label>
              <input class="input" type="number" min="2" max="500" name="rate_limit_auth_per_15m" value="${escapeHtml(sec.rate_limit_auth_per_15m || '15')}" />
            </div>
          </div>

          <div class="flex-between mt-2">
            <button type="button" class="btn btn-outline btn-sm" id="adm-reset-rl">🧹 Đặt lại bộ đếm spam (${rl.blocked_since_boot || 0})</button>
            <button type="submit" class="btn btn-primary">💾 Lưu chính sách</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-title">🎟️ Tạo Mã mời (Invite Code)</div>
        <form id="adm-invite-form" class="grid" style="gap:10px">
          <div class="grid grid-2">
            <div>
              <label class="label">Mã tùy chọn (để trống = tự sinh)</label>
              <input class="input" name="code" placeholder="VD: VIP2026" style="text-transform:uppercase" />
            </div>
            <div>
              <label class="label">Số lượt dùng tối đa (0 = không giới hạn)</label>
              <input class="input" type="number" min="0" max="10000" name="max_uses" value="1" />
            </div>
          </div>
          <div class="grid grid-2">
            <div>
              <label class="label">Hạn sử dụng (ngày, 0 = vĩnh viễn)</label>
              <input class="input" type="number" min="0" max="3650" name="expires_days" value="30" />
            </div>
            <div>
              <label class="label">Ghi chú (tên học viên / nhóm)</label>
              <input class="input" name="note" placeholder="VD: Học viên lớp tối T3-T5" />
            </div>
          </div>
          <button type="submit" class="btn btn-jade">＋ Tạo mã mời mới</button>
        </form>
      </div>
    </div>

    <div class="card">
      <div class="card-title">📋 Danh sách Mã mời (${invites.length})</div>
      ${invites.length === 0 ? '<p class="text-sm text-muted">Chưa có mã mời nào.</p>' : `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Mã mời</th>
                <th>Ghi chú</th>
                <th>Lượt sử dụng</th>
                <th>Hết hạn</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              ${invites.map((inv) => {
                const maxText = Number(inv.max_uses) === 0 ? '∞' : inv.max_uses;
                const expired = Boolean(inv.expires_at && new Date(inv.expires_at).getTime() <= Date.now());
                return `
                  <tr>
                    <td><strong style="font-family:monospace;font-size:14px">${escapeHtml(inv.code)}</strong></td>
                    <td class="text-sm">${escapeHtml(inv.note || '—')}</td>
                    <td><strong>${inv.used_count}</strong> / ${maxText}</td>
                    <td class="text-xs text-muted">${inv.expires_at ? fmtTime(inv.expires_at) : 'Không hết hạn'}</td>
                    <td>
                      <span class="badge ${inv.is_active && !expired ? 'badge-mastered' : 'badge-locked'}">
                        ${expired ? 'Hết hạn' : (inv.is_active ? 'Đang bật' : 'Đang tắt')}
                      </span>
                    </td>
                    <td>
                      <div class="flex gap-2">
                        <button class="btn btn-outline btn-sm adm-inv-copy" data-code="${escapeHtml(inv.code)}">📋 Copy</button>
                        <button class="btn btn-outline btn-sm adm-inv-toggle" data-id="${inv.id}" data-active="${inv.is_active ? '0' : '1'}">
                          ${inv.is_active ? 'Tắt' : 'Bật'}
                        </button>
                        <button class="btn-mini adm-inv-del" data-id="${inv.id}" title="Xóa">🗑️</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;

  container.querySelector('#adm-policy-form').onsubmit = async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    await api('/api/admin/settings', { method: 'PUT', body: payload });
    toast('Đã lưu chính sách bảo mật & kiểm soát truy cập!', 'success');
    renderAccessTab(container);
  };

  container.querySelector('#adm-reset-rl').onclick = async () => {
    await api('/api/admin/rate-limit/reset', { method: 'POST', body: {} });
    toast('Đã đặt lại bộ đếm Rate Limiter!', 'success');
    renderAccessTab(container);
  };

  container.querySelector('#adm-invite-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target).entries());
    const res = await api('/api/admin/invites', { method: 'POST', body: fd });
    toast(`Đã tạo mã mời ${res.invite.code}!`, 'success');
    renderAccessTab(container);
  };

  container.querySelectorAll('.adm-inv-copy').forEach((btn) => {
    btn.onclick = async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.code);
        toast(`Đã sao chép mã: ${btn.dataset.code}`, 'success');
      } catch (_) {
        toast(`Mã mời: ${btn.dataset.code}`, 'info');
      }
    };
  });

  container.querySelectorAll('.adm-inv-toggle').forEach((btn) => {
    btn.onclick = async () => {
      await api(`/api/admin/invites/${btn.dataset.id}`, {
        method: 'PATCH',
        body: { is_active: btn.dataset.active === '1' },
      });
      renderAccessTab(container);
    };
  });

  container.querySelectorAll('.adm-inv-del').forEach((btn) => {
    btn.onclick = async () => {
      await api(`/api/admin/invites/${btn.dataset.id}`, { method: 'DELETE' });
      toast('Đã xóa mã mời.', 'info');
      renderAccessTab(container);
    };
  });
}

// ============================================================================
// TAB 4: NHẬT KÝ ĐĂNG NHẬP & TRUY CẬP
// ============================================================================
async function renderLogsTab(container) {
  const qs = new URLSearchParams();
  qs.set('event_type', logEventFilter);
  qs.set('limit', '120');
  if (logSearch) qs.set('search', logSearch);
  const { logs } = await api(`/api/admin/logs?${qs.toString()}`);

  container.innerHTML = `
    <div class="card mb-3">
      <div class="flex-between gap-2">
        <div class="flex gap-2" style="flex:1;min-width:260px">
          <select class="select" id="adm-log-type" style="max-width:220px">
            <option value="all" ${logEventFilter === 'all' ? 'selected' : ''}>Tất cả sự kiện (${logs.length})</option>
            <option value="login_ok" ${logEventFilter === 'login_ok' ? 'selected' : ''}>Đăng nhập thành công</option>
            <option value="login_fail" ${logEventFilter === 'login_fail' ? 'selected' : ''}>Sai mật khẩu</option>
            <option value="login_blocked" ${logEventFilter === 'login_blocked' ? 'selected' : ''}>Chặn đăng nhập (khóa/chờ duyệt)</option>
            <option value="register_ok" ${logEventFilter === 'register_ok' ? 'selected' : ''}>Đăng ký thành công</option>
            <option value="register_pending" ${logEventFilter === 'register_pending' ? 'selected' : ''}>Đăng ký chờ duyệt</option>
            <option value="register_blocked" ${logEventFilter === 'register_blocked' ? 'selected' : ''}>Chặn đăng ký (mã mời/đóng)</option>
            <option value="session_evicted" ${logEventFilter === 'session_evicted' ? 'selected' : ''}>Đá thiết bị cũ</option>
            <option value="force_logout" ${logEventFilter === 'force_logout' ? 'selected' : ''}>Admin ép đăng xuất</option>
            <option value="rate_limited" ${logEventFilter === 'rate_limited' ? 'selected' : ''}>Chặn spam (429)</option>
            <option value="admin_action" ${logEventFilter === 'admin_action' ? 'selected' : ''}>Thao tác Admin</option>
          </select>
          <input class="input" id="adm-log-search" placeholder="Tìm username, IP, chi tiết..." value="${escapeHtml(logSearch)}" />
          <button class="btn btn-outline btn-sm" id="adm-log-find">Lọc</button>
        </div>
        <button class="btn btn-outline btn-sm" id="adm-log-refresh">🔄 Làm mới</button>
      </div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Thời gian</th>
              <th>Sự kiện</th>
              <th>Tài khoản</th>
              <th>Địa chỉ IP</th>
              <th>Thiết bị</th>
              <th>Chi tiết</th>
            </tr>
          </thead>
          <tbody>
            ${logs.length === 0 ? '<tr><td colspan="6" class="text-muted" style="text-align:center;padding:24px">Chưa có nhật ký nào khớp bộ lọc.</td></tr>' : logs.map((l) => {
              const [evLabel, evCls] = EVENT_LABELS[l.event_type] || [l.event_type, 'badge-new'];
              return `
                <tr>
                  <td class="text-xs text-muted">${fmtTime(l.created_at)}</td>
                  <td><span class="badge ${evCls}">${escapeHtml(evLabel)}</span></td>
                  <td>${l.username ? `<strong>@${escapeHtml(l.username)}</strong>` : '<span class="text-muted">—</span>'}</td>
                  <td class="text-xs">${escapeHtml(l.ip_address || '—')}</td>
                  <td class="text-xs">${escapeHtml(l.device_label || '—')}</td>
                  <td class="text-sm">${escapeHtml(l.detail || '—')}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelector('#adm-log-type').onchange = (e) => {
    logEventFilter = e.target.value;
    renderLogsTab(container);
  };
  const doFind = () => {
    logSearch = container.querySelector('#adm-log-search').value.trim();
    renderLogsTab(container);
  };
  container.querySelector('#adm-log-find').onclick = doFind;
  container.querySelector('#adm-log-search').onkeydown = (e) => {
    if (e.key === 'Enter') doFind();
  };
  container.querySelector('#adm-log-refresh').onclick = () => renderLogsTab(container);
}
