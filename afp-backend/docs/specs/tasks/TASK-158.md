# TASK-158: Chỉ gửi AI điểm tham quan, có giới hạn mỗi điểm đến
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 phiên làm việc
**Chain**: none
**Dependencies**: TASK-157 (file) — cùng sửa `PlanPipeline.java`, làm tiếp trên nhánh đó · TASK-139 (blocks) — số nơi mục tiêu mỗi ngày; đã merge · TASK-144 (blocks) — code tự thay địa điểm trùng từ cả danh mục; đã merge
**Parallel**: no — `PlanPipeline.java` với TASK-023, 024, 036, 037, 039 → 043, 080, 104, 105, 138, 139, 140, 144, 157; `PlanPipelineTest.java` với các phiếu đã merge (kiểm bằng `task-collision.sh`)

> Viết 28/12/2026. Ghi nhận: Bình chọn "Làm cả hai" ngày 28/12/2026 (viết phiếu và code phần chỉ gửi AI điểm tham quan trên máy, không merge). Q1, Q2 ở §11: **Bình chốt 28/12/2026** ("Giữ 60 nơi và thứ tự gửi như hiện nay").

## 1. Mục đích & Phạm vi
Hiện nay code gửi AI mọi địa điểm của điểm đến, kể cả quán ăn và nơi ở, dù prompt cấm AI chọn hai loại này. Bình đã quyết nạp cả bộ địa điểm trên máy lên staging (4.562 nơi, TASK-157 §11 Q2). Nạp mà chưa sửa chỗ này thì dữ liệu gửi AI tăng 13–21 lần.

**Số ký tự gửi AI** (đo trên máy, AI giả; ký tự của đối tượng JSON, chưa gồm prompt):

| Chuyến | Hiện nay | Nạp cả bộ, chưa sửa | Nạp cả bộ, chỉ gửi điểm tham quan | Nạp cả bộ, theo phiếu này |
|---|---|---|---|---|
| Hà Nội 3 ngày | 35.494 | 745.909 | 93.440 | **32.441** |
| 5 điểm đến, 10 ngày | 195.488 | 2.463.802 | 368.653 | **178.888** |

Với dữ liệu staging hiện nay, phiếu này cũng giảm khoảng một nửa: 17.518 và 83.619 ký tự.

**In-scope:** danh sách `candidates` gửi AI khi tạo lịch và khi tạo lại lịch (hai việc dùng chung một đường code).

**Out-of-scope:**
- Prompt, schema đầu ra, mô hình, số lần gọi AI.
- Cách code chọn quán ăn, nơi ở, lấp chỗ trống, thay địa điểm trùng: vẫn dùng đủ dữ liệu của điểm đến.
- Trợ lý La Cà: dùng danh sách riêng, đã có giới hạn 120 nơi.
- Nạp dữ liệu lên staging.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14 · F-GD1-21 | |
| BRD | FR-ATP-20 · FR-ATP-23 · BRULE-ATP-28 · BRULE-ATP-29 | Không đổi |
| PRD hệ | FR-BE-22 · FR-BE-26 · FR-AI-02 | Thêm AC-BE-22.10; sửa câu về thứ tự gửi ở AC-BE-22.6, FR-BE-26 |
| Phiếu cũ | TASK-117 §11 Q2 | Đã đề xuất làm việc này ở phiếu riêng |
| ADR | ADR-E03 | Không đổi quyết định |
| Contract | `itinerary-api.md` §3.11 · `place-api.md` §3.3 | Không đổi. §3.11 cho phép gửi danh sách ứng viên; phiếu này gửi ít hơn |
| Design (consumer) | n/a | App không thấy danh sách này |
| Rule | `07-ai-project.md` · `03-structure.md` | Prompt không đổi nên không tăng phiên bản |

## 3. Yêu cầu chức năng
- **FR-T158-1 — Chỉ gửi điểm tham quan.** `candidates` chỉ có địa điểm loại `attraction`.
- **FR-T158-2 — Hoạt động giữ lại luôn có trong danh sách.** Khi tạo lại lịch, địa điểm của hoạt động giữ lại vẫn được gửi dù là quán ăn hay nơi ở, và không tính vào giới hạn.
- **FR-T158-3 — Giới hạn mỗi điểm đến.** Mỗi điểm đến gửi tối đa 60 điểm tham quan, hoặc 12 nơi cho mỗi ngày ở điểm đến đó nếu số này lớn hơn 60.
- **FR-T158-4 — Chọn nơi để gửi bằng luật cố định.** Điểm đến có nhiều nơi hơn giới hạn thì chọn theo thứ tự ở §6.
- **FR-T158-5 — Không đổi phần do code làm.** Quán ăn, nơi ở, lấp chỗ trống, thay địa điểm trùng và số nhịp có thể đạt vẫn tính trên đủ dữ liệu.

## 4. Giao diện & Trạng thái
Không có màn. Các trạng thái tải, rỗng, lỗi, mất mạng của App không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, field, kiểu. Mỗi phần tử `candidates` giữ nguyên các trường. `generation_run.candidate_place_ids` ghi đúng danh sách đã gửi, nên ngắn hơn trước.

