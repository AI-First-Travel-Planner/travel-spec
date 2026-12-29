# CR-016 · Lịch trải cả ngày, từ sáng đến tối

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). **Bản nháp. Bình đồng ý hướng 27/12/2026, sau đó chốt không hỏi giờ tới nơi (28/12/2026), chốt S1 → S4 và S6 theo đề xuất 29/12/2026, Sang xác nhận 29/12/2026 (Bình báo lại).** Chưa có dòng nào của phiếu này có hiệu lực trước khi PR spec merge. Hai phiếu nháp TASK-161, TASK-162 đã viết trước để tính thử, chưa được code khi chưa duyệt.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 27/12/2026 |
| **Người lập** (BA/PM) | Backend (chờ P5 tiếp nhận) |
| **Người yêu cầu** | Nội bộ: Bình, 27/12/2026 |
| **Sức ép thời gian** (deadline thật, vì sao) | Chưa có hạn riêng |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — đổi khung giờ và nội dung một ngày (BRULE-ATP-45, 28) |
| **Hệ bị chạm** | backend · app · design |
| **Contract đổi?** | Có. `itinerary-api.md` thêm field (`Day.timeline`, `Day.title`, `Day.knownCostVnd`, `PlanOption.assumptions`, `meal = breakfast`). `departureTime` ở `trip-api.md` đổi cách dùng, có thể tính là **đổi nghĩa** (§5.8) |
| **Feature / mã BRD liên quan** | FL-05, 07 · F-GD1-11, 14, 22, 23, 24 · BRULE-ATP-28, 45, 46, 51 |

## 1. Cần gì

Người dùng mở lịch và thấy cả ngày của mình: ăn sáng ở đâu, đi chơi, ăn trưa, nhận phòng, ăn tối, buổi tối làm gì. Quán ăn và khách sạn nằm đúng chỗ trong ngày, có giờ, có giá nếu đã biết. Người dùng không phải nhập giờ tới nơi: lịch trải sẵn.

**Lịch mẫu, Đà Lạt 2 ngày 1 đêm** (giờ để minh hoạ):

| Giờ | Ngày 1 | Giờ | Ngày 2 |
|---|---|---|---|
| 07:30 | Ăn sáng ở quán | 05:00 | Săn mây |
| 08:30 | Tham quan 2 nơi | 08:00 | Ăn sáng |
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
| **Ảnh hưởng contract / cascade** | Phần dòng thời gian chỉ thêm field, App cũ vẫn chạy. Phần `departureTime` có thể là đổi nghĩa: App ACK **trước** khi merge PR contract. Cần CASC-E và phiếu App để hiện dòng thời gian |
| **Phát hành / quyền riêng tư** | Không thu thêm dữ liệu của người dùng |

## 4. Phương án

| | Nội dung | Công | Rủi ro |
|---|---|---|---|
| **A** | Chỉ nới khung giờ và chèn thêm nơi tham quan | 1 phiếu | Ngày đầy hơn nhưng vẫn không có bữa ăn, nhận phòng |
| **B** (đề xuất) | Đặt các mốc cố định trước, rồi xếp nơi tham quan vào khoảng còn lại | 3 phiếu backend, 1 phiếu App | Đụng bộ xếp giờ mà code của CR-015 (TASK-138 → 140) cũng sửa, phải làm sau |
| **C** | Để AI viết cả ngày, gồm bữa ăn và giờ | 2 phiếu | Giờ và quán có thể sai, trái nguyên tắc code kiểm ràng buộc |

## 5. Chi tiết phương án B

### 5.1 Khung giờ của ngày

Không thêm ô nhập nào. Chuyến từ 2 ngày: ngày 1 trải như các ngày khác. Bình chốt, Sang xác nhận 29/12/2026 (Bình báo lại) (S2).

| Ngày | Khung giờ |
|---|---|
| Ngày thường, gồm cả ngày 1 của chuyến từ 2 ngày | **07:00–22:00** (hiện nay 08:00–21:00) |
| Chuyến đi trong ngày (1 ngày), có `departureTime` | Bắt đầu từ `departureTime` nếu sau 07:00 |
| Ngày 1 là hôm nay, trừ chuyến trong ngày có `departureTime` | Từ giờ tạo làm tròn lên mốc 30 phút, như hiện nay, để không xếp vào giờ đã qua. Tạo sau **21:00** (hiện nay 20:00) thì ngày 1 chỉ có gợi ý chưa xếp giờ (đề xuất) |
| Ngày cuối, có `returnTime` | Kết thúc ở `returnTime`, như hiện nay |

