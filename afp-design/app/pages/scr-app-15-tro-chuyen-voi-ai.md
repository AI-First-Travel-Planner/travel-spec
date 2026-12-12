# SCR-APP-15 · Trò chuyện với AI

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-93 |
| Tính năng | FL2-65 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Nút AI ở thanh điều hướng và ô hỏi AI ở Trang chủ (từ M3).
- Ra: AI ra lịch: Chờ tạo lịch trình, rồi So sánh phương án. "Điền biểu mẫu": Biểu mẫu chuyến đi. Báo cáo: Báo cáo nội dung.

## Bố cục
Từ trên xuống:
- Thanh trên "Trò chuyện với AI", nút "Điền biểu mẫu" bên phải.
- Mở đầu: nhân vật nón lá, câu "Bạn muốn đi đâu?", ba gợi ý bấm được.
- Tin của người dùng bên phải nền xanh nhạt. Tin của AI bên trái có nón lá.
- Khi AI hiểu đủ: thẻ tóm tắt viền nét đứt gồm nơi đến, ngày, số người, ngân sách, mỗi dòng sửa được, và nút "Tạo lịch trình".
- Thiếu mục bắt buộc thì AI hỏi đúng mục đó, không tự điền.
- Ô nhập ở đáy, nút gửi. Nhấn giữ tin AI hoặc bấm "..." cạnh tin: "Báo cáo".

## Component
`AppBar`, `ChatMessage`, `Composer`, `AiMark`, `Mascot`, `ChipGroup`, `Button`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| AI đang trả lời | Ba chấm trong bong bóng AI, nút "Dừng" | Dừng |
| Lỗi | Tin AI ghi "Chưa trả lời được." Tin người dùng còn nguyên | Thử lại |
| Ngoài phạm vi | AI nói rõ chỉ giúp lập chuyến đi và nêu điểm đến đang mở | Không có |
| Mất mạng | Ô nhập khoá, "Cần có mạng để trò chuyện." | Thử lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tóm tắt chuyến | AI đọc từ câu chat, người dùng duyệt | Thiếu thì ghi "Chưa có", không đoán |

## Tiêu chí hiển thị
- Người dùng gõ "Vũng Tàu cuối tuần này, 2 người, 5 triệu" → thấy thẻ tóm tắt đủ nơi đến, ngày, số người, ngân sách và tự bấm tạo.
- Người dùng chỉ trò chuyện mà chưa bấm "Tạo lịch trình" → chưa có chuyến nào được tạo.
