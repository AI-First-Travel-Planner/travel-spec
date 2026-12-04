# TASK-019: Báo phương án không phù hợp
**Complexity**: S · **Nhóm việc**: Must còn lại · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-012 (file, đã xong) — `PlanJobController`, `PlanOptionService` · TASK-015 (data, đã xong) — bảng `plan_job`, `plan_option` · TASK-016 (file, đã xong) — `IdempotentExecution.runEntity` (status theo kết quả) · TASK-017 (data, đã xong) — xoá tài khoản theo FK cascade
**Parallel**: no — đã kiểm bằng task-collision.sh 03/12/2026: trùng TASK-017 (`ApiPaths.java`, `docs/db/MIGRATIONS.md`), đã ship; không còn task đang mở nào trùng file. `ErrorCode.java` cũng do nhiều task cũ sửa (ngoài nhóm việc).

> Viết 03/12/2026. Bản đầu của TASK-019 gộp cả báo phương án (FR-BE-34, Must) và tạo lại lịch trình (FR-BE-35, Could). Gộp hai việc vượt trần một phiếu (quá 8 giờ, quá 24 file), nên tách theo endpoint: phiếu này chỉ làm báo phương án. Tạo lại lịch trình sang TASK-023 (Bình chốt 03/12/2026): cần bộ xếp lịch giữ hoạt động cố định hoặc đã sửa tay, nên TASK-023 phụ thuộc API ghim và sửa tay hoạt động (F-GD1-28, 29), hiện chưa có. Cùng ngày Bình chốt: giữ bản chụp phương án (sửa `data-model.md`), tạm áp CQ-IT-01 và CQ-TR-05, và thứ tự trả `200`/`410` ở §6 (`itinerary-api.md` v0.4, CASC-E-011).

## 1. Mục đích & Phạm vi
Người dùng đang xem các phương án do AI tạo bấm "Báo phương án không phù hợp", có thể kèm một câu lý do. Máy chủ lưu báo cáo kèm chuyến đi và bản chụp phương án lúc báo, để đội dự án xem lại kể cả khi phương án chờ chọn đã bị bỏ. Báo cáo không làm đổi phương án hay lịch trình. Báo lại cùng phương án không tạo bản trùng.

**In-scope:**
- `POST /api/app/v1/planner/plan-jobs/{jobId}/options/{optionId}/report` (`itinerary-api.md` §2.5), có `Idempotency-Key`.
- Bảng `plan_option_report` và migration `V11`.
- Báo cáo bị xoá khi xoá tài khoản và khi xoá chuyến đi (tạm theo CQ-TR-05).

**Out-of-scope:**
- Tạo lại lịch trình `kind = regenerate` (FR-BE-35, F-GD1-30) — phiếu riêng.
- Màn đọc báo cáo cho đội dự án (DX-BE-03) — tạm đọc bằng truy vấn vận hành.
- Nút báo trên App (afp-app).
- Lọc nội dung lý do, gửi lý do cho AI (lý do không bao giờ gửi cho nhà cung cấp AI).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-40 (AC-F40.1 → F40.3) · FL-07, FL-34 | Must |
| BRD | BRULE-ATP-01 · FR-ATP-29 · TR-ATP-01 | |
| PRD hệ | FR-BE-34 (AC-BE-34.1 → 34.6) · R-BE-02 · AC-BE-19.5 (⏳ CQ-TR-05) | |
| ADR | ADR-E03 Decision 6 (báo cáo lưu ở máy chủ, đội dự án xem hằng tuần) · ADR-E09 §3 (báo cáo là dữ liệu chức năng, không phải analytics) | |
| Contract | `itinerary-api.md` v0.4 §2.5, §3.11, §4.1 · `account-api.md` §2.9 · `trip-api.md` §2.6 · `_conventions.md` §5 (Idempotency-Key) | v0.4 làm rõ thứ tự `200`/`410` ở §2.5 (CASC-E-011), không đổi shape |
| Data model | `data-model.md` §4.2 `plan_option_report` | Sửa cùng phiếu, xem §5b |
| Design (consumer) | `afp-design/app/pages/` màn so sánh phương án | Không đổi màn |
| TEST_PLAN | (b) Integration "Module + lưu trữ" · gần SP-01 (đi sau bước nhận phương án) | |
| Chain | none | Tạo lại lịch trình ở TASK-023 (phụ thuộc F-GD1-28, 29), không phụ thuộc phiếu này |