**Khung 07:00–22:00** (S6, Bình chốt, Sang xác nhận 29/12/2026 (Bình báo lại)) là giới hạn được phép xếp, không phải lịch phải kín từ 7 giờ tới 22 giờ. Số nơi tối đa mỗi ngày của ba nhịp không tăng.

| Khoảng | Dùng cho |
|---|---|
| 07:00–08:00 | Ăn sáng, cà phê, hoặc nơi hợp buổi sớm như bãi biển, chợ. Đề xuất: chỉ xếp tham quan ở nơi được đội dữ liệu gắn nhãn buổi sớm |
| 08:00–21:00 | Như hiện nay |
| 21:00–22:00 | Chợ đêm, phố đi bộ, dạo biển, hoặc để trống. Đề xuất: chỉ xếp nơi biết chắc còn mở, không cố lấp tới 22:00 |

- **Thong thả:** tham quan từ 08:00 hoặc muộn hơn, không xếp gì sau 21:00.
- **Dữ liệu** (đếm 28/12/2026 trên `data/places`): trong 221 điểm tham quan có 98 nơi biết giờ mở cửa; 40 nơi mở từ 07:00 trở về trước, 80 nơi từ 08:00 trở về trước, 25 nơi mở tới 22:00 trở đi. Quán mở sớm: xem §5.5.

**Giờ đi và giờ về**

- `departureTime` vẫn được lưu và trả về như cũ, nhưng với chuyến từ 2 ngày thì **không còn cắt ngày 1**.
- **App:** giữ nguyên ô "Giờ đi và về" ở RD-31, không thêm câu ghi chú (Bình chốt, Sang xác nhận 29/12/2026 (Bình báo lại)). TASK-099 của App thêm ô này để ngày đầu không bị xếp trọn khi khách tới nơi buổi chiều. Lý do đó không còn đúng với chuyến từ 2 ngày, App cần biết khi ACK.
- `returnTime` không đổi.

**Luật phải sửa theo** (sửa ở PR spec sau khi Sang duyệt):

| Mã | Đổi gì |
|---|---|
| BRULE-ATP-45 · AC-F14.7 · AC-BE-23.1, 23.2, 23.3 | Khung 08:00–21:00 thành 07:00–22:00; mốc tạo muộn 20:00 thành 21:00 (đề xuất) |
| Hồ sơ khác có ghi 08:00–21:00 | `itinerary-api.md` §3.2, ADR-E03, `MASTER-v0.3.md` và `trip-form.md` của thiết kế App |
| BRULE-ATP-45 · AC-F14.7 · AC-BE-23.2 | "Có giờ đi thì ngày đầu bắt đầu từ giờ đi" chỉ còn cho chuyến trong ngày |
| AC-F14.9 · AC-BE-24.4 · "Phương án hợp lệ" (BRD, PRD-GD1 §2, `itinerary-api.md` §3.2) | Miễn ngày có khung dưới 2 giờ "do giờ đi" chỉ còn cho chuyến trong ngày; "do giờ về" giữ nguyên. Cách đếm 2 giờ: xem ghi chú dưới bảng |
| Bữa ăn theo khung ngày (TASK-080 §6, `MealSlots`; dùng chung cho chọn quán, tính tiền và trợ lý La Cà) | Bỏ bữa sáng khi đi sau 09:00, và bỏ bữa trưa, tối vì giờ đi, chỉ còn cho chuyến trong ngày. Tiền ăn ngày 1 của các chuyến khác vì vậy có thể tăng. Khung ngày đổi sang 07:00–22:00; ngày cuối về trước 07:45 thì không có bữa sáng (đề xuất, hiện nay là trước 08:00) |

Khi code: `TripFrame`, `MealSlots`, phần trợ lý La Cà dùng `MealSlots`, và các test cũ đang ghi 08:00, 21:00, 20:00. Test cũ đổi giá trị mong đợi thì phiếu TASK phải liệt kê để Sang duyệt.

**Đếm giờ của ngày ngắn (đề xuất).** Khung rộng thêm 2 giờ làm lệch hai chỗ đang đếm giờ, nên cả hai vẫn đếm trên phần nằm trong **08:00–21:00**:
- Trần số nơi của CR-015 §5.1: ngày cuối về lúc 15:00 đang có 7 giờ, trần Khám phá nhiều là 3. Đếm từ 07:00 thì thành 8 giờ, trần lên 4.
- Miễn "ít nhất 1 hoạt động có giờ" khi còn dưới 2 giờ: ngày cuối về lúc 09:30 đang được miễn. Đếm từ 07:00 thì mất miễn, dễ không ra được phương án.

