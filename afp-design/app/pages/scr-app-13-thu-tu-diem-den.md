# SCR-APP-13 · Thứ tự điểm đến

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-92 |
| Tính năng | FL2-63 |
| Backend | Có. `GET /routing/destination-order` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Biểu mẫu chuyến đi, khi chọn từ 2 điểm đến.
- Ra: "Dùng thứ tự này" hoặc đóng: Biểu mẫu chuyến đi.

## Bố cục
Từ trên xuống:
- Tấm trượt "Thứ tự điểm đến". Đầu tấm: chọn phương tiện giữa các điểm đến: Máy bay, Tàu hoả, Xe khách, Ô tô cá nhân.
- Khối "Đề xuất" viền nét đứt: thứ tự gợi ý và "Đi lại khoảng 3 giờ 35, ít hơn 1 giờ 25", kèm nhãn "ước tính", nút chữ "Xếp theo đề xuất".
- Danh sách 2 đến 5 điểm đến, có tay kéo và hai nút "Lên", "Xuống".
- Nút chính "Dùng thứ tự này", áp cho thứ tự đang hiện trong danh sách.

## Component
`BottomSheet`, `ChipGroup`, `ListRow`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Danh sách hiện ngay theo thứ tự đã chọn, khối đề xuất là khung xương | Không có |
| Chưa chọn phương tiện | Khối đề xuất ghi "Chọn phương tiện để xem thứ tự ít thời gian đi lại nhất." | Chọn |
| Thứ tự đã gọn nhất | "Thứ tự của bạn đã ít thời gian đi lại nhất." | Không có |
| Thiếu dữ liệu | "Thời gian đi lại: chưa xác định." Vẫn tự sắp được, không thay bằng phương tiện khác | Không có |
| Lỗi | Khối đề xuất ghi "Chưa gợi ý được thứ tự." Vẫn tự sắp được | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tổng thời gian | `inputTotalTravelMinutes`, `suggestedTotalTravelMinutes` | `null` thì "chưa xác định" |

## Tiêu chí hiển thị
- Người dùng đổi thứ tự khác đề xuất → app giữ thứ tự của người dùng, không tự đổi lại.

## Ghi chú
- Đề xuất này tính từ bảng thời gian, không do AI, nên không gắn dấu nón lá.
