# TASK-163: Lịch đã lưu: bữa ăn ngày 1 theo giờ tạo lịch, trợ lý La Cà theo luật giờ đi mới
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 phiên làm việc
**Chain**: CH-161-lich-trai-ca-ngay (3/3)
**Dependencies**: TASK-162 (blocks) — thêm tham số giờ bắt đầu ngày 1 vào `MealSlots` và khung ngày mới; chưa code, phiếu ở PR travel-spec 207
**Parallel**: no — `ItineraryService.java` với TASK-038, 043, 080, 115; `ItineraryQueryIT.java` với TASK-038, 043, 080; `PlanOptionService.java` với TASK-038, 080, 115, 140 (đều đã merge); `ItineraryService.java`, `ItineraryQueryIT.java`, `ReplyRunner.java`, `AssistantIT.java` với TASK-162, làm trước phiếu này (kiểm bằng `task-collision.sh`)

> Bản nháp 29/12/2026. Bình chốt cách lấy giờ tạo từ `plan_job` ngày 29/12/2026 (TASK-162 Q4). Dùng chung cờ `PLANNER_DAY_SPREAD` với TASK-161, TASK-162, mặc định tắt. Phần trợ lý La Cà và giờ đi (FR-T163-6, §6.3, Q2): ⏳ tạm chọn, chờ Bình xác nhận; chưa hỏi Sang. **Không bật cờ cho người dùng trước khi phiếu này xong.**

## 1. Mục đích & Phạm vi
Ví dụ: chuyến 3 ngày đi hôm nay, tạo lịch lúc 15:00. Phương án chỉ tính bữa tối cho ngày 1. Chọn phương án rồi mở lại lịch, máy chủ không còn biết lịch được tạo lúc 15:00 nên tính thêm bữa sáng và bữa trưa. Tiền của lịch vì vậy khác tiền của phương án vừa chọn.

Phiếu này lấy lại giờ tạo từ bản ghi lần tạo lịch, để bữa ăn và tiền ăn ngày 1 khớp với phương án.

Việc thứ hai (⏳ tạm chọn, chờ Bình xác nhận; chưa hỏi Sang): La Cà đang từ chối dời hoạt động ngày 1 tới trước giờ đi. Khi bật cờ, ngày 1 của chuyến từ 2 ngày trải từ sáng (TASK-162), nên lịch có hoạt động lúc 9:00 mà nhờ La Cà dời một nơi tới 9:00 lại bị từ chối. Phiếu này cho La Cà theo cùng luật giờ đi với lịch.

**In-scope:** bữa ăn và tiền ăn ngày 1 khi đọc lại lịch đã lưu, xem trước chi phí, và khi trợ lý La Cà cần biết ngày có bữa nào; giới hạn giờ đi khi La Cà đề xuất sửa lịch.

**Out-of-scope:**
- Giờ của các hoạt động: không đổi.
- Lúc tạo phương án: TASK-162 đã làm.
- Lịch không có bản ghi lần tạo (§6.2): giữ cách tính theo giờ đi, giờ về.
- Người dùng tự sửa lịch hay áp dụng đề xuất: máy chủ hiện không xét giờ đi ở bước lưu, giữ nguyên.
- Giới hạn giờ về của La Cà: giữ nguyên.
- Thêm cột, đổi field của contract.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-23 · F-GD1-24 · FL-12 · FL-13 | |
| BRD | BRULE-ATP-04 · BRULE-ATP-46 | Giữ nguyên câu chữ |
| PRD hệ | FR-BE-37 · AC-BE-37.1 · AC-BE-28.1 · AC-BE-30.2 · AC-BE-36.1 | Giữ nguyên câu chữ. "Lịch trình = phương án đã chọn" gồm cả tiền ăn ngày 1 |
| CR | CR-016 §5.1 | Bữa ăn theo khung ngày |
| Phiếu | TASK-162 §6.4, Q4 | Cách làm và căn cứ |
| Phiếu cũ | TASK-075 §6 | Giữ nguyên văn; ý "không trước giờ đi của ngày đầu" thay bằng §6.3 khi cờ bật |
| ADR | n/a | Không có quyết định kiến trúc |
| Contract | `itinerary-api.md` v0.18 §2.6, §2.7, §3.8, §3.9 | Không đổi field; chỉ khác giá trị `costEstimate` |
| Contract | `assistant-api.md` lý do `no_valid_schedule` | Đổi câu chữ theo §6.3 ở PR travel-spec 219; ⏳ tạm chọn, chờ Bình xác nhận; chưa hỏi Sang |
| Design (consumer) | `afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` · `rd-64-chi-phi-uoc-tinh.md` | App đọc chi phí như hiện nay |
| Rule | `03-structure.md` · R-BE-01 (thiếu khác 0) | `itinerary`, `assistant` không đọc thẳng bảng của `planner` |

