---
version: v0.22
status: signed
provider: afp-backend
consumers: [afp-app]
---
# itinerary-api.md

> Contract L3a cho tạo phương án bằng AI (job chạy lâu), so sánh, báo phương án không phù hợp, chọn phương án, xem và sửa lịch trình, hoạt động cố định, chi phí ước tính.
> Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1 (§6 thao tác chạy lâu). Mã lỗi, enum, `fieldErrors` dùng chung: [`account-api.md`](./account-api.md) §3.3, §3.4, §4.1. Kiểu `Place`: [`place-api.md`](./place-api.md) §3. Bản đồ, tuyến: [`route-api.md`](./route-api.md).
> **Contract này có gọi nhà cung cấp AI** (INT-01) — dữ liệu gửi đi ở §3.11 (phục vụ khai Data safety, `_conventions.md` §8).

## 1. Phạm vi

| Feature | Tên | Phủ trong contract này |
|---|---|---|
| F-GD1-14 | Sinh phương án | Job tạo phương án: tạo, trạng thái + giai đoạn, kết quả 0–3 phương án · AC-F14.1 → F14.10 |
| F-GD1-15 | Ba nhịp đi và thứ tự phương án | `PlanOption.pace`, `PlanOption.rank`, `costEstimate.overBudgetVnd` · AC-F15.6 → F15.11 (tính ở Backend) |
| F-GD1-16 | So sánh và chọn | Danh sách phương án, chọn phương án · AC-F16.1 → F16.5 |
| F-GD1-17 | Phương án thay thế | `kind = alternative` + `violations` · AC-F17.1 → F17.4 |
| F-GD1-18 | Giờ mở cửa | Cảnh báo `opening_hours_unknown`, `outside_opening_hours` · AC-F18.1 → F18.4 |
| F-GD1-19 | Thời lượng, gợi ý chưa xếp giờ | `unscheduledSuggestions`, bỏ một dòng ở §2.12 · AC-F19.1 → F19.4 |
| F-GD1-20 | Phương tiện và chặng | `Leg` · AC-F20.1 → F20.4 |
| F-GD1-21, 22, 23 | Gợi ý tham quan, lưu trú, ăn uống | `activities`, `lodgingOptions`, `diningOptions` · AC-F21.x, F22.x, F23.x |
| F-GD1-24 | Ước tính chi phí | `CostEstimate` · AC-F24.1 → F24.9 |
| F-GD1-26 | Lưu và mở lại lịch trình | Chọn ⇒ lưu; xem lịch trình · AC-F26.1 → F26.5 |
| F-GD1-28 | Chỉnh sửa thủ công | Lưu danh sách hoạt động, cảnh báo giờ, chặn giờ ngược; thêm một nơi (§2.11) · AC-F28.1 → F28.13 |
| F-GD1-29 | Hoạt động cố định | Bật/tắt `isPinned` · AC-F29.1 → F29.3 |
| F-GD1-30 | Tạo lại lịch trình | Job `kind = regenerate`, giữ hoạt động cố định/sửa tay · AC-F30.1 → F30.7 |
| F-GD1-40 | Báo phương án không phù hợp | `POST …/report` · AC-F40.1 → F40.3 |
| FL-37, FL-19 (một phần) | Sắp lại điểm dừng, gần hơn (CR-010) | Xem trước sắp lại cho bớt thời gian đi đường, áp dụng qua §2.8 · FR-ATP-42, 32 |

F-GD1-12, 13 (phân tích yêu cầu, dữ liệu thiếu) chạy bên trong job — quy tắc giá trị hiệu lực ở `trip-api.md` §3.3. Lời nhắc số người (AC-F13.1) là màn App: bấm tạo lịch trình ⇒ App hỏi số người (có nút bỏ qua) ⇒ nhập thì `PATCH /trip/trips/{id}` trước, rồi mới tạo job.

### 1.1 Vòng đời (PRD-GD1 §9 + job)

```mermaid
stateDiagram-v2
    [*] --> queued: POST plan-jobs (202)
    queued --> running
    running --> succeeded: ≥ 1 phương án
    running --> failed: AI lỗi · hết giờ · 0 phương án
    queued --> cancelled: sửa ngày/điểm đến/ngân sách/số người · xoá chuyến đi
    running --> cancelled
    succeeded --> [*]: chọn phương án (lưu lịch trình) · tạo job mới · sửa chuyến đi · xoá chuyến đi ⇒ phương án chờ chọn bị bỏ
```

- **Mỗi chuyến đi tối đa 1 job đang chạy** (`queued` hoặc `running`) — R-04, AC-F14.6.
- Phương án của job `succeeded` là **phương án chờ chọn**: giữ trên máy chủ tới khi người dùng chọn, tạo lại hoặc xoá chuyến đi (AC-F16.5). Không có hạn tự xoá.
- Job lỗi hoặc huỷ: lịch trình đã lưu của chuyến đi (nếu có) **giữ nguyên** (AC-F14.4, F30.3).

## 2. Endpoint

Mọi endpoint cần `Authorization: Bearer`. Không phải thành viên của chuyến ⇒ `404` (R-03).

**Chuyến có nhiều người (từ v0.22, CR-027):** xem lịch trình, phương án, trạng thái lượt tạo: mọi thành viên. Sửa lịch trình: Trưởng nhóm, Người sửa; Người xem nhận `403 TRIP_NOT_EDITOR`. Tạo, báo, chọn phương án: chỉ Trưởng nhóm, người khác nhận `403 TRIP_NOT_OWNER`. Hai người cùng sửa: người lưu sau nhận `409 ITINERARY_VERSION_CONFLICT` như khi sửa từ hai thiết bị. Vai trò và mã lỗi ở [`collab-api.md`](./collab-api.md) §1.2, §4.

### 2.1 `POST /api/app/v1/planner/trips/{tripId}/plan-jobs` — tạo phương án (hoặc tạo lại)

- **Phủ:** F-GD1-14 (AC-F14.1, F14.4, F14.6, F14.8) · F-GD1-30 (AC-F30.1 → F30.4) · F-GD1-33 (AC-F33.5) · FR-ATP-20, 33 · BRULE-ATP-01, 10, 15 · R-04 · NFR-ATP-11.
- **Header:** `Idempotency-Key` bắt buộc.
- **Request body:** `{}` — mọi đầu vào lấy từ chuyến đi đã lưu và hồ sơ du lịch (F-GD1-12).
- **Response `202`:** `PlanJob` (§3.1), `status = queued`.

```json
{ "success": true, "data": {
  "id": "01900000-0000-7000-8000-0000000c0001",
  "tripId": "01900000-0000-7000-8000-0000000b0001",
  "kind": "initial", "status": "queued", "stage": null,
  "optionCount": null, "failure": null, "cancelReason": null,
  "createdAt": "2026-10-26T07:05:00Z", "startedAt": null, "finishedAt": null
} }
```

- **Quy tắc:**
  - `kind = regenerate` khi chuyến đi đã có lịch trình: hoạt động **cố định** hoặc **đã sửa tay** giữ nguyên ngày, giờ, địa điểm; chỉ phần còn lại được tạo lại (AC-F29.1, F30.1, BRULE-ATP-12, 15). Lịch trình hiện có chỉ bị thay khi người dùng chọn phương án mới (AC-F30.2). Chuyến đi đang lệch thông tin ⇒ phương án mới theo thông tin chuyến đi hiện tại, kể cả thứ tự điểm đến mới (AC-F33.5).
  - Tạo job mới khi còn phương án chờ chọn của job trước ⇒ phương án cũ bị bỏ (AC-F16.5).
  - **Nơi tự thêm** (§2.11, từ v0.20) lấy điểm đến của ngày đang chứa nó. Cùng ngày còn nơi có sẵn được giữ lại thì theo điểm đến của nơi có sẵn. Điểm đến của ngày đó đã bỏ khỏi chuyến, hoặc giữ nó thì không chia được ngày, thì nơi tự thêm không ràng buộc điểm đến của ngày. Nơi tự thêm không bao giờ là lý do báo `PLANNER_NO_OPTION` vì sai điểm đến (AC-F30.6).
  - Phương án chỉ chứa địa điểm có trong dữ liệu điểm đến của chuyến đi (R-01, AC-F14.5), trừ nơi tự thêm người dùng đã giữ; tính hợp lệ do bộ kiểm tất định của Backend quyết (R-06).
- **Lỗi:** `404 TRIP_NOT_FOUND` · `409 PLANNER_JOB_ALREADY_RUNNING` (`details.activeJobId` — App chuyển sang theo dõi job đó, không gửi lại) · `429 COMMON_RATE_LIMITED` (giới hạn số lần tạo phương án mỗi người: **Chờ quyết OQ-16**) · `400 COMMON_IDEMPOTENCY_KEY_REQUIRED` · `409 COMMON_IDEMPOTENCY_IN_PROGRESS`.
- **Idempotency:** cùng key ⇒ cùng job, không sinh lượt mới, không gọi AI lần hai (AC-F14.6).

### 2.2 `GET /api/app/v1/planner/plan-jobs/{jobId}` — trạng thái và giai đoạn tiến trình

- **Phủ:** F-GD1-14 (AC-F14.4, F14.8) · NFR-ATP-11 · `_conventions.md` §6.
- **Response `200`:** `PlanJob` (§3.1).

```json
{ "success": true, "data": {
  "id": "01900000-0000-7000-8000-0000000c0001",
  "tripId": "01900000-0000-7000-8000-0000000b0001",
  "kind": "initial", "status": "running", "stage": "generating_candidates",
  "optionCount": null, "failure": null, "cancelReason": null,
  "createdAt": "2026-10-26T07:05:00Z", "startedAt": "2026-10-26T07:05:01Z", "finishedAt": null
} }
```

Ví dụ thất bại (AI lỗi — AC-F14.4):

```json
{ "success": true, "data": {
  "id": "01900000-0000-7000-8000-0000000c0003", "tripId": "01900000-0000-7000-8000-0000000b0001",
  "kind": "initial", "status": "failed", "stage": null, "optionCount": null,
  "failure": { "code": "PLANNER_AI_UNAVAILABLE", "messageVi": "Chưa tạo được lịch trình do dịch vụ AI đang lỗi. Lịch trình đã lưu (nếu có) được giữ nguyên.", "messageEn": "Could not generate itineraries: AI service error. Your saved itinerary is unchanged." },
  "cancelReason": null,
  "createdAt": "2026-10-26T07:05:00Z", "startedAt": "2026-10-26T07:05:01Z", "finishedAt": "2026-10-26T07:05:40Z"
} }
```

- **Cách hỏi trạng thái:** App hỏi ⏳ mỗi 2 giây tới khi `status` ∈ `succeeded` · `failed` · `cancelled`. Đóng rồi mở lại chuyến đi: lấy `jobId` từ `Trip.planning` (`trip-api.md` §3.4), không gửi lại yêu cầu (AC-F14.8). Backend bảo đảm job kết thúc trong ngưỡng dừng chờ — ⏳ đang áp tạm 55 giây toàn job, mỗi lần gọi AI tối đa 25 giây, thử lại 1 lần khi AI lỗi máy chủ, lỗi mạng hoặc quá giờ (OQ-22 còn mở); quá ngưỡng ⇒ `failed` với `PLANNER_TIMEOUT`. Đẩy thông báo không có ở GĐ1.
- **Lỗi:** `404 PLANNER_JOB_NOT_FOUND`.

### 2.3 ~~`POST /api/app/v1/planner/plan-jobs/{jobId}/cancel`~~ — đã gỡ (v0.10)

- DX-03 chốt 18/12/2026: GĐ1 **không** cho người dùng huỷ lượt tạo đang chạy. Lý do: job tự kết thúc trong ngưỡng dừng chờ (§2.2), App không khoá màn chờ (AC-F14.8), lời gọi AI đang chạy không dừng được nên huỷ không bớt chi phí. Lượt tạo chỉ bị huỷ khi sửa hoặc xoá chuyến đi (lifecycle §9), Backend tự làm, `cancelReason = trip_changed`.
- Giữ số mục để các tham chiếu §2.4 trở đi không đổi.

### 2.4 `GET /api/app/v1/planner/plan-jobs/{jobId}/options` — các phương án chờ chọn

- **Phủ:** F-GD1-14 (AC-F14.1, F14.2, F14.7, F14.9) · F-GD1-15 · F-GD1-16 (AC-F16.1 → F16.3) · F-GD1-17 · F-GD1-18 → 24 · SR-ATP-20.
- **Query:** `limit` (1–3, mặc định 3), `offset` (0–2). Tối đa 3 phương án nên App lấy một trang.
- **Response `200`:** danh sách `PlanOption` (§3.2) theo `rank` tăng dần + `pagination`. Có ít hơn 3 phương án hợp lệ thì chỉ trả số thực có, không có phương án giả (AC-F14.1). Không có phương án hợp lệ ⇒ đúng 1 phương án `kind = alternative` (AC-F17.1); có ≥ 1 phương án hợp lệ ⇒ không có phương án thay thế (AC-F17.4).
- Ví dụ (rút gọn còn 1 ngày, 1 phương án; `Place` đủ field theo `place-api.md` §3.1):

