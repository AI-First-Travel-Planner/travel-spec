# RD-28 · Trợ lý AI

| | |
|---|---|
| Loại | Màn, kèm ba tấm trượt (Trợ lý La Cà, Các cuộc trò chuyện, Gửi ảnh cho La Cà) |
| Tính năng | FL-21 · OnDetour: OFL-37, OFL-39 |
| Giai đoạn | GĐ2 |
| Mã BRD | SR-ATP-30; FR-ATP-31 |
| Backend | Chưa có. Contract chưa có endpoint trò chuyện, sửa lịch bằng câu nói, nhận ảnh, đếm lượt, ghi nhớ. Áp đề xuất vào lịch dùng được `PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities` (có `version`) |
| Export | [`rd-28-tro-ly-ai.png`](../exports/screens/rd-28-tro-ly-ai.png) · [`rd-28-tro-ly-ai@states.png`](../exports/screens/rd-28-tro-ly-ai@states.png) |
| Bản chạy thử | [`prototype/index.html?man=28`](../prototype/index.html?man=28) · mã `../prototype/man-28.js` |

## Đi vào và đi ra
- Vào hỏi chung: nút "Hỏi La Cà" ở Trang chủ RD-01. Mở một cuộc mới.
- ⟨Δ 31/12⟩ Vào hỏi chung kèm câu kể: nút "Lên lịch với AI" ở RD-01. Mở một cuộc mới và gửi ngay câu đó (Sang chốt 31/12).
- Vào theo chuyến: nút La Cà ở Lịch trình RD-63. Mở tiếp cuộc của chuyến đó, chưa nhắn câu nào thì thấy khung RD-28d. Mỗi chuyến một cuộc, giữ tới khi xoá chuyến ⟨Δ 31/12 TASK-208⟩.
- Vào theo chuyến từ Trò chuyện RD-03: dòng "La Cà · {điểm đến}, {ngày đi}" ⟨Δ 31/12 TASK-209⟩.
- Ra:
  - Nút quay lại về màn trước.
  - "Xem lịch trình" → RD-63, đúng ngày vừa sửa. Vào từ RD-03 thì mở ngày mặc định của RD-63 ⟨Δ 31/12 TASK-209⟩.
  - "Xem chi phí" → RD-64.
  - "Tìm cách gần hơn", "Tìm cách rẻ hơn" → RD-65.
  - "Lên lịch" trên thẻ nơi đi → RD-61.
  - ⟨Δ 31/12 TASK-210⟩ Hỏi chung, đủ nơi đến, ngày, ngân sách → tự mở RD-31 điền sẵn, một lần cho mỗi câu trả lời; "Xem lại thông tin chuyến" mở lại.
  - ⟨Δ 31/12 TASK-211⟩ Hỏi chung, thanh "Tạo chuyến" → RD-31 điền sẵn phần đã có, phần thiếu để trống.

## Bố cục
Từ trên xuống, không có thanh điều hướng đáy:
- Thanh trên:
  - Nút quay lại.
  - Khối giữa bấm được: mặt La Cà, "La Cà ▾", dòng "Còn {n} lượt hôm nay" hoặc "Hết lượt hôm nay". Bấm mở tấm "Trợ lý La Cà".
  - Bên phải: nút "Các cuộc trò chuyện".
- Vùng tin nhắn cuộn dọc.
  - Tin của người dùng nằm phải, có ảnh nếu gửi ảnh.
  - Tin của La Cà nằm trái. Câu vừa hỏi được cuộn lên đầu để thấy trọn câu trả lời.
  - Theo chuyến ⟨Δ 31/12 TASK-208⟩: mở ra ở tin mới nhất; cuộn lên thì tải tiếp tin cũ, tin đang đọc không nhảy chỗ; tin chưa đầy màn thì tự tải tiếp. Hết tin cũ thì lời chào của La Cà nằm trên cùng.
- Cuộc mới, hỏi chung: La Cà xách vali, tiêu đề "Mình là La Cà, bạn cần gì nào?", ba gợi ý:
  - "Gợi ý nơi đi cuối tuần"
  - "Tháng này đi biển ở đâu?"
  - "Ảnh này chụp ở đâu?" (mở chọn ảnh)