## 3. Yêu cầu chức năng
- **FR-T019-1 — Báo lần đầu.** Người gọi sở hữu chuyến đi của job, job `succeeded`, phương án còn trên máy chủ ⇒ lưu một báo cáo gồm tài khoản, chuyến đi, job, `optionId`, bản chụp phương án (đúng `PlanOption` §3.2 mà `GET …/options` đang trả), lý do và thời điểm; trả `201 { reportId, tripId, optionId, createdAt }`.
- **FR-T019-2 — Không trùng.** Đã có báo cáo của cùng tài khoản cho cùng `optionId` ⇒ `200` với đúng báo cáo cũ (`reportId`, `createdAt` cũ), không ghi đè lý do, không tạo dòng mới. Áp dụng cả khi phương án đó đã bị bỏ sau lần báo đầu, và khi hai request cùng lúc với hai key khác nhau.
- **FR-T019-3 — Lý do.** `reason` tuỳ chọn; thiếu, `null`, rỗng hoặc chỉ có khoảng trắng ⇒ lưu `null`. Dài quá 1.000 ký tự (đếm theo code point, sau khi cắt khoảng trắng hai đầu) ⇒ `422 PLANNER_REPORT_INVALID` với fieldError `PLANNER_REPORT_REASON_TOO_LONG` tại `reason`. `reason` không phải chuỗi ⇒ cùng `422`, fieldError `PLANNER_REPORT_INVALID` tại `reason`.
- **FR-T019-4 — Không đổi gì khác.** Báo không xoá, không sửa phương án chờ chọn, job hay lịch trình (AC-F40.2): sau khi báo, `GET …/options` trả y như trước.
- **FR-T019-5 — Quyền và trạng thái.** `jobId` hoặc `optionId` hỏng, job không có, job thuộc chuyến đi của người khác, job chưa `succeeded` hoặc `failed`, `optionId` không thuộc job ⇒ `404 PLANNER_OPTION_NOT_FOUND`. Job `cancelled`, hoặc `succeeded` nhưng không còn phương án nào (đã chọn, đã tạo job mới, đã sửa chuyến đi) ⇒ `410 PLANNER_OPTIONS_DISCARDED`.
- **FR-T019-6 — Xoá theo chủ.** Xoá tài khoản ⇒ mọi báo cáo của tài khoản mất cùng giao dịch xoá (AC-BE-34.5). Xoá chuyến đi ⇒ báo cáo của chuyến đi mất (⏳ CQ-TR-05, tạm xoá).

## 4. Giao diện & Trạng thái
Phiếu chỉ có Backend; màn do afp-app dựng theo `afp-design/app/pages/plan-report.md` (bottom sheet mở từ nút trên `plan-compare`). Máy chủ phục vụ bốn trạng thái của sheet như sau:

| Trạng thái (design) | Phía máy chủ |
|---|---|
| Đang tải | Một request, một giao dịch; không có job nền |
| Rỗng (không lý do) | Body `{}` hoặc `reason` rỗng ⇒ `201`, lưu `reason = null` |
| Lỗi | `422` (lý do quá dài, hiện dưới ô) · `404`/`410` (mở lại chuyến đi) · `5xx` ⇒ App hiện "Chưa gửi được báo cáo" và cho thử lại cùng `Idempotency-Key` |
| Mất mạng | App không lưu để gửi sau (MASTER P6); gửi lại cùng key không tạo bản trùng |

`201` và `200` App xử lý như nhau: đóng sheet, snackbar cảm ơn, nút thành "Đã báo".