```jsonc
{ "success": true, "data": [ {
  "id": "01900000-0000-7000-8000-0000000f0001",
  "jobId": "01900000-0000-7000-8000-0000000c0001",
  "rank": 1, "pace": "packed", "kind": "valid", "violations": [],
  "calendarDays": 3, "timezone": "Asia/Ho_Chi_Minh",
  "days": [ {
    "date": "2026-12-01", "dayIndex": 1,
    "destinationId": "01900000-0000-7000-8000-000000000002",
    "isIntercityTravelDay": false,
    "activities": [
      { "id": "01900000-0000-7000-8000-0000000a1001", "date": "2026-12-01",
        "startTime": "08:30", "endTime": "10:30",
        "place": { "id": "01900000-0000-7000-8000-0000000e0201", "type": "attraction", "name": "Bán đảo Sơn Trà" /* … */ },
        "isPinned": false, "isManuallyEdited": false, "warnings": [] },
      { "id": "01900000-0000-7000-8000-0000000a1002", "date": "2026-12-01",
        "startTime": "11:00", "endTime": "12:00",
        "place": { "id": "01900000-0000-7000-8000-0000000e0202", "type": "attraction", "name": "Bảo tàng Điêu khắc Chăm" /* openingHours.status = unknown */ },
        "isPinned": false, "isManuallyEdited": false,
        "warnings": [ { "type": "opening_hours_unknown", "relatedActivityId": null } ] }
    ],
    "legs": [
      { "id": "01900000-0000-7000-8000-0000000a2001", "scope": "intracity",
        "fromActivityId": "01900000-0000-7000-8000-0000000a1001", "toActivityId": "01900000-0000-7000-8000-0000000a1002",
        "fromDestinationId": "01900000-0000-7000-8000-000000000002", "toDestinationId": "01900000-0000-7000-8000-000000000002",
        "transportMode": "taxi_ride_hailing",
        "duration": { "minutes": 25, "status": "known" },
        "distance": { "meters": 11800, "status": "known" },
        "cost": { "amountVnd": 150000, "status": "known" },
        "source": { "name": "Dịch vụ tuyến đường", "isEstimate": true, "updatedAt": null },
        "routeStatus": "available" }
    ],
    "diningOptions": [
      { "meal": "lunch", "rank": 1, "isSelected": true, "isUsedForCost": true,  "place": { "id": "01900000-0000-7000-8000-0000000e0209", "type": "dining", "name": "Quán A" /* price.amountVnd = 80000, unit per_person */ } },
      { "meal": "dinner", "rank": 1, "isSelected": true, "isUsedForCost": true, "place": { "id": "01900000-0000-7000-8000-0000000e0210", "type": "dining", "name": "Quán B" /* price.status = unknown */ } }
    ]
  } ],
  "unscheduledSuggestions": [
    { "place": { "id": "01900000-0000-7000-8000-0000000e0203", "type": "attraction", "name": "Chợ Hàn" /* visitDuration.status = unknown */ },
      "reason": "visit_duration_unknown", "date": null }
  ],
  "lodgingOptions": [
    { "destinationId": "01900000-0000-7000-8000-000000000002",
      "choices": [
        { "rank": 1, "isUsedForCost": true, "place": { "id": "01900000-0000-7000-8000-0000000e0207", "type": "lodging", "name": "Khách sạn C" /* price 600000 per_room_night */ },
          "distance": { "meters": null, "status": "unknown" } }
      ] }
  ],
  "costEstimate": { /* xem ví dụ §3.8 */ },
  "createdAt": "2026-10-26T07:05:30Z"
} ], "pagination": { "limit": 3, "offset": 0, "total": 1 } }
```

- **Lỗi:** `404 PLANNER_JOB_NOT_FOUND` · `409 PLANNER_JOB_NOT_COMPLETED` (job chưa `succeeded`) · `410 PLANNER_OPTIONS_DISCARDED` (đã chọn phương án, đã tạo job mới hoặc đã sửa chuyến đi — App mở lịch trình hoặc chuyến đi).

### 2.5 `POST /api/app/v1/planner/plan-jobs/{jobId}/options/{optionId}/report` — báo phương án không phù hợp

- **Phủ:** F-GD1-40 (AC-F40.1 → F40.3) · BRULE-ATP-01 · TR-ATP-01.
- **Header:** `Idempotency-Key` bắt buộc.
- **Request body:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `reason` | string \| null | — | Lý do tuỳ chọn (PRD-GD1 §7.10). ⏳ ≤ 1.000 ký tự (CQ-IT-01) |

```json
{ "reason": "Ngày 2 lịch quá dày, có chỗ đã đóng cửa." }
```

- **Response `201`** (báo lần đầu) hoặc **`200`** (đã báo phương án này — không tạo bản trùng, AC-F40.3): `{ "reportId": UUIDv7, "tripId": UUIDv7, "optionId": UUIDv7, "createdAt": ISO UTC }`.
- **Quy tắc:** Backend lưu báo cáo kèm chuyến đi và **bản chụp phương án** tại thời điểm báo (để đội dự án xem lại sau khi phương án chờ chọn bị bỏ — AC-F40.1). Báo không làm đổi phương án hay lịch trình (AC-F40.2). `reason` không gửi cho nhà cung cấp AI. Báo cáo bị xoá khi xoá tài khoản (`account-api.md` §2.9).
- **Lỗi:** `404 PLANNER_OPTION_NOT_FOUND` · `410 PLANNER_OPTIONS_DISCARDED` · `422 PLANNER_REPORT_INVALID` (fieldError `PLANNER_REPORT_REASON_TOO_LONG`).
- **Idempotency:** theo `Idempotency-Key` và theo cặp (tài khoản, `optionId`).
- **Thứ tự khi phương án đã bị bỏ:** tài khoản đã có báo cáo cho `optionId` ⇒ `200` kèm báo cáo cũ (`reportId`, `createdAt` cũ, không ghi đè `reason`), kể cả khi phương án đã bị bỏ sau lần báo đầu. Báo **lần đầu** khi phương án đã bị bỏ ⇒ `410 PLANNER_OPTIONS_DISCARDED` (v0.4).

### 2.6 `POST /api/app/v1/itinerary/trips/{tripId}/itinerary/selection` — chọn phương án làm lịch trình

- **Phủ:** F-GD1-16 (AC-F16.4) · F-GD1-26 (AC-F26.1) · F-GD1-30 (AC-F30.2) · F-GD1-17 (chọn phương án thay thế) · BRULE-ATP-18 · FR-ATP-34.
- **Header:** `Idempotency-Key` bắt buộc.
- **Request body:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `jobId` | UUIDv7 | ✔ | Job `succeeded` gần nhất của chuyến đi |
| `optionId` | UUIDv7 | ✔ | Thuộc `jobId` |

- **Response `201`:** `Itinerary` (§3.9), `version = 1` nếu chuyến đi chưa có lịch trình, hoặc `version` cũ + 1 nếu thay lịch trình hiện có. **`200`** nếu phương án này đã được chọn (gửi lại).
- **Quy tắc:** chỉ phương án được chọn thành lịch trình; các phương án còn lại của job bị bỏ, không lưu (AC-F16.4, F26.1). Lịch trình cũ (khi tạo lại) bị thay tại bước này, không sớm hơn (AC-F30.2). Chọn phương án thay thế ⇒ mỗi vi phạm thành cảnh báo trên hoạt động tương ứng (lifecycle §9 `[derived]`). Sau khi chọn: `Trip.hasItinerary = true`, `itineraryMismatch = false`, `planning = null`.
- **Mục "Chưa xếp giờ" khi chọn phương án** (từ v0.20, AC-F30.7): dùng danh sách của phương án, cộng các dòng `user_added` đang có theo bảng sau. Mỗi nơi chỉ hiện một lần.

| Nơi trong dòng `user_added` | Sau khi chọn |
|---|---|
| Phương án đã xếp giờ nơi đó | Bỏ dòng này |
| Phương án cũng để nơi đó ở "Chưa xếp giờ" | Còn một dòng: giữ dòng `user_added`, bỏ dòng của phương án |
| Nơi đó thuộc điểm đến đã bỏ khỏi chuyến | Bỏ dòng này |
| Còn lại | Giữ. `date` không còn trong lịch, hoặc ngày đó nay thuộc điểm đến khác ⇒ `date` chuyển sang ngày đầu tiên của điểm đến cũ của nơi đó |

- **Ghi chú, ngân sách riêng, nơi dự phòng khi chọn phương án** (từ v0.21, CQ-IT-12): hoạt động ở lịch cũ có ba thứ này, và phương án mới cũng có nơi đó, thì chuyển sang hoạt động mới. Nơi có nhiều lần trong lịch thì ghép theo thứ tự: cùng ngày và cùng giờ bắt đầu, rồi cùng ngày, rồi hoạt động còn lại sớm nhất; mỗi hoạt động cũ chỉ chuyển một lần. Nơi không còn trong phương án mới thì mất cả ba. Hoạt động đã cố định hoặc sửa tay **trước khi tạo lượt** luôn còn trong phương án nên không mất.
  - **App:** trước khi gọi, so nơi của các hoạt động đang có ghi chú, ngân sách hoặc dự phòng với nơi trong phương án. Có nơi sẽ mất thì báo trước. Câu gợi ý: "Ghi chú, ngân sách và nơi dự phòng của {tên nơi} sẽ mất vì phương án này không có nơi đó."
- **Phương án cũ (App):** hoạt động có giờ được thêm hoặc sửa sau khi tạo lượt thì không có trong các phương án của lượt đó, nên chọn sẽ mất. Máy chủ không chặn. App cảnh báo trước khi chọn nếu `Itinerary.updatedAt` sau `PlanJob.createdAt`, câu gợi ý: "Bạn đã sửa lịch sau khi tạo các phương án này. Chọn phương án sẽ mất những chỗ vừa sửa."
- **Lỗi:** `404 TRIP_NOT_FOUND` · `404 PLANNER_OPTION_NOT_FOUND` · `409 PLANNER_JOB_NOT_COMPLETED` · `410 PLANNER_OPTIONS_DISCARDED` (ví dụ thiết bị khác đã chọn phương án khác — App tải lại lịch trình).
- **Idempotency:** cùng key ⇒ cùng kết quả; khác key nhưng cùng `optionId` đã chọn ⇒ `200` lịch trình hiện tại.

### 2.7 `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` — xem lịch trình đã lưu

- **Phủ:** F-GD1-26 (AC-F26.1 → F26.5) · F-GD1-24 (AC-F28.8 — chi phí theo ngân sách, số người hiện tại) · F-GD1-27 (AC-F27.4 cảnh báo lệch).
- **Response `200`:** `Itinerary` (§3.9). Chi phí ước tính tính theo `budgetVnd`, `travelerCount` **hiện tại** của chuyến đi — đổi ngân sách hay số người thì lần đọc sau đã tính lại, hoạt động giữ nguyên (AC-F28.8).
- **Lỗi:** `404 TRIP_NOT_FOUND` · `404 ITINERARY_NOT_FOUND` (chuyến đi chưa chọn phương án).

### 2.8 `PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities` — lưu chỉnh sửa thủ công

- **Mục đích:** một lần lưu gồm mọi thao tác thêm, xoá, đổi thứ tự, đổi giờ, chuyển ngày, đưa địa điểm từ "gợi ý chưa xếp giờ" vào lịch có giờ.
- **Phủ:** F-GD1-28 (AC-F28.1 → F28.9) · F-GD1-29 (AC-F29.3) · F-GD1-19 (BRULE-ATP-39) · FR-ATP-30 · BRULE-ATP-01, 35, 39 · NFR-GD1-06.
- **Request body:** danh sách đầy đủ hoạt động của **mọi ngày** trong lịch trình.

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `version` | integer | ✔ | `Itinerary.version` App đang giữ |
| `validUntil` | ISO UTC | — | Chỉ gửi khi áp dụng đề xuất của La Cà: `expiresAt` của đề xuất ([`assistant-api.md`](./assistant-api.md) §3.4). Tới giờ này lúc lưu ⇒ `409 ITINERARY_PROPOSAL_EXPIRED`, không lưu gì. Vắng ⇒ sửa tay, không kiểm. Sai dạng ⇒ `400 COMMON_BAD_REQUEST` |
| `days[]` | array | ✔ | Đúng tập ngày của lịch trình (mỗi `date` một lần) |
| `days[].date` | `YYYY-MM-DD` | ✔ | |
| `days[].activities[]` | array | ✔ | Có thể rỗng |
| `days[].meals[]` | array | — | Quán theo bữa. Vắng hoặc `null` = giữ mọi quán của ngày; bữa không có trong mảng = giữ quán của bữa đó. Mỗi phần tử `{ "meal": "lunch" \| "dinner" \| "cafe", "selectedPlaceIds": [], "alternativePlaceIds": [] }`, mỗi bữa một lần. Bữa gửi với hai danh sách rỗng = xoá mọi quán của bữa đó (Hoàn tác một lần thêm quán dùng cách này). Trưa, tối: tối đa 1 đang chọn, 1 dự phòng; cà phê: tối đa 2 đang chọn, 1 dự phòng. Không trùng trong ngày; quán chưa ẩn ở điểm đến của ngày, hoặc đang nằm trong `diningOptions` của ngày. Thay `diningPlaceIds` của v0.12 (chưa có App dùng); body còn `diningPlaceIds` ⇒ `422 COMMON_VALIDATION_FAILED` tại field đó, không lưu gì |
| `…activities[].id` | UUIDv7 \| null | ✔ | Hoạt động có sẵn: id cũ. Hoạt động mới: `null` |
| `…activities[].placeId` | UUIDv7 | ✔ | Địa điểm thuộc dữ liệu các điểm đến của chuyến đi, hoặc trong "gợi ý chưa xếp giờ" (AC-F28.7). Từ v0.20 nhận cả nơi tự thêm của **chính chuyến này** (§2.11), kể cả nơi đã xoá khỏi lịch, để App hoàn tác được |
| `…activities[].startTime` | `HH:mm` | ✔ | Giờ địa phương |
| `…activities[].endTime` | `HH:mm` | ✔ | Đưa địa điểm từ "gợi ý chưa xếp giờ" vào: App tính `endTime = startTime + thời lượng người dùng nhập` (AC-F28.5) |
| `…activities[].isPinned` | boolean | — | Vắng = giữ giá trị cũ (mới: `false`) |
| `…activities[].isManuallyEdited` | boolean | — | Vắng = Backend tự tính (xem quy tắc). Có = lưu đúng giá trị gửi lên. **Chỉ gửi khi Hoàn tác** sau §2.10; sửa lịch thường và Áp dụng phải bỏ field này, kể cả khi dựng body từ `GET`. Hoạt động mới (`id = null`) bỏ qua field này. Sai kiểu ⇒ `400 COMMON_BAD_REQUEST` |
| `…activities[].note`, `…activities[].budgetVnd`, `…activities[].backupPlaceId` | như §2.9 | — | Từ v0.21. **Chỉ đọc khi `id = null`**, để Hoàn tác một lần xoá không mất ba giá trị này. Vắng hoặc `null` = không có. Hoạt động có sẵn luôn giữ giá trị đang lưu, gửi kèm cũng bị bỏ qua: muốn đổi thì dùng §2.9 |
| `lodgingOptions[]` | array | — | Vắng hoặc rỗng = giữ chỗ ở. Chỉ gửi điểm đến cần đổi |
| `lodgingOptions[].destinationId` | UUIDv7 | ✔ | Có trong `Itinerary.lodgingOptions` |
| `lodgingOptions[].placeIds` | UUIDv7[] | ✔ | Danh sách mới theo hạng, 0–3 nơi, không trùng: chỗ ở chưa ẩn tại điểm đến đó, hoặc đang nằm trong lựa chọn của điểm đến |