## 5b. Data model & Migration
n/a — không thêm bảng hay cột.

## 6. Quy tắc nghiệp vụ & Biên
**Thứ tự chọn** khi vượt giới hạn, xét riêng từng điểm đến:
1. Nơi đã biết thời lượng trước nơi chưa biết. Nơi chưa biết thời lượng không xếp được vào lịch.
2. Nơi có thời lượng do đội dự án nhập trước nơi có thời lượng "ước tính theo loại địa điểm" (`place-api.md` §3.3).
3. Thứ tự của FR-BE-26: số sở thích khớp, rồi điểm sao, rồi số lượt đánh giá. Thiếu điểm sao đứng sau.
4. `id`.

**Vì sao có mục 2:** các điểm nổi tiếng như Lăng Bác, Văn Miếu, Dinh Độc Lập, Nhà thờ Đức Bà chưa có điểm sao trong dữ liệu. Chọn theo sao thì Hà Nội chỉ giữ được 2/28 nơi đã kiểm tay cho chuyến thích văn hoá, ẩm thực. Có mục 2 thì giữ đủ. Nhóm này nhiều nhất 28 nơi mỗi điểm đến, nên còn ít nhất 32 chỗ cho nơi mới.

**Thứ tự gửi:** các nơi được chọn gửi theo thứ tự hiện nay, không theo thứ tự chọn (Q2).

| Trường hợp | Kết quả |
|---|---|
| Số nơi không vượt giới hạn | Gửi đủ mọi điểm tham quan. Staging hiện nay thuộc trường hợp này: nhiều nhất 55 nơi |
| Một điểm đến, 10 ngày | Giới hạn là 120 |
| Không chọn sở thích | Bỏ qua số sở thích khớp, xét điểm sao |
| AI trả quán ăn, nơi ở hoặc mã lạ | Loại với lý do như hiện nay |
| AI bị giới hạn nên không thấy một nơi | Code vẫn có thể dùng nơi đó khi lấp chỗ trống hay thay địa điểm trùng |

Code chọn danh sách gửi, AI chọn trong danh sách, code kiểm hợp lệ. Cùng đầu vào thì cùng danh sách.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi |

## 8. NFR liên quan
- NFR-ATP-11 (tạo lịch dưới 60 giây): không thêm truy vấn hay lần gọi AI. Dữ liệu gửi ngắn hơn hiện nay.
- NFR-AI-04: chất lượng không giảm so với trước, kiểm ở §10.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T158-1** — WHEN gọi AI tạo lịch hoặc tạo lại lịch, THE SYSTEM SHALL chỉ gửi trong `candidates` điểm tham quan của các điểm đến trong chuyến đi.
- [ ] **AC-T158-2** — WHERE hoạt động giữ lại là quán ăn hoặc nơi ở, THE SYSTEM SHALL vẫn gửi địa điểm đó và không trừ vào giới hạn.
- [ ] **AC-T158-3** — WHEN một điểm đến có nhiều điểm tham quan hơn giới hạn, THE SYSTEM SHALL gửi đúng số giới hạn, chọn theo thứ tự ở §6.
- [ ] **AC-T158-4** — WHEN một điểm đến không vượt giới hạn, THE SYSTEM SHALL gửi mọi điểm tham quan của điểm đến đó.
- [ ] **AC-T158-5** — THE SYSTEM SHALL chọn quán ăn, nơi ở, nơi lấp chỗ trống và nơi thay thế từ đủ dữ liệu của điểm đến.
- [ ] **AC-T158-6** — IF AI trả quán ăn hoặc nơi ở THEN THE SYSTEM SHALL loại với lý do `not_attraction`.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `AiCandidatesTest` | 70 điểm tham quan, 3 ngày | Gửi 60 |
| TC-02 | Unit | 200 điểm tham quan, 10 ngày ở một điểm đến | Gửi 120 |
| TC-03 | Unit | 70 nơi; 10 nơi nhập tay không có sao, 60 nơi ước tính 4,9 sao | Đủ 10 nơi nhập tay trong danh sách |
| TC-04 | Unit | Các nơi cùng nguồn thời lượng, khác số sở thích khớp và điểm sao | Khớp nhiều đứng trước; bằng nhau thì sao cao, rồi nhiều lượt đánh giá, rồi `id` |
| TC-05 | Unit | Nơi chưa biết thời lượng, 5,0 sao | Bị bỏ trước nơi biết thời lượng |
| TC-06 | Unit | Hai điểm đến, một điểm vượt giới hạn | Chỉ điểm vượt bị cắt |
| TC-07 | Pipeline `PlanPipelineCandidatesTest` | Chuyến hai điểm đến, dữ liệu mẫu | AI nhận đúng mọi điểm tham quan, theo thứ tự cũ; phương án vẫn có quán ăn và nơi ở |
| TC-08 | Pipeline | Tạo lại, giữ một quán ăn | Quán đó có trong danh sách |
| TC-09 | Pipeline | AI trả một quán ăn | Loại, `not_attraction` |
| TC-10 | Pipeline | Tạo lại, điểm đến vượt giới hạn, giữ một nơi hạng cuối | Nơi giữ có trong danh sách, cộng đủ 60 nơi khác |
| EVAL | Tất định, `PlanPipelineRealPlacesEvalTest` có sẵn | 6 điểm đến, dữ liệu `data/places` | Đạt, không đổi expected |

