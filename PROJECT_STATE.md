# Hán Ngữ Studio — Ghi chú lưu trạng thái dự án (Checkpoint)

Ngày lưu: **2026-11-30**
Mục đích: Lưu lại toàn bộ kiến trúc, dữ liệu giáo trình và các tính năng đã hoàn thành để mở lại cuộc trò chuyện mới bất kỳ lúc nào và cài đặt tiếp.

---

## 1. Vị trí mã nguồn, dữ liệu & tài liệu
- **Thư mục mã nguồn:** `C:\tiengtrung` (Node.js v24 built-in HTTP server + SQLite/Turso, không dùng thư viện npm ngoài).
- **Nhánh Git:** `main` (các mốc ổn định: `99338f4` Admin & Access Control, `c9727e3` Giáo trình chuẩn 5 cuốn HSK 1–4B, `20a9bfb` Dictation Video YouTube, `ab8a6c2` Turso Cloud).
- **Cơ sở dữ liệu cục bộ:** `C:\tiengtrung\data\tiengtrung.db` (bản sao dự phòng ngày 2026-11-30 tại `C:\tiengtrung\data\backups\tiengtrung-2026-11-30.db`).
- **Tài khoản Admin mặc định trên máy:** `@phanh` (`role: 'admin'`, `status: 'active'`).
- **Thư mục 5 giáo trình PDF:** `C:\Tiếngtrung\`
  - `hsk-course-1.pdf` (`hsk1`, `hsk_level: 1`, Bài 1–15)
  - `hsk-course-2.pdf` (`hsk2`, `hsk_level: 2`, Bài 1–15)
  - `hsk-course-3.pdf` (`hsk3`, `hsk_level: 3`, Bài 1–20)
  - `hsk-course-4a.pdf` (`hsk4a`, `hsk_level: 4`, Bài 1–10)
  - `hsk-course-4b.pdf` (`hsk4b`, `hsk_level: 5`, Bài 11–20)

---

## 2. Các chức năng đã hoàn thành
1. **Giáo trình chuẩn 5 cuốn (HSK 1 – HSK 4B, phiên bản DB `hsk_1_4b_v2`):**
   - Bộ seed sạch tại `C:\tiengtrung\src\seed\{hsk1,hsk2,hsk3,hsk4a,hsk4b}.js` (350 từ vựng không trùng lặp, 65 mẫu ngữ pháp, 100 câu Dictation).
   - Xóa hoàn toàn giáo trình HSK 5 cũ và tự động nâng cấp an toàn mà vẫn giữ nguyên dữ liệu học cá nhân (`user_vocab`, `user_grammar`, `study_sessions`, `recordings`, `news_articles`, `dictation_videos`, `user_video_dictation`).
   - Hỗ trợ đọc PDF trực tiếp trên web hoặc chọn PDF từ máy khi chạy bản online không kèm file PDF nặng.
2. **Học tập & Ôn luyện cá nhân hóa:**
   - **SRS SM-2** (`src/srs.js`, `public/js/views/srs.js`), **Kho từ & Auto-Import** (`src/autoImporter.js`, `public/js/views/vocab.js`).
   - **Ngữ pháp & Tự tạo bài tập 4 dạng** (`src/grammarEngine.js`, `public/js/views/grammar.js`).
   - **Dictation HSK 1–4B & Video YouTube** (`public/js/views/dictation.js`, `src/videoFetcher.js`): truyện, audio, phim ngắn, hoạt hình ngắn, tự động cập nhật mỗi 3 ngày, ẩn phụ đề, lặp đoạn A–B, IFrame API.
   - **Tạo bài đọc cá nhân hóa** (`src/readingEngine.js`, `public/js/views/reading.js`) & **Báo tiếng Trung 3 ngày/bài** (`src/newsFetcher.js`, `public/js/views/news.js`).
   - **Thu âm phát âm** (`public/js/views/pronunciation.js`, lưu DB `recordings.audio_data`).
   - **Đồng hồ tính giờ học & Pomodoro** (`public/js/timer.js`).
3. **Đa người dùng, Turso Cloud & Bảng điều khiển Admin:**
   - Hỗ trợ cả **Local SQLite** lẫn **Turso Cloud HTTP** (`src/dbAdapter.js` đọc `TURSO_DATABASE_URL` & `TURSO_AUTH_TOKEN`).
   - **Kiểm soát ra vào** (`src/accessControl.js`, `src/auth.js`, `public/js/views/admin.js`):
     - 4 chế độ đăng ký: `open`, `approval` (chờ Admin duyệt), `invite` (bắt buộc Mã mời `invite_codes`), `closed`.
     - Duyệt / Khóa / Mở khóa / Ép đăng xuất / Đặt lại mật khẩu cho từng tài khoản.
     - Giới hạn số thiết bị đăng nhập cùng lúc (`max_sessions_per_user`, mặc định `2`, vượt ngưỡng tự đá phiên cũ nhất).
     - Chặn spam (`rate_limit_enabled`, mặc định `120 API/phút` và `15 lần ĐN/ĐK trong 15 phút`, miễn trừ `/api/health`).
     - Theo dõi lưu lượng (`daily_traffic`: page views, API, unique IPs, đăng nhập, chặn spam 14 ngày) & nhật ký (`access_logs`: IP, thiết bị/trình duyệt, sự kiện).

---

## 3. Lệnh vận hành nhanh
- **Chạy web trên máy (port 3456):**
  ```powershell
  node --no-warnings C:\tiengtrung\server.js
  ```
  Mở trình duyệt tại: `http://localhost:3456`
- **Đẩy thay đổi mới lên GitHub / Render:**
  ```powershell
  cd C:\tiengtrung
  git push
  ```

---

## 4. Ý tưởng phát triển tiếp theo (khi bạn gọi lại)
- **Hệ thống gói Free & thu tiền lên VIP:** bổ sung cột gói (`free` / `vip`), ngày hết hạn VIP (`vip_expires_at`), bảng đơn hàng (`orders`) và giới hạn quyền học thử cho gói Free.
- **Thanh toán tự động:** tạo mã QR VietQR theo từng đơn hàng + duyệt tay hoặc tích hợp webhook tự kích hoạt VIP 24/7 qua **SePay / PayOS / Casso**.
- **Gợi ý câu gọi lại ở phiên chat mới:**
  > *"Đọc file `C:\tiengtrung\PROJECT_STATE.md` rồi tiếp tục cài tiếp tính năng cho web tiếng Trung giúp mình."*
