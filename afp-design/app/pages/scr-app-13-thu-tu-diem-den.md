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
- Vào: Biểu mẫu chuyến đi, bước 1, "Đổi thứ tự đi" khi đã chọn từ 2 điểm đến.
- Ra: "Dùng thứ tự này" hoặc đóng: Biểu mẫu chuyến đi.

## Bố cục
Từ trên xuống:
- Tấm trượt trên bước 1 của Biểu mẫu chuyến đi. Tiêu đề "Đi nơi nào trước?", dòng phụ "Kéo, hoặc bấm mũi tên để đổi chỗ."
- Danh sách 2 đến 5 điểm đến theo thứ tự đi: ảnh có số thứ tự, tên, tỉnh hoặc thành phố, hai nút mũi tên lên và xuống. Giữ vào dòng rồi kéo cũng đổi được chỗ. Số thứ tự cập nhật ngay.
- "Đi giữa các nơi bằng gì?": bốn ô có biểu tượng Máy bay, Tàu hoả, Xe khách, Ô tô cá nhân. Không bắt buộc, bấm lại thì bỏ chọn. Dùng chung với "Đi giữa các nơi" ở bước 4 của Biểu mẫu chuyến đi.
- Khung thời gian, nền xanh nhạt: có thứ tự nhanh hơn thì ghi "Nhanh hơn {thời gian}", tên các nơi theo thứ tự đó, "Ước tính {thời gian} đi lại" và nút "Đổi". Khung giữ nguyên chiều cao khi đổi nội dung.
- Chân tấm cố định: nút chính "Dùng thứ tự này", áp cho thứ tự đang hiện trong danh sách. Chạm ra ngoài thì đóng, giữ thứ tự cũ.

## Component
`BottomSheet`, `ChipGroup`, `ListRow`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa chọn phương tiện | "Chọn phương tiện để xem thứ tự nào đi nhanh nhất." | Chọn |
| Đang tính | Danh sách vẫn sắp được, khung thời gian là khung xương | Không có |
| Có thứ tự nhanh hơn | "Nhanh hơn 2 giờ", thứ tự đề xuất, "Ước tính 2 giờ 45 phút đi lại" | "Đổi" |
| Thứ tự đã nhanh nhất | "Thứ tự này nhanh nhất" và "Ước tính 2 giờ 45 phút đi lại" | Không có |
| Thiếu dữ liệu | "Thời gian đi lại: chưa xác định" và "Bạn vẫn tự sắp được thứ tự." Không thay bằng phương tiện khác | Không có |
| Lỗi | Khung thời gian ghi "Chưa tính được thời gian đi lại." Vẫn tự sắp được | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thứ tự đề xuất | `suggestedOrder` | `null` thì không có nút "Đổi" |
| Tổng thời gian | `inputTotalTravelMinutes`, `suggestedTotalTravelMinutes` | `null` thì "chưa xác định" |

## Tiêu chí hiển thị
- Người dùng đổi thứ tự khác đề xuất → app giữ thứ tự của người dùng, không tự đổi lại.
- Người dùng bấm "Đổi" → danh sách sắp theo đề xuất, chưa lưu cho tới khi bấm "Dùng thứ tự này".
- Người dùng đóng tấm mà không bấm "Dùng thứ tự này" → thứ tự và phương tiện ở biểu mẫu giữ như cũ.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-13 | Khung chính |
| SCR-APP-13b | Có thứ tự nhanh hơn |
| SCR-APP-13c | Đã đổi sang thứ tự nhanh hơn |
| SCR-APP-13d | Chưa có thời gian đi lại |
| SCR-APP-13e | Đang kéo đổi chỗ |
| SCR-APP-13f | Đi năm nơi |
| SCR-APP-13g | Đang tính |

## Ghi chú
- Đề xuất này tính từ bảng thời gian, không do AI, nên không gắn dấu nón lá.
- Ghi nhận: Sang duyệt SCR-APP-12 ngày 12/12/2026. Lối vào là nút "Đổi thứ tự đi" ở bước 1 của Biểu mẫu chuyến đi, có từ M3.
