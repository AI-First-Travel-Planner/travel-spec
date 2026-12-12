# SCR-APP-46 · Quyền riêng tư

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M2 |
| Mã BRD | BR-ATP2-80; FR-ATP2-80, 85 |
| Tính năng | FL2-49, 52 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Tài khoản.
- Ra: Xoá tài khoản: hộp thoại Xoá tài khoản. Chính sách: Điều khoản và chính sách.

## Bố cục
Từ trên xuống:
- Công tắc "Giữ chuyến đi ẩn danh sau khi xoá tài khoản", dòng phụ "Tối đa 12 tháng. Không kèm tên, số điện thoại, ghi chú."
- Liên kết Chính sách quyền riêng tư.
- Cuối màn, tách riêng: nút chữ đỏ "Xoá tài khoản".

## Component
`AppBar`, `Switch`, `ListRow`, `Button`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Tắt công tắc | Đổi ngay, snackbar "Đã tắt. Phần đã giữ sẽ được xoá." | Không có |
| Lưu lỗi | Công tắc trở về như cũ, "Chưa lưu được." | Thử lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Trạng thái công tắc | Lựa chọn lúc tạo tài khoản | Không đọc được thì khoá công tắc, không đoán |

## Tiêu chí hiển thị
- Người dùng chưa từng đồng ý → thấy công tắc tắt.