Ngày 1 là hôm nay mà phần này còn dưới 2 giờ cũng được miễn (đề xuất): dời mốc tạo muộn sang 21:00 thì người tạo lúc 20:30 gần như không còn nơi nào xếp được.

### 5.2 Các mốc trong ngày

Code đặt các mốc này trước, theo thứ tự thời gian, rồi mới xếp nơi tham quan.

| Mốc | Khi nào có | Giờ | Dài |
|---|---|---|---|
| Ăn sáng | Còn đủ thời gian trước 09:30 | 07:00–09:30, theo giờ quán mở (đề xuất) | 45 phút |
| Ăn trưa | Còn đủ 60 phút trong khung | 11:00–14:00 | 60 phút |
| Cà phê (1 mốc mỗi ngày) | Còn chỗ trống phù hợp | Linh hoạt | 45 phút |
| Nhận phòng, nghỉ | Ngày đầu ở mỗi điểm đến có qua đêm | Từ 14:00; ngày chuyển điểm đến mà tới muộn hơn thì lúc tới | 60 phút |
| Trả phòng | Ngày rời mỗi điểm đến | Trước 12:00 | 30 phút |
| Ăn tối | Còn đủ 60 phút trong khung | 17:00–21:00 | 60 phút |
| Ra về | Ngày cuối, có `returnTime` | `returnTime` | — |

- Giờ nhận phòng 14:00 và trả phòng 12:00 là **mức mặc định của hệ thống**, vì dữ liệu chưa có giờ riêng của từng khách sạn. App ghi rõ "giờ nhận phòng thường từ 14:00, hỏi lại khách sạn".
- Chuyến đi về trong ngày không có nhận phòng, trả phòng.
- **Cà phê (đề xuất):** mỗi ngày đang có 2 quán đang chọn và 1 dự phòng. Mốc lấy quán đang chọn có `rank` nhỏ nhất. Quán đang chọn còn lại và quán dự phòng vẫn nằm ở `diningOptions` như hiện nay, không có giờ. Đổi hạng quán thì mốc đổi theo.
- Thiếu quán hoặc khách sạn trong dữ liệu thì vẫn giữ mốc với `place = null`, App ghi "chưa có gợi ý". `diningOptions` vẫn không có dòng cho bữa đó (AC-BE-28.8). Không bịa nơi.

### 5.3 Trải đều, không dồn

- Nơi tham quan được chia cho sáng, chiều và tối, không xếp nối nhau từ đầu buổi.
- Ngày thường (khung từ 8 giờ trở lên) phải có hoạt động hoặc mốc tới hết bữa tối. Sau bữa tối được để trống, không tính là khoảng trống phải lấp.
- Khoảng trống từ 2 giờ trở lên phải được lấp hoặc ghi rõ là "Thời gian tự do", không để trống không giải thích.

### 5.4 Hoạt động sáng sớm

- Mỗi chuyến tối đa một hoạt động bắt đầu trong 04:30–07:00, tức trước khung ngày, chỉ khi địa điểm được đội dữ liệu gắn nhãn "sáng sớm" (săn mây, bình minh). Nơi hợp buổi sớm trong 07:00–08:00 theo §5.1, không tính vào giới hạn này.
- Không xếp vào ngày 1. Ngày có hoạt động này thì ăn sáng sau đó.
- **Hiện chưa có dữ liệu:** không địa điểm nào trong 6 điểm đến có tên săn mây hay bình minh. Phải thêm nơi và nhãn trước thì phần này mới chạy.

### 5.5 Quán, khách sạn và tiền

- Mỗi ngày thêm quán ăn sáng: 1 đang chọn, 1 dự phòng. Sửa BRULE-ATP-28. Thứ tự chọn quán theo TASK-141 (đã merge).
- Tiền bữa sáng lấy theo quán đang chọn; quán chưa có giá thì ước tính như hiện nay (giá thấp hơn trong hai quán trưa, tối). Sửa BRULE-ATP-46.
- Tiền phòng giữ nguyên cách tính theo số đêm. Không tự cộng phí nhận phòng sớm.
- Giá thiếu vẫn là "chưa có giá", không phải 0.
- **Dữ liệu bữa sáng còn mỏng:** trong `data/places` có 189 quán, chỉ 35 quán không phải cà phê, đồ ngọt, quán bar được biết là mở từ 07:00 trở về trước; Hội An chỉ có 2. Tính tới 08:00 thì có 44 quán, Hội An 3 (đếm 28/12/2026, lấy giờ mở sớm nhất trong tuần).

