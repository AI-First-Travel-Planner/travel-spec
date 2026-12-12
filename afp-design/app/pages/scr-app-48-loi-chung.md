# SCR-APP-48 · Lỗi chung

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG] |
| Tính năng | Không có |
| Backend | Không cần |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Lỗi không rõ, đường dẫn hỏng, nội dung không còn, app quá cũ.
- Ra: Thử lại: màn trước. Về Trang chủ.

## Bố cục
Từ trên xuống:
- Nhân vật nón lá, tiêu đề, một câu, một nút chính. Dòng nhỏ "Mã tham chiếu: {mã}" bấm để chép.

## Component
`StateView`, `Mascot`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Lỗi không rõ | "Đã có lỗi xảy ra. Thử lại giúp chúng tôi." | Thử lại |
| Không tìm thấy | "Nội dung này không còn nữa." | Về Trang chủ |
| Cần cập nhật | "Phiên bản này đã cũ. Cập nhật để dùng tiếp." | Cập nhật |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Mã tham chiếu | `correlationId` | Không có thì ẩn dòng |

## Tiêu chí hiển thị
- Người dùng gặp lỗi → không thấy mã kỹ thuật ở câu chính.

## Ghi chú
- Trạng thái "Cần cập nhật" là đề xuất, BRD chưa nêu.