**Test cũ đổi kỳ vọng:** `PlanPipelineTest.requestSentToAi_containsOnlyCandidatesOfTripDestinations_andDayDestinations`, số nơi gửi AI 20 → 12. Số cũ tính cả quán ăn, nơi ở của dữ liệu mẫu. Bình đã chốt đổi số này ngày 27/12/2026 ("Sửa thành 12"). Test cũ nào khác phải đổi thì dừng và hỏi.

**Kiểm với AI thật, trước khi nạp cả bộ lên staging:** chạy 28/12/2026, đúng 6 lần gọi (Bình cho phép), CSDL tạm có cả bộ, tuyến giả. **Đạt cả 6.**

| Chuyến | Số phương án (nơi mỗi ngày) | Thời gian AI | Ký tự · token vào | Mã lạ | Vượt ngân sách |
|---|---|---|---|---|---|
| Hà Nội 3 ngày, lần 1 | 2: vừa 3, thưa 2. Thiếu nhịp dày | 2,7 giây | 32.441 · 14.850 | 0 | 0 |
| Hà Nội 3 ngày, lần 2 | 3: dày 4, vừa 3, thưa 2 | 2,4 giây | 32.441 · 14.850 | 0 | 0 |
| 5 điểm đến 10 ngày, lần 1 | 3: dày 4, vừa 3, thưa 1–2 | 7,4 giây | 176.253 · 71.222 | 0 | 0 |
| 5 điểm đến 10 ngày, lần 2 | 3: dày 4, vừa 2–3, thưa 2 | 4,4 giây | 176.253 · 71.222 | 0 | 0 |
| TP.HCM 3 ngày | 3: dày 4, vừa 3, thưa 2 | 2,5 giây | 40.766 · 18.522 | 0 | 0 |
| Vũng Tàu 2 ngày | 3: dày 4, vừa 3, thưa 2 | 2,1 giây | 34.025 · 15.543 | 0 | 0 |

Đạt khi cả 6 lần ra ít nhất 2 phương án hợp lệ và mỗi lần dưới 60 giây. Không lần nào phải gọi lại, không địa điểm nào bị loại. Sau khi nạp thì đo lại EVAL-01.

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **Q1 — Giới hạn 60 nơi mỗi điểm đến?** Chốt (a). Bình, 28/12/2026.
  - (a) 60, hoặc 12 nơi mỗi ngày nếu lớn hơn. **Đã chọn.** Staging hiện nay không bị cắt nơi nào, và dữ liệu gửi không dài hơn hiện nay sau khi nạp cả bộ. Đổi lại, Hà Nội chỉ gửi 60 trong 179 nơi; nơi mới ít sao khó xuất hiện. Đối chiếu 14 chuyến EVAL-01 ngày 28/12: 294/308 lượt điểm tham quan đã xếp vẫn nằm trong danh sách gửi sau khi nạp cả bộ.
  - (b) Không giới hạn. AI thấy đủ nơi, nhưng dữ liệu gửi dài gấp 2–3 lần hiện nay, tốn tiền và chậm hơn.
- **Q2 — Gửi theo thứ tự nào?** Chốt (a). Bình, 28/12/2026.
  - (a) Giữ thứ tự hiện nay (theo `id`). **Đã chọn.** Chỉ đổi một thứ mỗi lần, để kết quả đo còn so được với EVAL-01 trước.
  - (b) Sắp theo FR-BE-26 như AC-BE-22.6 ghi trước đây. Code chưa từng làm theo câu này; AC-BE-22.6 và FR-BE-26 đã sửa cho khớp. Sắp theo sao sẽ đẩy các điểm nổi tiếng chưa có sao xuống cuối. Xem lại sau khi bổ sung điểm sao.
- **A1 — Không ép trải đều khu vực.** Trong mô phỏng, gần như không nơi nào được chọn cách trung tâm quá 15 km (nhiều nhất 2 nơi, ở Đà Nẵng). Nơi ở cụm xa còn làm lịch phải đi xa hơn.
- **A2 — Nơi thay thế.** Người dùng tạo lại lịch vẫn nhận cùng danh sách. Muốn gợi ý mới thì cần phiếu riêng.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/AiCandidates.java` — tạo mới (hàm thuần: chọn nơi gửi AI)
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/AiCandidatesTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineCandidatesTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineTest.java` — sửa một kỳ vọng

`docs/specs/PRD.md` (AC-BE-22.6, AC-BE-22.10, FR-BE-26): sửa trong PR spec này.