### 5.6 Khớp với CR-015 (ba nhịp đi)

- Số nơi tham quan mỗi ngày của ba nhịp giữ nguyên. Các mốc ở §5.2 không tính là nơi tham quan.
- **Tra bảng trần của CR-015 §5.1 (đề xuất):** dùng phần khung ngày trong 08:00–21:00 (§5.1), **trước khi** trừ các mốc ở §5.2, chỉ trừ chặng liên tỉnh như CR-015. Trừ các mốc trước thì ngày thường dễ tụt xuống dưới 8 giờ và mất một nơi.
- CR-015 §5.5 cho Thong thả hết lịch lúc 14:00. Phiếu này thay câu đó: Thong thả vẫn 2 nơi, nhưng một nơi buổi sáng, một nơi buổi chiều hoặc tối, và ngày kéo tới bữa tối.
- **Chỗ vênh:** ngày 28/12/2026 Sang đã duyệt CR-015 S5 là (a), Thong thả được hết sớm. S4 dưới đây đề nghị thay câu đó, nên đã hỏi lại Sang: Sang xác nhận 29/12/2026 (Bình báo lại).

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

Mỗi phương án ghi rõ các giả định đã dùng: số người, số đêm, phương tiện.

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
| `DiningOption.meal` thêm `breakfast`; `Day.diningOptions` tối đa 7 → 9 dòng (thêm 1 đang chọn, 1 dự phòng) | Additive, App xác nhận bỏ qua được giá trị lạ khi ACK |
| Sửa lịch (§2.8) `days[].meals[].meal` nhận thêm `breakfast` | Additive |
| `Day.timeline[]`: `{ kind, startTime, endTime, activityId, place, isDefaultTime, legFromPrevious }` | Additive |
| `Day.title`, `Day.knownCostVnd`; `PlanOption.assumptions[]` | Additive |

- `kind`: `breakfast` · `lunch` · `dinner` · `cafe` · `check_in` · `check_out` · `free_time` · `activity` · `departure`.
- `kind = activity` trỏ tới `activities[]` bằng `activityId`. `activities[]` giữ nguyên nghĩa: chỉ điểm tham quan.
- `legFromPrevious`: quãng đường, thời gian từ mục liền trước. Tính cho quán và khách sạn sẽ tăng lượt gọi tuyến, phải đo với trần 450 lượt mỗi ngày của Vietmap trước khi bật.
- `place = null` khi mốc chưa có gợi ý, hoặc mốc không gắn với nơi nào (`free_time`, `departure`).
- **`departureTime` có thể là đổi nghĩa.** `trip-api.md` không đổi field, kiểu, nhưng giờ này thôi cắt ngày 1 của chuyến từ 2 ngày. Theo `_conventions.md` §7, đổi nghĩa là breaking: **App ACK trước khi merge PR contract**, trong cùng CASC-E.
- `isDefaultTime = true` khi giờ là mức mặc định của hệ thống (nhận phòng, trả phòng).
- Phương án và lịch lưu trước bản này: `timeline` rỗng, App hiện như nay.

**Khi người dùng sửa lịch bằng tay (đề xuất):**
- Backend dựng lại các mốc và `free_time` **mỗi lần đọc lịch**, từ hoạt động, quán và chỗ ở đang chọn. Cách này giống chi phí ước tính hiện nay, nên dòng thời gian không bị cũ so với lịch.
- `legFromPrevious` cần gọi tuyến nên không tính lúc đọc: tính lại **sau khi lưu**, chỉ cho ngày bị sửa, như chặng giữa các hoạt động (TASK-033). Lỗi tuyến thì ghi "chưa xác định", không chặn lưu.
- Hệ thống không tự dời hoạt động của người dùng (AC-F28.6). Mốc không còn chỗ đủ dài thì không hiện; quán và chỗ ở vẫn còn ở danh sách của nó.

### 5.9 Nghiệm thu

