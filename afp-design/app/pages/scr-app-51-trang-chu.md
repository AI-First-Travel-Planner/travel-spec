# SCR-APP-51 · Trang chủ

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | Chờ CR; FR-ATP2-29, 33, 34, 38, 46, 96, 98 |
| Tính năng | Chờ CR; FL2-13, 21, 22 |
| Backend | Có. Chuyến, lịch trình, địa điểm |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Màn đầu tiên sau đăng nhập; mục 1 của thanh điều hướng.
- Ra: Ô hỏi AI: Biểu mẫu chuyến đi. Bấm một điểm đến ở dạng người mới: Biểu mẫu chuyến đi, nơi đó đã chọn sẵn và đổi được. Thẻ chuyến: Lịch trình. "Xem tất cả": Khám phá. Avatar: Tài khoản.

## Bố cục
Từ trên xuống:
- Đầu màn: lời chào theo buổi, câu hỏi lớn, avatar bên phải. Cuộn thì thu thành thanh nhỏ.
- **Người mới** (không có chuyến nào): tiêu đề "Bạn muốn đi đâu?", câu "Chọn nơi đầu tiên, AI gợi ý tối đa ba phương án để bạn so sánh.", rồi đủ sáu điểm đến xếp từ Bắc vào Nam dọc một tuyến nét đứt, mỗi nơi một ảnh tròn và tên. Không có nút chính riêng, không có dải nơi tham quan vì chưa biết người dùng đi đâu.
- **Đang có bản nháp**: thẻ "Làm tiếp chuyến {điểm đến}" với đúng việc còn thiếu: "Chọn phương án" hoặc "Tạo lịch trình". Có phương án chờ chọn thì thẻ viền nét đứt, có nón lá; không ghi số phương án vì danh sách chuyến không trả về.
- **Sắp đi**: ô hỏi AI, thẻ ảnh lớn của chuyến gần nhất, ngày đi, "Còn {n} ngày", điểm đầu tiên kèm giờ; có bản nháp thì một dòng nhỏ bên dưới.
- **Đang đi**: tiêu đề "Ngày {n} ở {điểm đến}", thẻ điểm tiếp theo (giờ, tên, thời gian di chuyển từ điểm trước theo lịch), nhãn giờ mở cửa nếu chưa rõ, hai nút "Xem bản đồ" và "Lịch hôm nay", rồi danh sách "Sau đó" nối bằng nét liền. Ảnh trên thẻ là ảnh điểm đến, không ghi tên địa điểm lên ảnh.
- **Đang đi, hết lịch hôm nay**: tiêu đề "Hôm nay đã xong", thẻ điểm đầu tiên của ngày mai, nút "Xem lịch ngày mai". Ngày cuối thì không có thẻ này.
- **Chỉ có chuyến đã qua**: như người mới, tiêu đề là "Đi đâu tiếp?".
- Cuối màn: dải "Nơi tham quan ở {điểm đến}" theo điểm đến của chuyến đang hiện, trừ khi đang đi và ở dạng người mới.

## Component
`BottomNav`, `DestinationCard`, `Mascot`, `Avatar`, `AskBar`, `TripCard`, `PlaceTile`, `LegRow`, `ActivityRow`, `Button`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương đúng hình thẻ lớn và dải địa điểm | Không có |
| Rỗng | Dạng người mới, không phải màn trống | Chọn một điểm đến |
| AI đang tạo | Tiêu đề "Đang lên lịch cho bạn", thẻ viền nét đứt có "AI đang xếp lịch" và thanh bốn đoạn theo `stage`, bấm vào thì về Chờ tạo lịch trình | Mở |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Chọn dạng | Ngày đi, ngày về so với hôm nay; `hasItinerary`; `planning` | Nhiều chuyến thì lấy chuyến đang đi, rồi chuyến có ngày đi gần nhất |
| Điểm tiếp theo | Hoạt động đầu tiên hôm nay có giờ bắt đầu sau lúc này | Hết hoạt động trong ngày thì hiện "Hôm nay đã xong" |
| Ảnh điểm đến | Có sẵn trong app | Không áp dụng |
| Dải địa điểm | Địa điểm loại tham quan, theo thứ tự trả về | Không tải được thì ẩn dải, phần trên vẫn dùng được |

## Tiêu chí hiển thị
- Người mới mở Trang chủ → thấy đủ sáu điểm đến mà không phải cuộn ở cỡ chữ thường.
- Người dùng mở app vào ngày 2 của chuyến → thấy ngay điểm tiếp theo và giờ, không phải mở chuyến.
- Người dùng có một bản nháp và một chuyến sắp đi → thấy chuyến sắp đi ở thẻ lớn, bản nháp là dòng nhỏ bên dưới.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-51 | Khung chính |
| SCR-APP-51b | Người mới |
| SCR-APP-51c | Có phương án chờ chọn |
| SCR-APP-51d | AI đang xếp lịch |
| SCR-APP-51e | Đang đi |
| SCR-APP-51f | Đang đi, hết lịch hôm nay |
| SCR-APP-51g | Đang tải |

## Ghi chú
- Sáu nơi là danh mục `GET /destinations`; thứ tự và vị trí trên tuyến đường đặt sẵn trong app. Tuyến đường là hình trang trí, không phải bản đồ. Thêm điểm đến mới thì kéo dài tuyến.
- Không dùng GPS để tính điểm tiếp theo. Lời chào không có tên vì tài khoản chỉ có email.
