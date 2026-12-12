# SCR-APP-09 · Điều khoản và chính sách

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-03, 06, 86, 87; NFR-ATP2-01 |
| Tính năng | FL2-03, 18, 36, 53 |
| Backend | Có. `GET /account/legal` trả phiên bản và hai đường dẫn |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Đăng ký, Thông tin ứng dụng, Quyền riêng tư.
- Ra: Back: màn trước, giữ nguyên dữ liệu đã nhập.

## Bố cục
Từ trên xuống:
- Hai tab: "Điều khoản" và "Quyền riêng tư".
- Dòng đầu: "Phiên bản {termsVersion}".
- Mục lục thu gọn, bấm mở rồi nhảy tới từng mục.
- Phần còn lại hiện trang web của văn bản ngay trong app. Văn bản có câu "Lịch trình chỉ để tham khảo".

## Component
`AppBar`, `Tabs`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương dạng dòng chữ, hai tab vẫn bấm được | Không có |
| Mất mạng | Trạng thái mất mạng, không hiện văn bản cũ không rõ phiên bản | Thử lại |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Văn bản | `termsUrl`, `privacyPolicyUrl` | Không tải được thì trạng thái lỗi |
| Phiên bản | `termsVersion` | Không có thì ẩn dòng |

## Tiêu chí hiển thị
- Người chưa có tài khoản → đọc được cả hai văn bản ngay trong app.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-09 | Khung chính |
| SCR-APP-09b | Tab Quyền riêng tư |
| SCR-APP-09c | Đang tải |
