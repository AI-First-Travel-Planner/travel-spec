# RD-05 · Thông báo

| | |
|---|---|
| Loại | Màn có ba thẻ, kèm hộp xin quyền của hệ điều hành và lời nhắc trên màn khoá |
| Tính năng | FL-29, FL-07, FL-27 · OnDetour: OFL-40, OFL-30 |
| Giai đoạn | FL-29: GĐ2 · FL-07: GĐ1 · FL-27: GĐ3 |
| Mã BRD | BR-ATP-100; FR-ATP-100; BRULE-ATP-31 · BR-ATP-20; FR-ATP-20, 29; SR-ATP-20; OBJ-ATP-02; BRULE-ATP-04, 10, 17, 18, 45, 47 · BR-ATP-80; FR-ATP-80 đến 83; BRULE-ATP-80 đến 83 |
| Backend | Một phần. Danh sách thông báo: `notification-api.md` v0.3. Lời mời, yêu cầu của tôi: `collab-api.md` v0.1 §2.10 đến §2.13 ⟨Δ 31/12 TASK-233⟩. Nhắc lịch chưa có trong contract. Dòng "phương án đã xong" dựa trên trạng thái lượt tạo: `GET /api/app/v1/trip/trips/{tripId}` → `planning` (`trip-api.md` v0.2) |
| Export | [`rd-05-thong-bao.png`](../exports/screens/rd-05-thong-bao.png) · [`rd-05-thong-bao@states.png`](../exports/screens/rd-05-thong-bao@states.png) |
| Bản chạy thử | [`prototype/index.html?man=05`](../prototype/index.html?man=05) · mã `../prototype/man-05.js` |

## Đi vào và đi ra
- Vào: nút chuông trên Trang chủ (RD-01). Cài đặt (RD-39), dòng "Lời mời" mở thẻ Lời mời, dòng "Yêu cầu" mở thẻ Yêu cầu. Chạm lời nhắc trên màn khoá.
- Ra: mỗi dòng mở đúng nơi của việc đó: chuyến đi và màn chọn phương án (RD-62), nhật ký thay đổi hoặc chỗ hai người cùng sửa (RD-13), Hôm nay trên đường đi (RD-66), chi tiết hoạt động (RD-57), cuộc trò chuyện (RD-03), trang người theo dõi (RD-08), bài check-in (RD-09), chuyến được chia sẻ (RD-10). Nhận lời mời thì mở chuyến của người mời.

## Bố cục
Thanh trên nền sáng: nút quay lại, tiêu đề "Thông báo". Ở thẻ Tất cả, còn dòng chưa đọc thì bên phải có nút chữ "Đọc hết".

Hàng thẻ: "Tất cả", "Lời mời", "Yêu cầu". Thẻ Lời mời và Yêu cầu có số đang chờ bên cạnh tên.

Thẻ "Tất cả":
- Chưa có quyền gửi thông báo: khối nhân vật "Nhắc trước 30 phút", "Bật thông báo để không lỡ giờ đi.", nút "Bật thông báo".
- Hai nhóm "Hôm nay" và "Trước đó", mới trước. Mỗi dòng: ảnh người hoặc icon, chữ đậm, một câu, giờ (hôm nay), "Hôm qua" hoặc "{ngày} thg {tháng}". Dòng chưa đọc có nền nhạt và chấm.
- Các loại dòng:
  - Lời mời: "{tên}" · "mời bạn đi {nơi}, {khoảng ngày}".
  - Xin vào chuyến: "{tên}" · "muốn tham gia chuyến {thành phố}".
  - Phương án AI: "Đã có 3 phương án" hoặc "Có phương án mới" · "Chuyến {thành phố}, chọn một để lưu".
  - Hai người cùng sửa: icon cảnh báo, "Hai người cùng sửa" · "Giờ ở {nơi}, giữ bản nào?".
  - Thay đổi trong chuyến: "{tên} {thành phố}" · nội dung thay đổi.
  - Thời tiết: "{lúc} có thể mưa" · "{nơi}, xem cách đổi".
  - Có thể trễ: "Có thể trễ {thời gian}" · "{nơi}, xem cách điều chỉnh".
  - Nhắc lịch: ảnh nơi, "{tên nơi}" · "Lúc {giờ}, hoạt động đầu tiên" hoặc "Lúc {giờ}. {phương tiện} khoảng {thời gian}". Thiếu thời gian đi thì "Thời gian đi chưa xác định".
  - Tin nhắn: "{tên}" · "đã nhắn tin cho bạn".
  - Theo dõi: "{tên}" · "đã theo dõi bạn".
  - Bài mới: "{tên}" · "đã check-in ở {nơi}" hoặc "đã chia sẻ chuyến {tên chuyến}".