- Cuộc mới, theo chuyến: La Cà cầm bản đồ, tiêu đề "Chuyến {điểm đến}, bạn muốn đổi gì?", lời chào của máy chủ ngay dưới ⟨Δ 31/12 TASK-208⟩, ba gợi ý:
  - "Ngày 2 bắt đầu muộn hơn"
  - "Đổi quán ăn ngày 1"
  - "Ngày 2 đi nhẹ hơn"
- Đang chờ trả lời: La Cà suy nghĩ, "La Cà đang nghĩ" (theo chuyến: "La Cà đang xem lịch trình") và ba chấm.
- Ô nhập ở đáy:
  - Nút ảnh "Gửi ảnh", ô chữ, nút gửi.
  - Gợi ý trong ô: "Hỏi La Cà", theo chuyến "Nhờ La Cà sửa lịch", đã đính ảnh "Hỏi về ảnh này".
  - Ảnh đã chọn hiện nhỏ phía trên ô, có nút "Bỏ ảnh".
  - Nút gửi mờ khi chưa có chữ hoặc ảnh, hoặc đang chờ trả lời.

Các loại trả lời của La Cà:
- Câu chữ, kèm gợi ý hỏi tiếp dạng nút (chỉ ở tin cuối).
- Thẻ nơi đi trượt ngang: ảnh, tên, lý do ngắn, nút viền "Lên lịch".
- Thẻ đề xuất thay đổi:
  - Tiêu đề "Đề xuất thay đổi".
  - Danh sách "{tên}: {cũ} → {mới}".
  - Dòng tiền "Bớt {X}, ước tính" hoặc "Thêm {X}, ước tính"; thiếu quãng đường thì "Tiền đi lại: chưa xác định".
  - Cảnh báo giờ nếu có.
  - Hai nút ngang "Giữ nguyên" và "Đồng ý".
  - Mở lại cuộc cũ ⟨Δ 31/12 TASK-208⟩: đề xuất còn hạn và lịch chưa đổi từ lúc đề xuất thì vẫn có hai nút. Hết hạn hoặc lịch đã đổi thì tiêu đề là "Đề xuất trước đó", giữ các dòng thay đổi và dòng tiền, bỏ cảnh báo, không có nút. Chưa đọc xong lịch thì giữ tiêu đề "Đề xuất thay đổi", chưa có nút.
- ⟨Δ 31/12 TASK-210⟩ Lên lịch qua chat: La Cà hỏi từng điều còn thiếu bằng chữ. Đủ rồi thì dưới câu trả lời có thông tin chuyến mới nhất có nút viền "Xem lại thông tin chuyến"; La Cà gom lại mà chưa đủ thì nút mất.
- ⟨Δ 31/12 TASK-211⟩ Thanh Tạo chuyến, chỉ ở hỏi chung, nằm trên ô nhập từ sau câu trả lời đầu tiên: ảnh nơi đến, tên nơi, "{n} người", nút chính "Tạo chuyến". Chưa có nơi đến thì "Chưa có nơi đến", "Chọn ở bước sau". Ẩn khi đang gõ và khi đang có nút "Xem lại thông tin chuyến". Nút mờ khi đang gửi hoặc La Cà đang trả lời. La Cà lỗi hoặc hết lượt thì thanh vẫn dùng được (Sang chốt 31/12).
- Nút đi tiếp: "Xem chi phí", "Tìm cách gần hơn", "Tìm cách rẻ hơn".
- Nút "Nhớ cho lần sau" khi người dùng kể sở thích mà chưa bật ghi nhớ.

Tấm "Trợ lý La Cà":
- Dòng "{n} trên 20 lượt hỏi còn lại hôm nay" và thanh còn lại.
- Công tắc "Nhớ sở thích của bạn", câu phụ "Ăn kiêng, nhịp độ đi, thói quen. Tắt là xoá hết."
- Bật thì có danh sách điều đã nhớ, mỗi dòng có nút × "Quên: {điều}". Chưa có thì ghi "Chưa có gì. Bạn cứ kể, ví dụ “mình ăn chay”."

Tấm "Các cuộc trò chuyện":
- Mới nhất trên cùng. Mỗi dòng: icon vali (theo chuyến) hoặc bong bóng (hỏi chung), câu hỏi đầu (hoặc "Ảnh đã gửi"), dòng phụ "Chuyến {điểm đến}" hoặc "Hỏi chung", nút thùng rác "Xoá cuộc này".
- Chưa có thì ghi "Chưa có cuộc trò chuyện nào." Nút chính "Cuộc mới".

