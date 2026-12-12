# SCR-APP-09 · Điều khoản và chính sách

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-03, 06, 86, 87; NFR-ATP2-01 |
| Tính năng | FL2-03, 18, 36, 53 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Đăng nhập, Tạo tài khoản, Thông tin ứng dụng, Đồng ý lại điều khoản (M2).
- Ra: Back: màn trước, giữ nguyên các ô đã đánh dấu.

## Bố cục
Từ trên xuống:
- Hai tab: "Điều khoản" và "Quyền riêng tư".
- Đầu mỗi tab ghi phiên bản và ngày hiệu lực.
- Nội dung dài, cỡ 16, có mục lục nhảy nhanh. Có câu "Lịch trình chỉ để tham khảo".

## Component
`AppBar`, `Tabs`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Mất mạng | Hiện bản đã tải lần trước kèm ngày; chưa có bản nào thì hiện trạng thái mất mạng | Thử lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Nội dung, phiên bản, ngày hiệu lực | Phải trùng trang web SCR-WEB-01 | Không hiện bản không rõ phiên bản |

## Tiêu chí hiển thị
- Người chưa có tài khoản → đọc được cả hai văn bản ngay trong app.