## 3. Yêu cầu chức năng
- **FR-T163-1 — Tìm lại giờ tạo.** Từ lịch đã lưu, tìm lần tạo đã sinh ra phương án được chọn và lấy giờ bắt đầu chạy của lần đó (§6.1).
- **FR-T163-2 — Bữa ngày 1 theo giờ tạo.** Ngày 1 là ngày tạo thì tính bữa bằng đúng luật TASK-162 §6.4 dùng lúc tạo phương án.
- **FR-T163-3 — Ba nơi cùng kết quả.** Đọc lịch, xem trước chi phí và trợ lý La Cà lấy bữa từ cùng một hàm.
- **FR-T163-4 — Chỉ tra khi cần.** Cờ tắt hoặc lịch chắc chắn không tạo vào ngày đi thì không thêm truy vấn.
- **FR-T163-5 — Không tìm được thì vẫn trả lịch.** Tính theo giờ đi, giờ về, không báo lỗi.
- **FR-T163-6 — La Cà theo luật giờ đi mới.** Cờ bật thì chỉ chuyến trong ngày bị chặn đề xuất trước giờ đi (§6.3). ⏳ tạm chọn, chờ Bình xác nhận; chưa hỏi Sang.

## 4. Giao diện & Trạng thái
Máy chủ không có màn. Các trạng thái tải, rỗng, lỗi, mất mạng của App không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, field, kiểu. `costEstimate` ở mọi nơi trả `Itinerary` có thể khác giá trị khi cờ bật.

Hàm mới trong `PlanOptionService` (module `planner`), nhận nhiều lịch một lần vì `ItineraryService.viewAll` đọc theo lô: vào là `tripId` kèm `selectedAt`, ra là giờ bắt đầu chạy của lần tạo tương ứng; chuyến không có thì không có khoá. `ItineraryService` đã có sẵn `PlanOptionService` nên hàm khởi tạo không đổi. `ReplyRunner` hỏi bữa qua `ItineraryService`.

## 5b. Data model & Migration
Không có migration. Chỉ đọc bảng `plan_job` (module `planner` sở hữu): `trip_id`, `status`, `started_at`, `finished_at`. Đã có chỉ mục `ix_plan_job_trip_created (trip_id, created_at DESC)`.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Tìm giờ tạo
1. Chỉ tra khi cờ bật và ngày của `selected_at`, theo `timezone` của lịch, không trước ngày 1. Chọn trước ngày đi thì chắc chắn đã tạo trước ngày đi.
2. Lấy job của chuyến có `status = succeeded` và `finished_at < selected_at + 1 ms`, mới nhất theo `finished_at`. Cộng 1 ms vì `finished_at` lưu tới micro giây, còn `selected_at` cắt tới mili giây.
3. Giờ tạo là `started_at` của job đó, đổi sang giờ địa phương theo `timezone` của lịch. Không dùng `created_at`: phương án được tính từ lúc job bắt đầu chạy, và job có thể đã chờ hàng đợi.
4. Ngày của giờ tạo trùng ngày 1 thì tính khung ngày 1 bằng `TripFrame`, rồi đưa giờ bắt đầu vào `MealSlots`. Không trùng thì tính như ngày thường.

"Ngày 1" là ngày của dòng `itinerary_day` có `day_index = 1`, không phải `trip.start_date`: người dùng có thể đã đổi ngày đi sau khi chọn lịch.

**Vì sao tìm đúng job** (đọc `travel-backend` ở `bd9ec40`): tạo job mới thì xoá mọi phương án cũ của chuyến, nên phương án chọn được luôn thuộc job thành công gần nhất. Chọn phương án chỉ xoá `plan_option`; dòng `plan_job` còn tới khi xoá chuyến.

### 6.2 Biên
| Trường hợp | Kết quả |
|---|---|
| Chọn xong rồi tạo lại nhưng chưa chọn phương án mới | Vẫn theo lần tạo cũ, vì lần mới xong sau `selected_at` |
| Chọn phương án mới sau khi tạo lại | Theo lần tạo mới |
| Tạo hôm trước, tới ngày đi mới chọn | Ngày 1 tính như ngày thường, đủ bữa |
| Tạo hôm nay cho chuyến đi hôm nay, vài ngày sau mở lại | Vẫn theo giờ tạo, không đổi theo giờ mở |
| Tạo sau 21:00 | Ngày 1 không có bữa nào |
| Chuyến trong ngày có giờ đi | Theo giờ đi, như TASK-162 §6.1 |
| Lịch chép từ cộng đồng, dữ liệu mẫu | Không có job: tính theo giờ đi, giờ về |
| `started_at` trống | Coi như không tìm được |
| Bữa không còn trong ngày nhưng lịch vẫn lưu quán cho bữa đó | Không tính tiền bữa đó; dòng quán vẫn trả về như đã lưu |

