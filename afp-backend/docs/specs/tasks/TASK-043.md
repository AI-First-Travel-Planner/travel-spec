# TASK-043: Gợi ý ăn uống ưu tiên quán ăn, quán không phải chuỗi, gần tuyến trong ngày và mở cửa giờ ăn
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 phiên
**Chain**: none
**Dependencies**: TASK-028 (gợi ý lưu trú, ăn uống), TASK-042 (địa điểm chèn thêm tính là địa điểm trong ngày) — đều đã merge
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-043` (17/12/2026): đụng TASK-023, 024, 036, 037, 039 → 042 ở `PlanPipeline.java`, `evals/README.md`, `PRD.md`; `StayChoices.java`, `StayChoicesEvalTest.java` của TASK-028 (nhóm Luồng AI). Các task này đều đã merge

> Viết 13/12/2026, sửa 17/12/2026 theo ý Bình (13/12: chọn quán theo sở thích của người dùng; 17/12: thu gọn, đẩy quán chuỗi xuống). Bình chốt Q1–Q5 theo đề xuất và Q6 (b) ngày 17/12/2026 (§11). Q1 chạm BRULE-ATP-28 (BRD): Sang xác nhận khi duyệt PR spec.

## 1. Mục đích & Phạm vi
Mỗi ngày của phương án có tối đa 3 gợi ý ăn uống. Hiện code xếp theo mức khớp sở thích, rồi đánh giá, rồi `place.id` (TASK-028). Dữ liệu thật có 112 nơi ăn uống, tất cả đều mang đúng một thẻ `food` và không nơi nào có đánh giá, nên hai tiêu chí đầu luôn ngang nhau và thứ tự thực tế chỉ là thứ tự `id`. Kết quả gần như ngẫu nhiên: quán cà phê đứng đầu, quán ở xa, có lúc gợi ý quán nghỉ hôm đó.

**Số đo** trên EVAL-01 lượt `20261213-1810-lan1` (prompt v8, 20 chuyến, 185 ngày có hoạt động). Khoảng cách là đường chim bay từ quán tới địa điểm gần nhất trong ngày. "Quán cà phê" nhận biết theo tên (§6).

| Chỉ số | Hiện tại | Mô phỏng theo phiếu này | Chỉ thêm quán ăn trước + mở cửa, không xét gần |
|---|---|---|---|
| Hạng 1 là quán cà phê | 95/185 (51%) | 0 | 0 |
| Ngày có từ 2 quán cà phê | 59/185 (32%) | 0 | 0 |
| Lượt gợi ý quán đóng cửa giờ ăn | 6 | 0 | 0 |
| Khoảng cách hạng 1, trung vị | 1,61 km | 0,46 km | 1,40 km |
| Hạng 1 xa hơn 3 km | 32 (17%) | 8 (4%) | 33 (18%) |
| Quán xa nhất trong 3 gợi ý, trung vị | 2,31 km | 1,04 km (0,83 km nếu không đẩy quán chuỗi) | 2,31 km |
| Ngày thiếu đủ 3 gợi ý | 0 | 0 | 0 |
| Lượt gợi ý quán chuỗi (trên 555) | 51 | 0 | 36 |

Mô phỏng tính lại từ dữ liệu thô của lượt chạy bằng script, chưa phải kết quả của code. Chuyến thử 7 ngày với prompt v9 (`20261213-1923-lan1`, 18 ngày) cho kết quả cùng chiều: hạng 1 là cà phê 12 → 0, trung vị 2,36 → 0,38 km; vẫn còn 3 ngày có hạng 1 xa hơn 3 km.

**In-scope:**
- Chọn gợi ý ăn uống theo từng phương án, dựa trên địa điểm thật sự có trong ngày của phương án đó.
- Quán ăn đứng trước, tối đa 1 quán cà phê mỗi ngày và đứng cuối, khi dữ liệu đủ.
- Bỏ xuống cuối quán biết chắc đóng cửa trong cả giờ trưa và giờ tối.
- Quán chuỗi (KFC, Pizza Hut, Highlands…) đứng sau quán khác cùng nhóm.
- Sở thích của chuyến đi (lấy từ hồ sơ khi chuyến bỏ trống) đã được dùng để xếp quán từ TASK-028. Phiếu này giữ nguyên và để nó có tác dụng nhờ việc dữ liệu đi kèm: gắn thẻ sở thích có sẵn (`photography`, `relaxation`, `nature`…) cho quán cà phê. Danh sách 38 quán cà phê để gắn thẻ do Bình giữ, việc dữ liệu riêng. Việc này độc lập với code, làm trước hay sau đều được.

**Out-of-scope:**
- Xếp bữa ăn có giờ vào lịch, gắn gợi ý với bữa trưa hoặc bữa tối: cần đổi contract, phiếu riêng.
- Bổ sung giá, đánh giá, món cho dữ liệu quán: việc dữ liệu.
- **"Gu ăn uống" trong hồ sơ** (thích quán local, quán yên tĩnh, quán có view…): cần thêm trường hồ sơ, sửa `account-api`, màn App và phân loại từng quán. Hướng phát triển sau, ghi vào báo cáo.
- Nhận biết quán "local, ít nổi tiếng": dữ liệu không có độ nổi tiếng hay đánh giá. Phiếu này chỉ làm được phần đẩy quán chuỗi xuống.
- Gợi ý lưu trú: giữ nguyên.
- Hỏi AI chọn quán: không (OQ-BE-10).
- Tính lại gợi ý ăn uống khi người dùng sửa tay lịch đã chọn: giữ gợi ý đã lưu như hiện nay.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-23 (AC-F23.1 → F23.4) · FL-12 | Should |
| BRD | FR-ATP-24 · BRULE-ATP-28 | Giữ thứ tự sở thích rồi đánh giá trong từng nhóm quán; thêm cách chia nhóm (Q1) |
| PRD hệ | FR-BE-28 (AC-BE-28.1 → 28.6) | Sửa AC-BE-28.6, thêm AC-BE-28.7 |
| Quyết định | OQ-BE-10 (Bình chốt 08/12/2026) | Vẫn do code chọn. Phiếu này bổ sung tiêu chí, cần ghi thêm dòng `DECISIONS.md` |
| ADR | ADR-E03 bổ sung 08/12/2026 | Không đổi: AI không chọn quán |
| Contract | `itinerary-api.md` §3.3, §3.7 | Không đổi shape. **Đổi ý nghĩa `isUsedForCost` của `DiningOption`** (Q6): đánh dấu quán ăn dùng tính tiền, không còn luôn là `rank = 1`. Ghi chú §3.7 và PRD-GD1 AC-F23.4 cần sửa theo, kèm `CASC-E`, ở PR riêng sau travel-spec#78 (đang sửa cùng file) — Sang duyệt |
| Rule | `03-structure.md` luật lớp 2 · `04-conventions.md` "Thiếu ≠ 0" · `07-ai-project.md` | Hàm thuần trong `planner/domain` |
| Phiếu trước | TASK-028 FR-T028-2, FR-T028-6, §6 | Phiếu này thay phần ăn uống; phần lưu trú giữ nguyên |

## 3. Yêu cầu chức năng
- **FR-T043-1 — Chọn theo phương án.** Gợi ý ăn uống tính riêng cho từng phương án, sau khi đã xếp giờ và lấp khoảng trống (TASK-042). Hai phương án có thể có gợi ý khác nhau trong cùng một ngày. Gợi ý lưu trú vẫn dùng chung cho mọi phương án.
- **FR-T043-2 — Nhận biết quán cà phê.** Theo tên quán, quy tắc ở §6 (Q2). Chỉ dùng để xếp thứ tự, không trả ra API, không hiển thị là thông tin về quán.
- **FR-T043-3 — Mở cửa giờ ăn.** Quán "mở giờ ăn" khi giờ mở cửa của ngày đó có ít nhất 60 phút liền nhau nằm trong 11:00–14:00 hoặc trong 17:00–21:00. Chưa biết giờ mở cửa ⇒ không coi là đóng cửa.
- **FR-T043-4 — Khoảng cách.** Khoảng cách của quán trong một ngày = đường chim bay ngắn nhất tới một hoạt động có toạ độ trong ngày đó. Không gọi Vietmap. Quán thiếu toạ độ xếp sau quán có toạ độ; ngày không có hoạt động nào có toạ độ ⇒ bỏ qua tiêu chí này.
- **FR-T043-4b — Quán chuỗi.** Quán có tên chứa một tên chuỗi trong danh sách cố định ở §6 là quán chuỗi. Danh sách là hằng số trong code, không thêm trường dữ liệu (Q5).
- **FR-T043-5 — Chọn 3 quán.** Theo §6 "Cách chọn".
- **FR-T043-6 — Chi phí (Q6).** Khoản ăn uống của một ngày tính theo giá của **quán ăn đầu tiên** trong `diningOptions` của ngày đó, không bao giờ theo quán cà phê, kể cả khi quán cà phê đứng `rank = 1`. Quán đó mang `isUsedForCost = true`, các lựa chọn khác `false`. Ngày không có quán ăn nào ⇒ không lựa chọn nào mang `isUsedForCost = true`, khoản ăn uống ngày đó `unknown` (thiếu ≠ 0). Mỗi phương án tính theo quán của chính phương án đó. Lịch trình đã chọn đọc lại quán mang `isUsedForCost = true` thay vì `rank = 1` (TASK-028 FR-T028-5).

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App nhận đúng shape cũ. Khác biệt App có thể thấy: danh sách quán không còn giống hệt nhau giữa các phương án.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, request, response, mã lỗi. Không đổi dữ liệu gửi AI.

## 5b. Data model & Migration
n/a. Không thêm cột, không cần nạp lại dữ liệu (theo đề xuất Q2 a).

## 6. Quy tắc nghiệp vụ & Biên
**Nhận biết quán cà phê (Q2 a).** Tên bỏ dấu, viết thường, có chứa một trong: `coffee`, `cafe`, `ca phe`, `caphe`, `tra sua`, `highlands`, `starbucks`. Trên 112 quán hiện có, quy tắc nhận 38 quán: Hà Nội 6/12, Đà Nẵng 6/20, Hội An 5/20, Đà Lạt 7/20, TP.HCM 8/20, Vũng Tàu 6/20.
- Đối chiếu với thẻ `amenity` của OpenStreetMap ở Hà Nội: khớp 11/11 quán tra được; quán thứ 12 không tra được theo tên. Năm điểm đến còn lại chưa đối chiếu.
- Sai số đã biết: nơi bán cả cà phê và đồ ăn (`Danasol - Eatery Cafe Workspace`, `Cà Phê Nhà Hàng Journeys Sandwich`) bị coi là quán cà phê; tiệm kem, sữa chua (`Baskin-Robbins`, `Dâu Tây Shop`) bị coi là quán ăn. Hậu quả chỉ là xếp sai thứ hạng.

**Thứ tự trong một nhóm quán**, so lần lượt:
1. quán phù hợp chưa gợi ý ở ngày trước cùng điểm đến → quán phù hợp đã gợi ý → quán còn lại (giữ TASK-028 §6, Q3);
2. mức khớp sở thích giảm dần;
3. `rating` giảm dần, thiếu xếp sau;
4. quán không phải chuỗi trước quán chuỗi (FR-T043-4b) — **mới**;
5. khoảng cách tăng dần (FR-T043-4) — **mới**;
6. `place.id` tăng dần.

Sở thích đứng trước chuỗi và khoảng cách: quán cà phê được gắn `photography` sẽ lên trước với người thích chụp ảnh, kể cả khi xa hơn.

**Quán chuỗi.** Tên bỏ dấu, viết thường, chứa một trong: `kfc`, `pizza hut`, `the pizza company`, `highlands`, `starbucks`, `the coffee house`, `baskin`, `phuc long`, `jollibee`, `lotteria`, `mcdonald`, `popeyes`, `domino`, `burger king`, `texas chicken`, `katinat`, `trung nguyen`, `cong ca phe`, `gong cha`, `dairy queen`, `subway`. Dữ liệu hiện có 12 quán khớp: Highlands ×6, KFC, Pizza Hut, The Pizza Company, Starbucks, Baskin-Robbins, The Coffee House. Thêm chuỗi mới = sửa hằng số và test.

**Cách chọn** trong số quán của điểm đến của ngày; quán biết chắc không mở giờ ăn để riêng:
1. lấy 2 quán ăn đầu nhóm quán ăn;
2. lấy 1 quán cà phê đầu nhóm cà phê, đặt ở hạng 3 (Q4);
3. còn thiếu thì lấy tiếp quán ăn, rồi quán cà phê;
4. vẫn thiếu thì lấy quán không mở giờ ăn, cũng quán ăn trước, quán cà phê sau.

`rank` theo thứ tự lấy ở các bước trên. Quán mở giờ ăn luôn đứng trước quán không mở giờ ăn, kể cả khi đó là quán cà phê; trong cùng nhóm mở hoặc đóng, quán ăn đứng trước quán cà phê. Dữ liệu có từ 3 quán ⇒ luôn đủ 3 (AC-BE-28.1), kể cả khi phải lấy hơn 1 quán cà phê.

**Ca thiếu quán ăn mở giờ ăn.** Ví dụ ngày có 1 quán cà phê mở và 2 quán ăn biết chắc đóng: thứ tự hiển thị là `cà phê → quán ăn → quán ăn`, còn tiền ăn tính theo quán ăn đầu tiên (hạng 2) theo Q6. Ca này không xảy ra trong lượt EVAL-01 13/12 (0/185 ngày) và hiện chỉ 1/112 quán có giá.

**Biên:**
- "Đã gợi ý" tính riêng trong từng phương án.
- Ngày không có hoạt động: vẫn có gợi ý, bỏ tiêu chí khoảng cách.
- Khi dữ liệu có đánh giá, đánh giá đứng trước khoảng cách theo BRULE-ATP-28, nên quán điểm cao ở xa có thể lên đầu. Xem lại khi nhập đánh giá.
- Tất định: cùng phương án, cùng dữ liệu ⇒ cùng gợi ý.

**Hệ quả chi phí.** Trước phiếu này mọi phương án có cùng khoản ăn uống. Sau phiếu này khoản đó có thể khác nhau, nên tổng chi phí và thứ hạng phương án theo ngân sách (BRULE-ATP-17) có thể đổi. Hiện chỉ 1/112 quán có giá, nên gần như chưa thấy khác biệt. Có thêm một hệ quả: phương án có quán hạng 1 biết giá sẽ có tổng cao hơn phương án thiếu giá, dù chưa chắc đắt hơn. Đây là giới hạn sẵn có của tổng chi phí thiếu dữ liệu, App đã có cờ `isIncomplete`.

## 7. Xử lý lỗi
Không thêm mã lỗi. Điểm đến không có quán ⇒ `diningOptions: []` như hiện nay.

## 8. NFR liên quan
- NFR-ATP-11: hàm thuần trên dữ liệu đã nạp, tối đa 3 phương án × số ngày × khoảng 20 quán; không thêm truy vấn, không gọi AI hay Vietmap.
- Coverage ≥ 85% cho hàm chọn.

## 9. Acceptance Criteria (EARS)
- **AC-T043-1** — WHEN điểm đến của ngày có ít nhất một quán ăn không biết chắc là đóng cửa giờ ăn, THE SYSTEM SHALL không đặt quán cà phê ở `rank = 1`.
- **AC-T043-2** — WHEN có đủ quán ăn để lấp 3 gợi ý, THE SYSTEM SHALL gợi ý tối đa 1 quán cà phê trong ngày và đặt sau quán ăn.
- **AC-T043-3** — WHEN hai quán cùng nhóm ngang nhau về mức mới, sở thích, đánh giá và cùng là quán chuỗi hoặc cùng không phải chuỗi, THE SYSTEM SHALL xếp trước quán gần một địa điểm trong ngày của chính phương án đó hơn.
- **AC-T043-4** — WHEN một quán biết chắc không mở đủ 60 phút trong 11:00–14:00 và trong 17:00–21:00 của ngày đó, THE SYSTEM SHALL chỉ gợi ý quán đó khi không đủ 3 quán khác.
- **AC-T043-5** — WHEN quán chưa biết giờ mở cửa, THE SYSTEM SHALL không coi là đóng cửa.
- **AC-T043-5b** — WHEN hai quán cùng nhóm ngang nhau về mức mới, sở thích và đánh giá, THE SYSTEM SHALL xếp quán không phải chuỗi trước quán chuỗi, kể cả khi quán chuỗi gần hơn.
- **AC-T043-6** — WHEN điểm đến có từ 3 quán, THE SYSTEM SHALL vẫn trả đủ 3 gợi ý.
- **AC-T043-7** — WHEN tính chi phí ăn uống một ngày của phương án, THE SYSTEM SHALL dùng giá của quán ăn đầu tiên trong `diningOptions` của chính ngày và phương án đó, đánh dấu quán đó `isUsedForCost = true`, và không bao giờ dùng giá quán cà phê.
- **AC-T043-7b** — WHEN `diningOptions` của ngày không có quán ăn nào, THE SYSTEM SHALL để khoản ăn uống ngày đó `unknown` và không đánh dấu lựa chọn nào `isUsedForCost = true`.
- **AC-T043-8** — WHEN các phương án có địa điểm khác nhau, THE SYSTEM SHALL vẫn trả cùng gợi ý lưu trú cho mọi phương án.
- Thêm vào PRD: **AC-BE-28.7** — Given một ngày của phương án Then quán ăn đứng trước quán cà phê, tối đa 1 quán cà phê khi đủ quán ăn, ưu tiên quán mở giờ ăn và gần địa điểm trong ngày của phương án đó (TASK-043). Sửa AC-BE-28.6: bỏ ý "như AC-BE-27.5", trỏ sang AC-BE-28.7.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-1 | Unit `DiningChoicesTest` | id tăng dần: cà phê K1, quán ăn A1, A2, A3; mọi thứ khác ngang nhau | A1, A2, K1 |
| TC-2 | Unit | Cà phê K1, K2, K3; quán ăn A1 | A1, K1, K2 (đủ 3 dù quá 1 quán cà phê) |
| TC-3 | Unit | Chỉ có cà phê K1, K2, K3 | K1, K2, K3 |
| TC-4 | Unit | A1 cách 5 km, A2 cách 300 m, A3 cách 1 km; không có cà phê | A2, A3, A1 |
| TC-5 | Unit | A1 gần nhất nhưng nghỉ hôm đó; A2, A3, A4 mở | A2, A3, A4 theo khoảng cách |
| TC-6 | Unit | A1 mở 06:00–10:30; A2 mở 11:00–12:00; A3 mở 17:30–22:00; A4 chưa biết giờ | A1 không được gợi ý; A2 (đúng 60 phút), A3, A4 được |
| TC-7 | Unit | 2 ngày cùng điểm đến; 5 quán ăn, không cà phê | Ngày 2 lấy 2 quán chưa gợi ý trước, rồi 1 quán đã gợi ý |
| TC-8 | Unit | Ngày không có hoạt động; quán thiếu toạ độ | Xếp theo `place.id`, không lỗi |
| TC-9b | Unit | A1 `KFC` cách 300 m; A2 quán thường cách 1 km; A3 quán thường cách 2 km; ngang nhau về mức mới, sở thích, đánh giá | A2, A3, A1 (chuỗi đứng trước khoảng cách) |
| TC-9c | Unit | Cà phê K1 `Highlands Coffee` gắn `photography`, K2 không gắn; chuyến có `photography` | K1 lên trước K2 (sở thích trước chuỗi) |
| TC-9 | Unit | Tên: `Cà phê Cosa Nostra`, `Maison du Café`, `Highlands Bưu Điện`, `Tiệm nướng Trạm Dừng Chill`, `Bánh Mì Xanh – Trần Hưng Đạo` | Ba tên đầu là cà phê, hai tên sau là quán ăn |
| TC-10 | Pipeline `PlanPipelineDiningTest` | Hai phương án ở hai khu khác nhau | `diningOptions` khác nhau; `lodgingOptions` giống nhau |
| TC-11 | Pipeline | Quán hạng 1 của hai phương án có giá 50.000 và 100.000 | Khoản ăn uống mỗi phương án theo quán của mình |
| TC-11b | Pipeline | Ngày có cà phê K1 mở, giá 40.000/người; quán ăn A1, A2 biết chắc đóng hôm đó, A1 giá 100.000/người; 2 người | `diningOptions` = K1, A1, A2; chỉ `A1.isUsedForCost = true`; khoản ăn uống ngày đó = 100.000 × 2 × 3 = 600.000 |
| TC-11c | Pipeline | Điểm đến chỉ có quán cà phê K1, K2, K3, K1 giá 40.000/người | `diningOptions` = K1, K2, K3, không lựa chọn nào `isUsedForCost = true`; khoản ăn uống ngày đó `unknown`, không phải 0 hay 240.000 |
| TC-11d | Integration `ItineraryQueryIT` | Chọn phương án có ngày như TC-11b rồi `GET` lịch trình | `costEstimate` nhóm ăn uống dùng giá A1 |
| TC-12 | Pipeline | Địa điểm được chèn ở TASK-042 là địa điểm gần quán nhất | Khoảng cách tính cả địa điểm được chèn |
| EVAL-04 | Eval tất định (rule 07) | Thêm case vào `StayChoicesEvalTest`, dữ liệu thật 6 điểm đến. Hàm chuyển dữ liệu của test phải nạp đủ toạ độ và giờ mở cửa (hiện gán `null` cả hai). Mỗi điểm đến 3 ngày, kèm một điểm tham quan mỗi ngày; thêm một ca chọn ngày trong tuần mà quán ăn gần điểm tham quan nhất biết chắc đóng cửa | Không ngày nào có cà phê ở hạng 1 khi còn quán ăn mở giờ ăn; không ngày nào quá 1 quán cà phê khi đủ quán ăn; không quán đóng cửa giờ ăn nào đứng trên quán mở; quán chuỗi không đứng trên quán không phải chuỗi khi ngang nhau về mức mới, sở thích, đánh giá; ở ca quán gần nhất đóng cửa, quán đó không ở hạng 1 và kết quả khác với khi bỏ qua giờ mở cửa. Viết và FAIL trước khi sửa code |

Sau khi deploy: đo lại bảng §1 trong lượt EVAL-01 kế tiếp, không cần chạy riêng.

## 11. Giả định & Câu hỏi mở
- **Q1 — Có đổi cách xếp gợi ý ăn uống như trên không? Đã chốt 17/12/2026 (Bình): (a) đổi, ghi DECISIONS; Sang xác nhận cách hiểu BRULE-ATP-28 khi duyệt PR.** BRULE-ATP-28 ghi "xếp theo mức phù hợp sở thích, rồi theo đánh giá". Phiếu này chia nhóm quán ăn, cà phê và giờ mở cửa trước, rồi mới áp thứ tự đó trong từng nhóm.
  - (a) **Đồng ý, ghi bổ sung vào DECISIONS.** Giá: BRULE-ATP-28 nằm ở BRD, cần Sang xác nhận cách hiểu này khi duyệt PR spec.
  - (b) Giữ nguyên thứ tự cũ, chỉ thêm khoảng cách trước `place.id`. Không cần Sang xác nhận. Giá: cà phê vẫn có thể đứng đầu.
  - **Đề xuất (a).**
- **Q2 — Nhận biết quán cà phê bằng gì? Đã chốt 17/12/2026 (Bình): (a) theo tên quán.** Dữ liệu `data/places` không có trường phân loại.
  - (a) **Theo tên quán.** Một hàm nhỏ, không migration, không nạp lại dữ liệu. Giá: có sai số, xem §6.
  - (b) Thêm trường phân loại vào dữ liệu, lấy từ thẻ `amenity` của OpenStreetMap (cả 112 quán đều có nguồn OSM). Đúng hơn. Giá: migration, sửa bộ kiểm và lệnh nạp, sửa 6 tệp dữ liệu, nạp lại staging; ước tính thêm 4–5 giờ.
  - **Đề xuất (a)**: sai thì chỉ lệch thứ hạng, đủ cho phạm vi đồ án.
- **Q3 — Có ưu tiên quán chưa gợi ý ở ngày trước không, kể cả khi xa hơn? Đã chốt 17/12/2026 (Bình): (a) giữ như cũ.** Bình đã chốt ưu tiên quán mới ở TASK-028.
  - (a) **Giữ như cũ.** Mô phỏng: không lặp quán nào, 8/185 ngày có hạng 1 xa hơn 3 km.
  - (b) Chỉ ưu tiên quán mới trong 3 km. Mô phỏng: 6/185 ngày xa hơn 3 km, đổi lại 22/555 gợi ý bị lặp.
  - **Đề xuất (a)**: chênh lệch nhỏ, không phải đổi quyết định cũ.
- **Q4 — Gợi ý thứ 3 là quán cà phê hay quán ăn? Đã chốt 17/12/2026 (Bình): (a) quán cà phê nếu có.**
  - (a) **Quán cà phê nếu có.** Ngày nào cũng có 2 chỗ ăn và 1 chỗ nghỉ.
  - (b) Cả 3 là quán ăn, cà phê chỉ để lấp chỗ thiếu. Nhiều lựa chọn bữa chính hơn. Giá: 38 quán cà phê trong dữ liệu gần như không bao giờ hiện.
  - **Đề xuất (a).**
- **Q5 — Danh sách quán chuỗi để ở đâu? Đã chốt 17/12/2026 (Bình): (a) hằng số trong code.**
  - (a) **Hằng số trong code, so theo tên.** Không migration. Giá: thêm chuỗi phải sửa code.
  - (b) Trường mới trong dữ liệu quán. Giá: như Q2 (b).
  - **Đề xuất (a).**
- **Q6 — Tiền ăn tính theo quán nào khi quán cà phê đứng đầu? Đã chốt 17/12/2026 (Bình): (b) theo quán ăn đầu tiên.** Nguyên văn thẻ: "Thứ tự hiển thị vẫn đưa quán mở lên trước, nhưng tiền ăn luôn lấy giá quán ăn đầu tiên, không bao giờ lấy giá cà phê. Không có quán ăn thì tiền ăn để chưa biết." Phương án còn lại: (a) giữ quán `rank = 1` (tiền ăn có thể thấp hơn thực tế). Hệ quả: sửa AC-BE-28.4, AC-BE-30.2 cùng PR này; ghi chú `itinerary-api.md` §3.7 và PRD-GD1 AC-F23.4 sửa ở PR riêng (xem §2).
- **A0b** — AC-BE-28.1 sửa cùng PR: giữ điều kiện số lượng, thứ tự trỏ sang AC-BE-28.7. Ngoại lệ của gợi ý ăn uống so với BRULE-ATP-28 ghi ở dòng `DECISIONS.md` 17/12/2026; Sang xác nhận cùng Q1.
- **A0** — Khoảng cách dùng địa điểm gần nhất trong ngày, không dùng tâm các địa điểm: ngày đi hai đầu thành phố thì tâm có thể rơi vào chỗ không ai qua.
- **A1** — Khung 11:00–14:00 lấy theo TASK-042; khung 17:00–21:00 và mốc 60 phút là giả định, chưa đo.
- **A2** — Test có sẵn có thể đỏ vì thứ tự quán đổi. Đã đọc: `StayChoicesTest` dùng quán không toạ độ, không giờ mở cửa, tên `P1`, `P2`…, nên dự kiến giữ kết quả; `ListPlanOptionsIT.tc09` chỉ bắt lưu trú giống nhau giữa các phương án. Nếu có test đỏ: liệt kê và dừng hỏi Bình (hard rule #3).

## 12. Files to Create/Modify
- src/main/java/com/aitravelplanner/planner/domain/DiningChoices.java — tạo mới (hàm thuần: nhận biết cà phê, giờ ăn, khoảng cách, chọn 3)
- src/main/java/com/aitravelplanner/planner/domain/StayChoices.java — sửa (phần ăn uống chuyển sang `DiningChoices`)
- src/main/java/com/aitravelplanner/planner/domain/GeneratedOption.java — sửa (chú thích: ăn uống theo phương án)
- src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java — sửa (tính sau khi lấp khoảng trống, chi phí theo phương án)
- src/main/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactory.java — sửa (`isUsedForCost` theo quán ăn đầu tiên)
- src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java — sửa (đọc quán `isUsedForCost = true` thay vì `rank = 1`)
- src/test/java/com/aitravelplanner/itinerary/api/ItineraryQueryIT.java — sửa (TC-11d)
- src/test/java/com/aitravelplanner/planner/domain/DiningChoicesTest.java — tạo mới
- src/test/java/com/aitravelplanner/planner/domain/StayChoicesEvalTest.java — sửa (thêm case)
- src/test/java/com/aitravelplanner/planner/application/PlanPipelineDiningTest.java — tạo mới
- evals/README.md — sửa
- docs/progress/journal/YYYY-MM-DD-task-043.md — tạo mới (ngày bắt đầu code)

Việc dữ liệu đi kèm (không thuộc PR code): `data/places/*.json` thêm thẻ sở thích cho quán cà phê theo danh sách gắn thẻ, PR dữ liệu riêng, rồi nạp lại staging.

PR spec kèm theo sửa `PRD.md` (AC-BE-28.6, AC-BE-28.7) và thêm dòng `DECISIONS.md`.
