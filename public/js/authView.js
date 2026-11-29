import { api, escapeHtml, toast } from './app.js';

export function renderAuthView(container, { hasUsers = true, onAuthenticated }) {
  let mode = hasUsers ? 'login' : 'register';
  let errorMsg = '';

  function render() {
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
          <form id="auth-register-form" class="grid" style="gap:12px">
            <div>
              <label class="label">Tên hiển thị</label>
              <input class="input" name="display_name" required maxlength="50" placeholder="VD: Minh Anh" />
            </div>
            <div>
              <label class="label">Tên đăng nhập (dùng để đăng nhập)</label>
              <input class="input" name="username" required autocomplete="username" placeholder="3–32 ký tự chữ thường, số, ., _, -" />
            </div>
            <div>
              <label class="label">Mật khẩu (tối thiểu 6 ký tự)</label>
              <input class="input" type="password" name="password" required minlength="6" autocomplete="new-password" placeholder="Ít nhất 6 ký tự" />
            </div>
            <div>
              <label class="label">Nhập lại mật khẩu</label>
              <input class="input" type="password" name="confirm_password" required minlength="6" autocomplete="new-password" placeholder="Xác nhận mật khẩu" />
            </div>
            <button type="submit" class="btn btn-primary btn-lg w-full mt-2" id="auth-submit-btn">Tạo tài khoản &amp; Bắt đầu học</button>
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
        try {
          const res = await api('/api/auth/register', {
            method: 'POST',
            body: {
              username: fd.username,
              display_name: fd.display_name,
              password: fd.password,
            },
          });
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