```json
{ "version": 2, "days": [
  { "date": "2026-12-01", "activities": [
    { "id": "01900000-0000-7000-8000-0000000a1001", "placeId": "01900000-0000-7000-8000-0000000e0201", "startTime": "09:00", "endTime": "11:00" },
    { "id": null, "placeId": "01900000-0000-7000-8000-0000000e0203", "startTime": "10:30", "endTime": "11:30" }
  ] },
  { "date": "2026-12-02", "activities": [] },
  { "date": "2026-12-03", "activities": [] }
] }
```

- **Response `200`:** `Itinerary` mới, `version` tăng 1, cảnh báo đã tính lại. Ví dụ trên trả hoạt động thứ hai có `warnings: [{ "type": "time_overlap", "relatedActivityId": "…a1001" }]` và vẫn được lưu (AC-F28.2).
- **Quy tắc:**
  - **Cảnh báo, không chặn:** chồng giờ (`time_overlap`), ngoài giờ mở cửa đã biết hoặc ngày đóng cửa (`outside_opening_hours`), thiếu giờ mở cửa (`opening_hours_unknown`) — AC-F28.2, F28.3, BRULE-ATP-35.
  - **Chặn:** giờ bắt đầu sau giờ kết thúc (AC-F28.4). Giờ bắt đầu bằng giờ kết thúc cũng bị chặn (CQ-IT-02 đã chốt 08/12/2026).
  - ⏳ Thứ tự hoạt động trong ngày = thứ tự `startTime`; "đổi thứ tự" trên App gửi lên dưới dạng đổi giờ. Đường 2: thứ tự theo mảng, độc lập với giờ — CQ-IT-03.
  - Hoạt động thêm mới hoặc đổi ngày/giờ/địa điểm ⇒ Backend đặt `isManuallyEdited = true` (dùng cho tạo lại — AC-F30.1), còn lại giữ giá trị cũ. Hoạt động có sẵn gửi kèm `isManuallyEdited` ⇒ lấy đúng giá trị đó, kể cả khi đổi giờ; Backend không phân biệt được luồng, nên gửi `false` lúc sửa thường làm mất dấu sửa tay (trái AC-F30.1). Người dùng được sửa cả hoạt động cố định (AC-F29.3).
  - **Đổi quán, chỗ ở:** nơi đầu danh sách là hạng 1. Tính tiền theo chỗ ở hạng 1 và theo quán đang chọn của bữa trưa, bữa tối như §3.8 (không gồm cà phê). Không tạo hoạt động có giờ, không đổi `isManuallyEdited`. Hoàn tác = gửi lại danh sách cũ. Một nơi không hợp lệ ⇒ không lưu gì.
  - Địa điểm đưa vào từ "gợi ý chưa xếp giờ" được bỏ khỏi danh sách đó (AC-F28.5).
  - Chuyển nơi tự thêm sang ngày khác thì `place.destinationId` đổi theo ngày mới, `place.id` không đổi. Ví dụ: "Nhà cô Ba" thêm ở ngày Đà Nẵng, chuyển sang ngày Hội An thì thuộc Hội An.
  - **Đổi nơi của một hoạt động có sẵn** (từ v0.21): ghi chú, ngân sách riêng, dự phòng thuộc hoạt động nên giữ nguyên. Nơi mới trùng nơi dự phòng thì hoạt động không còn dự phòng.
  - **Hoàn tác xoá** (từ v0.21): App gửi lại hoạt động với `id = null` kèm `note`, `budgetVnd`, `backupPlaceId` cũ. Không gửi kèm thì nơi trở lại nhưng mất ba giá trị đó. Áp dụng cho cả Hoàn tác sau đề xuất của La Cà.
  - Hệ thống **không tự đổi** hoạt động nào khác (AC-F28.6). Chỉ phần suy ra được tính lại: chặng giữa các hoạt động liền kề (gọi INT-03; lỗi thì chặng ghi `unknown`, không chặn lưu) và chi phí ước tính, số tiền vượt (AC-F28.8).
- **Lỗi:** `404 TRIP_NOT_FOUND` · `404 ITINERARY_NOT_FOUND` · `409 ITINERARY_VERSION_CONFLICT` (`details.currentVersion` — sửa từ hai thiết bị: App báo xung đột, tải lại, không ghi đè — AC-F28.9) · `409 ITINERARY_PROPOSAL_EXPIRED` (`validUntil` đã qua; kiểm sau `version`) · `422 ITINERARY_VALIDATION_FAILED` + `fieldErrors`:

| fieldError `code` | Khi nào |
|---|---|
| `ITINERARY_ACTIVITY_TIME_INVALID` | `startTime` sau `endTime` (BRULE-ATP-35) |
| `ITINERARY_TIME_FORMAT_INVALID` | Sai định dạng `HH:mm` |
| `ITINERARY_DAYS_MISMATCH` | Thiếu, thừa hoặc trùng `date` so với lịch trình |
| `ITINERARY_ACTIVITY_NOT_FOUND` | `id` không thuộc lịch trình này |
| `ITINERARY_ACTIVITY_DUPLICATED` | Một `id` xuất hiện hai lần |
| `ITINERARY_PLACE_NOT_ALLOWED` | `placeId` không thuộc dữ liệu điểm đến của chuyến đi và không phải nơi tự thêm của chính chuyến này (AC-F28.7, R-01); `meals`, `lodgingOptions` sai loại, sai điểm đến, trùng hoặc quá số nơi |
| `ITINERARY_NOTE_TOO_LONG`, `ITINERARY_BUDGET_OUT_OF_RANGE`, `ITINERARY_BACKUP_NOT_ALLOWED` | Từ v0.21, chỉ với `id = null`. `field` là `days[i].activities[j].note`, `…budgetVnd`, `…backupPlaceId`. Dự phòng gửi lại được nhận cả khi nơi đó đã bị ẩn hoặc là nơi tự thêm của chính chuyến |

- **Idempotency:** PUT tự idempotent; gửi lại với `version` cũ sau khi lần đầu đã lưu ⇒ `409`, App `GET` lại để so. Không cần `Idempotency-Key`.

### 2.9 `PATCH /api/app/v1/itinerary/trips/{tripId}/itinerary/activities/{activityId}` — cố định, ghi chú, ngân sách riêng, nơi dự phòng

- **Phủ:** F-GD1-29 (AC-F29.1, F29.2) · FR-ATP-35 · BRULE-ATP-12 · FR-LT-28 (AC-LT-28.1, AC-LT-28.2, bộ RD).
- **Request body** (`application/json`): `version` bắt buộc, kèm **ít nhất một** field dưới đây. Vắng = giữ giá trị cũ.

| Field | Kiểu | Từ | Ràng buộc |
|---|---|---|---|
| `version` | integer | v0.1 | `Itinerary.version` App đang giữ, không phải version riêng của hoạt động |
| `isPinned` | boolean | v0.1 | Không nhận `null`. Từ v0.21 không còn bắt buộc |
| `note` | string \| null | v0.21 | Bỏ khoảng trắng hai đầu rồi đếm, tối đa 500 ký tự. `null` hoặc rỗng = xoá ghi chú |
| `budgetVnd` | integer \| null | v0.21 | 1–10.000.000.000. **Tiền của cả nhóm**, không phải của một người (CQ-IT-11). `null` = bỏ, dùng lại giá của nơi |
| `backupPlaceId` | UUIDv7 \| null | v0.21 | Nơi có sẵn, chưa ẩn, thuộc điểm đến của ngày, cùng `type` với nơi đang dùng và khác nơi đó. `null` = bỏ dự phòng |

```json
{ "version": 3, "note": "Mang áo khoác, vé đã mua", "budgetVnd": 450000 }
```

- **Response `200`:** `Itinerary`, `version` tăng 1.
- **Quy tắc:** không tính là sửa tay (không đổi `isManuallyEdited`), không tính lại chặng. Có field sai thì không lưu field nào. Đổi giờ, đổi ngày, xoá hoạt động: dùng §2.8.
- **Hoàn tác (App):** gửi lại giá trị cũ với `version` vừa nhận.
- **Lỗi:** `404 TRIP_NOT_FOUND` · `404 ITINERARY_NOT_FOUND` · `404 ITINERARY_ACTIVITY_NOT_FOUND` · `409 ITINERARY_VERSION_CONFLICT` (`details.currentVersion`) · `422 COMMON_VALIDATION_FAILED` (thiếu `version`, không có field nào để đổi, sai kiểu) · `422 ITINERARY_VALIDATION_FAILED` + `fieldErrors`:

| fieldError `code` | `field` | Khi nào |
|---|---|---|
| `ITINERARY_NOTE_TOO_LONG` | `note` | Quá 500 ký tự |
| `ITINERARY_BUDGET_OUT_OF_RANGE` | `budgetVnd` | Ngoài 1–10.000.000.000 |
| `ITINERARY_BACKUP_NOT_ALLOWED` | `backupPlaceId` | Không đúng ràng buộc ở bảng trên |

- **Idempotency:** như §2.8.

### 2.10 `POST /api/app/v1/itinerary/trips/{tripId}/itinerary/optimizations` — xem trước lịch trình sắp lại cho bớt thời gian đi đường

- **Mục đích:** tính một đề xuất sắp lại thứ tự hoạt động trong từng ngày để bớt thời gian đi đường, kèm số trước và sau. Không đổi lịch trình, hoạt động, chặng đã lưu hay `version`; dịch vụ tuyến có thể ghi bộ nhớ đệm tuyến (`route_cache`) như mọi lần tính chặng. Người dùng bật tắt từng ngày trên App rồi áp dụng bằng §2.8 (CR-010).
- **Phủ:** FL-37 (FR-ATP-42) · FL-19 phần "gần hơn" khi chưa đổi quán (FR-ATP-32) · màn RD-65.
- **Header:** không cần `Idempotency-Key` — không đổi dữ liệu của chuyến đi, không gọi nhà cung cấp AI. Gọi lại cùng `version` cho cùng kết quả khi dữ liệu tuyến không đổi.
- **Request body:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `version` | integer | ✔ | `Itinerary.version` App đang giữ |
| `goal` | enum | ✔ | `less_travel_time` — bớt tổng thời gian đi đường nội thành. Giá trị khác ⇒ `422` |

```json
{ "version": 5, "goal": "less_travel_time" }
```

- **Response `200`:** `ItineraryOptimization` (§3.12).

```json
{ "success": true, "data": {
  "baseVersion": 5, "goal": "less_travel_time", "outcome": "improved",
  "travelMinutes": { "before": 95, "after": 70 },
  "days": [
    { "date": "2026-12-01", "dayIndex": 1, "status": "skipped", "skipReason": "not_upcoming",
      "travelMinutes": null, "activities": [] },
    { "date": "2026-12-02", "dayIndex": 2, "status": "changed", "skipReason": null,
      "travelMinutes": { "before": 60, "after": 35 },
      "activities": [
        { "activityId": "01900000-0000-7000-8000-0000000a2001", "startTime": "08:30", "endTime": "10:00", "previousStartTime": "08:30", "isHeld": true },
        { "activityId": "01900000-0000-7000-8000-0000000a2003", "startTime": "10:15", "endTime": "11:15", "previousStartTime": "13:40", "isHeld": false },
        { "activityId": "01900000-0000-7000-8000-0000000a2002", "startTime": "13:30", "endTime": "15:00", "previousStartTime": "10:20", "isHeld": false }
      ] },
    { "date": "2026-12-03", "dayIndex": 3, "status": "unchanged", "skipReason": null,
      "travelMinutes": { "before": 35, "after": 35 }, "activities": [] }
  ]
} }
```

