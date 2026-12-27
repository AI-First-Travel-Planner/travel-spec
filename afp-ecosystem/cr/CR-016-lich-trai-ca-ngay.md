# CR-016 · Lịch trải cả ngày, từ sáng đến tối

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). **Bản nháp. Bình đồng ý hướng 27/12/2026, sau đó chốt không hỏi giờ tới nơi (28/12/2026), chờ Sang duyệt.** Chưa có dòng nào của phiếu này có hiệu lực trước khi PR spec merge. Số TASK cấp sau khi duyệt.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 27/12/2026 |
| **Người lập** (BA/PM) | Backend (chờ P5 tiếp nhận) |
| **Người yêu cầu** | Nội bộ: Bình, 27/12/2026 |
| **Sức ép thời gian** (deadline thật, vì sao) | Chưa có hạn riêng |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — đổi khung giờ và nội dung một ngày (BRULE-ATP-45, 28) |
| **Hệ bị chạm** | backend · app · design |
| **Contract đổi?** | Có, chỉ thêm field ở `itinerary-api.md` (`Day.timeline`, `Day.title`, `Day.knownCostVnd`, `PlanOption.assumptions`, `meal = breakfast`) |
| **Feature / mã BRD liên quan** | FL-05, 07 · F-GD1-11, 14, 22, 23, 24 · BRULE-ATP-28, 45, 46, 51 |

## 1. Cần gì

Người dùng mở lịch và thấy cả ngày của mình: ăn sáng ở đâu, đi chơi, ăn trưa, nhận phòng, ăn tối, buổi tối làm gì. Quán ăn và khách sạn nằm đúng chỗ trong ngày, có giờ, có giá nếu đã biết. Người dùng không phải nhập giờ tới nơi: lịch trải sẵn, giờ chỉ là gợi ý.

**Lịch mẫu, Đà Lạt 2 ngày 1 đêm** (giờ để minh hoạ):

| Giờ | Ngày 1 | Giờ | Ngày 2 |
|---|---|---|---|
| 08:00 | Ăn sáng ở quán | 05:00 | Săn mây |
| 09:00 | Tham quan 2 nơi | 08:00 | Ăn sáng |
| 11:30 | Ăn trưa ở quán | 09:30 | Tham quan |
| 13:00 | Cà phê | 11:00 | Trả phòng |
| 14:00 | Nhận phòng, nghỉ | 11:30 | Ăn trưa ở quán |
| 15:30 | Tham quan 1 nơi | 13:00 | Tham quan, cà phê |
| 18:00 | Ăn tối ở quán | 16:30 | Mua quà |
| 19:30 | Chợ đêm | 17:30 | Ăn tối |
| | | 19:00 | Ra về |

## 2. Vì sao

- **Ngày hay hết lịch sớm.** Ba lượt đo EVAL-01 trên staging ngày 25/12/2026 có 15%, 19% và 31% số ngày hết lịch từ 15:00 trở về trước (TASK-105 §1).
- **Giờ đi làm ngày 1 bị ngắn.** Nhập giờ đi 10:00 thì ngày 1 chỉ bắt đầu từ 10:00. Đó là giờ rời nhà, không phải giờ có mặt ở điểm đến, nên cắt lịch theo giờ này không giúp lịch đúng hơn.
- **Không có hoạt động trước 08:00**, nên không xếp được săn mây hay ngắm bình minh.
- **Bữa ăn và khách sạn không có giờ.** Quán trưa, quán tối, cà phê và khách sạn đã được đề xuất nhưng nằm ở danh sách riêng. Bữa sáng chỉ có tiền ước tính, không có quán.
- **Bước xếp giờ không chừa bữa trưa.** Buổi chiều nhận nơi tham quan từ 12:00. Chỉ bước chèn thêm nơi mới giữ 60 phút giờ ăn.
- Không làm: người dùng phải tự ghép quán và khách sạn vào lịch.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Backend, 27/12/2026 |
| **Người đối trọng** (bắt buộc nếu TL kiêm người đề xuất) | Chờ P5 |
| **Ảnh hưởng cổng M1/M2/M3** | Đổi khung giờ của phương án hợp lệ nên phải chạy lại EVAL-01, EVAL-02 |
| **Ảnh hưởng contract / cascade** | Chỉ thêm field, App cũ vẫn chạy. Cần một CASC-E và phiếu App để hiện dòng thời gian |
| **Phát hành / quyền riêng tư** | Không thu thêm dữ liệu của người dùng |

