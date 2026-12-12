# SCR-APP-25 · Sửa hoạt động

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M1 |
| Mã BRD | BR-ATP2-30; FR-ATP2-35, 74; NFR-ATP2-13 |
| Tính năng | FL2-23, 45 |
| Backend | Có. Lưu `PUT /itinerary/trips/{id}/itinerary/activities`, cố định `PATCH` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Nút "Sửa" hoặc nhấn giữ hoạt động; "Thêm vào lịch"; một nơi trong "Gợi ý chưa xếp giờ".
- Ra: Lưu: Lịch trình. Đổi địa điểm: Chọn địa điểm.

## Bố cục
Từ trên xuống:
- Tên hoạt động. Ô ngày (chỉ các ngày của lịch trình), giờ bắt đầu, giờ kết thúc.
- Nơi trong "Gợi ý chưa xếp giờ" chưa có thời lượng: thay ô giờ kết thúc bằng "Bạn muốn ở đây bao lâu?".
- Dòng "Đổi địa điểm".
- Công tắc "Cố định hoạt động này", dòng phụ "Tạo lại sẽ giữ nguyên".
- Nút "Lưu thay đổi" và nút chữ đỏ "Xoá khỏi lịch".

## Component
`BottomSheet`, `TimeField`, `TextField`, `Switch`, `Banner`, `Button`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Giờ sai | "Giờ bắt đầu phải trước giờ kết thúc." Không lưu được | Sửa giờ |
| Ngoài giờ mở cửa | "Nơi này mở 08:00 đến 17:00." Vẫn lưu được | Không có |
| Chồng giờ | "Chồng giờ với {tên}." Vẫn lưu được | Không có |
| Vừa xoá | Snackbar "Đã xoá {tên}" trong 6 giây | Hoàn tác |
| Xung đột | "Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại." Không ghi đè | Tải lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Cảnh báo, chặng, chi phí sau khi sửa | Tính lại sau khi lưu | Đang tính thì hiện "Đang tính lại…" |

## Tiêu chí hiển thị
- Người dùng xoá nhầm rồi bấm "Hoàn tác" → hoạt động trở lại đúng ngày và giờ cũ.
- Người dùng sửa một hoạt động đã cố định → vẫn sửa được.

## Ghi chú
- Không có ô ghi chú vì backend không lưu ghi chú cho hoạt động.