| Chỉ số | Mục tiêu đề xuất |
|---|---|
| Ngày thường có đủ bữa trưa và bữa tối có giờ | 100% khi điểm đến còn quán phù hợp |
| Ngày thường hết lịch trước 18:00, tính cả bữa ăn | Dưới 5%. Riêng số này chưa đủ: bữa tối kết thúc từ 18:00 nên gần như luôn đạt |
| Ngày có nơi tham quan cuối cùng kết thúc từ 15:00 trở về trước, ghi riêng từng nhịp | Chốt sau khi đo. Mốc cũ: 15%, 19%, 31% (§2, đo khi chưa có ba nhịp) |
| Khoảng trống từ 2 giờ không ghi "Thời gian tự do" | 0 |
| Nhận phòng trước 14:00 | 0 |
| Chuyến từ 2 ngày: ngày 1 không phải hôm nay có khung bắt đầu lúc 07:00, dù có hay không có `departureTime` | 100% |
| Chuyến trong ngày có `departureTime`: không có mục nào trước giờ đi | 100% |
| Nơi tham quan xếp sau 21:00 mà chưa biết chắc còn mở | 0 |
| Thong thả: tham quan trước 08:00, hoặc mục bất kỳ sau 21:00 | 0 |
| Sau khi sửa tay, dòng thời gian khớp với hoạt động, quán, chỗ ở đang chọn | 100% |
| Mục trong ngày có đủ giờ, địa chỉ, và giá hoặc nhãn "chưa có giá" | 100% |
| Quán lặp trong một phương án khi còn quán khác phù hợp | 0 |

### 5.10 Chia phiếu

1. Khung giờ ngày 1, các mốc trong ngày và cách trải đều nơi tham quan.
2. Quán ăn sáng, tiền bữa sáng, sửa quán bữa sáng ở §2.8.
3. Trả `timeline` qua API, dựng lại sau khi sửa tay, chạy lại EVAL-01, EVAL-02.
4. App: màn dòng thời gian.

Hoạt động sáng sớm làm sau khi có dữ liệu. Code của CR-015 (TASK-138 → 140, 144), TASK-141 và TASK-157 → 160 đã merge, nên không còn phải chờ. Phần 1 đã viết thành hai phiếu nháp: TASK-161 (rải giờ) và TASK-162 (khung ngày, giờ đi), dùng chung một cờ, mặc định tắt. Tiền ăn của lịch đã lưu có ngày 1 là hôm nay làm ở TASK-163. Phần 2, 3 chưa viết, vì có đổi contract.

### 5.11 Tính thử ngày 29/12/2026

20 chuyến EVAL-01 sáng 29/12, 60 phương án, 198 ngày. Tính bằng script trên máy, không gọi dịch vụ nào. Ba cách dùng khung 07:00–22:00 và các mốc ở §5.2, giữ mốc buổi của AC-BE-23.8. Cả bốn cột đã tính lại cùng ngày; bản đầu bỏ sót mốc buổi nên số khác.

| Chỉ số (số ngày) | Hiện nay | Rải giờ, chỉ đổi thứ tự khi kẹt | Đổi thứ tự tự do | Đổi thứ tự và chèn thêm nơi |
|---|---|---|---|---|
| Nơi cuối xong từ 15:00 trở về trước | 117 | **6** | 6 | 6 |
| Nơi cuối xong từ 17:00 trở về trước | 151 | **63** | 57 | 57 |
| Không xếp đủ bữa ăn, giữ giờ cũ | không áp dụng | **10** | 10 | 10 |
| Bị đổi thứ tự đi | 0 | **3** | 56 | 57 |
| Lượt hỏi tuyến thêm giữa các nơi, cả 20 chuyến | 0 | **4** | 86 | 87 |
| Nơi thêm được | 0 | **0** | 0 | 2 |

- **Đề xuất cách "rải giờ, chỉ đổi thứ tự khi kẹt".** Đổi tự do chỉ hơn 6 ngày ở mốc 17:00 nhưng tốn 86 lượt hỏi tuyến. Chèn thêm gần như không có tác dụng vì các ngày đã đạt trần của nhịp.
- Hết từ 15:00 trở về trước, theo nhịp: Khám phá nhiều 21 → 2, Vừa phải 37 → 2, Thong thả 59 → 2, trên 66 ngày mỗi nhịp. Cả 6 ngày còn lại là ngày cuối về sớm; hiện nay có 27 trong 117 ngày thuộc loại này.
- Chỉ thêm mốc mà không dời giờ thì không được: 111 trong 198 ngày không còn chỗ cho đủ bữa ăn.
- Hai nơi tham quan cách nhau từ 2 giờ tăng từ 104 lên 167 ngày, vì ở giữa có bữa ăn và nghỉ. Phải hiện các mốc trên App thì ngày mới không trông trống hơn.
- Hỏi tuyến tới từng quán, khách sạn thêm khoảng 580 lượt cho 20 chuyến. Đề xuất chỉ hỏi cho lịch người dùng đã chọn.
- Giữ khung 08:00–21:00, và cách tính khi chưa biết quán ở đâu: xem TASK-161 §1, §6.1.
- Phép tính thử chọn giờ theo đúng các chỉ số này nên kết quả thật có thể kém hơn. Phải đo lại bằng EVAL-01.