- **Quy tắc:**
  - **Ngày được xét:** ngày sau hôm nay theo giờ địa phương của lịch trình (`timezone`). Hôm nay và ngày đã qua ⇒ `skipped` + `not_upcoming`. Ngày di chuyển liên tỉnh ⇒ `skipped` + `intercity_travel_day`.
  - **Giữ nguyên chỗ:** hoạt động `isPinned` hoặc `isManuallyEdited` giữ ngày, giờ và vị trí (`isHeld = true`). Chỉ hoạt động còn lại đổi chỗ, và chỉ trong đoạn giữa hai hoạt động được giữ liền kề. Không chuyển hoạt động sang ngày khác, không thêm, không bỏ hoạt động.
  - **Giờ mới:** mỗi hoạt động giữ thời lượng của nó. Khoảng chờ ở mỗi vị trí trong đoạn (khoảng trống trừ thời gian chặng) giữ như lịch cũ, nên giờ nghỉ trưa vẫn ở chỗ cũ.
  - **Không tệ hơn:** một đoạn chỉ đổi khi thời gian đi đường của đoạn (tính cả chặng tới và từ hai hoạt động được giữ hai đầu) giảm hẳn, không hoạt động nào có thêm loại cảnh báo `time_overlap` hay `outside_opening_hours` (§3.4), đi tiếp tới hoạt động được giữ kế tiếp không đến muộn hơn giờ bắt đầu của nó (hoặc không muộn hơn lịch cũ nếu lịch cũ đã đến muộn), và không kết thúc muộn hơn 21:00 (hoặc giờ kết thúc muộn nhất của lịch cũ nếu muộn hơn). Chặng mới không xác định ⇒ giữ đoạn đó như cũ. Ngày có ít nhất một đoạn đổi ⇒ `changed` (khi đó `after < before`); không đoạn nào đổi ⇒ `unchanged`, `after = before`.
  - **Thời gian đi đường:** `before` = tổng `Leg.duration.minutes` của các chặng `intracity` đang lưu trong ngày. `after` = tổng thời gian chặng theo thứ tự mới, chặng mới lấy từ cùng dịch vụ tuyến và phương tiện với §2.8. Ngày có chặng đang lưu `unknown` hoặc thiếu, hoặc có hoạt động thiếu toạ độ ⇒ `skipped` + `route_data_missing`. Thứ tự trong đoạn chọn theo đường chim bay như lúc tạo phương án; hoạt động đầu ngày khi trước nó không có hoạt động được giữ thì giữ vị trí đầu.
  - `outcome`: không ngày nào được xét ⇒ `no_days_left`. Có ngày được xét nhưng mọi ngày đều `route_data_missing` ⇒ `insufficient_data`. Không ngày nào `changed` ⇒ `no_improvement`. Ngược lại ⇒ `improved`.
  - `travelMinutes` gốc = tổng của các ngày `changed` và `unchanged`; `null` khi không có ngày nào như vậy.
  - Kết quả chỉ nói về thời gian đi đường. Chi phí chặng nội thành chưa tính (§3.6) nên không khẳng định tiền đi lại giảm (FR-ATP-42).
- **Áp dụng (App):** gửi §2.8 với `version = baseVersion`, đầy đủ mọi ngày: ngày người dùng giữ bật lấy `startTime`, `endTime` mới; ngày tắt hoặc không `changed` gửi giờ như hiện tại; không gửi `isManuallyEdited`. §2.8 coi hoạt động đổi giờ là sửa tay (`isManuallyEdited = true`) và tính lại chặng của ngày đó. `version` đã đổi ⇒ `409`, App tính lại đề xuất. Ngày địa phương theo `Itinerary.timezone` đã đổi kể từ lúc xem trước ⇒ App gọi lại §2.10 trước khi áp dụng: ngày vừa thành hôm nay không được áp dụng giờ mới (§2.8 không kiểm việc này). Hoàn tác: App gửi lại §2.8 với giờ và `isManuallyEdited` của từng hoạt động như trước khi áp dụng, `version` = giá trị trả về từ chính lần Áp dụng thành công; khi đó hoạt động không bị giữ ở lần tạo lại hay tối ưu sau. `409` ⇒ lịch đã bị sửa sau khi áp dụng: App tải lịch mới và kết thúc Hoàn tác, không gửi lại ảnh chụp cũ với `version` mới hơn (§2.8 ghi đè mọi ngày). Ví dụ: Áp dụng trả `6`, thiết bị khác lưu thành `7` ⇒ Hoàn tác gửi `6` và nhận `409`.
- **Lỗi:** `404 TRIP_NOT_FOUND` · `404 ITINERARY_NOT_FOUND` · `409 ITINERARY_VERSION_CONFLICT` (`details.currentVersion`) · `422 COMMON_VALIDATION_FAILED` (`goal` lạ, thiếu `version`).

### 2.11 `POST /api/app/v1/itinerary/trips/{tripId}/itinerary/activities` — thêm một nơi vào lịch

Từ v0.20 (CR-019).

- **Mục đích:** thêm một nơi có trong dữ liệu, một nơi người dùng tự gõ tên, hoặc một nơi ghim trên bản đồ. Chưa biết giờ thì nơi đó vào "Chưa xếp giờ".
- **Phủ:** F-GD1-28 (AC-F28.7, F28.10 → F28.13) · F-GD1-19 (AC-F19.4) · BRULE-ATP-01, 35, 39.
- **Header:** `Idempotency-Key` bắt buộc.
- **Request body:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `itineraryVersion` | integer | ✔ | `Itinerary.version` App đang giữ |
| `source` | enum | ✔ | `catalog` nơi có sẵn · `manual` tự gõ tên · `pinned` ghim trên bản đồ. Giá trị khác ⇒ `422 COMMON_VALIDATION_FAILED` |
| `placeId` | UUIDv7 | khi `catalog` | Nơi chưa ẩn, thuộc điểm đến của chuyến |
| `custom.name` | string | khi `manual`, `pinned` | 1–100 ký tự, không chỉ có khoảng trắng. Lưu và trả đúng như đã nhận |
| `custom.kind` | enum | khi `manual`, `pinned` | `attraction` · `dining` · `lodging` |
| `custom.address` | string \| null | — | ≤ 200 ký tự |
| `custom.coordinates` | `{ lat, lng }` \| null | khi `pinned` | `lat` từ −90 đến 90, `lng` từ −180 đến 180. `manual` ⇒ `null` hoặc vắng. Toạ độ do người dùng chọn trên bản đồ, không phải vị trí máy |
| `date` | `YYYY-MM-DD` | ✔ | Một ngày của lịch, kể cả khi chưa có giờ |
| `startTime` | `HH:mm` \| null | — | `null` hoặc vắng ⇒ vào "Chưa xếp giờ" |
| `durationMinutes` | integer \| null | — | 5–1.440 |

```json
{ "itineraryVersion": 5, "source": "pinned", "date": "2026-12-02", "startTime": "18:00", "durationMinutes": 90,
  "custom": { "name": "Nhà cô Ba", "kind": "dining", "address": null, "coordinates": { "lat": 16.0601, "lng": 108.2234 } } }
```

- **Nơi được đặt ở đâu:**

| `startTime` | Thời lượng | Kết quả |
|---|---|---|
| Có | App gửi, hoặc nơi có sẵn đã biết thời lượng | Hoạt động có giờ, `isManuallyEdited = true` |
| Có | Không biết | "Chưa xếp giờ" (AC-F19.4) |
| `null` | Bất kỳ | "Chưa xếp giờ" |

- **Response `201`:** `ItineraryResult` (§3.13), `itinerary.version` tăng 1.

```json
{ "success": true, "data": {
  "itinerary": { "version": 6, "…": "đủ field như §3.9" },
  "changedActivityIds": ["01900000-0000-7000-8000-0000000a2004"],
  "unscheduledSuggestionId": null
} }
```

- **Quy tắc:**
  - Chồng giờ, ngoài giờ mở cửa: cảnh báo, không chặn, như §2.8.
  - Giờ kết thúc = `startTime` + thời lượng, phải trong cùng ngày. Quá 23:59 ⇒ `ITINERARY_ACTIVITY_CROSSES_MIDNIGHT` tại `durationMinutes`.
  - Chỉ tính lại chặng của ngày vừa thêm và chi phí. Nguồn tuyến lỗi thì chặng ghi `unknown`, vẫn lưu.
  - Nơi có sẵn đã nằm trong "Chưa xếp giờ": thêm tiếp vào đó thì không tạo dòng thứ hai; thêm có giờ thì dòng đó rời danh sách. Dòng cũ có lý do khác thì đổi thành `user_added` với `date` vừa gửi (CQ-IT-09).
  - Nơi vào "Chưa xếp giờ" thì `startTime`, `durationMinutes` đã gửi không được giữ; lúc xếp giờ App hỏi lại (CQ-IT-08).
- **Lỗi:** `404 TRIP_NOT_FOUND` · `404 ITINERARY_NOT_FOUND` · `409 ITINERARY_VERSION_CONFLICT` (`details.currentVersion`) · `422 COMMON_VALIDATION_FAILED` · `COMMON_IDEMPOTENCY_*` · `422 ITINERARY_VALIDATION_FAILED` + `fieldErrors`:

| fieldError `code` | `field` | Khi nào |
|---|---|---|
| `ITINERARY_PLACE_NOT_ALLOWED` | `placeId` | Nơi có sẵn đã ẩn, hoặc không thuộc điểm đến của chuyến |
| `ITINERARY_DAYS_MISMATCH` | `date` | Không phải ngày của lịch |
| `ITINERARY_TIME_FORMAT_INVALID` | `startTime` | Sai định dạng `HH:mm` |
| `ITINERARY_DURATION_OUT_OF_RANGE` | `durationMinutes` | Ngoài 5–1.440 |
| `ITINERARY_ACTIVITY_CROSSES_MIDNIGHT` | `durationMinutes` | Kết thúc quá 23:59 |
| `ITINERARY_CUSTOM_PLACE_INVALID` | `custom.name` | Tên trống, chỉ có khoảng trắng, hoặc quá 100 ký tự |
| `ITINERARY_CUSTOM_PLACE_INVALID` | `custom.address` | Quá 200 ký tự |
| `ITINERARY_CUSTOM_PLACE_INVALID` | `custom.coordinates` | `pinned` thiếu toạ độ; toạ độ thiếu `lat` hoặc `lng`, hoặc ngoài khoảng; `manual` gửi kèm toạ độ khác `null` |

- **Idempotency:** cùng key ⇒ trả kết quả cũ, không thêm lần hai. Sau khi xoá chuyến, gửi lại cùng key ⇒ `404 TRIP_NOT_FOUND` (`trip-api.md` §2.6).

### 2.12 `DELETE /api/app/v1/itinerary/trips/{tripId}/itinerary/unscheduled-suggestions/{suggestionId}` — bỏ một dòng "Chưa xếp giờ"

Từ v0.20 (CR-019).

- **Phủ:** F-GD1-19 (AC-F19.4) · BRULE-ATP-01.
- **Query:** `version` (integer, bắt buộc) — `Itinerary.version` App đang giữ.
- **Response `200`:** `Itinerary`, `version` tăng 1.
- **Lỗi:** `404 TRIP_NOT_FOUND` · `404 ITINERARY_NOT_FOUND` · `404 ITINERARY_SUGGESTION_NOT_FOUND` · `409 ITINERARY_VERSION_CONFLICT` (`details.currentVersion`) · `422 COMMON_VALIDATION_FAILED` (thiếu `version`).
- **Idempotency:** gửi lại với `version` cũ ⇒ `409`, App `GET` lại để so. Không cần `Idempotency-Key`.

### 2.13 `POST /api/app/v1/itinerary/trips/{tripId}/itinerary/activities/{activityId}/backup-swap` — đổi sang nơi dự phòng

Từ v0.21 (CR-022).

- **Mục đích:** hoạt động chuyển sang nơi dự phòng, nơi cũ lui về làm dự phòng.
- **Phủ:** FR-LT-28 (AC-LT-28.1, bộ RD) · BRULE-ATP-01.
- **Request body:** `{ "version": 3 }` — `Itinerary.version` App đang giữ.
- **Response `200`:** `Itinerary`, `version` tăng 1. `place` và `backup.place` đổi chỗ; ngày, giờ, `isPinned`, `note`, `budgetVnd` giữ nguyên; `isManuallyEdited = true`; chặng của ngày đó và chi phí tính lại như §2.8.
- **Quy tắc:** trùng giờ, ngoài giờ mở cửa chỉ cảnh báo. Đổi được cả khi nơi dự phòng đã bị ẩn khỏi dữ liệu. Không đổi được khi nơi dự phòng nằm ngoài các điểm đến của lịch và của chuyến (chuyến đã bỏ điểm đến đó): `backup` vẫn trả về để người dùng thay hoặc bỏ, lịch giữ nguyên. Nơi vừa vào lịch mà đang ở "Chưa xếp giờ" thì rời danh sách đó.
- **Hoàn tác (App):** gọi lại với `version` vừa nhận. `isManuallyEdited` vẫn là `true` sau khi hoàn tác.
- **Lỗi:** `404 TRIP_NOT_FOUND` · `404 ITINERARY_NOT_FOUND` · `404 ITINERARY_ACTIVITY_NOT_FOUND` · `409 ITINERARY_VERSION_CONFLICT` (`details.currentVersion`) · `422 ITINERARY_NO_BACKUP` · `422 ITINERARY_BACKUP_OUTSIDE_TRIP` · `422 COMMON_VALIDATION_FAILED` (thiếu `version`).
- **Idempotency:** gửi lại với `version` cũ ⇒ `409`, không đổi ngược. Không cần `Idempotency-Key`.

