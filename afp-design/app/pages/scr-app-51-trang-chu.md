# SCR-APP-51 · Trang chủ

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | Chờ CR; FR-ATP2-29, 33, 34, 38, 46, 96, 98 |
| Tính năng | Chờ CR; FL2-13, 21, 22 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Màn đầu tiên sau đăng nhập; mục 1 của thanh điều hướng.
- Ra: Ô hỏi AI, nút "Tạo chuyến": Biểu mẫu chuyến đi (M1, M2), Trò chuyện với AI (M3). Thẻ chuyến: Lịch trình. "Xem tất cả": Khám phá. Avatar: Tài khoản.

## Bố cục
Từ trên xuống:
- Đầu màn: lời chào, câu hỏi lớn, avatar bên phải. Cuộn thì thu thành thanh nhỏ.
- **Người mới** (không có chuyến nào): ảnh lớn Vũng Tàu, một câu giải thích, nút "Tạo chuyến đầu tiên".
- **Đang có bản nháp**: thẻ "Làm tiếp chuyến {điểm đến}" với đúng việc còn thiếu: chọn phương án, hoặc xem lỗi.
- **Sắp đi**: ô hỏi AI, thẻ ảnh lớn của chuyến gần nhất, ngày đi, "Còn {n} ngày".
- **Đang đi**: tiêu đề "Ngày {n} ở {điểm đến}", thẻ điểm tiếp theo (giờ, tên, thời gian di chuyển từ điểm trước theo lịch), nhãn giờ mở cửa nếu chưa rõ, hai nút "Xem bản đồ" và "Lịch hôm nay", rồi danh sách "Sau đó".
- **Chỉ có chuyến đã qua**: như người mới, nút là "Tạo chuyến mới".
- Cuối màn: dải "Nên ghé ở {điểm đến}", trừ khi đang đi.
- M3: khi đang đi thêm dòng thời tiết hôm nay; thêm lối vào Gợi ý gần đây nếu đã bật vị trí.

## Component
`BottomNav`, `Avatar`, `AskBar`, `TripCard`, `PlaceTile`, `LegRow`, `ActivityRow`, `Button`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương đúng hình thẻ lớn và dải ảnh | Không có |
| Rỗng | Dạng người mới, không phải màn trống | Tạo chuyến đầu tiên |
| AI đang tạo | Thẻ có thanh tiến độ và "AI đang xếp lịch", bấm vào thì về Chờ tạo lịch trình | Mở |
| Mất mạng | M1, M2: trạng thái mất mạng. M3: hiện chuyến đã lưu trên máy kèm dải "Đang xem khi không có mạng" | Thử lại |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Chọn dạng | Ngày đi, ngày về so với hôm nay theo giờ tại điểm đến; có lịch hay chưa | Nhiều chuyến thì lấy chuyến đang đi, rồi chuyến có ngày đi gần nhất |
| Điểm tiếp theo | Hoạt động đầu tiên hôm nay có giờ bắt đầu sau lúc này | Hết hoạt động trong ngày thì hiện "Hôm nay đã xong" |
| Ảnh | Ảnh địa điểm hoặc điểm đến | Khung ảnh mặc định theo loại |

## Tiêu chí hiển thị
- Người dùng mở app vào ngày 2 của chuyến → thấy ngay điểm tiếp theo và giờ, không phải mở chuyến.
- Người dùng có một bản nháp và một chuyến sắp đi → thấy chuyến sắp đi ở thẻ lớn, bản nháp là dòng nhỏ bên dưới.

## Ghi chú
- Không dùng GPS để tính điểm tiếp theo. Điểm tiếp theo lấy từ lịch.
