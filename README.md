# Hán Ngữ Studio — Ứng dụng học tiếng Trung toàn diện (`C:\tiengtrung`)

Ứng dụng web chạy cục bộ bằng **Node.js v24 + SQLite tích hợp (`node:sqlite`)**, không cần cài đặt thêm gói bên ngoài.

## 1. Cách khởi động
- **Cách nhanh nhất:** Nháy đúp chuột vào file `C:\tiengtrung\start.bat` (tự bật server và mở trình duyệt tại `http://localhost:3456`).
- **Hoặc qua Terminal:**
  ```powershell
  cd C:\tiengtrung
  node --no-warnings server.js
  ```

## 2. Tính năng chính
1. **Tự động đẩy từ vựng đã học:**
   - Đẩy nhanh 1 click cả bài học từ giáo trình chuẩn HSK 1–5.
   - Dán văn bản tiếng Trung thô hoặc danh sách `汉字 | pinyin | nghĩa` — hệ thống tự đối chiếu từ điển HSK để điền Pinyin và nghĩa tiếng Việt.
   - **Thư mục theo dõi tự động:** Thả file `.txt`, `.csv`, `.tsv`, `.json` vào `C:\tiengtrung\auto_import\`, ứng dụng tự động quét và chuyển vào thư mục `processed\`.
2. **Học từ vựng theo Spaced Repetition (SM-2):**
   - Flashcard thông minh tính khoảng thời gian ôn lại tối ưu (Quên / Khó / Tốt / Dễ), phát âm tiếng Trung, thu âm đối chiếu ngay trên thẻ.
   - Phím tắt: `Space` (Lật thẻ), `1`–`4` (Chấm điểm), `R` (Nghe lại phát âm).
3. **Ngữ pháp & Tự tạo bài tập:**
   - Đẩy ngữ pháp từ giáo trình HSK 1–5 hoặc tự thêm mẫu câu mới.
   - Tự sinh 4 dạng bài tập tương tác: Điền khuyết, Ghép câu (word-order scramble), Trắc nghiệm ngữ cảnh, Dịch câu Việt → Trung.
4. **Dictation (Nghe chép chính tả từng câu) HSK 1–5:**
   - 100 câu chuẩn chia đều 20 câu mỗi cấp từ HSK 1 đến HSK 5 + chế độ ôn từ đã học.
   - Điều chỉnh tốc độ đọc `0.6x`–`1.15x`, gợi ý từng bước, so sánh ký tự sai/thiếu theo màu, đẩy nhanh từ sai vào SRS.
5. **Tự tạo bài đọc từ từ vựng & ngữ pháp đã học:**
   - Tổng hợp bài đọc tiếng Trung theo chủ đề từ chính vốn từ và cấu trúc bạn đã học (chạy offline 100%, hỗ trợ tùy chọn kết nối AI API nếu có), kèm Pinyin, dịch nghĩa, click tra từng từ và câu hỏi đọc hiểu.
6. **Tính thời gian học & Pomodoro:**
   - Thanh đếm thời gian học liên tục ở góc trên cùng, tự tạm dừng khi không hoạt động, tích hợp Pomodoro 25/5 và biểu đồ thống kê theo ngày/chuyên mục.
7. **Thu âm phát âm & So sánh:**
   - Sóng âm trực quan theo thời gian thực, thu âm bằng micro, nghe lại A/B với giọng mẫu, nhận diện giọng nói `zh-CN` (nếu trình duyệt hỗ trợ), chấm sao và lưu thư viện.
8. **Tự động cập nhật báo tiếng Trung mỗi 3 ngày:**
   - Tự lấy bài báo tiếng Trung giản thể từ RSS (hoặc đọc bài có sẵn khi offline), phân tích từ vựng đã học / từ mới để bạn click đẩy thẳng vào kho SRS.
9. **Giáo trình PDF tích hợp:**
   - Đọc trực tiếp 5 file PDF trong `C:\Tiếngtrung\` song song với danh sách từ vựng/ngữ pháp từng bài để đẩy nhanh vào hệ thống.