Thẻ "Lời mời": mỗi lời mời một thẻ có ảnh người mời, "{tên} mời bạn đi cùng", tên các điểm đến chữ lớn, "{khoảng ngày}", hai nút "Từ chối" và "Tham gia". Ảnh điểm đến và "{số} người" chờ contract có field ⟨Δ 31/12⟩.

Thẻ "Yêu cầu":
- Mục "Chờ bạn đồng ý": ảnh, "{tên} muốn tham gia chuyến {thành phố}", hai nút "Từ chối" và "Đồng ý". Chưa hiện vì contract chưa có danh sách gom mọi chuyến; trưởng nhóm vào từ dòng thông báo tới RD-13 ⟨Δ 31/12⟩.
- Mục "Bạn đã gửi": "Chuyến của {tên}" · "Chờ {tên} đồng ý".

Hộp xin quyền của hệ điều hành: icon chuông, "Cho phép ứng dụng gửi thông báo cho bạn?", nút "Cho phép" và "Không cho phép". Chỉ mở khi bấm "Bật thông báo", hoặc khi bật một công tắc ở màn con Thông báo của Cài đặt (RD-39e) lúc app chưa từng xin quyền.

Lời nhắc trên màn khoá, 30 phút trước hoạt động:
- Dòng đầu: icon chuông, "Nhắc lịch", "bây giờ".
- "30 phút nữa: {tên nơi}", dòng địa chỉ (thiếu thì "Địa chỉ chưa xác định"), dòng thời gian đi như ở trên.
- Hai nút: "Chỉ đường" và "Xem lịch hôm nay".