### 6.3 Giờ đi khi La Cà đề xuất sửa lịch
⏳ tạm chọn, chờ Bình xác nhận; chưa hỏi Sang (Q2).

| Trường hợp | Cờ tắt | Cờ bật |
|---|---|---|
| Chuyến 3 ngày, giờ đi 13:00, dời một nơi của ngày 1 tới 9:00 | Từ chối, `no_valid_schedule` | Nhận, nếu vẫn hợp giờ mở cửa và không chồng giờ |
| Chuyến trong ngày, giờ đi 13:00, dời tới 9:00 | Từ chối | Từ chối |
| Ngày 1 là hôm nay, giờ muốn dời tới đã qua | Từ chối, `past_day` | Từ chối, `past_day` |
| Ngày cuối, xong sau giờ về | Từ chối | Từ chối |

- "Chuyến trong ngày" là ngày đi trùng ngày về của chuyến đang lưu.
- Căn cứ (đọc `travel-backend` ở `bd9ec40`): `ReplyRunner.bounds` lấy giới hạn từ `trip.departureTime()`, `ChangeDraft.outside` so với giới hạn đó, còn giờ đã qua do `ChangeDraft.isPast` chặn riêng. Chỉ cần `bounds` trả giới hạn giờ đi là `null` khi cờ bật và chuyến từ 2 ngày; `ChangeDraft` không đổi. Không chỗ nào khác chặn sửa lịch theo giờ đi.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi |

## 8. NFR liên quan
Tối đa thêm một truy vấn cho mỗi lần đọc, kể cả khi đọc nhiều lịch. Không gọi dịch vụ ngoài. Không ghi thông tin cá nhân vào nhật ký.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T163-1** — WHEN cờ bật và người dùng chọn một phương án được tạo trong ngày đi, THE SYSTEM SHALL trả lịch đã lưu có tiền ăn bằng tiền ăn của phương án đó, khi giá quán, số người và thông tin chuyến chưa đổi.
- [ ] **AC-T163-2** — WHEN cờ bật và lịch được tạo trước ngày đi, THE SYSTEM SHALL tính bữa ngày 1 như ngày thường, kể cả khi người dùng chọn phương án vào ngày đi.
- [ ] **AC-T163-3** — IF không có job phù hợp THEN THE SYSTEM SHALL tính bữa theo giờ đi, giờ về và vẫn trả lịch.
- [ ] **AC-T163-4** — WHILE cờ tắt, THE SYSTEM SHALL trả bữa ăn và chi phí giống hệt trước phiếu này và không đọc `plan_job` để tính bữa.
- [ ] **AC-T163-5** — WHEN chuyến có lần tạo mới chưa được chọn, THE SYSTEM SHALL giữ tiền ăn của lịch đã lưu theo lần tạo cũ.
- [ ] **AC-T163-6** — WHEN tính bữa của ngày 1, THE SYSTEM SHALL cho cùng kết quả khi đọc lịch, khi xem trước chi phí và ở trợ lý La Cà.
- [ ] **AC-T163-7** — WHEN đọc nhiều lịch một lần, THE SYSTEM SHALL đọc `plan_job` không quá một truy vấn.
- [ ] **AC-T163-8** — WHILE cờ bật, WHEN La Cà đề xuất dời hoạt động ngày 1 của chuyến từ 2 ngày tới trước giờ đi, THE SYSTEM SHALL không từ chối vì giờ đi. (⏳ tạm chọn, chờ Bình xác nhận; chưa hỏi Sang)
- [ ] **AC-T163-9** — IF chuyến trong ngày và đề xuất bắt đầu trước giờ đi, hoặc giờ đề xuất đã qua, THEN THE SYSTEM SHALL từ chối như hiện nay, dù cờ bật hay tắt.
- [ ] **AC-T163-10** — WHILE cờ tắt, THE SYSTEM SHALL từ chối mọi đề xuất trước giờ đi của ngày 1 như hiện nay.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Tích hợp `ItinerarySelectionIT` | Cờ bật, chuyến 3 ngày đi hôm nay, tạo 15:00, chọn, đọc lại | Ngày 1 chỉ tính bữa tối; tiền ăn bằng phương án |
| TC-02 | Tích hợp `ItinerarySelectionIT` | Cờ bật, tạo 15:00 hôm trước, chọn lúc 10:00 ngày đi | Ngày 1 đủ ba bữa |
| TC-03 | Tích hợp `ItineraryQueryIT` | Cờ bật, lịch không có job, `selected_at` là ngày 1 | Theo giờ đi, giờ về; trả `200` |
| TC-04 | Tích hợp `ItinerarySelectionIT` | Như TC-01, cờ tắt | Bằng kết quả cũ |
| TC-05 | Tích hợp `ItinerarySelectionIT` | Như TC-01, sau đó tạo lại lúc 18:30 và chưa chọn | Vẫn chỉ có bữa tối theo lần tạo 15:00, tiền ăn không đổi |
| TC-06 | Tích hợp `ItineraryQueryIT` | Job `created_at` 12:50, `started_at` 13:10 | Ngày 1 không có bữa trưa: khung bắt đầu 13:30, không phải 13:00 |
| TC-07 | Tích hợp `ItineraryQueryIT` | `finished_at` hơn `selected_at` 0,4 ms (cùng mili giây) | Vẫn tìm được job |
| TC-08 | Tích hợp `ItineraryQueryIT` | Đổi ngày đi của chuyến sau khi chọn | Vẫn so với ngày 1 đã lưu của lịch |
| TC-09 | Tích hợp `AssistantIT` | Lịch như TC-01; nhờ La Cà đổi quán ngày 1 mà không nêu bữa | Không hỏi lại bữa, vì ngày 1 chỉ có bữa tối |
| TC-10 | Tích hợp `ItineraryQueryIT` | Đọc 3 lịch một lần qua `SharedItineraryReader`, cờ bật | Một truy vấn `plan_job` |
| TC-11 | Tích hợp `ItineraryQueryIT` | Lịch như TC-01, xem trước chi phí khi không đổi gì | Bằng `costEstimate` của lịch |
| TC-12 | Tích hợp `AssistantIT` | Cờ bật, chuyến 3 ngày sắp tới, giờ đi 13:00, dời một nơi ngày 1 tới 9:00 | Có đề xuất, giờ mới 9:00 |
| TC-13 | Tích hợp `AssistantIT` | Như TC-12, cờ tắt | `no_valid_schedule`, lịch giữ nguyên |
| TC-14 | Tích hợp `AssistantIT` | Cờ bật, chuyến trong ngày, giờ đi 13:00, dời tới 9:00 | `no_valid_schedule` |
| TC-15 | Tích hợp `AssistantIT` | Cờ bật, chuyến 3 ngày đi hôm nay, giờ đi 18:00, bây giờ 10:07, dời tới 9:00 | `past_day` |
| TC-16 | Tích hợp `AssistantIT` | Cờ bật, chuyến 3 ngày, giờ về 15:00, dời một nơi ngày cuối để xong lúc 16:00 | `no_valid_schedule` |

