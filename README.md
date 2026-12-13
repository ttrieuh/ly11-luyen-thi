# Trạm Lý 11 · Học kì I

Ứng dụng web tĩnh để học và luyện kiểm tra Vật lí 11 Kết nối tri thức. Toàn bộ phần kiểm tra chỉ dùng Chương 2 Sóng, Bài 8–15. Trang kiến thức vẫn giữ Chương 1 Dao động để tham khảo.

## Chức năng

- 8 đề cố định, mỗi đề 18 câu nhiều lựa chọn + 4 câu đúng–sai + 6 câu trả lời ngắn, 50 phút.
- Tạo đề mới chống lặp, luyện nhanh 10 câu và phòng cùng mã.
- Chọn một hoặc nhiều bài, chọn 12/20/28 câu và dạng trắc nghiệm hoặc hỗn hợp; hệ thống ưu tiên câu chưa gặp gần đây.
- Bài 8 có đủ dạng đọc phương trình sóng: biên độ, tần số, chu kì, bước sóng, tốc độ, chiều truyền và độ lệch pha.
- Mỗi bài 8–15 có 30 câu trắc nghiệm không trùng nguyên văn, trải trên 8–10 họ câu lấy từ toàn bộ tám đề ảnh.
- Chấm điểm thang 10, giải thích từng câu, chỉ ra bài cần ôn.
- Sổ lỗi, lịch sử 30 lượt và lưu bài đang làm trong `localStorage`.
- Sổ kiến thức Bài 1–15, trong đó đề kiểm tra chỉ lấy câu thuộc Bài 8–15.
- Phương pháp học truy hồi, ôn giãn cách, luyện xen kẽ và sổ lỗi.
- Bàn tính dao động, sóng và sóng dừng.
- PWA có Service Worker để dùng lại khi mất mạng sau lần tải đầu.

Ứng dụng không có Telegram, XP, huy hiệu hay thử thách hằng ngày.

## Chạy cục bộ

```powershell
python -m http.server 8080
```

Sau đó mở `http://localhost:8080`.

## Dữ liệu đề

Tám bộ ảnh nguồn được dùng để xác định cấu trúc, phạm vi và họ câu hỏi. Bộ ảnh không có khóa đáp án chính thức đầy đủ, vì vậy ứng dụng dùng câu hỏi tự biên soạn có tham số và đáp án tính từ công thức. Dấu khoanh viết tay và OCR không được dùng làm đáp án chuẩn.

Xem [nguon-nghien-cuu.md](nguon-nghien-cuu.md) để biết nguồn và giới hạn.
