# SCR-APP-44 · Hồ sơ

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M2 |
| Mã BRD | FR-ATP2-75, 76 |
| Tính năng | FL2-46, 47 |
| Backend | Có. Đọc và lưu `/account/me/travel-profile`. Tên hiển thị, ảnh đại diện chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Tài khoản.
- Ra: Lưu: Tài khoản.

## Bố cục
Từ trên xuống:
- Thanh trên "Hồ sơ du lịch", câu "Mọi mục đều không bắt buộc. Dùng khi bạn để trống ở biểu mẫu chuyến đi."
- Sở thích: 8 nhóm như Biểu mẫu chuyến đi, chọn nhiều.
- Phương tiện hay dùng: chọn một.
- Phong cách: Tiết kiệm, Cân bằng, Thoải mái, chọn một.
- Ngân sách thường dùng: ô tiền. Tuổi: ô số.
- Nút "Lưu", chỉ bật khi có thay đổi.

## Component
`AppBar`, `ChipGroup`, `MoneyField`, `TextField`, `Button`, `Dialog`, `Snackbar`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa lưu mà thoát | Hộp thoại "Bỏ thay đổi?" | Bỏ, hoặc ở lại |
| Lỗi nhập | Tại ô: "Tuổi chưa hợp lệ." (18 đến 120) hoặc "Ngân sách phải lớn hơn 0." | Sửa ô |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Hồ sơ | `age`, `interests`, `travelStyle`, `usualBudgetVnd`, `preferredTransport` | `null` thì để trống |

## Tiêu chí hiển thị
- Người dùng lưu hồ sơ → các chuyến và lịch đã có không đổi.
- Người dùng bỏ chọn hết sở thích → lưu được, coi như để trống.
