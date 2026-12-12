# SCR-APP-43 · Thông tin ứng dụng

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-06, 09, 67 |
| Tính năng | FL2-03, 05, 20 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Tài khoản.
- Ra: Điều khoản và chính sách. Liên kết nguồn: trình duyệt.

## Bố cục
Từ trên xuống:
- Logo, tên Travel Connect, phiên bản app.
- Nhóm "Pháp lý": Điều khoản, Chính sách quyền riêng tư.
- Nhóm "Nguồn dữ liệu": OpenStreetMap (ODbL), Wikivoyage (CC BY-SA 4.0), Overture Maps (CDLA Permissive 2.0), Foursquare OS Places (Apache 2.0), nền bản đồ.
- Nhóm "Tác giả ảnh": danh sách ảnh, tác giả, giấy phép, liên kết.
- Nhóm "Phần mềm mở": icon Phosphor (MIT), phông Be Vietnam Pro (OFL), các gói Flutter.

## Component
`AppBar`, `ListRow`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Mất mạng | Phần đóng gói trong app vẫn đọc được; danh sách tác giả ảnh báo cần mạng | Thử lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tác giả ảnh | Dữ liệu của app | Không có |

## Tiêu chí hiển thị
- Người dùng bấm OpenStreetMap → mở trang giấy phép ODbL.
