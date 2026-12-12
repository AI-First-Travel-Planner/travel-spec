# SCR-APP-43 · Thông tin ứng dụng

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-06, 09, 67 |
| Tính năng | FL2-03, 05, 20 |
| Backend | Không cần, trừ đường dẫn văn bản ở `GET /account/legal` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Tài khoản.
- Ra: Điều khoản và chính sách. Liên kết nguồn: trình duyệt.

## Bố cục
Từ trên xuống:
- Logo, tên Travel Connect, phiên bản app.
- Nhóm "Pháp lý": Điều khoản, Chính sách quyền riêng tư.
- Nhóm "Nguồn dữ liệu": OpenStreetMap (ODbL), Overture Maps (CDLA Permissive 2.0), nền bản đồ.
- Nhóm "Ảnh điểm đến": sáu ảnh trong app, tác giả, giấy phép, liên kết.
- Nhóm "Phần mềm mở": icon Phosphor (MIT), phông Be Vietnam Pro (OFL), các gói Flutter.

## Component
`AppBar`, `ListRow`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Mất mạng | Mọi phần vẫn đọc được vì nằm sẵn trong app | Không có |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Nguồn, ảnh | Đóng gói trong app | Không có |

## Tiêu chí hiển thị
- Người dùng bấm OpenStreetMap → mở trang giấy phép ODbL.

## Ghi chú
- Hai nguồn trên là nguồn đang có trong dữ liệu của backend. Thêm nguồn thì thêm dòng ở đây.