## 3. Mô hình dữ liệu

### 3.1 `PlanJob`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `tripId` | UUIDv7 | — | |
| `kind` | enum | — | `initial` · `regenerate` (chuyến đi đã có lịch trình khi tạo job) |
| `status` | enum | — | `queued` · `running` · `succeeded` · `failed` · `cancelled` |
| `stage` | enum | ✔ | Chỉ khi `running`: `analyzing_request` (F-GD1-12) → `loading_place_data` (F-GD1-18, 19, 34) → `generating_candidates` (INT-01) → `validating_and_costing` (R-06, F-GD1-15, 24). `[derived — PRD-GD1 §12 bước 2–5]`. App gặp giá trị lạ thì hiển thị chung "đang tạo" |
| `optionCount` | integer | ✔ | 1–3 khi `succeeded` |
| `failure` | `{ code, messageVi, messageEn }` | ✔ | Khi `failed`; `code` ∈ bảng §4.2 |
| `cancelReason` | enum | ✔ | Khi `cancelled`: `trip_changed` (sửa hoặc xoá chuyến đi). `user_request` bỏ ở v0.10 (DX-03) |
| `createdAt` / `startedAt` / `finishedAt` | ISO UTC | — / ✔ / ✔ | |

### 3.2 `PlanOption`

| Field | Kiểu | Ghi chú |
|---|---|---|
| `id`, `jobId` | UUIDv7 | |
| `rank` | integer 1–3 | **Đổi nghĩa ở v0.14:** thứ tự hiển thị theo nhịp đi `packed`, `balanced`, `relaxed`; thiếu nhịp nào thì dồn lên, liên tục từ 1. Không phụ thuộc ngân sách: `rank = 1` có thể vượt ngân sách (BRULE-ATP-17, AC-F15.8). Phương án tạo trước v0.14 giữ `rank` cũ (theo ngân sách) |
| `pace` | enum · null | **Thêm ở v0.14.** Nhịp đi: `packed` Khám phá nhiều · `balanced` Vừa phải · `relaxed` Thong thả (BRULE-ATP-51). Mỗi giá trị tối đa một phương án trong một job. `null` khi `kind = alternative` hoặc phương án tạo trước v0.14. App gặp `null` hoặc giá trị lạ ⇒ hiện "Phương án {rank}" |
| `kind` | enum | `valid` hợp lệ · `alternative` phương án thay thế (F-GD1-17) |
| `violations` | `Violation[]` | Rỗng khi `valid`. Khi `alternative`: từng vi phạm `{ activityId, type }`, `type` ∈ `outside_opening_hours` · `time_overlap` (AC-F17.3) |
| `calendarDays` | integer | Đúng số ngày lịch của chuyến đi (AC-F14.2, F17.1) |
| `timezone` | IANA | Giờ là giờ địa phương tại điểm đến (BRULE-ATP-04) |
| `days` | `Day[]` | §3.3 |
| `unscheduledSuggestions` | `UnscheduledSuggestion[]` | §3.5 |
| `lodgingOptions` | `LodgingOptions[]` | §3.7 |
| `costEstimate` | `CostEstimate` | §3.8 |
| `createdAt` | ISO UTC | |

**Phương án hợp lệ** (thuật ngữ PRD-GD1 §2): đúng số ngày lịch, không chồng giờ, không có hoạt động ngoài giờ mở cửa đã biết, mỗi ngày ≥ 1 hoạt động có giờ — trừ ngày di chuyển liên tỉnh, ngày 1 khi tạo sau 20:00 và ngày có khung giờ còn lại dưới 2 giờ do giờ đi, giờ về (AC-F14.2, F14.9; BRULE-ATP-45). Khung giờ mỗi ngày (AC-F14.7): 08:00–21:00 giờ địa phương khi không có giờ đi/giờ về; có giờ đi thì ngày đầu bắt đầu từ giờ đi, có giờ về thì ngày cuối kết thúc ở giờ về; ngày đi là hôm nay và không có giờ đi thì bắt đầu từ giờ tạo làm tròn lên mốc 30 phút. Chuyến nhiều điểm đến: hệ thống tự chia ngày, mỗi điểm đến ≥ 1 ngày (AC-F10.7).

**Khi Backend bật lịch trải cả ngày** (từ v0.19; cờ của Backend, mặc định tắt, không có field báo cờ đang bật). Các ý dưới đây thay phần tương ứng ở đoạn trên:

- Khung ngày 07:00–22:00. `departureTime` chỉ cắt lịch của chuyến trong ngày; chuyến từ 2 ngày thì ngày 1 trải từ sáng, nên có thể có hoạt động trước `departureTime`. `returnTime` giữ nghĩa cũ.
- Ngày đi là hôm nay: bắt đầu từ giờ tạo làm tròn lên mốc 30 phút, kể cả khi có giờ đi, trừ chuyến trong ngày có giờ đi. Tạo sau 21:00 thì ngày 1 chỉ có gợi ý chưa xếp giờ.
- Nơi tham quan xếp trong 08:00–21:00; từ 21:00 tới 22:00 chỉ xếp nơi giải trí, mua sắm, ẩm thực, biển đã biết chắc còn mở, và không áp cho Thong thả. Hoạt động người dùng đã giữ không bị xét các giới hạn này.
- Được miễn điều kiện ≥ 1 hoạt động có giờ: ngày di chuyển liên tỉnh và ngày còn dưới 2 giờ trong phần 08:00–21:00 do giờ về, do giờ tạo khi đi hôm nay, hoặc do giờ đi của chuyến trong ngày.
- Giữa các hoạt động có quãng trống dành cho bữa ăn, cà phê, nhận và trả phòng. Contract chưa trả các quãng này; `activities` vẫn chỉ gồm nơi tham quan (AC-F14.10).
- Bữa ăn của ngày 1 theo cùng khung: chuyến từ 2 ngày có giờ đi muộn vẫn có đủ quán trưa, tối và tiền ăn ngày 1. Tiền ăn của lịch đã lưu vì vậy có thể đổi khi mở lại.

### 3.3 `Day`

| Field | Kiểu | Ghi chú |
|---|---|---|
| `date` | `YYYY-MM-DD` | |
| `dayIndex` | integer | 1 = ngày đi |
| `destinationId` | UUIDv7 | Điểm đến của ngày (ngày di chuyển liên tỉnh: điểm đến tới) |
| `isIntercityTravelDay` | boolean | Ngày di chuyển liên tỉnh (được miễn điều kiện ≥ 1 hoạt động có giờ) |
| `activities` | `Activity[]` | Theo `startTime` tăng dần |
| `legs` | `Leg[]` | Chặng giữa các hoạt động liền kề; ngày liên tỉnh có thêm chặng liên tỉnh |
| `diningOptions` | `DiningOption[]` | Quán ăn trưa, ăn tối, cà phê của ngày, tối đa 7 dòng (§3.7) |

### 3.4 `Activity`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `date` | `YYYY-MM-DD` | — | |
| `startTime`, `endTime` | `HH:mm` | — | Lịch có giờ: địa điểm luôn có thời lượng từ nguồn dữ liệu (AC-F19.2) — trừ hoạt động người dùng tự đặt giờ |
| `place` | `Place` | — | `place-api.md` §3.1. `place.origin` khác `catalog` là nơi tự thêm (§2.11) |
| `isPinned` | boolean | — | Hoạt động cố định (F-GD1-29) |
| `isManuallyEdited` | boolean | — | Đã sửa tay (F-GD1-28, dùng khi tạo lại) |
| `note` | string | ✔ | Từ v0.21. Ghi chú của người dùng, ≤ 500 ký tự. `null` = chưa có. Dữ liệu riêng tư (§3.15) |
| `budgetVnd` | integer | ✔ | Từ v0.21. Tiền dự kiến cho **cả nhóm** ở hoạt động này. `null` = chưa đặt; chi phí dùng giá của nơi. Khác `CostEstimate.budgetVnd` (ngân sách cả chuyến) |
| `backup` | `{ place: Place }` | ✔ | Từ v0.21. Nơi dự phòng, tối đa một. `null` = chưa có, hoặc nơi đó không còn trong dữ liệu |
| `warnings` | `ActivityWarning[]` | — | `{ type, relatedActivityId }`; `type` ∈ `time_overlap` (kèm id hoạt động chồng) · `outside_opening_hours` · `opening_hours_unknown` |

Ba field từ v0.21 chỉ có ở lịch trình đã lưu (§3.9), luôn có mặt kể cả khi `null`. Hoạt động trong phương án (`PlanOption`) không có ba field này. Backend lên từng phần nên có lúc chưa có `backup`: App coi field vắng như `null`.

Không có `kind`, `position`, `durationMinutes`, `version` riêng cho hoạt động: App lấy `place.type`, thứ tự trong mảng, `endTime − startTime`, `Itinerary.version`.

### 3.5 `UnscheduledSuggestion` — "gợi ý chưa xếp giờ"

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | Từ v0.20. Dùng cho §2.12. App không suy ra từ `place.id` |
| `place` | `Place` | — | |
| `reason` | enum | — | `visit_duration_unknown` — thiếu thời lượng, có cảnh báo (AC-F19.1, BRULE-ATP-39) · `no_time_slot` — ngày 1 khi tạo sau 20:00, hoặc sau 21:00 khi Backend bật lịch trải cả ngày (AC-F14.7) · `user_added` — người dùng thêm mà chưa có giờ hoặc thời lượng (từ v0.20, AC-F19.4). App gặp giá trị lạ thì hiện nơi, bỏ câu lý do |
| `date` | `YYYY-MM-DD` | ✔ | Gắn với một ngày khi `reason = no_time_slot`; ngày đã gửi khi `user_added`; `null` với `visit_duration_unknown` |

### 3.6 `Leg` — chặng di chuyển

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `scope` | enum | — | `intracity` nội thành · `intercity` liên tỉnh |
| `fromActivityId`, `toActivityId` | UUIDv7 | ✔ | Chặng liên tỉnh có thể không gắn hoạt động |
| `fromDestinationId`, `toDestinationId` | UUIDv7 | — | Bằng nhau khi `intracity` |
| `transportMode` | `TransportMode` | ✔ | Đúng một phương tiện, đúng danh sách liên tỉnh/nội thành BRULE-ATP-32 (AC-F20.1); ưu tiên phương tiện hiệu lực (AC-F20.3). Chặng `intercity` mang `intercityTransport` của chuyến đi (`trip-api.md` v0.2); `null` chỉ khi chuyến đi chưa chọn phương tiện liên tỉnh — App hiển thị "chưa xác định" như `duration` (AC-F20.2). Thời lượng, khoảng cách, nguồn của chặng `intercity` lấy từ bảng chặng liên tỉnh theo (điểm đến đi, điểm đến tới, phương tiện); không có dòng ⇒ `unknown`, vẫn giữ phương tiện đã chọn, không thay phương tiện khác (ADR-E05 sửa 09/12/2026 lần 2 S15–S17) |
| `duration` | `{ minutes, status }` | — | `minutes = null`, `status = unknown` ⇒ hiển thị "chưa xác định" (AC-F20.2) |
| `distance` | `{ meters, status }` | — | Như trên |
| `cost` | `{ amountVnd, status }` | — | Chi phí chặng cho cả nhóm: nội thành tính theo xe (AC-F24.7); liên tỉnh: chưa tính, luôn `null` + `unknown` và bật `CostEstimate.excludesIntercityTransport` (§3.8; CQ-IT-04 chốt 09/12/2026). Thiếu ⇒ `null` + `unknown` |
| `source` | `{ name, isEstimate, updatedAt }` | — | Nhãn nguồn hoặc ước tính (AC-F20.4, NFR-ATP-05) |
| `routeStatus` | enum | — | `available` · `unavailable` — có đường vẽ tuyến hay không (đường vẽ: `route-api.md` §2.1); chặng `intercity` luôn `unavailable` |

Chặng thiếu dữ liệu **không** làm phương án mất hợp lệ (BRULE-ATP-33).

### 3.7 `LodgingOptions` và `DiningOption`