## 4. Phương án

| | Nội dung | Công | Rủi ro |
|---|---|---|---|
| **A** | Chỉ nới khung giờ và chèn thêm nơi tham quan | 1 phiếu | Ngày đầy hơn nhưng vẫn không có bữa ăn, nhận phòng |
| **B** (đề xuất) | Đặt các mốc cố định trước, rồi xếp nơi tham quan vào khoảng còn lại | 3 phiếu backend, 1 phiếu App | Đụng bộ xếp giờ mà CR-015 và TASK-141 cũng đang sửa, phải làm sau hai việc đó |
| **C** | Để AI viết cả ngày, gồm bữa ăn và giờ | 2 phiếu | Giờ và quán có thể sai, trái nguyên tắc code kiểm ràng buộc |

## 5. Chi tiết phương án B

### 5.1 Khung giờ của ngày

Không thêm ô nhập nào. Ngày 1 trải như các ngày khác.

| Ngày | Khung giờ |
|---|---|
| Ngày thường, gồm cả ngày 1 | 08:00–21:00 |
| Ngày 1 là hôm nay | Từ giờ tạo làm tròn lên mốc 30 phút, như hiện nay, để không xếp vào giờ đã qua. Tạo sau 20:00 giữ cách hiện có |
| Ngày cuối, có `returnTime` | Kết thúc ở `returnTime`, như hiện nay |

- `departureTime` vẫn được lưu và trả về như cũ, nhưng **không còn cắt ngày 1**. Sửa BRULE-ATP-45, AC-BE-23.2 và AC-F14.7.
- App ghi một dòng: giờ trong lịch chỉ là gợi ý.
- **Đánh đổi:** khách tới nơi buổi chiều vẫn thấy lịch buổi sáng của ngày 1 và phải tự bỏ qua hoặc xoá các mục đó. Bình chấp nhận ngày 28/12/2026.

### 5.2 Các mốc trong ngày

Code đặt các mốc này trước, theo thứ tự thời gian, rồi mới xếp nơi tham quan.

| Mốc | Khi nào có | Giờ | Dài |
|---|---|---|---|
| Ăn sáng | Còn đủ thời gian trước 09:30 | 08:00–09:30 | 45 phút |
| Ăn trưa | Còn đủ 60 phút trong khung | 11:00–14:00 | 60 phút |
| Cà phê | Còn chỗ trống phù hợp | Linh hoạt | 45 phút |
| Nhận phòng, nghỉ | Ngày đầu ở mỗi điểm đến có qua đêm | Từ 14:00; ngày chuyển điểm đến mà tới muộn hơn thì lúc tới | 60 phút |
| Trả phòng | Ngày rời mỗi điểm đến | Trước 12:00 | 30 phút |
| Ăn tối | Còn đủ 60 phút trong khung | 17:00–21:00 | 60 phút |
| Ra về | Ngày cuối, có `returnTime` | `returnTime` | — |

- Giờ nhận phòng 14:00 và trả phòng 12:00 là **mức mặc định của hệ thống**, vì dữ liệu chưa có giờ riêng của từng khách sạn. App ghi rõ "giờ nhận phòng thường từ 14:00, hỏi lại khách sạn".
- Chuyến đi về trong ngày không có nhận phòng, trả phòng.
- Thiếu quán hoặc khách sạn trong dữ liệu thì vẫn giữ mốc, ghi "chưa có gợi ý". Không bịa nơi.

### 5.3 Trải đều, không dồn

- Nơi tham quan được chia cho sáng, chiều và tối, không xếp nối nhau từ đầu buổi.
- Ngày thường (khung từ 8 giờ trở lên) phải có hoạt động hoặc mốc tới hết bữa tối.
- Khoảng trống từ 2 giờ trở lên phải được lấp hoặc ghi rõ là "Thời gian tự do", không để trống không giải thích.

### 5.4 Hoạt động sáng sớm

- Mỗi chuyến tối đa một hoạt động bắt đầu trong 04:30–08:00, chỉ khi địa điểm được đội dữ liệu gắn nhãn "sáng sớm" (săn mây, bình minh).
- Không xếp vào ngày 1. Ngày có hoạt động này thì ăn sáng sau đó.
- **Hiện chưa có dữ liệu:** không địa điểm nào trong 6 điểm đến có tên săn mây hay bình minh. Phải thêm nơi và nhãn trước thì phần này mới chạy.

