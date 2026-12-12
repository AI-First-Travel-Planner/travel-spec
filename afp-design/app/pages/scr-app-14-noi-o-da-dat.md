# SCR-APP-14 · Nơi ở đã đặt

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-15, 52 |
| Tính năng | FL2-08, 27 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Biểu mẫu chuyến đi, mục "Nơi ở đã đặt".
- Ra: Lưu: Biểu mẫu chuyến đi, dòng nơi ở hiện tên và giá.

## Bố cục
Từ trên xuống:
- Ô tìm "Tên nơi ở". Gõ từ 2 chữ thì hiện danh sách trong dữ liệu.
- Cuối danh sách luôn có dòng "Không thấy? Nhập địa chỉ".
- Nhập địa chỉ: một ô địa chỉ, nút "Tìm vị trí", bản đồ nhỏ để kiểm ghim.
- Ô bắt buộc "Giá cả chuyến" sau khi đã có nơi ở.
- Nút chính "Lưu nơi ở", nút chữ "Bỏ nơi ở này" khi đã có.

## Component
`BottomSheet`, `SearchField`, `PlaceRow`, `TextField`, `MoneyField`, `MapView`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Không tìm ra địa chỉ | "Chưa tìm được vị trí. Thử thêm tên đường và phường." | Sửa địa chỉ |
| Thiếu giá | "Nhập giá nơi ở để tính vào ngân sách." | Nhập giá |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách nơi ở | `Place` loại `lodging` | Không có kết quả thì chỉ còn dòng nhập địa chỉ |

## Tiêu chí hiển thị
- Người dùng đã nhập nơi ở → cả ba phương án dùng nơi đó, app không gợi ý nơi khác.