## 5. Giao diện tích hợp & Dữ liệu
`POST /api/app/v1/planner/plan-jobs/{jobId}/options/{optionId}/report` — module `planner`, hằng `ApiPaths.PLANNER_PLAN_JOB_OPTION_REPORT`.

**REQUEST** (trích `itinerary-api.md` v0.4 §2.5):

| Field | Vị trí | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `Authorization` | header | `Bearer <token>` | required | tài khoản ATP |
| `Idempotency-Key` | header | string | required | `_conventions.md` §5 |
| `jobId` | path | UUIDv7 | required | |
| `optionId` | path | UUIDv7 | required | |
| `reason` | body | string \| null | optional | ⏳ ≤ 1.000 ký tự (CQ-IT-01) |

Body rỗng `{}` hợp lệ. Field lạ bị bỏ qua (như `POST plan-jobs`).

**RESPONSE** `201` (báo lần đầu) · `200` (đã báo trước đó), envelope `{ success: true, data }`:

| Field | Kiểu | Null |
|---|---|---|
| `reportId` | UUIDv7 | — |
| `tripId` | UUIDv7 | — |
| `optionId` | UUIDv7 | — |
| `createdAt` | ISO 8601 UTC | — |

```json
{ "success": true, "data": {
  "reportId": "01900000-0000-7000-8000-0000000d0001",
  "tripId": "01900000-0000-7000-8000-0000000b0001",
  "optionId": "01900000-0000-7000-8000-0000000f0001",
  "createdAt": "2026-12-03T08:00:00Z"
} }
```

Không trả lại `reason` hay bản chụp (contract không có).

## 5b. Data model & Migration
- **Module sở hữu:** `planner`. Đọc chuyến đi qua `TripService` (kiểm chủ sở hữu), không đọc bảng `trip`.
- **Bảng mới `plan_option_report`** (V11):

| Cột | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | uuid PK | — | UUIDv7 = `reportId` |
| `account_id` | uuid | — | `REFERENCES account(id) ON DELETE CASCADE` |
| `trip_id` | uuid | — | `REFERENCES trip(id) ON DELETE CASCADE` (⏳ CQ-TR-05) |
| `job_id` | uuid | — | không FK — giữ để đội dự án biết job; job bị xoá cùng chuyến đi thì báo cáo cũng đã xoá theo `trip_id` |
| `option_id` | uuid | — | **không FK**: `plan_option` bị xoá khi chọn hoặc tạo job mới, báo cáo phải còn |
| `option_snapshot` | jsonb | — | `PlanOption` §3.2 đầy đủ lúc báo |
| `reason` | varchar(1000) | ✔ | |
| `created_at` | timestamptz | — | |

  `UNIQUE (account_id, option_id)` tên `uq_plan_option_report_account_option` — chống trùng ở CSDL (AC-F40.3). Index `ix_plan_option_report_created (created_at)` cho truy vấn xem hằng tuần.
- **Diff với schema thật:** chưa có bảng nào cho báo cáo; không đổi bảng cũ.
- **Sửa `data-model.md` §4.2 cùng PR spec này:** bản cũ ghi `option_id → plan_option ON DELETE CASCADE` và thiếu `trip_id`, bản chụp. Bản cũ trái `itinerary-api.md` §2.5 (lưu kèm chuyến đi và bản chụp để xem lại sau khi phương án bị bỏ): FK cascade sẽ xoá báo cáo ngay khi người dùng chọn phương án.
- **Migration:** `src/main/resources/db/migration/V11__plan_option_report.sql`, forward-only, chạy bằng Flyway khi khởi động (`05-commands.md`). Không seed.