| Kiểu | Field | Ghi chú |
|---|---|---|
| `LodgingOptions` | `destinationId`, `choices[]` | Mỗi điểm đến tối đa 3 lựa chọn, nơi có giá dùng được (đã biết, `per_room_night`) và giữ tổng chi phí trong ngân sách đứng trước, theo mức phù hợp sở thích, đánh giá; rồi nơi có giá vượt ngân sách, rẻ trước; nơi chưa có giá đứng cuối. Mỗi phương án có thể khác nhau (AC-F22.1, BRULE-ATP-28); dữ liệu ít hơn 3 thì chỉ trả số có (AC-F22.3) |
| `choices[]` | `rank` 1–3, `place`, `distance { meters, status }`, `isUsedForCost` | Thiếu giá, vị trí, đánh giá, khoảng cách ⇒ `null` + `unknown`, ghi rõ là thiếu (AC-F22.2). Mốc tính `distance`: CQ-IT-05. `isUsedForCost = true` ở `rank = 1` — "tính theo lựa chọn 1" (AC-F22.4) |
| `DiningOption` | `meal`, `rank`, `isSelected`, `place`, `isUsedForCost` | `meal` ∈ `lunch` · `dinner` · `cafe`; `rank` từ 1 trong từng bữa. Trưa, tối: 1 quán đang chọn (`isSelected`), 1 dự phòng; cà phê: 2 đang chọn, 1 dự phòng; thiếu dữ liệu thì ít hơn. Bữa nằm ngoài giờ của ngày đầu, ngày cuối thì không có dòng. Trong từng bữa xếp lần lượt theo: mở cửa đúng bữa, có khớp sở thích, trong 3 km, chưa gợi ý ở ngày trước, không phải quán chay (chỉ bữa trưa, tối), giá thật rồi giá ước tính theo loại rồi chưa có giá, giá không vượt mức trần mỗi suất, khớp nhiều sở thích hơn, quán đáng tin, không phải chuỗi, gần hơn, đánh giá (mức trần và quán đáng tin: BRULE-ATP-28); có giá là đã biết, `per_person`. Trưa, tối không có quán loại `cafe`, `dessert_drinks`, `bar`; không có quán ăn phù hợp thì bữa đó không có dòng (AC-F23.1, F23.3; TASK-141, 159); giá thiếu là `null`, không phải 0 (AC-F23.2). `isUsedForCost = true` ở quán trưa và quán tối đang chọn, không bao giờ ở cà phê (AC-F23.4). Lịch và phương án lưu trước v0.13: quán ăn thứ nhất là trưa, thứ hai là tối, dòng đầu mỗi bữa là đang chọn; tiền ăn tính theo §3.8 từ v0.13 (Bình chốt 25/12/2026). `costEstimate` trong bản chụp phương án cũ giữ số đã tính lúc tạo |

### 3.8 `CostEstimate` — chi phí ước tính

| Field | Kiểu | Ghi chú |
|---|---|---|
| `isEstimate` | boolean | Luôn `true` (BRULE-ATP-14) |
| `totalVnd` | integer | Tổng các nhóm **đã biết**, gồm dự phòng. Không dùng để xếp thứ tự phương án từ v0.14 |
| `budgetVnd` | integer | Ngân sách chuyến đi tại lúc tính |
| `isOverBudget` | boolean | Từ v0.18, phương án mới tạo: chỉ `packed` được vượt, tối đa 20% ngân sách. `balanced`, `relaxed` là `true`, hoặc `packed` vượt quá 20%, chỉ khi hệ thống đã hết cách giảm (BRULE-ATP-52). Mọi phương án đều `true`: `totalVnd` nhỏ nhất là mức thấp nhất hệ thống tìm được. Phương án tạo trước v0.18 và lịch đã chọn có thể vượt ở mọi mức |
| `overBudgetVnd` | integer | `totalVnd − budgetVnd` khi vượt, `0` khi không vượt (AC-F15.10, F24.3) |
| `isIncomplete` | boolean | Nhãn "ước tính chưa đủ" (AC-F24.1, BRULE-ATP-37). Luôn `true` khi `excludesIntercityTransport = true` |
| `excludesIntercityTransport` | boolean | `true` khi phương án hoặc lịch trình có ít nhất một chặng `intercity` mà chi phí chặng chưa tính vào `totalVnd` (`cost.amountVnd = null`). Không đổi `totalVnd`, `overBudgetVnd`, `isOverBudget`, `notIncluded` (không thêm `transport`). Tính lúc đọc, áp cả phương án tạo trước v0.7 (v0.7, CQ-IT-04) |
| `notIncluded` | `CostCategory[]` | Dòng "chưa gồm" — nhóm có khoản thiếu giá. `parking` không tính khi không áp dụng (AC-F24.9) |
| `travelerCountUsed` | integer | Số người dùng để tính |
| `isTravelerCountAssumed` | boolean | `true` ⇒ khoản theo đầu người ghi "tạm tính 1 người" (AC-F13.1, F24.4) |
| `categories[]` | `{ category, amountVnd, status, basedOnTopChoice, sources[] }` | `category` ∈ `CostCategory`; `amountVnd` = phần đã biết (`null` nếu không biết gì); `status` ∈ `known` · `partial` · `unknown` · `not_applicable`; `basedOnTopChoice = true` với `lodging`, `dining` (AC-F22.4, F23.4); `sources[] = { name, updatedAt }` (AC-F24.5) |
| `calculatedAt` | ISO UTC | |

Hiển thị khi `excludesIntercityTransport = true` (App): ghi "Chưa gồm chi phí di chuyển liên tỉnh" cạnh tổng tiền và cạnh dòng ngân sách; nếu `isOverBudget = false` thì ghi "Phần đã tính nằm trong ngân sách" thay cho câu khẳng định cả chuyến nằm trong ngân sách.

`CostCategory`: `transport` di chuyển · `lodging` lưu trú · `dining` ăn uống · `attraction_tickets` vé tham quan · `parking` gửi xe · `contingency` dự phòng.

Công thức (AC-F24.7, F24.2, F24.6; BRULE-ATP-38, 44, 46, 47): lưu trú = Σ theo từng điểm đến (giá phòng lựa chọn 1 của điểm đến × số đêm của điểm đến × số phòng), số phòng = ⌈số người ÷ 2⌉, số đêm của điểm đến = số ngày được chia cho điểm đó (điểm đến cuối trừ 1), tổng số đêm = ngày lịch − 1 · ăn uống = Σ theo từng ngày, số người × (giá quán trưa + giá quán tối + bữa sáng); bữa sáng ước tính bằng giá thấp hơn trong hai quán đó; chỉ cộng bữa có giá, thiếu bữa nào ⇒ `partial`; bữa nằm ngoài giờ của ngày đầu, ngày cuối không tính; không gồm cà phê (v0.13) · vé = giá vé × số người · nội thành theo xe · dự phòng = 10% tổng các nhóm đã biết, làm tròn lên bội 1.000 VND. Mọi số là VND số nguyên.

**Ngân sách riêng của hoạt động** (từ v0.21, `Activity.budgetVnd`; chỉ lịch trình đã lưu): thay giá vé của hoạt động đó trong `attraction_tickets` và **không nhân** số người. Hoạt động thiếu giá mà có ngân sách riêng thì tính là đã biết. Ví dụ 3 người, nơi A vé 40.000, nơi B chưa có giá: chưa đặt ngân sách thì vé = 120.000, `partial`; đặt 450.000 cho B thì vé = 120.000 + 450.000 = 570.000, `known`. `sources[]` không có dòng nào cho số người dùng nhập.

Ví dụ — một điểm đến, 3 người, 3 ngày lịch (2 đêm), phòng 600.000 VND/đêm (AC-F24.8), quán trưa và quán tối cùng giá 80.000 VND mỗi ngày, một vé tham quan thiếu giá:

```json
{
  "isEstimate": true,
  "totalVnd": 6237000, "budgetVnd": 10000000,
  "isOverBudget": false, "overBudgetVnd": 0,
  "isIncomplete": true, "excludesIntercityTransport": false, "notIncluded": ["attraction_tickets"],
  "travelerCountUsed": 3, "isTravelerCountAssumed": false,
  "categories": [
    { "category": "lodging", "amountVnd": 2400000, "status": "known", "basedOnTopChoice": true,
      "sources": [ { "name": "Nguồn dữ liệu địa điểm", "updatedAt": "2026-10-20T00:00:00Z" } ] },
    { "category": "dining", "amountVnd": 2160000, "status": "known", "basedOnTopChoice": true,
      "sources": [ { "name": "Nguồn dữ liệu địa điểm", "updatedAt": "2026-10-20T00:00:00Z" } ] },
    { "category": "attraction_tickets", "amountVnd": 360000, "status": "partial", "basedOnTopChoice": false,
      "sources": [ { "name": "Nguồn dữ liệu địa điểm", "updatedAt": "2026-10-20T00:00:00Z" } ] },
    { "category": "transport", "amountVnd": 750000, "status": "known", "basedOnTopChoice": false,
      "sources": [ { "name": "Dịch vụ tuyến đường", "updatedAt": null } ] },
    { "category": "parking", "amountVnd": null, "status": "not_applicable", "basedOnTopChoice": false, "sources": [] },
    { "category": "contingency", "amountVnd": 567000, "status": "known", "basedOnTopChoice": false, "sources": [] }
  ],
  "calculatedAt": "2026-10-26T07:05:30Z"
}
```

(Lưu trú 2 phòng × 2 đêm × 600.000 = 2.400.000; ăn uống 3 ngày × 3 người × (trưa 80.000 + tối 80.000 + sáng 80.000) = 2.160.000. 2.400.000 + 2.160.000 + 360.000 + 750.000 = 5.670.000; dự phòng 567.000; tổng 6.237.000.)

### 3.9 `Itinerary` — lịch trình đã lưu

| Field | Kiểu | Ghi chú |
|---|---|---|
| `tripId` | UUIDv7 | Một chuyến đi tối đa một lịch trình |
| `version` | integer | ≥ 1, tăng mỗi lần lưu (chọn thay, sửa tay, đánh dấu cố định) — chống ghi đè AC-F28.9 |
| `sourceOptionKind` | enum | `valid` · `alternative` |
| `timezone` | IANA | |
| `mismatch` | `{ isMismatched, reasons[] }` | Như `Trip.itineraryMismatch(Reasons)` — App hiện cảnh báo lệch + gợi ý tạo lại (AC-F27.4, F33.5) |
| `days` | `Day[]` | Ngày theo phương án đã chọn — không tự đổi khi chuyến đi đổi ngày |
| `unscheduledSuggestions` | `UnscheduledSuggestion[]` | |
| `lodgingOptions` | `LodgingOptions[]` | |
| `costEstimate` | `CostEstimate` | Tính theo ngân sách, số người hiện tại |
| `selectedAt`, `updatedAt` | ISO UTC | |

### 3.10 Ngoài phạm vi kiểu dữ liệu

Không có field "mức phù hợp sở thích" trong response — mức phù hợp chỉ dùng để xếp ở Backend (AC-F21.4). Không có field giá đặt chỗ, liên kết affiliate (SOW §8).

### 3.11 Dữ liệu gửi nhà cung cấp AI (INT-01) — khai Data safety

| Gửi | Không gửi |
|---|---|
| Điểm đến và thứ tự; ngày đi, ngày về, số ngày lịch; khung giờ mỗi ngày; ngân sách; số người (hoặc 1 tạm tính); sở thích hiệu lực; phương tiện hiệu lực; hoạt động cố định/sửa tay khi tạo lại (nơi tự thêm chỉ gửi khoảng giờ đã bận và nhãn chung "Nơi tự thêm", từ v0.20); danh sách địa điểm ứng viên của điểm đến (id, tên, loại, nhãn sở thích, giờ mở cửa, thời lượng, giá); khi gọi thêm vì các phương án quá giống nhau: id địa điểm của từng phương án ở lần gọi trước trong cùng job (TASK-041); số nơi mục tiêu mỗi ngày của từng phương án, tính từ khung giờ (TASK-139) — ngoài mục này, đúng đầu vào lập lịch F-GD1-12 | Ghi chú, ngân sách riêng, nơi dự phòng của hoạt động (từ v0.21); tên, địa chỉ, toạ độ của nơi tự thêm; email, mã tài khoản, mã danh tính IdP, tuổi và phong cách trong hồ sơ, lý do báo phương án (F-GD1-40), bất kỳ dữ liệu nào của tài khoản khác |

Nhà cung cấp lưu dữ liệu bao lâu: **Chờ quyết (OQ-27)**, gắn ADR-E03.

### 3.12 `ItineraryOptimization` — đề xuất sắp lại (§2.10)

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `baseVersion` | integer | — | `Itinerary.version` dùng để tính |
| `goal` | enum | — | `less_travel_time` |
| `outcome` | enum | — | `improved` · `no_improvement` · `insufficient_data` · `no_days_left` |
| `travelMinutes` | `{ before, after }` | ✔ | Tổng phút đi đường của các ngày `changed` và `unchanged` |
| `days[]` | array | — | Mọi ngày của lịch trình, theo `dayIndex` |
| `days[].date`, `dayIndex` | | — | Như `Day` §3.3 |
| `days[].status` | enum | — | `changed` · `unchanged` · `skipped` |
| `days[].skipReason` | enum | ✔ | Khi `skipped`: `not_upcoming` (hôm nay hoặc đã qua) · `intercity_travel_day` · `route_data_missing` |
| `days[].travelMinutes` | `{ before, after }` | ✔ | `null` khi `skipped` |
| `days[].activities[]` | array | — | Chỉ khi `changed`: mọi hoạt động của ngày theo thứ tự mới; rỗng ở trạng thái khác |
| `…activities[].activityId` | UUIDv7 | — | Id hoạt động trong lịch trình |
| `…activities[].startTime`, `endTime` | `HH:mm` | — | Giờ mới |
| `…activities[].previousStartTime` | `HH:mm` | — | Giờ bắt đầu trong lịch hiện tại (App ghi "Trước ở {giờ}" khi khác) |
| `…activities[].isHeld` | boolean | — | `true` khi hoạt động cố định hoặc đã sửa tay nên giữ nguyên chỗ |