### 5.12 Ngoài phạm vi

- Hỏi hoặc tự tính giờ khách tới nơi; mốc tới nơi, gửi đồ.
- Tự tính đường và tiền từ nhà tới điểm đến đầu tiên.
- Giờ nhận phòng, phí nhận phòng sớm riêng từng khách sạn; đặt phòng.
- Thời tiết từng ngày (chờ ADR-E13).
- Sửa tay các mốc trên App (kéo bữa ăn sang giờ khác). Đổi sang quán dự phòng vẫn theo cách hiện có.

## 6. Câu hỏi cho Sang

- **S1 — ✅ Duyệt hướng.** Lịch có mốc ăn, nghỉ, nhận phòng, và ngày 1 trải từ sáng như ngày khác. Sửa BRULE-ATP-28, 45, 46. **Bình chốt theo đề xuất 29/12/2026, Sang xác nhận 29/12/2026 (Bình báo lại).**
- **S2 — ✅ Giờ đi.** (a) Chuyến từ 2 ngày: `departureTime` không còn cắt ngày 1, không hỏi thêm giờ tới nơi; chuyến trong ngày vẫn bắt đầu từ giờ đi. (b) Giữ như hiện nay: có giờ đi thì ngày 1 bắt đầu từ giờ đi. **Bình chọn (a) 28/12/2026, chốt theo đề xuất 29/12/2026, Sang xác nhận 29/12/2026 (Bình báo lại)**: lịch là gợi ý, người dùng không cần đi đúng từng giờ.
- **S3 — ✅ Giờ nhận phòng, trả phòng mặc định.** **Đề xuất** 14:00 và 12:00, có ghi chú là giờ thường gặp. **Bình chốt theo đề xuất 29/12/2026, Sang xác nhận 29/12/2026 (Bình báo lại).**
- **S4 — ✅ Thong thả.** Thay câu "được hết lịch 14:00" của CR-015 bằng §5.6. Ngày 28/12/2026 Sang đã duyệt câu cũ (CR-015 S5), nên đây là đổi quyết định. **Đề xuất** đồng ý: vẫn 2 nơi mỗi ngày, chỉ rải ra. **Bình chốt theo đề xuất 29/12/2026, Sang xác nhận 29/12/2026 (Bình báo lại).**
- **S5 — ⏳ Thứ tự làm.** (a) Sau code của CR-015 (TASK-138 → 140). (b) Gộp với CR-015. **Đề xuất (a)**: phiếu của CR-015 đã viết xong và spec đã merge, gộp lại sẽ chậm cả hai. Tới 29/12/2026 code của CR-015 và TASK-141 đã merge, nên câu này không còn chặn việc gì.
- **S6 — ✅ Khung ngày.** (a) 07:00–22:00 như §5.1, là giới hạn được phép, không tăng số nơi mỗi ngày. (b) Giữ 08:00–21:00. **Bình chọn (a) 28/12/2026, chốt theo đề xuất 29/12/2026, Sang xác nhận 29/12/2026 (Bình báo lại).** Các chi tiết ghi "đề xuất" ở §5.1, §5.2 cần Sang xem cùng.

## 7. Kết cục

| | |
|---|---|
| **Phương án chọn** | Đề xuất B, không hỏi giờ tới nơi — Bình đồng ý 27/12 và 28/12/2026, chốt S1 → S4, S6 theo đề xuất 29/12/2026, **Sang xác nhận 29/12/2026 (Bình báo lại)** |
| **Người quyết · ngày** | Sang · 29/12/2026 (Bình báo lại) |
| **Delta hồ sơ** | Dự kiến: BRD · PRD-GD1 · PRD backend (FR-BE-23, 24, 28, 30) · `itinerary-api.md` · `trip-api.md` · `registry.md` · CASC-E mới · TEST_PLAN · trang thiết kế lịch trình |
| **Branch / PR** | `ecosystem/spec/cr-016-lich-trai-ca-ngay` (PR #172, đã merge) · `backend/spec/task-161-lich-trai-ca-ngay` (PR #207) |
| **Đã ghi DECISIONS** | Có, dòng 29/12/2026 |
