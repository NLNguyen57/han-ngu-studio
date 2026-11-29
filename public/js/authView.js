import { api, escapeHtml, toast } from './app.js';

export function renderAuthView(container, { hasUsers = true, registrationMode = 'open', onAuthenticated }) {
  let mode = hasUsers ? 'login' : 'register';
  let errorMsg = '';
  let noticeMsg = '';

  function render() {
    const effectiveMode = !hasUsers ? 'open' : registrationMode;
    const isClosed = mode === 'register' && hasUsers && effectiveMode === 'closed';

    container.innerHTML = `
      <div class="auth-card">
        <div class="auth-brand">
          <div class="brand-seal" style="width:48px;height:48px;font-size:26px">汉</div>
          <div>
            <div style="font-size:20px;font-weight:800;letter-spacing:-0.01em">Hán Ngữ Studio</div>
            <div class="text-xs text-muted">Học tiếng Trung HSK 1–4B · SRS · Đọc báo · Thu âm</div>
          </div>
        </div>

        ${!hasUsers && mode === 'register' ? `
          <div class="auth-notice">
            👋 <strong>Chào mừng bạn!</strong> Hãy tạo tài khoản đầu tiên (Quản trị viên). Mọi dữ liệu bạn đã học trước đây trên máy sẽ tự động chuyển vào tài khoản này.
          </div>
        ` : ''}

        <div class="tabs" style="margin-bottom:16px">
          <button type="button" class="tab-btn ${mode === 'login' ? 'active' : ''}" data-mode="login">🔑 Đăng nhập</button>
          <button type="button" class="tab-btn ${mode === 'register' ? 'active' : ''}" data-mode="register">✨ Tạo tài khoản mới</button>
        </div>

        ${noticeMsg ? `<div class="auth-notice">${escapeHtml(noticeMsg)}</div>` : ''}
        ${errorMsg ? `<div class="auth-error">${escapeHtml(errorMsg)}</div>` : ''}

        ${mode === 'login' ? `
          <form id="auth-login-form" class="grid" style="gap:12px">
            <div>
              <label class="label">Tên đăng nhập</label>
              <input class="input" name="username" required autocomplete="username" placeholder="vd: minhanh" />
            </div>
            <div>
              <label class="label">Mật khẩu</label>
              <input class="input" type="password" name="password" required autocomplete="current-password" placeholder="Nhập mật khẩu..." />
            </div>
            <button type="submit" class="btn btn-primary btn-lg w-full mt-2" id="auth-submit-btn">Đăng nhập vào học</button>
          </form>
        ` : `
          ${hasUsers && effectiveMode === 'closed' ? `
            <div class="auth-error">🔒 Hệ thống hiện đang tạm đóng đăng ký tài khoản mới. Vui lòng liên hệ Quản trị viên để được cấp tài khoản.</div>
          ` : ''}
          ${hasUsers && effectiveMode === 'approval' ? `
            <div class="auth-notice">⏳ Chế độ kiểm duyệt đang bật: Tài khoản sau khi đăng ký sẽ chờ Quản trị viên duyệt trước khi đăng nhập.</div>
          ` : ''}
          ${hasUsers && effectiveMode === 'invite' ? `
            <div class="auth-notice">🎟️ Hệ thống yêu cầu <strong>Mã mời (Invite Code)</strong> từ Quản trị viên để tạo tài khoản mới.</div>
          ` : ''}
          <form id="auth-register-form" class="grid" style="gap:12px">
            ${hasUsers && effectiveMode === 'invite' ? `
              <div>
                <label class="label">Mã mời (Invite Code) *</label>
                <input class="input" name="invite_code" required placeholder="VD: HNS-ABCD-1234" style="text-transform:uppercase" />
              </div>
            ` : ''}
            <div>
              <label class="label">Tên hiển thị</label>
              <input class="input" name="display_name" required maxlength="50" placeholder="VD: Minh Anh" ${isClosed ? 'disabled' : ''} />
            </div>
            <div>
              <label class="label">Tên đăng nhập (dùng để đăng nhập)</label>
              <input class="input" name="username" required autocomplete="username" placeholder="3–32 ký tự chữ thường, số, ., _, -" ${isClosed ? 'disabled' : ''} />
            </div>
            <div>
              <label class="label">Mật khẩu (tối thiểu 6 ký tự)</label>
              <input class="input" type="password" name="password" required minlength="6" autocomplete="new-password" placeholder="Ít nhất 6 ký tự" ${isClosed ? 'disabled' : ''} />
            </div>
            <div>
              <label class="label">Nhập lại mật khẩu</label>
              <input class="input" type="password" name="confirm_password" required minlength="6" autocomplete="new-password" placeholder="Xác nhận mật khẩu" ${isClosed ? 'disabled' : ''} />
            </div>
            <button type="submit" class="btn btn-primary btn-lg w-full mt-2" id="auth-submit-btn" ${isClosed ? 'disabled' : ''}>Tạo tài khoản &amp; Bắt đầu học</button>
          </form>
        `}

        <div class="text-xs text-muted mt-3" style="text-align:center">
          Mỗi tài khoản có kho từ vựng SRS, lịch sử ngữ pháp, bài đọc, bản thu âm và đồng hồ học tách biệt hoàn toàn.
        </div>
      </div>
    `;

    container.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.onclick = () => {
        mode = btn.dataset.mode;
        errorMsg = '';
        noticeMsg = '';
        render();
      };
    });

    const loginForm = container.querySelector('#auth-login-form');
    if (loginForm) {
      loginForm.onsubmit = async (e) => {
        e.preventDefault();
        const btn = container.querySelector('#auth-submit-btn');
        btn.disabled = true;
        errorMsg = '';
        noticeMsg = '';
        try {
          const payload = Object.fromEntries(new FormData(loginForm).entries());
          const res = await api('/api/auth/login', { method: 'POST', body: payload });
          toast(`Chào mừng ${res.user.display_name} quay lại!`, 'success');
          onAuthenticated(res.user);
        } catch (err) {
          errorMsg = err.message;
          render();
        }
      };
    }

    const regForm = container.querySelector('#auth-register-form');
    if (regForm) {
      regForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(regForm).entries());
        if (fd.password !== fd.confirm_password) {
          errorMsg = 'Mật khẩu nhập lại không khớp.';
          render();
          return;
        }
        const btn = container.querySelector('#auth-submit-btn');
        btn.disabled = true;
        errorMsg = '';
        noticeMsg = '';
        try {
          const res = await api('/api/auth/register', {
            method: 'POST',
            body: {
              username: fd.username,
              display_name: fd.display_name,
              password: fd.password,
              invite_code: (fd.invite_code || '').trim(),
            },
          });
          if (res.pending) {
            noticeMsg = res.message || 'Đăng ký thành công! Vui lòng chờ Quản trị viên duyệt tài khoản.';
            mode = 'login';
            render();
            return;
          }
          toast(`Đã tạo tài khoản ${res.user.display_name}!`, 'success');
          onAuthenticated(res.user);
        } catch (err) {
          errorMsg = err.message;
          render();
        }
      };
    }
  }

  render();
}
