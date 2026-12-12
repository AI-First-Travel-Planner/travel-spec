# SCR-APP-52 · Khám phá

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | Chờ CR; FR-ATP2-13, 61, 70, 94, 101 |
| Tính năng | Chờ CR; FL2-20, 42, 66, 75 |
| Backend | Có. Điểm đến, địa điểm và thêm vào lịch đã lưu. Đã lưu, Cộng đồng chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Mục 2 của thanh điều hướng.
- Ra: Bấm địa điểm: Chi tiết hoạt động ở chế độ địa điểm. "Lên lịch đi {điểm đến}": Biểu mẫu chuyến đi, điền sẵn điểm đến. "Xem lịch" sau khi thêm: Lịch trình, đúng ngày vừa thêm. Từ M3: "Đã lưu" mở Địa điểm đã lưu, "Cộng đồng" mở Cộng đồng.

## Bố cục
Từ trên xuống:
- Màn là cẩm nang của một điểm đến. Trên cùng là ô "Tìm địa điểm" và nút bản đồ, nằm trên ảnh bìa; cuộn qua ảnh thì thanh này có nền trắng.
- **Ảnh bìa** điểm đến: tên, số nơi tham quan, số chỗ ăn uống, nút "Lên lịch đi {điểm đến}".
- Hàng điểm đến, cuộn ngang: đầu hàng là nút "Nơi khác", sau đó là các nơi quen thuộc có ảnh nhỏ và tên. Bấm một nơi thì cả màn đổi sang nơi đó và về đầu màn.
- **Chọn nơi khác**: nút "Nơi khác" mở cùng màn Tìm nơi đến của Biểu mẫu chuyến đi, chọn một nơi là đóng và đổi cả màn sang nơi đó. Nơi đang xem có dấu tích.
- Nơi chưa có ảnh thì ảnh bìa là nền xanh và nhân vật. Chưa có số nơi thì ẩn dòng đếm và "Chọn theo ý bạn"; chưa có địa điểm thì ghi "Địa điểm ở {điểm đến} sẽ hiện ở đây."
- **Chọn theo ý bạn**: các ô nhóm, cuộn ngang: Vào cửa miễn phí, Mở tới tối, Di tích và bảo tàng, Ăn uống, Biển và thiên nhiên. App tự gom từ dữ liệu địa điểm. Nhóm không có nơi nào thì ẩn.
- **Nên ghé ở {điểm đến}**: danh sách một cột, có "Xem tất cả". Mỗi dòng: icon, tên, nhóm, giờ hôm nay, giá, nút cộng. Nơi đã có trong chuyến thì thay nút cộng bằng dấu tích và "Đã có ở ngày {n}". Không có ảnh địa điểm.
- **Thêm vào chuyến**: tấm trượt gồm tên nơi, thời lượng ghé, giờ mở cửa, giá; thẻ chuyến; hàng chọn ngày; dòng "Giờ đến" sửa được; nút "Thêm vào ngày {n}" và "Để sau". Giờ đến gợi ý là khoảng trống đầu tiên đủ dài trong ngày.
- **Chưa có chuyến tới nơi đó**: tấm trượt nói cần tạo chuyến trước, nút "Lên lịch đi {điểm đến}" và "Để sau".
- **Đã thêm**: thanh báo "Đã thêm vào ngày {n}." kèm "Xem lịch"; dòng vừa thêm đổi sang dấu tích.
- **Bản đồ**: nút quay lại, ô tìm, hàng loại địa điểm, ghim theo loại, thẻ địa điểm ở đáy vuốt ngang kèm nút "Thêm vào chuyến". Vuốt thẻ thì ghim tương ứng nổi lên và ngược lại. Giữ dòng nguồn bản đồ.
- **Mở một nhóm**: thanh trên có tên nhóm, số nơi và nút bản đồ; bên dưới là danh sách cùng kiểu dòng với "Nên ghé".
- **Đang gõ tìm**: nút quay lại, ô tìm, hàng loại địa điểm (Tất cả, Tham quan, Ăn uống, Nơi ở), kết quả hiện khi đủ 2 chữ. Ẩn thanh đáy.
- **Từ M3**: dưới hàng điểm đến có hai nút "Đã lưu" và "Cộng đồng". Chưa có thì không để chỗ trống.

