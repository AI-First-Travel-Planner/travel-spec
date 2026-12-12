# SCR-APP-46 · Quyền riêng tư

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M2 |
| Mã BRD | BR-ATP2-80; FR-ATP2-80 |
| Tính năng | FL2-49, 52 |
| Backend | Có. Phần giữ chuyến đi ẩn danh chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Tài khoản, dòng "Dữ liệu và quyền riêng tư".
- Ra: Xoá tài khoản: hộp thoại Xoá tài khoản. Chính sách: Điều khoản và chính sách.

## Bố cục
Từ trên xuống:
- Thanh trên "Dữ liệu và quyền riêng tư".
- Khối "Gửi cho dịch vụ AI": điểm đến, ngày, giờ đi và về, ngân sách, số người, sở thích, phương tiện. Khối "Không gửi": email, tuổi, phong cách.
- Liên kết Chính sách quyền riêng tư.
- Dòng "Bạn đã đồng ý điều khoản {phiên bản} ngày {dd/MM/yyyy}."
- Cuối màn, tách riêng: nút chữ đỏ "Xoá tài khoản".

## Component
`AppBar`, `ListRow`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Dòng đồng ý là khung xương, phần còn lại hiện ngay | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Lần đồng ý | `consent.termsVersion`, `consent.acceptedAt` | Không tải được thì ẩn dòng |

## Tiêu chí hiển thị
- Người dùng muốn xoá tài khoản → tìm thấy nút sau một lần bấm từ Tài khoản.
