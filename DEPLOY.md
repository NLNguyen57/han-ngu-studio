# Hướng dẫn đưa Hán Ngữ Studio lên mạng miễn phí & lưu dữ liệu vĩnh viễn

Web đã tích hợp **đa tài khoản đăng nhập** và hỗ trợ **Turso Cloud SQLite (miễn phí 100%, không cần thẻ tín dụng)** để toàn bộ tài khoản, từ vựng SRS, ngữ pháp, bài đọc, thời gian học và bản thu âm được lưu vĩnh viễn ngay cả khi dùng Render gói Free.

---

## Phần 1: Đẩy code lên GitHub và Deploy lên Render

1. Đẩy code từ `C:\tiengtrung` lên GitHub (`NLNguyen57/han-ngu-studio`):
   ```powershell
   cd C:\tiengtrung
   git push
   ```
2. Vào **https://render.com** → **+ New** → **Blueprint** → chọn repo `han-ngu-studio` → điền tên → bấm **Deploy Blueprint**.

---

## Phần 2: Kết nối Turso Cloud (Miễn phí 100%, KHÔNG BAO GIỜ mất dữ liệu)

Chỉ làm **1 lần duy nhất** trong 2 phút:

1. Mở **https://turso.tech** → bấm **Sign Up / Get Started** → đăng nhập bằng tài khoản **GitHub** (không hỏi thẻ ngân hàng).
2. Bấm **Create Database**:
   - **Name**: `han-ngu-studio`
   - **Location**: chọn khu vực gần Việt Nam nhất (ví dụ **Singapore** hoặc **Tokyo**).
   - Bấm **Create**.
3. Trong trang database vừa tạo, bấm **Create Token** (hoặc **Connect / Generate Token**):
   - Copy dòng **Database URL** (dạng `libsql://han-ngu-studio-....turso.io`).
   - Copy chuỗi **Auth Token** (chuỗi ký tự dài).
4. Quay lại trang **Render** → bấm vào service **`han-ngu-studio`** → chọn tab **Environment** bên cột trái:
   - Điền/thêm biến **`TURSO_DATABASE_URL`** = *(dán Database URL vừa copy)*
   - Điền/thêm biến **`TURSO_AUTH_TOKEN`** = *(dán Auth Token vừa copy)*
   - Bấm **Save, rebuild, and deploy**.
5. Đợi 1–2 phút deploy xong, mở thử đường link:
   ```
   https://<link-render-cua-ban>/api/health
   ```
   Nếu thấy `"storage":"turso-cloud"` là toàn bộ dữ liệu học của bạn và bạn bè đã lưu vĩnh viễn trên mây!

---

## Phần 3: Khi muốn chỉnh sửa hoặc thêm tính năng mới sau này

Bạn hoàn toàn có thể yêu cầu thêm tính năng hoặc chỉnh sửa giao diện bất cứ lúc nào:
1. Code trong `C:\tiengtrung` được chỉnh sửa và kiểm thử trên máy.
2. Chạy `git push` để đẩy bản cập nhật lên GitHub.
3. Render tự động build lại và cập nhật trang web trong ~2 phút — **toàn bộ tài khoản và dữ liệu học trên Turso được giữ nguyên 100%**.