Tấm "Gửi ảnh cho La Cà": ô đầu "Chụp ảnh", sau đó là lưới ảnh trong máy.

## Component
`ChatMessage`, `Composer`, `Mascot`, `AiMark`, `DecisionBar`, `BottomSheet`, `Switch`, `ListRow`, `Button`, `IconButton`, `Snackbar`, `StateView`.

Chưa có trong MASTER: thẻ đề xuất thay đổi có danh sách trước → sau; thẻ nơi đi có nút "Lên lịch"; thanh lượt còn lại; khối tiêu đề bấm được trên thanh trên.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Hỏi nơi nên đi | Câu trả lời kèm thẻ nơi đi và gợi ý "{nơi} 3 ngày" | "Lên lịch", bấm gợi ý |
| Gửi ảnh để hỏi | "Trông giống {nơi} ở {thành phố}. Mình đoán từ ảnh nên bạn kiểm tra lại nhé." Theo chuyến thì kèm gợi ý "Thêm {nơi} vào ngày 1" | Bấm gợi ý hoặc thẻ |
| Nhờ sửa lịch trình | Thẻ đề xuất thay đổi | "Đồng ý" · "Giữ nguyên" |
| Đã đồng ý | Thẻ đổi tiêu đề "Đã đổi lịch trình", nút "Xem lịch trình"; snackbar "Đã đổi lịch trình" kèm "Hoàn tác" | "Xem lịch trình", "Hoàn tác" |
| Giữ nguyên | Thẻ đổi tiêu đề "Lịch trình giữ nguyên", ẩn hai nút | Không có |
| Lịch đã khác lúc đề xuất | Snackbar "Lịch trình đã khác lúc đề xuất. Bạn nhờ La Cà lại nhé". Không áp dụng | Hỏi lại |
| Không làm được, lịch giữ nguyên | "Mình chưa làm được việc này nên lịch trình vẫn giữ nguyên. Bạn thử nhờ mình như bên dưới nhé." kèm ba gợi ý. Không trừ lượt | Bấm gợi ý |
| Không sửa được vì lý do cụ thể | "Ngày này đã qua nên mình không sửa được. Lịch trình giữ nguyên." · "Bạn đã cố định {nơi} nên mình giữ nguyên. Bỏ cố định trước rồi nhờ mình đổi nhé." · "Mình chưa tìm được cách xếp hợp giờ. Lịch trình giữ nguyên." Không trừ lượt | Hỏi khác |
| Hỏi chung không trả lời được | "Mình chưa trả lời được câu này. Bạn thử hỏi như bên dưới nhé." Không trừ lượt | Bấm gợi ý |
| Kể sở thích, chưa bật ghi nhớ | "Mình ghi nhận cho cuộc trò chuyện này. Bạn có muốn mình nhớ cho lần sau không?" kèm "Nhớ cho lần sau"; bấm thì snackbar "La Cà sẽ nhớ: {điều}" | "Nhớ cho lần sau" |
| Kể sở thích, đã bật ghi nhớ | "Mình nhớ rồi, lần sau bạn không cần nhắc lại." | Không có |
| Tắt ghi nhớ | Danh sách xoá hết, snackbar "Đã tắt và xoá hết ghi nhớ" kèm "Hoàn tác" | "Hoàn tác" |
| Xoá cuộc trò chuyện | Snackbar "Đã xoá cuộc trò chuyện" kèm "Hoàn tác" | "Hoàn tác" |
| Hết lượt | Ô nhập thay bằng La Cà ngủ, "Hết lượt hôm nay", "Ngày mai bạn hỏi tiếp nhé. Bạn vẫn tự sửa lịch trình được." Gợi ý bị ẩn hoặc mờ | Tự sửa ở RD-63 |
| Đang chờ trả lời | Ba chấm; nút gửi mờ; không mở hay xoá được cuộc khác | Đợi |
| Đang tải tin cũ khi mở ⟨Δ 31/12 TASK-208⟩ | Khung xương vài bong bóng; gõ được, nút gửi mờ | Đợi |
| Không tải được tin cũ khi mở ⟨Δ 31/12 TASK-208⟩ | Lỗi, mất mạng theo MASTER §6 ở vùng tin; câu đang gõ giữ nguyên, nút gửi mờ | Thử lại |
| Tải tiếp tin cũ hỏng ⟨Δ 31/12 TASK-208⟩ | "Chưa tải được tin cũ." ở đầu danh sách; tin đang có giữ nguyên | Thử lại |
| Mở lại khi La Cà đang trả lời ⟨Δ 31/12 TASK-208⟩ | Ba chấm ở cuối, nút gửi mờ, rồi hiện câu trả lời | Đợi |
| Lỗi, mất mạng | Theo MASTER §6. Câu đang gõ giữ nguyên, không trừ lượt | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Câu trả lời, thẻ nơi đi, đoán ảnh | Chưa có trong contract | Không có |
| Thẻ đề xuất thay đổi | Chưa có trong contract. Khi đồng ý, ứng dụng gửi lịch mới bằng `PUT …/itinerary/activities` với `version` hiện tại | `409 ITINERARY_VERSION_CONFLICT` thì báo "Lịch trình đã khác lúc đề xuất…" |
| Tin cũ, lời chào của cuộc theo chuyến ⟨Δ 31/12 TASK-208⟩ | `assistant-api.md` §2.5 | Chưa nhắn câu nào thì khung RD-28d. Cuộc hỏi chung không có tin cũ |
| Tên điểm đến của chuyến | `Trip.destinations[].name` | Không có |
| Tiền chênh lệch | Chưa có trong contract | "Tiền đi lại: chưa xác định" |
| Số lượt còn lại, tổng 20 | Chưa có trong contract | Ẩn dòng lượt |
| Điều đã nhớ | Chưa có trong contract | "Chưa có gì…" |
| Danh sách cuộc trò chuyện | Chưa có trong contract | "Chưa có cuộc trò chuyện nào." |
| Thông tin chuyến đã gom ⟨Δ 31/12 TASK-210⟩ | `tripDraft` của câu trả lời, khi `isReady` | Không có nút, không mở RD-31 |
| Thanh Tạo chuyến ⟨Δ 31/12 TASK-211⟩ | `tripDraft` gần nhất, kể cả chưa đủ; chưa có thì tên nơi và số người trong câu người dùng kể | "Chưa có nơi đến" |

