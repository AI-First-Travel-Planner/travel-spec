# TASK-105: Bù địa điểm trong danh mục khi địa điểm dự phòng AI đề xuất không đủ
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-104 (file: `GapFiller.java`, `PlanPipeline.java`), BUG-012 (file: `RepeatedPlaces.java`) — đều đã merge
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-105` (25/12/2026): đụng `PlanPipeline.java` với TASK-023, 024, 036, 037, 039 → 043, 080, 104; `PlanPipelineEvalTest.java` với TASK-023, 024, 039 → 042, 104; `evals/README.md` với TASK-024, 039 → 043, 104; `application.yaml` với TASK-034, 035, 037, 044, 052; `PRD.md` với TASK-041 → 043, 104; `GapFiller.java` với TASK-042, 080, 104. Các phiếu này đều đã merge

> Viết 25/12/2026. Bình đồng ý hướng làm ngày 25/12/2026. **Chờ Sang duyệt** vì phiếu đổi luật "chỉ chèn địa điểm AI đề xuất" (§11 Q1).

> ⚠️ **Thay một phần bởi [TASK-138](TASK-138.md), [TASK-139](TASK-139.md), [TASK-140](TASK-140.md) (27/12/2026, CR-015): ngừng chèn khi ngày đạt số nơi tối đa của nhịp đi; luật giống nhau khi chèn; mục tiêu ngày hết lịch ≤ 15:00 chỉ tính Khám phá nhiều và Vừa phải. Phần còn lại vẫn đúng.** Áp dụng khi phiếu mới được Sang duyệt và merge; tới lúc đó phiếu này vẫn đúng.

> ⚠️ **Thay một phần bởi [TASK-144](TASK-144.md) (28/12/2026): khi thay địa điểm lặp (FR-T105-4), danh mục dùng được kể cả khi `PLANNER_CATALOG_FILL` tắt (FR-T105-6). Cờ này vẫn điều khiển việc lấp chỗ trống.** Áp dụng khi TASK-144 merge; tới lúc đó phiếu này vẫn đúng.

## 1. Mục đích & Phạm vi
Sau TASK-104 và BUG-012, địa điểm không còn lặp trong một phương án, nhưng vẫn nhiều ngày hết lịch sớm. Nguyên nhân chính: AI đưa quá ít địa điểm khác nhau, địa điểm dự phòng thường trùng địa điểm đã chọn, nên không còn gì để lấp.

**Số đo EVAL-01 trên staging** (ngày hết lịch trước hoặc đúng 15:00): lượt `20261225-1534-lan1` 19/130 (15%), lượt `20261225-1612-lan1` 27/140 (19%), lượt `20261225-1640-lan1` 43/140 (31%). Hai lượt sau chạy khi đã có BUG-012.

**Mô phỏng** bằng code của phiếu này, trên đầu ra AI đã lưu của hai lượt, 20 chuyến mỗi lượt, dữ liệu `data/places` hiện tại; không gọi AI, không gọi Vietmap. Thời gian chặng ước lượng theo khoảng cách thật giữa hai địa điểm (đường chim bay × 1,4, khoảng 25 km/h):

| Chỉ số | 17/12, tắt | 17/12, bật | 25/12 16:40, tắt | 25/12 16:40, bật |
|---|---|---|---|---|
| Ngày hết lịch ≤ 15:00 | 25/138 (18%) | 9/138 (7%) | 46/146 (32%) | 23/146 (16%) |
| Hoạt động mỗi ngày | 3,95 | 4,81 | 3,92 | 4,74 |
| Địa điểm lặp trong một phương án | 40 | 0 | 0 | 0 |
| Cặp phương án khác nhau dưới 3 địa điểm | 15/58 | 3/58 | 9/60 | 1/60 |
| Lượt gọi tuyến, tổng | 544 | 916 | 560 | 937 |
| Lượt gọi tuyến mỗi chuyến, p95 | 50 | 81 | 56 | 90 |

Lượt gọi tuyến đếm khi mỗi chuyến bắt đầu với bộ đệm rỗng, nên là mức cao. Thời gian thật và tỉ lệ quá giờ chưa đo, xem §10.

Mọi phương án trong mô phỏng đều qua bộ kiểm. Số phương án mỗi chuyến không đổi.

**In-scope:** khi địa điểm dự phòng AI đề xuất không đủ, code lấy địa điểm chưa dùng trong danh mục, cùng điểm đến, để lấp khoảng trống giữa ngày, cuối ngày và thay địa điểm lặp.

**Out-of-scope:**
- Đổi prompt, schema đầu ra AI, thêm lần gọi AI. Phiếu sửa đầu vào AI (TASK-104 Q4) vẫn làm riêng.
- Đổi giới hạn 2 địa điểm chèn mỗi ngày, mốc buổi, luật giờ ăn.
- Ngày không có hoạt động nào; khoảng trống đầu ngày; lịch đã chọn từ trước.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14 · FL-07 | |
| BRD | FR-ATP-20 · BRULE-ATP-10, 19, 45 | |
| PRD hệ | FR-BE-23 | Thêm AC-BE-23.12, sửa `PRD.md` trong PR spec này |
| NFR | NFR-AI-03 · NFR-AI-04 | |
| ADR | ADR-E03 · ADR-E05 | Không quyết định kiến trúc mới |
| Contract | `itinerary-api.md` | Không đổi request, response, mã lỗi |
| Rule | `03-structure.md` luật lớp 2 · `07-ai-project.md` | Xem §11 Q1 |
| Design (consumer) | màn So sánh phương án, Lịch trình | App không phải sửa |

## 3. Yêu cầu chức năng
- **FR-T105-1 — Khi nào dùng danh mục.** Sau khi mọi phương án đã lấp giữa ngày (TASK-042) và cuối ngày (TASK-104) bằng địa điểm dự phòng AI đề xuất, còn khoảng trống theo đúng hai luật đó thì lấy trong danh mục. Giữa ngày trước, cuối ngày sau.
- **FR-T105-2 — Chọn địa điểm nào.** Chỉ điểm tham quan cùng `destinationId` với ngày, không trùng hoạt động giữ lại. Thứ tự: có ít nhất một sở thích của chuyến đi đứng trước; rồi gần hoạt động trong ngày hơn (đường chim bay, thiếu toạ độ đứng sau); bằng nhau thì theo id. Lấy địa điểm đầu tiên thoả FR-T105-3.
- **FR-T105-3 — Giữ nguyên mọi điều kiện cũ.** Chưa có trong phương án; biết thời lượng; không đóng cửa; nằm trong giờ mở cửa và khung giờ của ngày; giữ 60 phút giờ ăn; không làm hai phương án giống nhau hơn (FR-T042-5); tối đa **2 địa điểm chèn mỗi ngày, tính chung** cả ba nguồn.
- **FR-T105-4 — Địa điểm lặp.** Nhánh riêng, chạy trước khi lấp khoảng trống:
  - Lần lặp được thay tại chỗ, thử địa điểm dự phòng AI trước rồi tới danh mục theo FR-T105-2. Địa điểm thay không tính vào giới hạn 2, vì nó thế chỗ một địa điểm AI đã chọn.
  - Chỉ nhận địa điểm thay khi trên **lịch tính theo tuyến thật** nó được xếp giờ và mọi hoạt động đang có của ngày vẫn còn. Không đạt thì thử địa điểm kế tiếp. Trước khi gọi tuyến chỉ được loại sớm bằng cận dưới thời gian chặng theo đường chim bay, không dùng đệm 15 phút, để không loại nhầm địa điểm vừa với tuyến thật.
  - Hết ứng viên ⇒ bỏ lần lặp.
  - Giữ nguyên lịch cũ, kể cả chỗ lặp, khi bỏ sẽ làm ngày hết hoạt động, làm mất hẳn một địa điểm đang có trong lịch, làm lịch trùng hệt phương án khác, hoặc làm phương án không qua bộ kiểm.
- **FR-T105-5 — Không đổi giờ hoạt động đã có** khi lấp khoảng trống.
- **FR-T105-6 — Tắt được.** Cấu hình `app.planner.catalog-fill` (biến `PLANNER_CATALOG_FILL`), **mặc định tắt**. Tắt ⇒ không lấy địa điểm trong danh mục; phần kiểm tuyến thật ở FR-T105-4 vẫn áp dụng. Bật mặc định sau khi đạt nghiệm thu ở §10.
- **FR-T105-7 — Đếm lượt gọi tuyến.** Log `plan pipeline` của mỗi lần tạo lịch tách ba số: `routeCalls` (mọi lần cần tuyến, gồm cả lấy từ lưu đệm), `routeRequests` (yêu cầu tuyến xe thật sự gửi tới nhà cung cấp) và `routeQuotaReached` (lần tạo lịch bị chặn vì đủ ngưỡng trong ngày).

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App nhận ngày có thêm hoạt động, hình dạng response không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, request, response hay schema đầu ra AI.

## 5b. Data model & Migration
n/a — không đổi dữ liệu lưu.

## 6. Quy tắc nghiệp vụ & Biên
- **AI được ưu tiên:** danh mục chỉ dùng khi địa điểm AI đề xuất không lấp được. Địa điểm AI chọn và giờ của chúng giữ nguyên.
- **Thay thế luật cũ:** câu "Code không tự chọn địa điểm ngoài danh sách này" ở TASK-104 §6 và quyết định Q1 của TASK-042, TASK-104 không còn áp dụng cho phần còn trống.
- **Tất định:** cùng đầu vào và cùng đầu ra AI ⇒ cùng kết quả (AC-BE-22.7).
- **Lượt gọi tuyến:** bật thì tăng khoảng 67% (§1). Trần Vietmap là 450 lượt mỗi ngày, nên một lượt EVAL-01 có thể chạm trần nếu bộ đệm trên staging chưa có các chặng đó; khi đó chặng dùng đệm như hiện nay. Loại sớm bằng ước lượng trước khi gọi tuyến.
- **Log:** thêm số địa điểm lấp từ danh mục (`insertedCatalog`) và số lượt gọi tuyến ở FR-T105-7. Không log ID.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi. Không có địa điểm vừa ⇒ giữ lịch như cũ |

## 8. NFR liên quan
- NFR-AI-03: không thêm lần gọi AI.
- NFR-AI-04: EVAL-02, EVAL-03 vẫn đạt 100%.
- Coverage ≥ 85% cho phần mới.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T105-1** — WHEN ngày còn khoảng trống theo AC-BE-23.10 hoặc AC-BE-23.11 và địa điểm dự phòng AI đề xuất không lấp được, THE SYSTEM SHALL chèn địa điểm chưa dùng trong danh mục, cùng điểm đến.
- [ ] **AC-T105-2** — WHEN nhiều địa điểm trong danh mục cùng vừa, THE SYSTEM SHALL chọn địa điểm khớp sở thích trước, rồi địa điểm gần hoạt động trong ngày hơn.
- [ ] **AC-T105-3** — WHEN địa điểm dự phòng AI đề xuất lấp được, THE SYSTEM SHALL dùng địa điểm đó trước danh mục.
- [ ] **AC-T105-4** — WHEN ngày đã được chèn 2 địa điểm, tính cả địa điểm AI đề xuất, THE SYSTEM SHALL không chèn thêm.
- [ ] **AC-T105-5** — WHEN địa điểm lặp không có địa điểm dự phòng AI thay được, THE SYSTEM SHALL thử địa điểm trong danh mục.
- [ ] **AC-T105-5b** — IF địa điểm thay làm mất một hoạt động khác của ngày trên lịch tính theo tuyến thật THEN THE SYSTEM SHALL bỏ qua địa điểm đó và thử địa điểm kế tiếp.
- [ ] **AC-T105-5c** — WHEN không còn địa điểm thay hợp lệ, THE SYSTEM SHALL bỏ lần lặp, trừ các trường hợp giữ lịch cũ ở FR-T105-4.
- [ ] **AC-T105-6** — IF chèn làm một cặp phương án giống nhau hơn và còn khác nhau dưới 3 địa điểm THEN THE SYSTEM SHALL bỏ qua địa điểm đó và thử địa điểm kế tiếp.
- [ ] **AC-T105-7** — WHEN cấu hình tắt, THE SYSTEM SHALL không lấy địa điểm nào trong danh mục.
- Thêm vào PRD: **AC-BE-23.12** (lấp khoảng trống từ danh mục, giữ giới hạn 2 địa điểm mỗi ngày) và **AC-BE-23.13** (thay hoặc bỏ địa điểm lặp, không tính vào giới hạn đó). Nội dung ở `PRD.md`.

## 10. Test Cases
Điểm đến Đà Nẵng mẫu, một ngày 08:00–21:00, chặng chưa biết nên đệm 15 phút, trừ khi ghi khác.

| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Pipeline `PlanPipelineCatalogTest` | AI chọn 2 địa điểm, không có dự phòng | Chèn địa điểm gần nhất vào giữa ngày, địa điểm kế tiếp vào cuối ngày; qua bộ kiểm |
| TC-02 | Pipeline | Như TC-01, chuyến có sở thích Giải trí | Địa điểm Giải trí thiếu toạ độ được chọn trước địa điểm gần hơn |
| TC-03 | Pipeline | AI có dự phòng vừa, danh mục có địa điểm khớp sở thích | Dùng dự phòng của AI trước |
| TC-04 | Pipeline | AI đã lấp 1 địa điểm | Danh mục chỉ thêm 1 |
| TC-05 | Pipeline | Chuyến 2 ngày, ngày 2 chỉ có địa điểm lặp, không dự phòng | Thay bằng địa điểm trong danh mục, không còn lặp |
| TC-06 | Pipeline | Địa điểm gần nhất làm hai phương án chỉ còn khác 2 địa điểm | Bỏ qua, lấy địa điểm kế tiếp |
| TC-07 | Pipeline | Tạo lại, có hoạt động giữ lại | Không chèn trùng; không lấy địa điểm điểm đến khác hoặc thiếu thời lượng |
| TC-08 | Pipeline | Chạy hai lần cùng đầu vào | Kết quả giống hệt |
| TC-09 | Pipeline | Cấu hình tắt | Không chèn gì |
| TC-10 | Pipeline `PlanPipelineRepeatTest` | Địa điểm lặp; dự phòng đầu vừa với đệm 15 phút nhưng tuyến thật 150 phút đẩy một hoạt động ra ngoài giờ mở cửa | Bỏ qua, dùng dự phòng kế tiếp; hoạt động kia còn nguyên |
| TC-11 | Pipeline | Như TC-10, ứng viên lấy từ danh mục | Dùng địa điểm kế tiếp trong danh mục |
| TC-12 | Pipeline | Như TC-10, chỉ có 1 ứng viên | Bỏ lần lặp, hoạt động kia còn nguyên |
| TC-13 | Pipeline | Dự phòng cần 120 phút, đóng cửa 17:00, hoạt động trước xong 14:55; tuyến thật 5 phút | Được nhận, 15:00–17:00; không bị đệm 15 phút loại |
| TC-14 | Pipeline | Như TC-13, có thêm dự phòng thứ hai vừa cả với đệm 15 phút | Dùng dự phòng đầu, theo ưu tiên của AI |
| TC-15 | Unit `JobRoutesTest`, `VietmapRouteProviderTest` | Tuyến có trong lưu đệm; tuyến gọi lỗi; đủ ngưỡng trong ngày | `routeRequests` không tính lưu đệm và lần bị chặn, có tính lần lỗi; `routeQuotaReached` chỉ đúng khi bị chặn |
| EVAL | Eval tất định (rule 07) | Fixture mới `evals/fixtures/planner/eval-catalog.json`: 2 ngày, dự phòng AI đều trùng địa điểm đã chọn | Mỗi ngày 4 hoạt động, không lặp, không ngày nào hết lịch trước 15:00; 100% qua bộ kiểm. FAIL khi chưa có phần bù |

Test có sẵn dựng `PlanPipeline` bằng constructor nên phần bù tắt, giữ nguyên expected.

**Nghiệm thu sau deploy, trước khi bật mặc định:** chạy EVAL-01 trên staging với cùng 20 chuyến, một lượt tắt và một lượt bật.
- Theo mô phỏng, lượt bật cần tối đa khoảng 940 yêu cầu nếu lưu đệm rỗng, vượt trần 450. Vì vậy chia 20 chuyến thành 3 nhóm (7, 7, 6), mỗi ngày chạy một nhóm; cộng `routeRequests` sau mỗi nhóm.
- Lần tạo lịch nào có `routeQuotaReached=true` thì kết quả không dùng để so, chạy lại nhóm đó ngày khác.
- Chạy lượt bật trước, vì lượt chạy sau được hưởng lưu đệm của lượt trước.

So trên cùng tập ngày đủ điều kiện lấp:

| Chỉ số | Mục tiêu đề xuất khi bật |
|---|---|
| Ngày hết lịch ≤ 15:00 | Dưới 20% |
| Địa điểm lặp | 0, trừ các trường hợp giữ lịch cũ ở FR-T105-4 |
| Khoảng trống giữa ngày, cặp phương án giống nhau | Không tăng |
| `routeRequests` mỗi lần tạo lịch | Ghi lại tổng và p95 của từng lượt, kèm `routeCalls` để biết phần lấy từ lưu đệm |
| Số lần `routeQuotaReached=true` | 0 ở mọi lần tạo lịch dùng để so |
| Thời gian tạo lịch, p95 (`latency.total`) | Dưới 55 giây và không tăng quá 5 giây so với khi tắt |
| Tỉ lệ `PLANNER_TIMEOUT` | Không tăng |

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **Q1 — Code có được tự chọn địa điểm trong danh mục không? Bình đồng ý 25/12/2026; chờ Sang duyệt.** Trước đây bị loại ở TASK-042 Q1 (b) và TASK-104 Q1 (c) vì rule 07 ghi "AI đề xuất ứng viên; code quyết hợp lệ".
  - Lý do đổi: địa điểm AI đưa không đủ để lấp ngày, và số đo sau TASK-104 vẫn dao động 15% tới 31%.
  - Đánh đổi: một phần lịch do code chọn theo sở thích và khoảng cách, không theo lý do của AI. Lưu trú và ăn uống vốn đã do code chọn.
  - Nếu Sang không đồng ý: giữ cấu hình tắt hoặc không merge.
- **A1 —** Kết quả thật có thể khác mô phỏng vì chặng thật khác ước lượng theo khoảng cách.
- **A2 —** Ngày nhiều hoạt động hơn, trung bình từ 3,9 lên khoảng 4,8. Giờ ăn vẫn giữ. Chưa hỏi người dùng về độ dày này.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/CatalogPlaces.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/GapFiller.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/RepeatedPlaces.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/main/java/com/aitravelplanner/routing/application/JobRoutes.java` — sửa (đếm yêu cầu, chạm trần)
- `src/main/java/com/aitravelplanner/routing/application/RouteService.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/routes/RouteQuotaExceededException.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/routes/VietmapRouteProvider.java` — sửa
- `src/main/resources/application.yaml` — sửa (thêm cấu hình)
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineCatalogTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java` — sửa (thêm case)
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineRepeatTest.java` — sửa (thêm TC-10 → 14)
- `src/test/java/com/aitravelplanner/routing/application/JobRoutesTest.java` — sửa (thêm TC-15)
- `src/test/java/com/aitravelplanner/integrations/routes/VietmapRouteProviderTest.java` — sửa
- `docs/progress/bugs/BUG-012.md` — sửa (ghi phần bổ sung)
- `evals/fixtures/planner/eval-catalog.json` — tạo mới
- `evals/README.md` — sửa

`PRD.md` (AC-BE-23.12, 23.13): đã sửa trong PR spec này.