### 5.5 Quán, khách sạn và tiền

- Mỗi ngày thêm quán ăn sáng: 1 đang chọn, 1 dự phòng. Sửa BRULE-ATP-28. Thứ tự chọn quán theo TASK-141 khi được duyệt.
- Tiền bữa sáng lấy theo quán đang chọn; quán chưa có giá thì ước tính như hiện nay (giá thấp hơn trong hai quán trưa, tối). Sửa BRULE-ATP-46.
- Tiền phòng giữ nguyên cách tính theo số đêm. Không tự cộng phí nhận phòng sớm.
- Giá thiếu vẫn là "chưa có giá", không phải 0.
- **Dữ liệu bữa sáng còn mỏng:** trong `data/places` có 189 quán, chỉ 35 quán không phải cà phê, đồ ngọt, quán bar được biết là mở từ 07:00 trở về trước; Hội An chỉ có 2. Ăn sáng bắt đầu từ 08:00 nên số quán dùng được có thể cao hơn, chưa đếm lại.

### 5.6 Khớp với CR-015 (ba nhịp đi)

- Số nơi tham quan mỗi ngày của ba nhịp giữ nguyên. Các mốc ở §5.2 không tính là nơi tham quan.
- CR-015 §5.5 cho Thong thả hết lịch lúc 14:00. Phiếu này thay câu đó: Thong thả vẫn 2 nơi, nhưng một nơi buổi sáng, một nơi buổi chiều hoặc tối, và ngày kéo tới bữa tối.
- Câu S5 của CR-015 vì vậy nên được trả lời cùng phiếu này.

### 5.7 Mức chi tiết tối thiểu của mỗi phương án

Áp dụng cho **cả ba phương án**, để người dùng so sánh ba lịch hoàn chỉnh. Bình đưa một app du lịch khác làm mức tham khảo ngày 27/12/2026: app đó có 6–7 mục mỗi ngày, gồm bữa ăn, khách sạn, giá và khoảng cách, nhưng chỉ đưa một lịch.

| Mỗi ngày phải có | Ghi chú |
|---|---|
| Tên ngày, ví dụ "Hồ Gươm và phố cổ" | Code ghép từ khu vực hoặc hai nơi chính, không để AI viết tự do |
| Mọi mục theo thứ tự giờ: tham quan, bữa ăn, cà phê, nhận và trả phòng | §5.2 |
| Giờ bắt đầu và giờ kết thúc của từng mục | |
| Địa chỉ và giá của từng nơi | Thiếu giá ghi "chưa có giá" |
| Quãng đường và thời gian đi giữa hai mục liền nhau | Tính cả đoạn tới quán ăn, khách sạn; thiếu thì "chưa xác định" |
| Tổng tiền của ngày | Cộng phần đã biết |

Mỗi phương án ghi rõ các giả định đã dùng: số người, số đêm, phương tiện, và ngày 1 xếp từ sáng, chưa tính lúc khách tới nơi.

Thêm ba điều kiện về chất lượng:
- Không lặp quán trong một phương án khi điểm đến còn quán phù hợp.
- Một nơi chỉ có một giá trong cùng phương án.
- Các nơi sát nhau được ưu tiên xếp cùng ngày.

Số mục mỗi ngày thường theo trần của CR-015, chưa tính nhận và trả phòng:

| Nhịp | Tham quan (tối đa) | Bữa ăn, cà phê | Tổng |
|---|---|---|---|
| Khám phá nhiều | 4 | 4 | 8 |
| Vừa phải | 3 | 4 | 7 |
| Thong thả | 2 | 4 | 6 |

### 5.8 Contract

| Thay đổi | Loại |
|---|---|
| `DiningOption.meal` thêm `breakfast` | Additive, App xác nhận bỏ qua được giá trị lạ khi ACK |
| `Day.timeline[]`: `{ kind, startTime, endTime, activityId, place, isDefaultTime, legFromPrevious }` | Additive |
| `Day.title`, `Day.knownCostVnd`; `PlanOption.assumptions[]` | Additive |