## Tiêu chí hiển thị
- Người dùng mở từ một chuyến và gõ "Ngày 2 bắt đầu muộn hơn" → thấy thẻ đề xuất có giờ cũ gạch ngang và giờ mới; lịch chưa đổi cho tới khi bấm "Đồng ý".
- Người dùng bấm "Đồng ý" → lịch đổi, snackbar có "Hoàn tác"; bấm "Hoàn tác" thì lịch về như cũ.
- Người dùng nhờ việc La Cà không làm được → nghe câu "lịch trình vẫn giữ nguyên", số lượt không giảm.
- Người dùng tắt "Nhớ sở thích của bạn" → danh sách điều đã nhớ xoá hết, có "Hoàn tác".
- Người dùng hết lượt → không gửi được câu mới, vẫn đọc được cuộc cũ và tự sửa lịch.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-28 | Mở từ Trang chủ |
| RD-28b | Hỏi nơi nên đi |
| RD-28c | Gửi ảnh để hỏi |
| RD-28d | Mở từ một chuyến |
| RD-28e | Nhờ sửa lịch trình |
| RD-28f | Đã đồng ý |
| RD-28g | Không làm được, lịch giữ nguyên |
| RD-28h | Số lượt và ghi nhớ |
| RD-28i | Các cuộc trò chuyện |
| RD-28k | Hết lượt |

## Ghi chú
- Phần ngoài FL lấy từ OnDetour: hỏi đáp chung, gợi ý nơi đi, gửi ảnh, nhiều cuộc trò chuyện (OFL-37); số lượt còn lại và ghi nhớ sở thích (OFL-39, không có FL tương ứng). FL-21 chỉ gồm sửa lịch trình bằng câu nói và giữ nguyên khi không làm được.
- Hiện số lượt còn lại trái MASTER §5 ("Không hiện số lượt còn lại"). Mức 20 lượt mỗi ngày là số minh hoạ. Cần chốt trước khi dựng.
- Ghi nhớ sở thích là dữ liệu cá nhân gửi cho AI: phải khai Data safety và xoá được ở RD-47.
- Gửi ảnh cần quyền máy ảnh và thư viện ảnh, chỉ xin khi người dùng bấm "Chụp ảnh" hoặc mở thư viện.
- Câu trả lời trong bản chạy thử là dữ liệu minh hoạ.
