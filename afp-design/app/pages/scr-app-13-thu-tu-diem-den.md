# SCR-APP-13 · Thứ tự điểm đến

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-92 |
| Tính năng | FL2-63 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Biểu mẫu chuyến đi, khi chọn từ 2 điểm đến.
- Ra: "Dùng thứ tự này" hoặc đóng: Biểu mẫu chuyến đi.

## Bố cục
Từ trên xuống:
- Tấm trượt "Thứ tự điểm đến". Khối "AI đề xuất" viền nét đứt: thứ tự gợi ý và một dòng lý do, vd "Ít giờ đi lại hơn 2 giờ".
- Danh sách 2 đến 3 điểm đến, có tay kéo và hai nút "Lên", "Xuống". Mỗi dòng có số ngày ở lại.
- Giữa hai điểm: thời gian đi lại ước tính theo phương tiện.
- Nút chính "Dùng thứ tự này".

## Component
`BottomSheet`, `AiMark`, `ListRow`, `LegRow`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Danh sách hiện ngay theo thứ tự đã chọn, khối đề xuất là khung xương | Không có |
| Lỗi | Khối đề xuất ghi "Chưa gợi ý được thứ tự." Vẫn tự sắp được | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thời gian giữa hai điểm | Bảng chặng liên tỉnh | Gắn "ước tính" |

## Tiêu chí hiển thị
- Người dùng đổi thứ tự khác đề xuất → app giữ thứ tự của người dùng, không tự đổi lại.