## Component
`BottomNav`, `SearchField`, `ChipGroup`, `PlaceRow`, `DestinationCard`, `BottomSheet`, `Snackbar`, `MapView`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương ảnh bìa, nhóm, danh sách; ô tìm vẫn dùng được | Không có |
| Không tìm thấy | "Chưa có địa điểm nào khớp với “{từ khoá}” ở {điểm đến}." | Xoá từ khoá |
| Lịch vừa được sửa ở máy khác | Không ghi đè; tải lại lịch, giữ tấm trượt và ngày đang chọn | Bấm thêm lại |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Điểm đến mở đầu | Điểm đến của chuyến gần nhất | Chưa có chuyến thì nơi đầu danh sách |
| Tên, loại, nhóm | `name`, `type`, `interestTags` | Không có sở thích thì ghi tên loại |
| Giờ hôm nay | `openingHours`, so với giờ Việt Nam: "Đang mở đến 22:00", "Mở cửa lúc 10:00", "Đã đóng cửa", "Hôm nay nghỉ" | `unknown` thì ẩn ở danh sách; Chi tiết ghi "chưa xác định" |
| Giá | `price`: 0 đồng và `known` thì "Miễn phí", còn lại là số tiền | `unknown` thì ẩn ở danh sách; Chi tiết ghi "chưa xác định" |
| Vào cửa miễn phí | Nơi tham quan có `price` là 0 đồng và `known` | Nơi thiếu giá không tính vào nhóm |
| Mở tới tối | Nơi tham quan, ăn uống có giờ đóng cửa hôm nay từ 21:00 | Nơi thiếu giờ không tính vào nhóm |
| Thời lượng ghé | `visitDuration` | `unknown` thì người dùng nhập thời lượng trước khi thêm, App không tự đoán |
| Ghim bản đồ | `coordinates` | Thiếu thì không có ghim, vẫn có trong danh sách |

## Tiêu chí hiển thị
- Người dùng có lịch trình Vũng Tàu, thêm một nơi vào ngày 2 → nơi đó nằm ở ngày 2, các hoạt động khác giữ nguyên giờ.
- Người dùng thêm nơi ở điểm đến chưa có lịch trình → được dẫn sang Biểu mẫu chuyến đi có sẵn điểm đến.
- Giờ đến trùng hoạt động khác hoặc ngoài giờ mở cửa → có cảnh báo, vẫn thêm được.
- Người dùng gõ "hai dang" ở Vũng Tàu → vẫn ra "Hải đăng Vũng Tàu".
- Địa điểm thiếu giá → không thấy "0 đ" hay "Miễn phí".

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-52 | Khung chính |
| SCR-APP-52b | Đang gõ tìm |
| SCR-APP-52c | Không tìm thấy |
| SCR-APP-52d | Đang tải |
| SCR-APP-52e | Khi có Đã lưu, Cộng đồng |
| SCR-APP-52f | Thêm vào chuyến |
| SCR-APP-52g | Bản đồ |
| SCR-APP-52h | Mở một nhóm |
| SCR-APP-52i | Chưa có chuyến tới nơi đó |
| SCR-APP-52j | Đã thêm |
| SCR-APP-52k | Chọn nơi khác |
| SCR-APP-52l | Nơi chưa có ảnh |

## Ghi chú
- API địa điểm không lọc theo giá, giờ, sở thích và trả tối đa 50 nơi mỗi lần, nên App tải hết địa điểm của điểm đến rồi mới gom nhóm và đếm.
- Lưu lịch là gửi đủ mọi ngày kèm `version`; hoạt động mới có `id` rỗng.
- Bản đồ trong mockup là hình minh hoạ, không phải bản đồ thật.
- App không lưu từ khoá tìm kiếm.
- Xem được nơi bất kỳ ở Việt Nam (Sang chốt 12/12/2026, CR-006).
- Contract xếp theo đánh giá, nhưng dữ liệu hiện tại chưa có đánh giá nào nên thứ tự chưa có nghĩa (DQ-35).
- Chọn trước các nơi muốn ghé rồi để AI xếp lịch cần backend nhận danh sách nơi khi tạo chuyến, chưa thuộc màn này.