- `kind`: `breakfast` · `lunch` · `dinner` · `cafe` · `check_in` · `check_out` · `free_time` · `activity` · `departure`.
- `kind = activity` trỏ tới `activities[]` bằng `activityId`. `activities[]` giữ nguyên nghĩa: chỉ điểm tham quan.
- `legFromPrevious`: quãng đường, thời gian từ mục liền trước. Tính cho quán và khách sạn sẽ tăng lượt gọi tuyến, phải đo với trần 450 lượt mỗi ngày của Vietmap trước khi bật.
- `trip-api.md` không đổi field. `departureTime` chỉ đổi cách dùng khi xếp lịch (§5.1), báo App trong cùng CASC-E.
- `isDefaultTime = true` khi giờ là mức mặc định của hệ thống (nhận phòng, trả phòng).
- Phương án và lịch lưu trước bản này: `timeline` rỗng, App hiện như nay.

### 5.9 Nghiệm thu

| Chỉ số | Mục tiêu đề xuất |
|---|---|
| Ngày thường có đủ bữa trưa và bữa tối có giờ | 100% khi điểm đến còn quán phù hợp |
| Ngày thường hết lịch trước 18:00 | Dưới 5% |
| Khoảng trống từ 2 giờ không ghi "Thời gian tự do" | 0 |
| Nhận phòng trước 14:00 | 0 |
| Ngày 1 không phải hôm nay có khung bắt đầu lúc 08:00, dù có hay không có `departureTime` | 100% |
| Mục trong ngày có đủ giờ, địa chỉ, và giá hoặc nhãn "chưa có giá" | 100% |
| Quán lặp trong một phương án khi còn quán khác phù hợp | 0 |

### 5.10 Chia phiếu

1. Khung giờ ngày 1, các mốc trong ngày và cách trải đều nơi tham quan.
2. Quán ăn sáng, tiền bữa sáng.
3. Trả `timeline` qua API, chạy lại EVAL-01, EVAL-02.
4. App: màn dòng thời gian và dòng ghi "giờ chỉ là gợi ý".

Hoạt động sáng sớm làm sau khi có dữ liệu. Tất cả làm sau CR-015 và TASK-141 vì cùng sửa bộ xếp giờ và cách chọn quán.

### 5.11 Ngoài phạm vi

- Hỏi hoặc tự tính giờ khách tới nơi; mốc tới nơi, gửi đồ.
- Tự tính đường và tiền từ nhà tới điểm đến đầu tiên.
- Giờ nhận phòng, phí nhận phòng sớm riêng từng khách sạn; đặt phòng.
- Thời tiết từng ngày (chờ ADR-E13).
- Sửa tay các mốc trên App (kéo bữa ăn sang giờ khác). Đổi sang quán dự phòng vẫn theo cách hiện có.

## 6. Câu hỏi cho Sang

- **S1 — ⏳ Duyệt hướng.** Lịch có mốc ăn, nghỉ, nhận phòng, và ngày 1 trải từ sáng như ngày khác. Sửa BRULE-ATP-28, 45, 46.
- **S2 — ⏳ Giờ đi.** (a) `departureTime` không còn cắt ngày 1, không hỏi thêm giờ tới nơi. (b) Giữ như hiện nay: có giờ đi thì ngày 1 bắt đầu từ giờ đi. **Đề xuất (a)**, Bình chọn ngày 28/12/2026: lịch là gợi ý, người dùng không cần đi đúng từng giờ.
- **S3 — ⏳ Giờ nhận phòng, trả phòng mặc định.** **Đề xuất** 14:00 và 12:00, có ghi chú là giờ thường gặp.
- **S4 — ⏳ Thong thả.** Thay câu "được hết lịch 14:00" của CR-015 bằng §5.6. **Đề xuất** đồng ý, trả lời cùng S5 của CR-015.
- **S5 — ⏳ Thứ tự làm.** (a) Sau CR-015 và TASK-141. (b) Gộp với CR-015. **Đề xuất (a)**: hai phiếu kia đã viết xong, gộp lại sẽ chậm cả hai.

## 7. Kết cục

| | |
|---|---|
| **Phương án chọn** | Đề xuất B, không hỏi giờ tới nơi — Bình đồng ý 27/12 và 28/12/2026, **chờ Sang duyệt** |
| **Người quyết · ngày** | Chờ Sang |
| **Delta hồ sơ** | Dự kiến: BRD · PRD-GD1 · PRD backend (FR-BE-23, 24, 28, 30) · `itinerary-api.md` · `registry.md` · CASC-E mới · TEST_PLAN · trang thiết kế lịch trình |
| **Branch / PR** | `ecosystem/spec/cr-016-lich-trai-ca-ngay` |
| **Đã ghi DECISIONS** | Chưa |