### 3.13 `ItineraryResult` — kết quả thêm một nơi (§2.11)

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `itinerary` | `Itinerary` | — | Lịch sau khi thêm |
| `changedActivityIds` | UUIDv7[] | — | Hoạt động vừa thêm; rỗng khi vào "Chưa xếp giờ" |
| `unscheduledSuggestionId` | UUIDv7 | ✔ | Có khi nơi vào "Chưa xếp giờ" |

### 3.14 Riêng tư của nơi tự thêm

Tên, địa chỉ, toạ độ nơi tự thêm có thể là nhà riêng, nên từ v0.20:

1. Không gửi cho nhà cung cấp AI (§3.11, `assistant-api.md` §3.6).
2. Không có trong chuyến chia sẻ và bản người khác chép (`community-api.md` §2.9, §3.4).
3. Nơi ghim: chỉ gửi toạ độ tới nguồn tuyến để tính chặng, không kèm tên hay tài khoản. Tuyến có nơi tự thêm không ghi vào bộ nhớ đệm tuyến.
4. Không ghi vào nhật ký hệ thống.
5. Xoá hoạt động khỏi lịch, hoặc bỏ dòng "Chưa xếp giờ", chưa xoá nơi tự thêm, để App hoàn tác qua §2.8. Xoá chuyến hoặc tài khoản thì xoá thật (`trip-api.md` §2.6).

### 3.15 Riêng tư của ghi chú, ngân sách riêng, nơi dự phòng

Người dùng có thể ghi thông tin cá nhân vào ghi chú, nên từ v0.21:

1. Không gửi cho nhà cung cấp AI: tạo lịch, tạo lại lịch, La Cà.
2. Không có trong chuyến chia sẻ và bản người khác chép. Khi chủ chuyến bật "Chi phí", tổng tiền chia sẻ có gồm ngân sách riêng, không ghi rõ thuộc hoạt động nào.
3. Không ghi nội dung ghi chú vào nhật ký hệ thống.
4. Xoá hoạt động, chuyến hoặc tài khoản thì xoá thật. Response của §2.6, §2.11 lưu theo `Idempotency-Key` có thể còn bản sao cũ của ghi chú cho tới khi key hết hạn (24 giờ); xoá chuyến thì xoá ngay (`trip-api.md` §2.6).

## 4. Mã lỗi

Mã chung: `account-api.md` §4.1. `TRIP_NOT_FOUND`: `trip-api.md` §4.

### 4.1 Lỗi HTTP

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `PLANNER_JOB_NOT_FOUND` | 404 | Không tìm thấy lượt tạo lịch trình. | Generation job not found. |
| `PLANNER_JOB_ALREADY_RUNNING` | 409 | Chuyến đi đang được tạo lịch trình, vui lòng chờ. | An itinerary is already being generated for this trip. |
| `PLANNER_JOB_NOT_COMPLETED` | 409 | Lịch trình chưa tạo xong. | The job has not completed yet. |
| `PLANNER_OPTION_NOT_FOUND` | 404 | Không tìm thấy phương án. | Option not found. |
| `PLANNER_OPTIONS_DISCARDED` | 410 | Các phương án này không còn. Vui lòng mở lại chuyến đi. | These options are no longer available. Please reopen the trip. |
| `PLANNER_REPORT_INVALID` | 422 | Nội dung báo chưa hợp lệ. | Invalid report. |
| `PLANNER_REPORT_REASON_TOO_LONG` | 422 (fieldError) | Lý do quá dài. | Reason is too long. |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. | This trip has no itinerary yet. |
| `ITINERARY_VERSION_CONFLICT` | 409 | Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The itinerary was changed on another device. Please reload. |
| `ITINERARY_PROPOSAL_EXPIRED` | 409 | Đề xuất này đã quá giờ. Bạn nhờ La Cà lại nhé. | This suggestion has expired. Please ask again. |
| `ITINERARY_VALIDATION_FAILED` | 422 | Chỉnh sửa chưa hợp lệ. | Invalid itinerary changes. |
| `ITINERARY_ACTIVITY_NOT_FOUND` | 404 / 422 (fieldError) | Không tìm thấy hoạt động. | Activity not found. |
| `ITINERARY_ACTIVITY_TIME_INVALID` | 422 (fieldError) | Giờ bắt đầu phải trước giờ kết thúc. | Start time must be before end time. |
| `ITINERARY_TIME_FORMAT_INVALID` | 422 (fieldError) | Giờ không đúng định dạng. | Invalid time format. |
| `ITINERARY_DAYS_MISMATCH` | 422 (fieldError) | Danh sách ngày không khớp lịch trình. | Days do not match the itinerary. |
| `ITINERARY_ACTIVITY_DUPLICATED` | 422 (fieldError) | Hoạt động bị lặp. | Duplicate activity. |
| `ITINERARY_PLACE_NOT_ALLOWED` | 422 (fieldError) | Địa điểm không thuộc điểm đến của chuyến đi. | Place is not in this trip's destinations. |
| `ITINERARY_CUSTOM_PLACE_INVALID` | 422 (fieldError) | Tên hoặc vị trí của nơi này chưa hợp lệ. | The name or location of this place is not valid. |
| `ITINERARY_ACTIVITY_CROSSES_MIDNIGHT` | 422 (fieldError) | Hoạt động phải kết thúc trong cùng ngày. Hãy chọn giờ sớm hơn hoặc rút ngắn thời lượng. | The activity must end on the same day. Choose an earlier time or a shorter duration. |
| `ITINERARY_DURATION_OUT_OF_RANGE` | 422 (fieldError) | Thời lượng từ 5 phút đến 24 giờ. | Duration must be 5 minutes to 24 hours. |
| `ITINERARY_SUGGESTION_NOT_FOUND` | 404 | Gợi ý này không còn. | This suggestion is no longer available. |
| `ITINERARY_NOTE_TOO_LONG` | 422 (fieldError) | Ghi chú tối đa 500 ký tự. | The note can have at most 500 characters. |
| `ITINERARY_BUDGET_OUT_OF_RANGE` | 422 (fieldError) | Ngân sách phải từ 1 đồng đến 10 tỷ đồng. | The budget must be between 1 and 10,000,000,000 VND. |
| `ITINERARY_BACKUP_NOT_ALLOWED` | 422 (fieldError) | Không chọn được nơi này làm dự phòng. | This place cannot be used as a backup. |
| `ITINERARY_NO_BACKUP` | 422 | Hoạt động này chưa có nơi dự phòng. | This activity has no backup place. |
| `ITINERARY_BACKUP_OUTSIDE_TRIP` | 422 | Nơi dự phòng không còn thuộc điểm đến của chuyến. Bạn chọn nơi khác nhé. | The backup place is no longer in this trip's destinations. Please choose another place. |

### 4.2 Mã thất bại của job (`PlanJob.failure.code`, trong response `200`)

| Code | messageVi | messageEn | Nguồn |
|---|---|---|---|
| `PLANNER_AI_UNAVAILABLE` | Chưa tạo được lịch trình do dịch vụ AI đang lỗi. Lịch trình đã lưu (nếu có) được giữ nguyên. | Could not generate itineraries: AI service error. Your saved itinerary is unchanged. | AC-F14.4 · SOW §9.1 |
| `PLANNER_TIMEOUT` | Tạo lịch trình quá lâu, vui lòng thử lại. | Generation took too long, please retry. | OQ-22 |
| `PLANNER_NO_OPTION` | Chưa tạo được phương án nào cho chuyến đi này. Bạn thử đổi ngày hoặc điểm đến. | No itinerary option could be generated for this trip. | AC-F14.1 · lifecycle §9 |
| `PLANNER_PLACE_DATA_UNAVAILABLE` | Điểm đến chưa đủ dữ liệu để tạo lịch trình. | Not enough place data for this destination yet. | AC-F34.1, F34.4 |
| `PLANNER_INTERNAL_ERROR` | Có lỗi khi tạo lịch trình, vui lòng thử lại. | Something went wrong, please retry. | — |

## 5. Mock

Kịch bản job chọn theo `budgetVnd` của chuyến đi (chỉ môi trường thử, ADR-E07 *Proposed*). Job mock đi qua 4 `stage`, mỗi giai đoạn 1,5 giây, trừ khi ghi khác.

| `budgetVnd` | Kết quả job |
|---|---|
| Giá trị khác bảng này | `succeeded`, 3 phương án `valid` với `pace` lần lượt `packed`, `balanced`, `relaxed`. Vượt ngân sách hay không theo chi phí tính được, không gắn với `rank`. Ba phương án chỉ đủ ở chuyến 1 ngày; dài hơn thì ít phương án hơn vì dữ liệu mẫu mỗi điểm đến chỉ có 6 điểm tham quan (`place-api.md` §5) |
| `1000001` | `failed` · `PLANNER_AI_UNAVAILABLE` |
| `1000002` | `failed` · `PLANNER_NO_OPTION` |
| `1000003` | `succeeded`, đúng 1 phương án `alternative` có 2 vi phạm (`outside_opening_hours`, `time_overlap`) |
| `1000004` | Mỗi giai đoạn 10 giây (thử màn chờ, mở lại chuyến đi, huỷ) rồi `succeeded` |
| `1000005` | `succeeded`, 2 phương án khác `pace` |
| `1000006` | `succeeded`, phương án 1 có `isIncomplete = true`, `notIncluded = ["attraction_tickets"]` |
| `1000007` | `succeeded`; lịch trình sau khi chọn có 4 địa điểm có toạ độ + 1 thiếu toạ độ, 1 chặng `routeStatus = unavailable` (dùng chung mock `route-api.md`) |
| `1000008` | `failed` · `PLANNER_TIMEOUT` sau 60 giây |

Khác:

- `travelerCount = null` ⇒ mọi phương án `isTravelerCountAssumed = true`, `travelerCountUsed = 1`.
- Chuyến đi mock `01900000-0000-7000-8000-0000000b0001` (Bearer `mock:user-a`) đã có lịch trình `version = 2`, 3 ngày Đà Nẵng – Hội An.
- `PUT …/activities` có hai hoạt động giao giờ ⇒ `200` + cảnh báo `time_overlap`; `startTime` sau `endTime` ⇒ `422`; `version` khác hiện tại ⇒ `409`.
- `POST …/report` lần hai cùng `optionId` ⇒ `200` cùng `reportId`.
- `POST …/optimizations` với lịch trình mock: ngày 1 `not_upcoming` nếu là hôm nay, ngày còn lại tính theo quy tắc §2.10 với tuyến mock.
- `PATCH …/activities/{id}` với `note` 501 ký tự ⇒ `422`, fieldError `ITINERARY_NOTE_TOO_LONG`; `POST …/backup-swap` khi chưa có dự phòng ⇒ `422 ITINERARY_NO_BACKUP`. Chạy bằng code thật, không có giá trị riêng cho mock.

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.1 | 24/10/2026 | Khởi tạo: 9 endpoint — job tạo phương án (tạo, trạng thái + giai đoạn, huỷ chờ DX-03), danh sách phương án, báo phương án không phù hợp, chọn phương án, xem lịch trình, lưu sửa tay, đánh dấu cố định; kiểu `PlanOption`, `Itinerary`, `Leg`, `CostEstimate`; dữ liệu gửi AI. Áp mặc định ⏳ của `_conventions.md` §6 (202 + `jobId` + hỏi trạng thái; ADR-E03 còn *Proposed*). Nguồn: PRD-GD1 v2.0 | CASC-E-005 |
| v0.2 | 01/12/2026 | Đồng bộ PRD-GD1 v2.2 (hiệu chỉnh 26/10/2026). §3.2 "Phương án hợp lệ": miễn thêm ngày có khung giờ còn lại dưới 2 giờ do giờ đi, giờ về (AC-F14.9, BRULE-ATP-45). §3.8 công thức: lưu trú theo số đêm từng điểm đến, ăn uống cộng theo từng ngày với giá lựa chọn 1 dùng cho cả 3 bữa (AC-F24.7, BRULE-ATP-46). Không đổi endpoint, field, kiểu hay mã lỗi; ví dụ 6.237.000 giữ nguyên | CASC-E-009 |
| v0.3 | 01/12/2026 | §3.6 `Leg.transportMode` cho phép `null` với chặng `intercity` khi chưa đề xuất được phương tiện (FR-BE-29 chưa có) — ngày liên tỉnh vẫn có chặng liên tỉnh với thời lượng, khoảng cách, chi phí `unknown` (Bình chốt 01/12/2026, TASK-012). Không đổi endpoint, mã lỗi | CASC-E-010 |
| v0.4 | 03/12/2026 | §2.5 làm rõ: đã có báo cáo cho `optionId` ⇒ `200` kèm báo cáo cũ, kể cả khi phương án đã bị bỏ; báo lần đầu khi phương án đã bị bỏ ⇒ `410`. Tạm áp CQ-IT-01 (1.000 ký tự), CQ-TR-05 (xoá chuyến đi xoá báo cáo) (Bình chốt 03/12/2026, TASK-019). Không đổi endpoint, field, mã lỗi | CASC-E-011 |
| v0.5 | 08/12/2026 | Chốt CQ-IT-02 (giờ bắt đầu bằng giờ kết thúc ⇒ chặn, `422` như hiện có) và CQ-IT-06 (hoạt động giữ lại rơi ngoài ngày mới ⇒ job `failed` `PLANNER_NO_OPTION`, giữ lịch trình cũ). Không đổi shape, không mã mới (Bình chốt 08/12/2026) | CASC-E-012 |
| v0.6 | 09/12/2026 | §3.6 chặng `intercity`: `transportMode` = `intercityTransport` của chuyến đi; thời lượng, khoảng cách, nguồn từ bảng chặng liên tỉnh; thiếu dòng ⇒ `unknown`, giữ phương tiện; `routeStatus` luôn `unavailable`. Chi phí vẫn chờ CQ-IT-04. Không đổi field, kiểu, mã lỗi (Bình chốt 09/12/2026, TASK-036) | CASC-E-016 |
| v0.7 | 10/12/2026 | §3.8 thêm `excludesIntercityTransport` (boolean, luôn có): `true` khi có chặng `intercity` chưa tính tiền ⇒ `isIncomplete = true`; tính lúc đọc cho cả phương án, lịch trình cũ. `totalVnd`, `overBudgetVnd`, `isOverBudget`, `notIncluded` giữ nguyên. §3.6 chi phí chặng liên tỉnh giữ `unknown`. Đóng CQ-IT-04 (Bình chốt 09/12/2026, TASK-038) | CASC-E-018 |
| v0.8 | 12/12/2026 | §3.11 cột "Gửi" thêm id địa điểm của từng phương án ở lần gọi AI trước trong cùng job, chỉ khi gọi thêm vì các phương án quá giống nhau. Chỉ là id đã có trong danh sách ứng viên, không có dữ liệu người dùng mới. Không đổi endpoint, request, response hay mã lỗi (Bình chốt 12/12/2026, TASK-041) | CASC-E-019 |
| v0.9 | 17/12/2026 | §2.2 ghi con số đang áp tạm cho OQ-22: 55 giây toàn job, mỗi lần gọi AI tối đa 25 giây, thử lại 1 lần khi AI lỗi máy chủ, lỗi mạng hoặc quá giờ (BUG-008); OQ-22 vẫn mở. Không đổi endpoint, request, response hay mã lỗi | CASC-E-022 |
| v0.10 | 18/12/2026 | Gỡ §2.3 `POST …/plan-jobs/{jobId}/cancel` (scaffold, chưa build, App chưa dùng): DX-03 chốt GĐ1 không cho người dùng huỷ. Bỏ `user_request` khỏi `cancelReason`, bỏ mã `409 PLANNER_JOB_NOT_CANCELLABLE`, sơ đồ trạng thái bỏ nhánh người dùng huỷ. Không đổi endpoint đang chạy (Bình chốt 18/12/2026) | CASC-E-026 |
| v0.11 | 21/12/2026 | Thêm §2.10 `POST …/itinerary/optimizations` (xem trước sắp lại thứ tự trong ngày cho bớt thời gian đi đường, không lưu; áp dụng qua §2.8) và kiểu §3.12 `ItineraryOptimization`. §2.8 thêm field tuỳ chọn `isManuallyEdited` (additive) để hoàn tác trả cả cờ. Không mã lỗi mới (CR-010) | CASC-E-032 |
| v0.12 | 21/12/2026 | §2.8 thêm field tuỳ chọn `validUntil` và lỗi `409 ITINERARY_PROPOSAL_EXPIRED`: máy chủ kiểm hạn đề xuất của La Cà lúc lưu. CR-011 | CASC-E-033 |
| v0.13 | 21/12/2026 | §3.7 `DiningOption` thêm `meal`, `isSelected`; mỗi ngày có quán trưa, quán tối, cà phê (tối đa 7 dòng thay vì 3), `isUsedForCost` ở quán trưa và tối. §3.8 tiền ăn cộng theo từng bữa. §2.8 `days[].meals[]` thay `days[].diningPlaceIds`. Không đổi endpoint, mã lỗi (Bình chốt 21/12/2026, TASK-080, 081; BRULE-ATP-28, 46 chờ Sang xác nhận) | CASC-E-034 |
| v0.14 | 27/12/2026 | §3.2 thêm `pace` (nhịp đi, có thể `null`). **Breaking:** `rank` đổi nghĩa từ thứ hạng theo ngân sách sang thứ tự theo nhịp đi; kiểu và khoảng giá trị giữ nguyên. §3.11 thêm số nơi mục tiêu mỗi ngày. §5 mock theo nhịp. Không đổi endpoint, mã lỗi. App ACK trước khi merge (CR-015, TASK-138 → 140; Bình chốt hướng 27/12/2026, chờ Sang duyệt) | CASC-E-038 |
| v0.15 | 28/12/2026 | §3.7 ghi lại thứ tự `LodgingOptions`, `DiningOption`: ưu tiên nơi có giá; bữa trưa, tối không lấy quán cà phê, tráng miệng, bar. Không đổi field, kiểu, endpoint, mã lỗi (TASK-141; Bình chốt nội dung 28/12/2026, chờ Sang duyệt qua PR travel-spec #171). v0.14 để cho CR-015 ở PR travel-spec #168 | CASC-E-039 |
| v0.16 | 28/12/2026 | §3.7 `LodgingOptions`: nơi vừa ngân sách đứng trước, rồi nơi vượt ngân sách rẻ trước, nơi chưa có giá đứng cuối; xét riêng từng phương án nên ba phương án có thể khác nơi ở. Không đổi field, kiểu, endpoint, mã lỗi (TASK-157; Sang duyệt theo đề xuất, Bình báo lại 28/12/2026) | CASC-E-040 |
| v0.17 | 28/12/2026 | §3.7 `DiningOption`: đổi thứ tự chọn quán theo BRULE-ATP-28. Không đổi field, kiểu, số dòng, endpoint, mã lỗi (TASK-159; Sang đồng ý, Bình báo lại 28/12/2026) | CASC-E-041 |
| v0.18 | 29/12/2026 | §3.8 `isOverBudget`: chỉ phương án `packed` được vượt ngân sách, tối đa 20%, khi hệ thống còn cách giảm. Không đổi field, kiểu, endpoint, mã lỗi (TASK-160; Bình chốt hướng 29/12/2026; Sang đồng ý, Bình báo lại 29/12/2026) |
| v0.19 | 29/12/2026 | §3.2: luật khung ngày khi Backend bật lịch trải cả ngày (mặc định tắt): 07:00–22:00, giờ đi chỉ cắt chuyến trong ngày, có quãng trống cho bữa ăn và nghỉ. §3.5 `no_time_slot` theo mốc mới. Không đổi field, kiểu, endpoint, mã lỗi, nhưng **đổi nghĩa** `departureTime`: App ACK trước khi merge (CR-016, TASK-161, 162; Bình chốt, Sang xác nhận 29/12/2026 (Bình báo lại)) | CASC-E-043 |
| v0.20 | 29/12/2026 | Thêm §2.11 thêm một nơi (nơi có sẵn, tự gõ, ghim), §2.12 bỏ một dòng "Chưa xếp giờ", §3.13 `ItineraryResult`, §3.14 riêng tư; `UnscheduledSuggestion.id`, `reason = user_added`; 4 mã lỗi mới. §2.1, §2.6 cách giữ nơi tự thêm khi tạo lại và chọn phương án. §2.8 nhận nơi tự thêm của chính chuyến. §3.11 không gửi AI tên, địa chỉ, toạ độ nơi tự thêm. Không đổi hay bỏ field cũ (CR-019; Bình chốt; Sang đồng ý, Bình báo lại 29/12/2026) | CASC-E-044 |
| v0.21 | 30/12/2026 | `Activity` thêm `note`, `budgetVnd`, `backup`; §2.9 nhận thêm `note`, `budgetVnd`, `backupPlaceId`, `isPinned` không còn bắt buộc; §2.8 nhận ba giá trị này khi `id = null`; thêm §2.13 đổi sang dự phòng, §3.15 riêng tư, 5 mã lỗi. §2.6 cách giữ ba giá trị khi chọn phương án; §3.8 ngân sách riêng thay giá vé. Không đổi hay bỏ field cũ; body và response cũ của §2.9 vẫn dùng được (CR-022, travel-backend issue 114, TASK-189 → 192; Bình chốt CQ-IT-11, CQ-IT-12 ngày 30/12/2026; **phạm vi và CQ-IT-03: Bình chọn A, 30/12/2026; Sang xác nhận, Bình báo lại 31/12/2026**) | CASC-E-054 |
| v0.22 | 31/12/2026 | Quyền theo vai trò thành viên (`403 TRIP_NOT_OWNER`, `TRIP_NOT_EDITOR`). Không đổi field, endpoint (CR-027, TASK-213) | CASC-E-061 |

## 7. Câu hỏi mở

| ID | Câu hỏi | Ảnh hưởng | Đề xuất người quyết |
|---|---|---|---|
| DX-03 | **Đã chốt 18/12/2026 (Bình):** GĐ1 không cho người dùng huỷ, gỡ §2.3 (v0.10). Câu hỏi gốc: Có cho người dùng huỷ lượt tạo phương án đang chạy không? (§2.3 dựng sẵn, App chưa dùng) | §2.3 | Chủ dự án |
| OQ-22 | Ngưỡng dừng chờ AI và số lần thử lại (quyết `PLANNER_TIMEOUT`) | §2.2 | Backend TL |
| OQ-16 | Giới hạn số lần tạo phương án mỗi người | §2.1 | Backend TL |
| OQ-27 | Nhà cung cấp AI giữ dữ liệu gửi đi bao lâu | §3.11 | Backend TL + chủ dự án |
| CQ-IT-01 | Độ dài tối đa lý do báo phương án (tạm 1.000 ký tự) | §2.5 | Backend TL |
| CQ-IT-02 | **Đã chốt 08/12/2026 (Bình):** chặn, điều kiện lưu `endTime > startTime`, trả `422` như §2.8. Câu hỏi gốc: Hoạt động có giờ bắt đầu bằng giờ kết thúc: chặn hay cho qua? BRULE-ATP-35 chỉ chặn "bắt đầu sau kết thúc" | §2.8 | Chủ dự án |
| CQ-IT-03 | **Bình chọn A, 30/12/2026; Sang xác nhận, Bình báo lại 31/12/2026.** "Đổi thứ tự" hoạt động: suy từ giờ (tạm) hay là thứ tự riêng độc lập với giờ? A: giữ theo giờ (CR-022) | §2.8 | Chủ dự án + designer |
| CQ-IT-04 | **Đã chốt 09/12/2026 (Bình):** GĐ1 chưa tính tiền chặng liên tỉnh (`unknown`); thêm cờ `excludesIntercityTransport`, ép `isIncomplete = true`; không thêm `transport` vào `notIncluded`, không thêm enum (v0.7). Câu hỏi gốc: Chi phí chặng liên tỉnh tính theo người hay theo xe? AC-F24.7 chỉ nêu nội thành theo xe | §3.6, §3.8 | Chủ dự án |
| CQ-IT-05 | "Khoảng cách" của lựa chọn lưu trú (AC-F22.2) đo tới đâu (trung tâm điểm đến, địa điểm tham quan đầu ngày…)? | §3.7 | Chủ dự án |
| CQ-IT-06 | **Đã chốt 08/12/2026 (Bình):** dừng tạo lại trước khi gọi AI, job `failed` với `PLANNER_NO_OPTION`, lịch trình cũ giữ nguyên; không thêm mã lỗi. Câu hỏi gốc: Tạo lại sau khi đổi ngày: hoạt động cố định/sửa tay rơi vào ngày không còn trong chuyến đi thì xử lý thế nào? | §2.1 · F-GD1-29, 30 | Chủ dự án |
| CQ-IT-07 | Tạo phương án cho chuyến đi đã lưu nhưng ngày đi đã qua: chặn hay cho chạy? BRULE-ATP-25 chỉ áp lúc tạo chuyến đi | §2.1 | Chủ dự án |
| CQ-IT-08 | **Đã chốt 29/12/2026 (Bình):** không giữ, lúc xếp giờ App hỏi lại. Câu hỏi gốc: Thêm nơi mà chưa xếp được giờ: có giữ `startTime`, `durationMinutes` đã gửi không? | §2.11 | Bình |
| CQ-IT-09 | **Đã chốt 29/12/2026 (Bình):** đổi dòng đó thành `user_added` với `date` vừa gửi, để không mất khi chọn phương án mới. Câu hỏi gốc: Nơi có sẵn đang ở "Chưa xếp giờ" vì lý do khác, người dùng thêm lại thì sao? | §2.11, §2.6 | Bình |
| CQ-IT-10 | **Đã chốt 29/12/2026 (Bình):** giữ tới khi xoá chuyến hoặc tài khoản, như khi xoá hoạt động. Câu hỏi gốc: Bỏ nơi tự thêm khỏi "Chưa xếp giờ" (§2.12) có xoá luôn tên, vị trí không? | §2.12, §3.14 | Bình |
| CQ-IT-11 | **Đã chốt 30/12/2026 (Bình):** tiền cả nhóm. Câu hỏi gốc: Ngân sách riêng của một hoạt động là tiền cả nhóm hay một người? | §2.9, §3.8 | Bình |
| CQ-IT-12 | **Đã chốt 30/12/2026 (Bình):** mất, App báo trước. Câu hỏi gốc: Tạo lại lịch mà nơi có ghi chú không còn trong phương án mới thì sao? | §2.6 | Bình |