## 6. Quy tắc nghiệp vụ & Biên
- **Thứ tự kiểm:** body (422) → tìm báo cáo có sẵn theo (tài khoản, `optionId`) và đúng `jobId` ⇒ `200` → job và quyền (404) → trạng thái job, phương án còn hay không (404/410) → ghi ⇒ `201`. Báo cáo có sẵn trả `200` trước khi kiểm phương án còn hay không, để báo lại sau khi phương án đã bị bỏ vẫn đúng AC-F40.3.
- **Báo cáo có sẵn nhưng khác `jobId` trên path** ⇒ `404 PLANNER_OPTION_NOT_FOUND` (path sai, không lộ báo cáo).
- **Ghi không làm hỏng giao dịch:** ghi bằng `INSERT … ON CONFLICT (account_id, option_id) DO NOTHING` rồi đọc lại dòng theo (tài khoản, `optionId`). Không bắt `DataIntegrityViolationException`, vì ở Postgres lỗi unique làm hỏng cả giao dịch đang giữ `Idempotency-Key` (bài học BUG-003, TASK-015). Đọc lại thấy `id` khác id vừa sinh ⇒ request kia thắng ⇒ `200`.
- **Idempotency:** `IdempotentExecution.runEntity` — ghi báo cáo và chốt `Idempotency-Key` trong cùng một giao dịch. Cùng key, cùng body ⇒ phát lại đúng response cũ (kể cả `201`). Hai lớp chống trùng: theo key (`_conventions.md` §5) và theo cặp (tài khoản, `optionId`) ở CSDL.
- **Đọc phương án và ghi báo cáo cùng giao dịch:** nếu cùng lúc người dùng chọn phương án (TASK-016 xoá `plan_option`), báo cáo hoặc ghi được với bản chụp đầy đủ, hoặc thấy phương án đã bỏ ⇒ `410`. Không khoá dòng chuyến đi — báo cáo không đổi trạng thái nào mà chọn phương án dựa vào.
- **Chết giữa chừng:** một giao dịch duy nhất; máy chủ chết trước commit ⇒ không có báo cáo, không có key ⇒ App gửi lại cùng key được xử lý như lần đầu.
- **Bản chụp:** lấy từ `plan_option.snapshot` cộng các cột (`id`, `jobId`, `rank`, `kind`, `createdAt`), dùng chung hàm dựng `PlanOption` của `PlanOptionService` — không tính lại chi phí, cảnh báo.
- **Quyền riêng tư:** `reason` không vào log, không gửi AI (`itinerary-api.md` §3.11). Log chỉ ghi `reportId`, `optionId`.
- **Không giới hạn số lần báo** khác phương án (không có rate limit trong contract, OQ-16 chưa quyết).

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | UX (App) |
|---|---|---|---|---|
| `PLANNER_REPORT_INVALID` (fieldError `PLANNER_REPORT_REASON_TOO_LONG` tại `reason`) | 422 | Nội dung báo chưa hợp lệ. · field: Lý do quá dài. | Invalid report. · field: Reason is too long. | Hiện lỗi dưới ô lý do |
| `PLANNER_OPTION_NOT_FOUND` | 404 | Không tìm thấy phương án. | Option not found. | Tải lại chuyến đi |
| `PLANNER_OPTIONS_DISCARDED` | 410 | Các phương án này không còn. Vui lòng mở lại chuyến đi. | These options are no longer available. Please reopen the trip. | Mở lại chuyến đi |
| `COMMON_IDEMPOTENCY_KEY_REQUIRED` | 400 | (đã có) | (đã có) | — |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | (đã có) | (đã có) | Thử lại sau |
| `COMMON_IDEMPOTENCY_KEY_MISMATCH` | 422 | (đã có) | (đã có) | — |

Thêm vào `ErrorCode`: `PLANNER_REPORT_INVALID`, `PLANNER_REPORT_REASON_TOO_LONG` (chữ trích `itinerary-api.md` §4.1). Hai mã còn lại đã có.

