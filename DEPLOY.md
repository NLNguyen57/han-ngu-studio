# Hướng dẫn đưa Hán Ngữ Studio lên mạng chạy 24/7

Web đã được nâng cấp đầy đủ **Đăng nhập nhiều tài khoản** (mỗi người một kho từ vựng SRS, ngữ pháp, lịch sử bài đọc, bản thu âm và giờ học riêng) và đóng gói sẵn **Docker** + **Render Blueprint**.

---

## Bước 1: Đẩy mã nguồn `C:\tiengtrung` lên GitHub
1. Tạo 1 repository mới (Public hoặc Private đều được) trên **https://github.com/new** (ví dụ tên `han-ngu-studio`).
2. Mở Terminal / PowerShell tại `C:\tiengtrung` và chạy 3 lệnh sau (thay `<TEN_GITHUB>` bằng tên GitHub của bạn):
   ```powershell
   cd C:\tiengtrung
   git branch -M main
   git remote add origin https://github.com/<TEN_GITHUB>/han-ngu-studio.git
   git push -u origin main
   ```
   *(Thư mục `data/` cá nhân của bạn đã được loại trừ sẵn trong `.gitignore` nên không bị đẩy lên mạng.)*

---

## Bước 2: Deploy lên Render.com (Hoặc Railway.app)

### Cách A: Deploy trên Render.com (Tự nhận cấu hình từ `render.yaml`)
1. Đăng nhập **https://render.com** bằng tài khoản GitHub.
2. Chọn **New +** → **Blueprint** → chọn repo `han-ngu-studio` vừa đẩy lên → bấm **Apply**.
3. Đợi khoảng 2–3 phút để build Docker `node:24-slim`. Khi trạng thái chuyển sang **Live**, bạn sẽ nhận được đường link dạng `https://han-ngu-studio.onrender.com`.

> **Lưu ý quan trọng về lưu trữ lâu dài (Database SQLite + File thu âm):**
> - Trên **Render gói Free**, ổ đĩa sẽ bị reset khi server ngủ dậy/deploy lại.
> - Để lưu vĩnh viễn dữ liệu học cho bạn và bạn bè:
>   - **Trên Render (gói Starter ~7$/tháng):** Vào tab **Disks** → **Add Disk**, Mount Path = `/data`, rồi vào **Environment** đổi `DATA_DIR` thành `/data`.
>   - **Trên Railway.app (~5$/tháng hoặc dùng credit thử nghiệm):** Chọn **New Project → Deploy from GitHub repo** (tự nhận `Dockerfile`), sau đó chuột phải vào service → **Add Volume** gắn ở `/data` (`DATA_DIR=/data` đã đặt mặc định trong `Dockerfile`).
>   - **Hoặc chạy trên VPS riêng (Ubuntu/Windows):** Cài Docker hoặc Node v24 và chạy `docker build -t han-ngu . && docker run -d -p 3456:3456 -v $(pwd)/data:/data han-ngu`.

---

## Bước 3: Sử dụng & Mời bạn bè học chung
1. Truy cập đường link web vừa deploy.
2. **Bạn tạo tài khoản đầu tiên** → tài khoản này tự động có quyền **Admin**.
3. Gửi đường link web cho bạn bè của bạn.
4. Bạn của bạn mở link, chuyển sang tab **Tạo tài khoản mới**, tự đặt tên đăng nhập & mật khẩu riêng → hệ thống tự cấp sẵn bộ từ/ngữ pháp khởi đầu HSK 1 để vào học ngay, hoàn toàn tách biệt với dữ liệu của bạn!
5. Về **5 file giáo trình PDF**: Bạn và bạn bè có thể bấm nút **"📂 Chọn PDF từ máy"** ngay trong tab **Giáo trình PDF** để mở trực tiếp file PDF trên máy của mỗi người song song với bài học mà không tốn dung lượng upload lên server.
