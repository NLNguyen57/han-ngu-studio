import {
  api,
  escapeHtml,
  toast,
  tts,
  formatPinyinHtml,
  openDisplayPrefsModal,
  openModal,
  closeModal,
} from './app.js';

const DEMO_CARDS = [
  {
    hanzi: '你好',
    pinyin: 'nǐ hǎo',
    meaning: 'Xin chào',
    example_zh: '你好，很高兴认识你！',
    example_vi: 'Xin chào, rất vui được làm quen với bạn!',
    level: 'HSK 1 · Bài 1',
  },
  {
    hanzi: '谢谢',
    pinyin: 'xièxie',
    meaning: 'Cảm ơn',
    example_zh: '谢谢你的帮助。',
    example_vi: 'Cảm ơn sự giúp đỡ của bạn.',
    level: 'HSK 1 · Bài 2',
  },
  {
    hanzi: '学习',
    pinyin: 'xuéxí',
    meaning: 'Học tập',
    example_zh: '我每天学习汉语。',
    example_vi: 'Tôi học tiếng Hán mỗi ngày.',
    level: 'HSK 1 · Bài 4',
  },
];

export function renderAuthView(container, { hasUsers = true, registrationMode = 'open', onAuthenticated }) {
  let mode = hasUsers ? 'login' : 'register';
  let errorMsg = '';
  let noticeMsg = '';
  let demoIdx = 0;
  let demoFlipped = false;

  function render() {
    const effectiveMode = !hasUsers ? 'open' : registrationMode;
    const isClosed = mode === 'register' && hasUsers && effectiveMode === 'closed';
    const sample = DEMO_CARDS[demoIdx % DEMO_CARDS.length];

    container.innerHTML = `
      <div class="auth-topbar">
        <button type="button" class="btn-topbar" id="auth-display-prefs" title="Chỉnh cỡ chữ, nền tối &amp; màu thanh điệu">
          <strong>Aa</strong>
          <span>Tùy chỉnh hiển thị</span>
        </button>
      </div>

      <div class="auth-layout">
        <section class="auth-showcase">
          <div class="auth-brand" style="margin-bottom:4px">
            <div class="brand-seal" style="width:48px;height:48px;font-size:26px">汉</div>
            <div>
              <div style="font-size:20px;font-weight:800;letter-spacing:-0.01em">Hán Ngữ Studio</div>
              <div class="text-xs text-muted">Nền tảng tự học tiếng Trung HSK 1–4B</div>
            </div>
          </div>

          <h1 class="auth-hero-title">Học tiếng Trung dễ hiểu, dễ nhớ mỗi ngày</h1>
          <p class="text-sm text-muted" style="margin:0">
            Thiết kế gọn gàng, chữ lớn rõ nét, hỗ trợ màu thanh điệu và chế độ tối dịu mắt cho cả máy tính lẫn điện thoại.
          </p>

          <div class="auth-features">
            <div class="auth-feature-item">
              <span style="font-size:20px" aria-hidden="true">📚</span>
              <div>
                <strong>Giáo trình chuẩn 5 cuốn HSK 1–4B</strong>
                <div class="text-xs text-muted">Nạp từ vựng &amp; ngữ pháp theo từng bài chỉ với 1 lần nhấn, kèm đọc PDF.</div>
              </div>
            </div>
            <div class="auth-feature-item">
              <span style="font-size:20px" aria-hidden="true">🎴</span>
              <div>
                <strong>Ôn thẻ nhớ SM-2 &amp; Màu thanh điệu</strong>
                <div class="text-xs text-muted">Nhắc lại đúng lúc trước khi quên, Pinyin tô màu giúp nhớ dấu nhanh.</div>
              </div>
            </div>
            <div class="auth-feature-item">
              <span style="font-size:20px" aria-hidden="true">🎧</span>
              <div>
                <strong>Nghe chép Video &amp; Đọc báo thực tế</strong>
                <div class="text-xs text-muted">Luyện nghe từng câu từ HSK 1–4B, đọc báo chạm tra từ tức thì.</div>
              </div>
            </div>
          </div>

          <div class="demo-flashcard">
            <div class="flex-between">
              <span class="badge badge-hsk">✨ Thử thẻ học ngay · ${escapeHtml(sample.level)}</span>
              <div class="flex gap-2">
                <button type="button" class="btn btn-outline btn-sm" id="demo-speak-btn">🔊 Nghe mẫu</button>
                <button type="button" class="btn btn-ghost btn-sm" id="demo-next-btn">Từ tiếp theo →</button>
              </div>
            </div>

            <div class="demo-card-body" id="demo-card-body" role="button" tabindex="0" title="Nhấn để lật xem nghĩa">
              <div class="zh" style="font-size:40px;font-weight:700;line-height:1.2">${escapeHtml(sample.hanzi)}</div>
              <div style="font-size:18px;font-weight:600;margin-top:4px">${formatPinyinHtml(sample.pinyin)}</div>
              ${demoFlipped ? `
                <div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--border-strong)">
                  <div style="font-size:17px;font-weight:700">${escapeHtml(sample.meaning)}</div>
                  <div class="zh text-sm mt-2">${escapeHtml(sample.example_zh)}</div>
                  <div class="text-xs text-muted">${escapeHtml(sample.example_vi)}</div>
                </div>
              ` : `
                <div class="text-xs text-muted mt-2">👆 Nhấn vào thẻ để xem nghĩa &amp; câu ví dụ</div>
              `}
            </div>
          </div>
        </section>

        <div class="auth-card">
          <div style="font-size:18px;font-weight:800;margin-bottom:4px">
            ${mode === 'login' ? 'Đăng nhập vào học' : 'Tạo tài khoản học miễn phí'}
          </div>
          <div class="text-xs text-muted" style="margin-bottom:14px">
            Lưu tiến độ từ vựng, ngữ pháp và giờ học riêng cho bạn.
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
                <div class="pwd-wrap">
                  <input class="input" type="password" name="password" required autocomplete="current-password" placeholder="Nhập mật khẩu..." />
                  <button type="button" class="pwd-toggle" aria-label="Hiện hoặc ẩn mật khẩu">Hiện</button>
                </div>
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
                <div class="pwd-wrap">
                  <input class="input" type="password" name="password" required minlength="6" autocomplete="new-password" placeholder="Ít nhất 6 ký tự" ${isClosed ? 'disabled' : ''} />
                  <button type="button" class="pwd-toggle" aria-label="Hiện hoặc ẩn mật khẩu" ${isClosed ? 'disabled' : ''}>Hiện</button>
                </div>
              </div>
              <div>
                <label class="label">Nhập lại mật khẩu</label>
                <div class="pwd-wrap">
                  <input class="input" type="password" name="confirm_password" required minlength="6" autocomplete="new-password" placeholder="Xác nhận mật khẩu" ${isClosed ? 'disabled' : ''} />
                  <button type="button" class="pwd-toggle" aria-label="Hiện hoặc ẩn mật khẩu" ${isClosed ? 'disabled' : ''}>Hiện</button>
                </div>
              </div>
              <button type="submit" class="btn btn-primary btn-lg w-full mt-2" id="auth-submit-btn" ${isClosed ? 'disabled' : ''}>Tạo tài khoản &amp; Bắt đầu học</button>
            </form>
          `}

          <div class="text-xs text-muted mt-3" style="text-align:center">
            Mỗi tài khoản có kho từ vựng SRS, lịch sử ngữ pháp, bài đọc, bản thu âm và đồng hồ học tách biệt hoàn toàn.
          </div>
        </div>
      </div>
    `;

    container.querySelector('#auth-display-prefs').onclick = () => {
      openDisplayPrefsModal(openModal, closeModal);
    };

    container.querySelector('#demo-speak-btn').onclick = () => {
      tts.speak(sample.hanzi);
    };

    container.querySelector('#demo-next-btn').onclick = () => {
      demoIdx = (demoIdx + 1) % DEMO_CARDS.length;
      demoFlipped = false;
      render();
    };

    const demoBody = container.querySelector('#demo-card-body');
    const flipDemo = () => {
      demoFlipped = !demoFlipped;
      render();
    };
    demoBody.onclick = flipDemo;
    demoBody.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flipDemo();
      }
    };

    container.querySelectorAll('.pwd-toggle').forEach((btn) => {
      btn.onclick = () => {
        const input = btn.parentElement?.querySelector('input');
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.textContent = show ? 'Ẩn' : 'Hiện';
      };
    });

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