## 8. NFR liên quan
- NFR-GD1-03 (chỉ đụng dữ liệu của chính mình): tài nguyên người khác ⇒ `404`, không lộ có tồn tại (R-03).
- NFR-GD1-06 (gửi lại không tạo bản trùng): theo `Idempotency-Key` và `UNIQUE (account_id, option_id)`.
- NFR-GD1-02, NFR-GD1-05 (xoá tài khoản xoá kèm dữ liệu, ngay): báo cáo xoá cùng giao dịch xoá tài khoản.
- NFR-GD1-01 (dữ liệu cá nhân): lý do không vào log, không ra khỏi máy chủ.

## 9. Acceptance Criteria (EARS)
- **AC-T019-1** — WHEN người dùng báo một phương án còn chờ chọn của chuyến đi mình THE SYSTEM SHALL trả `201` và lưu báo cáo kèm `tripId`, `jobId`, bản chụp phương án và lý do (AC-BE-34.1).
- **AC-T019-2** — WHEN đã báo THE SYSTEM SHALL giữ nguyên phương án chờ chọn, job và lịch trình; `GET …/options` trả như trước (AC-BE-34.2).
- **AC-T019-3** — WHEN báo lại cùng `optionId` với key khác, kể cả sau khi phương án đã bị bỏ, THE SYSTEM SHALL trả `200` cùng `reportId` và `createdAt` cũ, không thêm dòng (AC-BE-34.3).
- **AC-T019-4** — WHEN hai request báo cùng phương án tới cùng lúc với hai key khác nhau THE SYSTEM SHALL tạo đúng một báo cáo; một request nhận `201`, request kia `200` cùng `reportId`.
- **AC-T019-5** — WHEN `reason` dài hơn 1.000 ký tự THE SYSTEM SHALL trả `422 PLANNER_REPORT_INVALID` với fieldError `PLANNER_REPORT_REASON_TOO_LONG` và không lưu gì (AC-BE-34.4).
- **AC-T019-6** — WHEN phương án đã bị bỏ và chưa có báo cáo THE SYSTEM SHALL trả `410 PLANNER_OPTIONS_DISCARDED`; WHEN `optionId` hoặc job không thuộc người gọi THE SYSTEM SHALL trả `404 PLANNER_OPTION_NOT_FOUND` (AC-BE-34.6).
- **AC-T019-7** — WHEN xoá tài khoản THE SYSTEM SHALL xoá mọi báo cáo của tài khoản; WHEN xoá chuyến đi THE SYSTEM SHALL xoá báo cáo của chuyến đi (AC-BE-34.5, ⏳ CQ-TR-05).
- **AC-T019-8** — WHEN gửi lại cùng `Idempotency-Key` và cùng body THE SYSTEM SHALL phát lại response cũ, không ghi thêm.

## 10. Test Cases
`src/test/java/com/aitravelplanner/planner/api/ReportPlanOptionIT.java` (Testcontainers PostGIS, AI mock, dựng job `succeeded` bằng `PlanJobTestSupport`):

| # | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-1 | Báo phương án rank 1, có lý do | `201`, `data` đủ 4 field; dòng `plan_option_report` có `trip_id`, `job_id`, `option_snapshot.id = optionId`, `reason` đúng | T019-1 |
| TC-2 | Báo xong gọi `GET …/options` | Cùng số phương án, cùng nội dung như trước khi báo; lịch trình (nếu có) không đổi | T019-2 |
| TC-3 | Báo lại cùng `optionId`, key khác, lý do khác | `200`, cùng `reportId`, `createdAt`; `reason` vẫn là lý do đầu; 1 dòng | T019-3 |
| TC-4 | Báo, rồi chọn phương án (TASK-016), rồi báo lại key khác | `200` cùng `reportId`; bản chụp vẫn còn | T019-3 |
| TC-5 | Chọn phương án rồi mới báo lần đầu | `410 PLANNER_OPTIONS_DISCARDED`, không có dòng | T019-6 |
| TC-6 | Hai request cùng lúc, hai key | Đúng 1 dòng; một `201`, một `200` cùng `reportId` | T019-4 |
| TC-7 | `reason` 1.001 ký tự · đúng 1.000 ký tự · `"   "` · body `{}` · `reason: 5` | `422` + fieldError `PLANNER_REPORT_REASON_TOO_LONG` · `201` · `201` với `reason = null` · `201` · `422` fieldError `PLANNER_REPORT_INVALID` | T019-5 |
| TC-8 | Job của tài khoản khác · `optionId` của job khác · `jobId` không phải UUID · job `running` | `404 PLANNER_OPTION_NOT_FOUND` | T019-6 |
| TC-9 | Job `cancelled` | `410 PLANNER_OPTIONS_DISCARDED` | T019-6 |
| TC-10 | Cùng key, cùng body gửi hai lần · thiếu key | Lần 2 phát lại `201` cũ, 1 dòng · `400 COMMON_IDEMPOTENCY_KEY_REQUIRED` | T019-8 |

