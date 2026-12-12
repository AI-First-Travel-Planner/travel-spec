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
- Vào: Biểu mẫu chuyến đi, bước 4, dòng "Nơi ở đã đặt".
- Ra: Lưu, bỏ hoặc đóng: Biểu mẫu chuyến đi bước 4, dòng "Nơi ở đã đặt" hiện tên và giá.

## Bố cục
Từ trên xuống:
- Không bắt buộc. Một điểm đến thì mở thẳng Tìm nơi ở, đã lưu rồi thì mở thẳng Tiền phòng. Từ 2 điểm đến thì mở danh sách trước.
- **Danh sách theo điểm đến**, tấm trượt "Bạn đã đặt nơi ở chưa?", dòng phụ "Nơi nào đặt rồi thì thêm vào, chưa đặt thì để trống.": mỗi điểm đến một dòng, chưa có thì "Chưa có nơi ở" và "Thêm", có rồi thì tên, giá và "Sửa". Nút chính "Xong".
- **Tìm nơi ở**, mở toàn màn, cùng kiểu Tìm nơi đến: ô "Tên nơi ở". Chưa gõ thì hiện "Bạn ở đâu tại {điểm đến}?". Gõ từ 2 chữ thì hiện danh sách trong kho, không phân biệt dấu. Cuối danh sách luôn có "Nhập địa chỉ, khi không thấy tên nơi ở".
- **Nhập địa chỉ**, tấm trượt "Nơi ở nằm ở đâu?": một ô địa chỉ, nút "Tìm vị trí". Tìm thấy thì hiện bản đồ nhỏ có ghim, nút đổi thành "Đúng chỗ này". Sửa địa chỉ thì phải tìm lại.
- **Tiền phòng**, tấm trượt "Tiền phòng bao nhiêu?": tên, địa chỉ và "Đổi"; ô tiền bắt buộc "Tổng tiền phòng cả chuyến", từ 2 điểm đến thì "Tổng tiền phòng ở {điểm đến}"; dòng phụ cho biết ngân sách còn lại. Nút chính "Lưu nơi ở", nút chữ "Bỏ nơi ở này" khi đã lưu.
- Ở bước 4 của biểu mẫu: có một nơi ở thì hiện tên và giá, từ hai nơi thì hiện "{n} nơi" và tổng giá.

## Component
`BottomSheet`, `SearchField`, `PlaceRow`, `TextField`, `MoneyField`, `MapView`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Không có tên đang tìm | "Không thấy “{từ khoá}”" và "Nhập địa chỉ, app sẽ tìm vị trí trên bản đồ." | "Nhập địa chỉ" |
| Không tìm ra địa chỉ | "Chưa tìm được vị trí. Thử thêm tên đường và phường." | Sửa địa chỉ |
| Đang tìm vị trí | Nút đổi thành "Đang tìm…", gửi một lần | Không có |
| Thiếu giá | Bấm "Lưu nơi ở" thì ở lại, "Nhập giá nơi ở để tính vào ngân sách." | Nhập giá |
| Đã nhập giá | "Còn {X} đ cho ăn uống, vé và việc khác", X là ngân sách trừ mọi tiền phòng đã nhập | Không có |
| Giá cao hơn ngân sách | "Cao hơn ngân sách cả chuyến {X} đ". Vẫn lưu được | Sửa giá hoặc ngân sách |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách nơi ở | `Place` loại `lodging` | Không có kết quả thì chỉ còn dòng nhập địa chỉ |
| Nơi ở, địa chỉ, giá theo từng điểm đến | Chưa có trường trong `TripInput` | Chờ backend |

## Tiêu chí hiển thị
- Người dùng đã nhập nơi ở → cả ba phương án dùng nơi đó, app không gợi ý nơi khác.
- Người dùng có ngân sách 5.000.000 đ, nhập tiền phòng 1.800.000 đ → thấy "Còn 3.200.000 đ cho ăn uống, vé và việc khác".
- Người dùng chưa nhập giá → không lưu được nơi ở.
- Người dùng bỏ qua mục này → vẫn tạo được lịch trình.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-14 | Khung chính |
| SCR-APP-14b | Đang gõ tìm |
| SCR-APP-14c | Nhập giá |
| SCR-APP-14d | Đã nhập giá |
| SCR-APP-14e | Bấm lưu khi chưa nhập giá |
| SCR-APP-14f | Nhập địa chỉ |
| SCR-APP-14g | Đã thấy vị trí |
| SCR-APP-14h | Chưa tìm được vị trí |
| SCR-APP-14i | Đi nhiều nơi |
| SCR-APP-14j | Đã lưu nơi ở |
| SCR-APP-14k | Giá cao hơn ngân sách |
| SCR-APP-14l | Không có tên đang tìm |

## Ghi chú
- Mỗi điểm đến một nơi ở. BRD chưa nói rõ trường hợp nhiều điểm đến, mockup vẽ theo hướng này.