Dự kiến không test cũ nào phải đổi, vì cờ mặc định tắt. Có test cũ đỏ thì dừng và hỏi (hard rule #3).

**Map TEST_PLAN:** SP-02

## 11. Giả định & Câu hỏi mở
- **Q1 — ✅ Lấy giờ tạo từ đâu?** Bình chốt 29/12/2026: từ `plan_job` (TASK-162 Q4, cách d).
- **Q2 — ⏳ tạm chọn, chờ Bình xác nhận; chưa hỏi Sang.** Khi bật cờ, La Cà xét giờ đi thế nào? (a) chỉ chặn với chuyến trong ngày, như luật mới của lịch; (b) giữ chặn mọi chuyến như nay. Tạm theo (a). Chọn (b) thì bỏ FR-T163-6, §6.3, AC-T163-8 → 10, TC-12 → 16. Điểm này không nằm trong 5 điểm đã xác nhận của CR-016.
- **A1 — `started_at` có thể sớm hơn giờ dùng khi tạo một chút.** `PlanJobRunner` ghi `started_at` rồi mới lấy giờ để tính phương án, thường cách nhau rất ngắn. Chỉ lệch khi hai lần đó nằm hai bên mốc 30 phút hoặc nửa đêm. Chấp nhận; muốn khớp tuyệt đối thì phải cho `PlanJobRunner` dùng chính `started_at`, là việc khác.
- **A2 — Lịch chép từ cộng đồng** đi đúng hôm nay vẫn có thể tính cả bữa đã qua. Trường hợp hẹp, chấp nhận.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/persistence/PlanJobRepository.java` — sửa (truy vấn theo lô)
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionService.java` — sửa (hàm tìm giờ tạo)
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/ReplyRunner.java` — sửa (hỏi bữa qua `ItineraryService`; `bounds` theo §6.3)
- `src/test/java/com/aitravelplanner/itinerary/api/ItinerarySelectionIT.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryQueryIT.java` — sửa
- `src/test/java/com/aitravelplanner/assistant/application/AssistantIT.java` — sửa