Sửa test có sẵn:
- `DeleteAccountIT` — thêm: có báo cáo ⇒ xoá tài khoản ⇒ không còn dòng `plan_option_report` của tài khoản (T019-7, SP-03).
- `DeleteTripIT` — thêm: có báo cáo ⇒ xoá chuyến đi ⇒ báo cáo của chuyến đi mất (T019-7).

Không có eval AI: phiếu không gọi AI (rule 07 không áp).

## 11. Giả định & Câu hỏi mở
- 🟡 CQ-IT-01 — Bình chốt tạm áp 1.000 ký tự (03/12/2026), cột `varchar(1000)`. Đổi giới hạn sau ⇒ migration nới cột.
- 🟡 CQ-TR-05 — Bình chốt tạm áp: xoá chuyến đi xoá báo cáo (03/12/2026); câu hỏi vẫn chờ chủ dự án. Chủ dự án chọn giữ ⇒ đổi FK `trip_id` thành `ON DELETE SET NULL` bằng migration mới.
- 🟡 Job chưa `succeeded` hoặc `failed` ⇒ `404 PLANNER_OPTION_NOT_FOUND`, vì contract §2.5 không liệt kê `409 PLANNER_JOB_NOT_COMPLETED` cho endpoint này và job như vậy không có phương án nào.
- ✅ Báo lại sau khi phương án bị bỏ ⇒ `200` kèm báo cáo cũ; báo lần đầu khi đã bị bỏ ⇒ `410` (Bình chốt 03/12/2026; ghi vào `itinerary-api.md` v0.4 §2.5, PRD AC-BE-34.3, 34.6).
- 🟡 Không có rate limit riêng (OQ-16 chưa quyết).
- 🟡 Nút "Đã báo" sau khi mở lại chuyến đi hoặc trên thiết bị khác: `PlanOption` (§3.2) không có field cho biết người gọi đã báo, nên App chỉ nhớ trạng thái tại chỗ; bấm lại thì máy chủ trả `200` và App hiện như gửi thành công, đúng `plan-report.md` ("Gửi lại cùng phương án … app hiện như đã gửi thành công"). Muốn hiện "Đã báo" ngay khi mở lại ⇒ thêm field vào contract (additive, `CASC-E`), ngoài phiếu này.
- DX-BE-03 — chưa có màn đọc báo cáo; đội dự án đọc bằng truy vấn SQL trên staging.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V11__plan_option_report.sql` — tạo mới
- `src/main/java/com/aitravelplanner/planner/api/PlanJobController.java` — sửa
- `src/main/java/com/aitravelplanner/planner/api/dto/OptionReportRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/api/dto/OptionReportResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/OptionReportService.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionService.java` — sửa
- `src/main/java/com/aitravelplanner/planner/persistence/PlanOptionReportEntity.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/persistence/PlanOptionReportRepository.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/test/java/com/aitravelplanner/planner/api/ReportPlanOptionIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/api/DeleteAccountIT.java` — sửa
- `src/test/java/com/aitravelplanner/trip/api/DeleteTripIT.java` — sửa
- `docs/db/MIGRATIONS.md` — sửa
- `docs/progress/journal/2026-12-03-task-019-option-report.md` — tạo mới