## Component
`AppBar`, `Tabs`, `Avatar`, `Button`, `Mascot`, `StateView`, `Snackbar`, `Dialog` (hộp quyền là của hệ điều hành). Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: dòng thông báo (ảnh hoặc icon, chữ, giờ, dấu chưa đọc); thẻ lời mời có ảnh điểm đến và hai nút; khối nhắc bật thông báo; nội dung thông báo đẩy trên màn khoá.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Có dòng chưa đọc | Nút "Đọc hết". Bấm: snackbar "Đã đọc hết" | "Hoàn tác" |
| Chưa có quyền gửi thông báo | Khối "Nhắc trước 30 phút" ở đầu thẻ Tất cả | "Bật thông báo" |
| Cho phép, không cho phép | Snackbar "Sẽ nhắc bạn 30 phút trước mỗi hoạt động" hoặc "Lịch trình vẫn dùng được như thường" | Không có |
| Rỗng, thẻ Tất cả | Nhân vật, "Chưa có thông báo", "Lời mời, nhắc lịch và việc của nhóm sẽ hiện ở đây." | Không có |
| Rỗng, thẻ Lời mời | "Chưa có lời mời nào", "Khi có người mời bạn vào chuyến đi, lời mời sẽ hiện ở đây." | Không có |
| Rỗng, thẻ Yêu cầu | "Không có yêu cầu đang chờ", "Có mã của bạn bè? Nhập mã để xin vào chuyến đi của họ." | "Nhập mã chuyến đi" |
| Từ chối lời mời | Thẻ biến mất, snackbar "Đã từ chối lời mời của {tên}"; hết thời gian hoàn tác mới gửi | "Hoàn tác" |
| Tham gia | Mở chuyến của người mời, snackbar "Bạn đã vào chuyến {nơi}". Chuyến nằm cùng danh sách với chuyến của mình | Rời chuyến ở màn thành viên (RD-13) |
| Người đã chặn | Không hiện lời mời, yêu cầu, bài của người đó | Không có |
| Đang tải, lỗi, mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách thông báo, trạng thái đã đọc | Chưa có trong contract | Không dựng thẻ Tất cả |
| Ảnh người gửi ở dòng thông báo | `actor.avatar` theo `notification-api.md` v0.1.1 §3.1 ⟨Δ 30/12 TASK-171⟩ | Icon theo loại thông báo |
| Phương án AI đã xong | `GET /trip/trips/{tripId}` → `planning`; số phương án từ `GET /planner/plan-jobs/{jobId}/options` | Không có `planning` thì không có dòng |
| Lời mời, yêu cầu tham gia, nhận lời, từ chối | `GET /trip/invitations`, `GET /trip/join-requests` và các đường nhận, từ chối, thu hồi | Ngày không đọc được: "chưa xác định" |
| Hai người cùng sửa, thay đổi trong chuyến | Chưa có trong contract | Ẩn dòng |
| Nhắc lịch: tên nơi, giờ | `GET /itinerary/trips/{tripId}/itinerary` (hoạt động và giờ bắt đầu) | Thiếu giờ thì không nhắc hoạt động đó |
| Nhắc lịch: thời gian đi tới nơi | Chặng trong lịch trình | "Thời gian đi chưa xác định" |
| Địa chỉ trên màn khoá | Chưa có trong contract | "Địa chỉ chưa xác định" |
| Thời tiết, có thể trễ | Chưa có trong contract | Ẩn dòng |
| Tin nhắn, theo dõi, bài mới | Chưa có trong contract | Ẩn dòng |

## Tiêu chí hiển thị
- Người dùng chưa từng có chuyến đi → app chưa xin quyền thông báo; hộp xin quyền chỉ hiện khi bấm "Bật thông báo", hoặc khi bật một công tắc ở RD-39e lúc app chưa từng xin quyền.
- Người dùng có hoạt động lúc 09:00 theo giờ ở điểm đến → nhận lời nhắc lúc 08:30, ghi cả cách đi và thời gian đi.
- Người dùng chạm một dòng → dòng thành đã đọc và mở đúng chỗ của việc đó.
- Người dùng bấm "Tham gia" ở thẻ Lời mời → vào chuyến của người mời, lời mời biến khỏi danh sách.
- Việc đã xử lý ở màn khác (đã chọn phương án, đã đồng ý yêu cầu) → dòng tương ứng tự hết.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-05 | Tất cả |
| RD-05b | Lời mời |
| RD-05c | Yêu cầu |
| RD-05d | Không có yêu cầu |
| RD-05e | Người mới, chưa bật thông báo |
| RD-05f | Xin quyền gửi thông báo |
| RD-05g | Nhắc lịch trên màn khoá |
| RD-05h | Đã nhận lời, vào chuyến của bạn bè |

## Ghi chú
- Phần trong FL: nhắc 30 phút trước hoạt động theo giờ địa phương (FL-29, GĐ2), báo phương án đã xong (FL-07), lời mời và yêu cầu của chuyến nhóm (FL-27, GĐ3).
- Phần lấy từ OnDetour, ngoài FL: hộp thông báo ba thẻ (OFL-40). Dòng tin nhắn, người theo dõi, bài mới, thời tiết và có thể trễ cũng chưa có FL. Rule 08 áp khi viết task: phần ngoài FL cần phiếu CR trước khi dựng.
- GĐ1 không dùng thông báo đẩy (`02-tech-stack.md`). Ở GĐ1 app hỏi trạng thái lượt tạo khi người dùng mở lại chuyến.
- Danh sách dựng từ dữ liệu của các màn khác, mỗi việc một dòng. Cần backend có nguồn thông báo riêng hay app tự ghép: chưa chốt.
