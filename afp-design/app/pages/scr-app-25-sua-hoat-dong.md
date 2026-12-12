# SCR-APP-25 · Sửa hoạt động

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M1 |
| Mã BRD | BR-ATP2-30; FR-ATP2-35, 74; NFR-ATP2-13 |
| Tính năng | FL2-23, 45 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Nút "Sửa" hoặc nhấn giữ hoạt động; "Thêm vào lịch" ở chế độ địa điểm.
- Ra: Lưu: Lịch trình. Đổi địa điểm: Chọn địa điểm.

## Bố cục
Từ trên xuống:
- Tên hoạt động. Ô ngày, giờ bắt đầu, giờ kết thúc.
- Dòng "Đổi địa điểm" và ô ghi chú.
- Cảnh báo hiện ngay khi đổi giờ, nằm trên nút lưu.
- Nút "Lưu thay đổi" và nút chữ đỏ "Xoá khỏi lịch".
- M2: công tắc "Cố định hoạt động này", dòng phụ "Tạo lại và tối ưu sẽ giữ nguyên".

## Component
`BottomSheet`, `TimeField`, `TextField`, `Switch`, `Banner`, `Button`, `Dialog`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Giờ ngược | "Giờ kết thúc phải sau giờ bắt đầu." Không lưu được | Sửa giờ |
| Ngoài giờ mở cửa | "Nơi này mở 08:00 đến 17:00." Vẫn lưu được | Không có |
| Vượt ngân sách | "Chuyến sẽ vượt {X} đ." Vẫn lưu được | Không có |
| Vừa xoá | Snackbar "Đã xoá {tên}" trong 6 giây | Hoàn tác |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Giờ, chi phí sau khi sửa | Tính lại sau khi lưu | Đang tính thì hiện "Đang tính lại…" |

## Tiêu chí hiển thị
- Người dùng xoá nhầm rồi bấm "Hoàn tác" → hoạt động trở lại đúng chỗ và giờ cũ.
