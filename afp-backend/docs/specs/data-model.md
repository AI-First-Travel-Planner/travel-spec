# Data model — afp-backend (v2)

> **Trạng thái:** bản nháp chờ Backend TL duyệt · 16/11/2026.
> **Thay cho:** "Database Architecture" 40 bảng (Notion, bản v1) — giữ ý tưởng, sửa cho khớp ADR, contract và schema đang chạy.
> **Vai trò:** bản đồ dữ liệu chung của cả hệ, nối tiếp `architecture.md` §4. **Không phải nguồn migration**: bảng chỉ được tạo khi có TASK, mục §5b của phiếu trích từ đây, số version giữ trong `travel-backend/docs/db/MIGRATIONS.md`.
> **Thứ tự nguồn khi mâu thuẫn:** DECISIONS > ADR > contract (`afp-ecosystem/api-contracts/`) > tài liệu này > phiếu TASK. Thấy lệch ⇒ sửa tài liệu này qua PR spec, không tự chế trong code.

Ký hiệu trạng thái: ✅ đã chạy trên `main` · 📝 GĐ1, chốt chi tiết ở TASK ghi kèm · ⏳ chờ ADR/câu hỏi mở · 🔵 GĐ2 · 🟣 GĐ3.

---

## 1. Quy ước chung (áp mọi bảng)

| Mã | Quy ước | Nguồn |
|---|---|---|
| DB-01 | Khoá chính `id uuid` — **UUIDv7 sinh ở ứng dụng** (`common/id/UuidV7`), không dùng `BIGINT`/`serial`. Bảng nối có thể dùng PK ghép | architecture §1, `_conventions.md` §4 |
| DB-02 | Tên bảng, cột: `snake_case`, **số ít** (`trip`, không `trips`). JSON ra API là camelCase | rule 04 |
| DB-03 | Thời điểm: `timestamptz`, lưu **UTC**. Mọi bảng có `created_at`; bảng sửa được có thêm `updated_at` (ứng dụng ghi, không dùng trigger) | rule 04 |
| DB-04 | Ngày/giờ địa phương: `date` / `time` + cột `timezone` (IANA) ở bảng gốc (vd `trip.timezone`) | BRULE-ATP-04 |
| DB-05 | Tiền: `bigint`, **VND số nguyên**, tên cột hậu tố `_vnd` | rule 04 |
| DB-06 | **Thiếu ≠ 0**: không biết ⇒ `NULL` (+ cột `*_status` = `unknown` khi API cần trạng thái). Không ghi 0, không ghi giá trị đoán | BRULE-ATP-13, 19, 33, 37 |
| DB-07 | Enum lưu `varchar` giá trị **`snake_case` chữ thường** đúng contract (vd `queued`, `per_person`). Không dùng kiểu `ENUM` của Postgres. Enum sở thích/phong cách/phương tiện chỉ kiểm ở code; cột trạng thái (máy trạng thái) có thêm `CHECK … IN (…)` | `_conventions.md` §4, V2, V4 |
| DB-08 | Tập enum nhỏ của một bản ghi (vd sở thích) lưu `varchar(32)[]`, không tách bảng danh mục + bảng nối. Có giá trị thì `cardinality ≥ 1`, trống thì `NULL` | `account-api.md` §3.3, V4 |
| DB-09 | **Xoá tài khoản xoá thật**: mọi FK trỏ về dữ liệu của người dùng (`account`, `trip`, …) dùng `ON DELETE CASCADE`. Ngoại lệ có chủ đích ghi rõ tại bảng (vd `deletion_log` không FK) | ADR-E02 §6, Luật 91/2025, Google Play |
| DB-10 | Kiểm quyền theo đối tượng: dữ liệu người dùng lọc theo `account_id` ngay trong truy vấn (R-03). Bảng con lấy quyền qua bảng cha (vd `trip_destination` qua `trip`) | R-03 |
| DB-11 | Khoá lạc quan: cột `version integer NOT NULL DEFAULT 1 CHECK (version >= 1)`, tăng 1 mỗi lần ghi, lệch ⇒ `409`. Entity Hibernate khởi tạo field `version = 1` | architecture §4, TASK-007 |
| DB-12 | Toạ độ: `geography(Point, 4326)` của PostGIS (index GiST), không lưu cặp `double` | ADR-E02 Decision 2, architecture §4 |
| DB-13 | `jsonb` chỉ cho dữ liệu chụp nguyên khối, không truy vấn theo trường (vd bản chụp phương án, đầu ra thô của AI). Dữ liệu cần lọc, ràng buộc, sửa từng phần ⇒ cột/bảng thật | — |
| DB-14 | Đặt tên ràng buộc: `uq_{bảng}_{cột}`, `ck_{bảng}_{ý}`, `ix_{bảng}_{cột}`; FK có thể khai inline | V2–V5 |
| DB-15 | Không xoá mềm (`deleted_at`) với dữ liệu người dùng — xoá là xoá hẳn | TASK-006 §11, AC-F27.3 |
| DB-16 | Module sở hữu bảng (rule 03): chỉ module đó đọc/ghi bảng của nó; module khác gọi qua service. FK giữa bảng của hai module được phép (ràng buộc toàn vẹn), truy vấn chéo thì không | rule 03 luật 4 |
| DB-17 | Migration: Flyway `V{n}__{mô_tả}.sql`, đánh số **tuần tự**, forward-only, một TASK/BUG một file, giữ số trước trong sổ; không sửa file đã vào `main`; extension Postgres mới cần ADR | `MIGRATIONS.md`, BUG-002, Q-DB-01 |
| DB-18 | Không lưu: mật khẩu, token, khoá API, prompt chứa dữ liệu cá nhân. Đăng nhập, phiên, xác minh email, đặt lại mật khẩu do **Firebase Authentication** giữ | ADR-E06, rule 04 |

---

## 2. Bản đồ bảng theo module và giai đoạn

| Module | Bảng | Giai đoạn | Trạng thái | Bảng v1 tương ứng |
|---|---|---|---|---|
| account | `account` | GĐ1 | ✅ V2 | #1 |
| account | `consent` | GĐ1 | ✅ V2 | — (thiếu ở v1) |
| account | `travel_profile` | GĐ1 | ✅ V4 | #4 `user_profile`, #5, #6 |
| account | ~~`deletion_request`~~ | — | ⛔ bỏ theo CR-001 Q2 (trang web xoá tài khoản Withdrawn 09/12/2026) | — |
| account | `deletion_log` | GĐ1 | 📝 TASK-017 (V9) | — (thiếu ở v1) |
| account | `identity_deletion` | GĐ1 | 📝 TASK-184 (tạm V46) | — |
| account | `revoked_token` | GĐ1 | 📝 TASK-017 (V9) | — |
| common | `idempotency_key` | GĐ1 | ✅ V3 | thay cột idempotency của #39 |
| common | `rate_limit_counter` | GĐ1 | ⏳ OQ-16 | — |
| trip | `destination` | GĐ1 | ✅ V5 · 📝 `lat`, `lng` TASK-169 (V43) | #12 |
| trip | `destination_photo` | GĐ1 | 📝 TASK-174 (V41) | — |
| place | `place_external_photo` | GĐ1 | 📝 TASK-180 | — |
| trip | `trip` | GĐ1 | ✅ V5 | #11 + #14 `trip_preference` |
| trip | `trip_destination` | GĐ1 | ✅ V5 | #13 |
| place | `place` | GĐ1 | 📝 TASK-020 (V10) | #19 |
| place | `place_opening_period` | GĐ1 | 📝 TASK-020 (V10) | phần `opening_hours` của #19 |
| place | `place_closed_date` | GĐ1 | 📝 TASK-020 (V10) · ⏳ CQ-PL-02 | — |
| planner | `plan_job` | GĐ1 | 📝 TASK-011 (V6) | #39 |
| planner | `plan_option` | GĐ1 | 📝 TASK-011 | phương án chờ chọn của #17 |
| planner | `generation_run` | GĐ1 | 📝 TASK-037 | #40 |
| planner | `plan_option_report` | GĐ1 | 📝 TASK-019 (F-GD1-40) | thay #38 `recommendation_log` |
| itinerary | `itinerary` | GĐ1 | 📝 TASK-016 (`itinerary-api.md` §2.6) | lịch trình đã chọn của #17 |
| itinerary | `itinerary_day` | GĐ1 | 📝 cùng task trên | #18 |
| itinerary | `itinerary_activity` | GĐ1 | 📝 cùng task trên | #21 |
| itinerary | `itinerary_leg` | GĐ1 | 📝 cùng task trên | phần di chuyển của #21 |
| itinerary | `itinerary_custom_place` | GĐ1 | 📝 TASK-170 (V44) | — |
| routing | `route_cache` | GĐ1 | 📝 TASK-030 (V13) | — |
| — | `refresh_token`, `verification_token` | — | **bỏ** — Firebase giữ | #2, #3 |
| — | `interest`, `user_interest` | — | **bỏ** — enum mảng (DB-08) | #5, #6 |
| — | `trip_preference` | — | **bỏ** — cột trên `trip` | #14 |
| GĐ2 | chatbot, RAG, chi tiêu thực tế, thông báo đẩy | GĐ2 | 🔵 §5 | #9, #10, #23, #24, #34–#37 |
| GĐ3 | mạng xã hội, chuyến đi nhóm, GPS, ảnh | GĐ3 | 🟣 §5 | #7, #8, #15, #16, #20, #22, #25–#33 |

---

## 3. GĐ1 — bảng đã chạy trên `main` (nguồn chuẩn, không đổi)

Định nghĩa đầy đủ ở migration; dưới đây là tóm tắt để tra.

**`account`** (V2, module `account`) — tài khoản ATP gắn với danh tính Firebase. Không có cột mật khẩu.
`id uuid PK` · `firebase_uid varchar(128) NOT NULL UNIQUE` · `email varchar(254)` (không UNIQUE: xoá rồi đăng ký lại là tài khoản mới — AC-F08.4; 📝 TASK-044 V17 bỏ NOT NULL, `null` = tài khoản số điện thoại) · `phone_number varchar(16) UNIQUE` (📝 TASK-044 V17, `+84` + 9 chữ số; cần `email` hoặc `phone_number`) · `email_verification varchar(16) NOT NULL` ∈ `verified·unverified·not_required` · `sign_in_methods varchar(32)[] NOT NULL` · `sessions_valid_after timestamptz` (đăng xuất mọi thiết bị) · `contact_email varchar(254)`, `contact_email_verification varchar(16)` ∈ `verified·unverified` (📝 TASK-045 V18, chỉ tài khoản số, cùng null hoặc cùng có; `UNIQUE lower(contact_email)`) · `created_at`, `updated_at`.

**`sign_in_attempt`** (📝 TASK-044 V17, `account`) — đếm sai mật khẩu của đăng nhập bằng số. `key_hash varchar(64) PK` (HMAC của số đã chuẩn hoá, không lưu số) · `failed_count smallint` · `locked_until timestamptz` · `updated_at`. Không FK: đếm cả số chưa đăng ký.

**`consent`** (V2) — bản ghi đồng ý 18+ và điều khoản. `id` · `account_id → account ON DELETE CASCADE` · `terms_version varchar(32)` · `accepted_at timestamptz`.

**`idempotency_key`** (V3, `common`) — chống gửi trùng cho mọi POST tạo dữ liệu/gọi AI. Không FK (chạy cả khi tài khoản chưa có). `UNIQUE (scope, method, path, idem_key)`, `state` ∈ `in_progress·completed`, giữ 24 giờ.

**`travel_profile`** (V4, `account`) — hồ sơ du lịch, mọi trường tuỳ chọn, không có dòng = hồ sơ trống.
`account_id uuid PK → account ON DELETE CASCADE` · `age integer` · `interests varchar(32)[]` · `travel_style varchar(16)` · `usual_budget_vnd bigint` (> 0) · `preferred_transport varchar(32)` · `updated_at`.

**`destination`** (V5, `trip`) — danh mục 6 điểm đến, id cố định mọi môi trường.
`id uuid PK` · `code varchar(16) UNIQUE` · `name` · `timezone` · `sort_order smallint UNIQUE`.

**`place_external_photo`** (`place`, TASK-180, CR-020) — link ảnh ngoài của quán ăn, chỗ ở, điểm tham quan, chỉ cho bản demo nội bộ; tách khỏi `place_photo` để xoá hết bằng một lệnh.

**`destination_photo`** (V41, `trip`, TASK-174) — ảnh điểm đến do đội nạp; chỉ giữ mã ảnh ở kho, không giữ URL ký.
PK `(destination_id, position)`, `position smallint` 0–3 · `destination_id → destination` · `public_id varchar(255)`, `UNIQUE (destination_id, public_id)` · `width`, `height integer > 0`, `width > height` · `author varchar(255)` · `license varchar(64)` · `license_url varchar(1024)` (NULL khi `Public domain` không có trang) · `source_url varchar(1024)`.

**`trip`** (V5, `trip`) — chuyến đi; thông tin tuỳ chọn nằm ngay trên bảng (không tách `trip_preference`).
`id` · `account_id → account ON DELETE CASCADE` · `version integer ≥ 1` · `start_date`, `end_date` (≤ 14 ngày) · `budget_vnd bigint > 0` · `departure_time`, `return_time time` · `traveler_count smallint 1–20` · `interests varchar(32)[]` · `preferred_transport varchar(32)` · `intercity_transport varchar(32)` (📝 TASK-035, `plane·train·coach·private_car`, null được) · `timezone` · `itinerary_mismatch boolean` · `itinerary_mismatch_reasons varchar(32)[]` · `created_at`, `updated_at`. Index `(account_id, updated_at DESC)`.

**`trip_destination`** (V5) — điểm đến theo thứ tự. PK `(trip_id, position)`, `position` 1–5, `trip_id → trip ON DELETE CASCADE`, `destination_id → destination`, `UNIQUE (trip_id, destination_id)` (⏳ CQ-TR-01).

---

## 4. GĐ1 — bảng đề xuất (chốt cột ở §5b của TASK ghi kèm)

### 4.1 `place` và giờ mở cửa (module `place`) 📝 TASK-020 (V10)

Bám `place-api.md` §3.1–3.4. Tạo bảng **ngay khi bắt đầu tích hợp nghiệp vụ địa điểm** — task đầu tiên thay dữ liệu mock bằng dữ liệu thật (Q-DB-04); tới lúc đó dữ liệu mock nằm trong `integrations/places` (TASK-008).

**`place`** — `id uuid PK` · `destination_id → destination` · `source_ref varchar(64) UNIQUE` (khoá ổn định khi nạp lại, AC-BE-44.6) · `type varchar(16)` ∈ `attraction·lodging·dining` · `name` · `location geography(Point,4326)` (NULL = không định vị được) · `interest_tags varchar(32)[]` · `dishes text[]` (chỉ `dining`) · `visit_minutes integer` (NULL = thiếu, **không mặc định**) · `visit_source`, `visit_updated_at` · `price_amount_vnd bigint` (NULL = thiếu giá) · `price_unit varchar(16)` ∈ `per_person·per_room_night` · `price_source`, `price_updated_at` · `rating numeric(2,1)` · `rating_count integer` · `provider_url varchar(1024)` · `opening_hours_status varchar(8)` ∈ `known·unknown` · `opening_hours_source`, `opening_hours_updated_at` · `source varchar(64) NOT NULL` · `source_updated_at` · `retired_at timestamptz` (NULL = đang dùng; có giá trị = đã ẩn vì bị bỏ khỏi tệp nạp khi còn được tham chiếu — OQ-BE-12, TASK-029, V12) · `address varchar(255)` · `category varchar(32)` (chỉ `attraction`) · `introduction_text varchar(1000)`, `introduction_source_url varchar(1024)` (có cùng nhau hoặc cùng NULL; ba phần này: TASK-106, V38) · `created_at`, `updated_at`. Index GiST `location`, `(destination_id, type)`.
Ghi chú so với v1: bỏ `google_place_id` (Mapbox — ADR-E05), bỏ `status/suggested_by` (người dùng đề xuất địa điểm không có ở GĐ1 — Q-DB-02 chốt: không có vai trò quản trị, không kiểm duyệt), nguồn ghi **theo từng nhóm trường** để gắn nhãn ước tính (NFR-ATP-05, AC-F34.3).

**`place_opening_period`** — nhiều ca mỗi ngày (nghỉ trưa): `id uuid PK` · `place_id → place ON DELETE CASCADE` · `day_of_week smallint 1–7` (ISO) · `is_closed boolean` · `open_time`, `close_time time`. Thay cột `opening_hours jsonb` của v1 để bộ xếp giờ truy vấn được.

**`place_closed_date`** ⏳ CQ-PL-02 — `place_id` · `closed_on date`, PK `(place_id, closed_on)`.

### 4.2 Sinh phương án (module `planner`) 📝 TASK-011, TASK-012

Bám `itinerary-api.md` §1.1, §3.1, §3.2. Tách **phương án chờ chọn** (`plan_option`) khỏi **lịch trình đã lưu** (`itinerary`) — v1 gộp hai thứ vào `itinerary.is_selected`.

**`plan_job`** (V6) — `id` · `trip_id → trip ON DELETE CASCADE` · `kind varchar(16)` ∈ `initial·regenerate` · `status varchar(16)` ∈ `queued·running·succeeded·failed·cancelled` (CHECK) · `stage varchar(32)` (chỉ khi `running`) · `option_count smallint` 1–3 · `failure_code varchar(64)` · `cancel_reason varchar(16)` ∈ `trip_changed·user_request` (`user_request` còn trong CHECK nhưng không đường nào ghi — DX-03 không làm ở GĐ1) · `created_at`, `started_at`, `finished_at`. Unique một phần `(trip_id) WHERE status IN ('queued','running')` — một job đang chạy mỗi chuyến đi. Index `(trip_id, created_at DESC)`.
So với v1 `planning_job`: không giữ `idempotency_key/request_hash` (đã có `idempotency_key` chung); không có `progress %` (contract dùng `stage`); thêm `cancelled` + `cancel_reason` (AC-BE-18.5); `account_id` lấy qua `trip`.

**`plan_option`** — bản chụp `PlanOption` (ngày, hoạt động, chặng, lưu trú, ăn uống, chi phí ước tính) chỉ để đọc: `id` · `job_id → plan_job ON DELETE CASCADE` · `rank smallint 1–3` · `kind varchar(16)` ∈ `valid·alternative` · `snapshot jsonb NOT NULL` (Q-DB-03 chốt: bản chụp, không tách bảng; từ TASK-140 có `pace`, bản chụp cũ không có thì đọc là `null`) · `created_at`. `UNIQUE (job_id, rank)`. Bị bỏ (xoá) khi tạo job mới, sửa ngày/điểm đến/ngân sách/số người, chọn phương án, xoá chuyến đi (R-BE-05).

**`generation_run`** (TASK-037, V16) — một lần gọi mô hình AI: `id` · `job_id → plan_job ON DELETE CASCADE` · `attempt smallint ≥ 1` · `prompt_version varchar(32)` · `model_id varchar(64)` (ghim phiên bản) · `app_commit varchar(64)` · `candidate_place_ids uuid[]` · `raw_output jsonb` (đầu ra đã parse theo schema) · `error varchar(128)` · `rejected jsonb` · `violations jsonb` · `latency_ms jsonb` (theo bước) · `status varchar(16)` ∈ `succeeded·failed` · `created_at`. `UNIQUE (job_id, attempt)`. Xoá sau ≤ 30 ngày và xoá cùng tài khoản (ADR-E03 §3). Không lưu dữ liệu cá nhân trong prompt (NFR-AI-02).
So với v1 `planning_run`: thêm prompt version, model ghim, ID ứng viên, đầu ra thô, vi phạm — bắt buộc để chạy eval và truy lỗi (rule 07). Không ghi cứng tên nhà cung cấp.

**`plan_option_report`** (V11, TASK-019) — báo phương án không phù hợp (F-GD1-40, `itinerary-api.md` §2.5): `id` · `account_id → account ON DELETE CASCADE` · `trip_id → trip ON DELETE CASCADE` (⏳ CQ-TR-05: tạm xoá cùng chuyến đi) · `job_id` (không FK) · `option_id` (**không FK**: `plan_option` bị xoá khi chọn hoặc tạo job mới, báo cáo phải còn) · `option_snapshot jsonb` (`PlanOption` §3.2 lúc báo) · `reason varchar(1000)` NULL · `created_at`. `UNIQUE (account_id, option_id)` — không trùng báo cáo. Index `(created_at)`. Thay `recommendation_log` dạng JSONB của v1 (không ràng buộc được chống trùng). Sửa 03/12/2026: bản trước để `option_id → plan_option ON DELETE CASCADE`, sẽ xoá báo cáo ngay khi người dùng chọn phương án, trái §2.5.

### 4.3 Lịch trình đã lưu (module `itinerary`) 📝 task chọn phương án + sửa tay

Bám `itinerary-api.md` §3.3–3.6, §3.9. **Mỗi chuyến đi tối đa một lịch trình.**

**`itinerary`** — `id` · `trip_id → trip ON DELETE CASCADE UNIQUE` · `version integer ≥ 1` (DB-11, AC-F28.9) · `source_option_kind varchar(16)` ∈ `valid·alternative` · `source_option_id uuid NOT NULL` (phương án đã chọn, không FK — phương án bị xoá khi chọn; để chọn lại cùng phương án trả `200`, TASK-016) · `timezone` · `unscheduled_suggestions jsonb` · `lodging_options jsonb` · `selected_at`, `updated_at`. Chi phí ước tính **tính khi đọc** theo ngân sách/số người hiện tại (AC-BE-18.4) — không lưu. Cờ lệch đọc từ `trip.itinerary_mismatch*`.

**`itinerary_day`** — `id` · `itinerary_id → itinerary ON DELETE CASCADE` · `day_date date` · `day_index smallint ≥ 1` · `destination_id → destination` · `is_intercity_travel_day boolean` · `dining_options jsonb`. `UNIQUE (itinerary_id, day_date)`.

**`itinerary_activity`** — `id` · `day_id → itinerary_day ON DELETE CASCADE` · `place_id uuid NOT NULL` (⏳ FK khi có bảng `place`; v1 cho NULL + `title` — contract GĐ1 luôn có `placeId`, AC-F28.7) · `start_time`, `end_time time` (CHECK `end_time > start_time`) · `is_pinned boolean` · `is_manually_edited boolean` · `note varchar(500)` NULL, `budget_vnd bigint` NULL (CHECK 1–10.000.000.000; tạm V49, TASK-189) · `backup_place_id uuid` NULL (CHECK khác `place_id`; tạm V50, TASK-191; không FK vì có thể là nơi tự thêm) · `created_at`, `updated_at`. Index `(day_id, start_time)`. `note` là dữ liệu riêng tư: không gửi AI, không chia sẻ, không ghi nhật ký. Không có `version` riêng — dùng `itinerary.version` cho cả lịch trình (contract §2.8).

**`itinerary_leg`** — chặng di chuyển (tách khỏi `activity` của v1): `id` · `day_id → itinerary_day ON DELETE CASCADE` · `scope varchar(16)` ∈ `intracity·intercity` · `from_activity_id`, `to_activity_id → itinerary_activity ON DELETE CASCADE` (NULL cho chặng liên tỉnh) · `from_destination_id`, `to_destination_id` · `transport_mode varchar(32)` · `duration_minutes integer` · `distance_meters integer` · `cost_vnd bigint` (NULL = chưa xác định) · `source varchar(64)` · `is_estimate boolean` · `source_updated_at` · `route_status varchar(16)` ∈ `available·unavailable` · `encoded_polyline text` (NULL được; đường vẽ polyline5 cùng kết quả tuyến với phút, mét — V14, TASK-032).

**`itinerary_custom_place`** (V44, TASK-170, CR-019) — nơi người dùng tự thêm, chỉ thuộc một chuyến, không vào bảng `place`: `id` · `trip_id → trip ON DELETE CASCADE` · `destination_id → destination` (điểm đến gần nhất) · `origin varchar(16)` ∈ `user_manual·user_pinned` · `kind varchar(16)` ∈ `attraction·dining·lodging` · `name varchar(100)` · `address varchar(200)` NULL · `lat`, `lng double precision` (có khi `user_pinned`, NULL khi `user_manual`) · `created_at`. Dữ liệu riêng tư: không gửi AI, không chia sẻ, không ghi nhật ký.

### 4.4 Xoá tài khoản qua web (module `account`) 📝 task F-GD1-09

Bám `web-account-deletion.md`.

**~~`deletion_request`~~** (⛔ bỏ theo CR-001 Q2, không tạo bảng) — `id` · `email varchar(254)` · `account_id → account ON DELETE CASCADE` · `code_hash varchar(128)` (không lưu mã gốc) · `attempts smallint` · `status varchar(16)` ∈ `pending·verified·expired·completed` · `expires_at` · `verified_at` · `complete_by date` · `created_at`.

**`deletion_log`** (V9, TASK-017) — **không FK** (phải còn sau khi tài khoản bị xoá): `id` · `account_hash varchar(128) UNIQUE` (SHA-256 của `sub`, không PII) · `requested_via varchar(8)` ∈ `app·web` · `deleted_at` · `idp_deleted_at timestamptz` (NULL = bước xoá danh tính IdP chưa xong — gọi lại chạy tiếp, `account-api.md` §2.9) · `purge_after timestamptz` (≤ 30 ngày, AC-F09.4).

**`identity_deletion`** (tạm V46, số chốt lúc ghép; TASK-184) — hàng chờ xoá danh tính ở IdP, xoá dòng ngay khi IdP xoá xong: `deletion_log_id uuid PK → deletion_log ON DELETE CASCADE` · `firebase_uid varchar(128)` (không lưu email, số điện thoại) · `attempts int` · `created_at` · `next_attempt_at`. **Không FK tới `account`** (dòng phải còn sau khi tài khoản bị xoá). Index `(next_attempt_at)`.

**`revoked_token`** (V9, TASK-017) — token đã đăng xuất (`account-api.md` §2.6): `token_hash varchar(64) PK` (SHA-256, không lưu token) · `account_id → account ON DELETE CASCADE` · `expires_at` (tới hết hạn token). Index `(expires_at)`, dọn mỗi giờ. Thu hồi theo từng token — thiết bị khác không bị ảnh hưởng (OQ-BE-11).

### 4.5 Vận hành ⏳

**`rate_limit_counter`** ⏳ OQ-16 — `bucket varchar(160)` (tài khoản hoặc IP + hành động) · `window_start timestamptz` · `count integer`; PK `(bucket, window_start)`.
**`route_cache`** 📝 TASK-030 (V13) — PK `(from_place_id, to_place_id, profile, data_version)` · `from_lat`, `from_lng`, `to_lat`, `to_lng` (toạ độ khác ⇒ coi như không có) · `status` (`available` · `no_route`) · `duration_seconds`, `distance_meters`, `encoded_polyline` (polyline5; bắt buộc khi `available`) · `created_at`. Không FK tới `place`, không hạn (ADR-E05 sửa 08/12/2026 S4). Lưu thời gian thô, hệ số hiệu chỉnh áp khi đọc. Từ TASK-031: kết quả Vietmap cùng bảng, `data_version` riêng (`vietmap-route-v4`), `profile` giữ tên nội bộ (`motor_scooter`, `auto`); chặng đi bộ ước lượng không lưu (ADR-E05 sửa 09/12/2026 S10, S12).

### 4.6 Chặng liên tỉnh (module `routing`) 📝 TASK-035

**`intercity_leg`** — thời gian giữa hai điểm đến theo phương tiện, dùng chung cho gợi ý thứ tự (FR-BE-43) và chặng `intercity` của lịch trình (FR-BE-29). PK `(from_destination_id, to_destination_id, transport_mode)`, có chiều · `from_destination_id`, `to_destination_id → destination` (khác nhau) · `transport_mode varchar(32)` ∈ `plane·train·coach·private_car` · `duration_minutes integer > 0` · `distance_meters integer` (null được) · `source_name`, `source_url` · `note` (tuyến gộp, ví dụ bay tới Đà Nẵng rồi xe tới Hội An) · `updated_at`. Không có dòng = thiếu dữ liệu. Dòng `private_car` do lệnh nạp tính bằng Vietmap (ADR-E05 sửa 09/12/2026 lần 2 S15).

### 4.7 Trợ lý La Cà (module `assistant`) 📝 TASK-073 → 075 (V37)

**`assistant_conversation`** — `account_id → account CASCADE` · `trip_id → trip CASCADE`, trống khi hỏi chung · `created_at`, `last_message_at` (im 2 giờ ⇒ xoá hẳn, trừ `is_kept`) · `is_kept` (V54, TASK-206: cuộc duy nhất của chuyến đã có lịch trình, giữ tới khi xoá chuyến; unique một phần theo `trip_id`).

**`assistant_message`** — `conversation_id → assistant_conversation CASCADE` · `role` (`user` · `assistant`) · `status` (`pending` · `completed` · `unsupported` · `failed`) · `unsupported_reason` · `content` · `suggestions`, `proposal` jsonb · `trip_draft` jsonb (V51, TASK-205: thông tin chuyến gom ở cuộc hỏi chung) · `quota_day` (ngày đã trừ lượt, để hoàn) · `seq` (thứ tự) · `created_at`, `completed_at`. Unique một phần: mỗi cuộc tối đa một dòng `pending`.

**`assistant_quota`** — PK (`account_id`, `day`) · `used` (lượt, có hoàn) · `calls` (số lần gọi AI, không hoàn). `account_id → account CASCADE`; ngày theo giờ Việt Nam.

### 4.8 Đi cùng nhau (module `trip`, `collab`) 📝 TASK-212 (V57), TASK-214 (V58)

`trip.account_id` giữ là Trưởng nhóm (Q-DB-05).

**`trip_member`** — `trip_id → trip CASCADE` · `account_id → account CASCADE`, trống với người chỉ có tên · `name` · `role` (`editor` · `viewer` · `named_only`) · `joined_at`. Duy nhất `(trip_id, account_id)`, `(trip_id, lower(name))`.

**`trip_invitation`** — `trip_id`, `invitee_id`, `inviter_id` CASCADE · `role` · `status` · `created_at` · `expires_at`. Duy nhất `(trip_id, invitee_id)`.

**`trip_join_code`** — `trip_id` PK · `code` duy nhất · `expires_at`. **`trip_join_request`** — duy nhất `(trip_id, applicant_id)`. **`trip_join_attempt`** — đếm lần nhập mã, dọn sau 10 phút.

**`chat_conversation.trip_id`**, **`chat_member.joined_seq`** (V58) — nhóm chat của chuyến và mốc vào nhóm.

### 4.9 Tour (module `tour`) 📝 TASK-218 (V59)

**`tour`** — `destination_id → destination` · `position` (thứ tự hiện) · `name` · `provider_name` · `provider_url` · `price_amount_vnd`, `duration_minutes` trống khi chưa biết · `includes`, `excludes` text[] · `photo_place_refs` varchar[] (`place.source_ref` để lấy ảnh; không FK vì nạp lại địa điểm không được chặn) · `is_hidden` · `is_sample` · `source` · `updated_at`.

### 4.10 Chi tiêu (module `expense`) 📝 TASK-219 (V60)

**`expense`** — `trip_id → trip ON DELETE CASCADE` · `amount_vnd bigint` (1–10.000.000.000) · `category varchar(16)` · `description varchar(100)` (dữ liệu riêng tư, không log) · `spent_on date` · `activity_id uuid` (không FK: xoá hoạt động không được mất khoản chi) · `created_by → account ON DELETE SET NULL` · `version` · `created_at`, `updated_at`. Index `(trip_id, spent_on DESC, created_at DESC)`.

**`trip.spending_budget_vnd bigint`** (V60, null được, > 0) — ngân sách chi tiêu, riêng với `budget_vnd`.

**Gắn bài check-in** (TASK-220, V61) — `community_check_in.trip_id → trip ON DELETE SET NULL`; `expense.check_in_id → community_check_in ON DELETE SET NULL`, duy nhất; `expense.edited_by_hand boolean`. Kỷ niệm không có bảng riêng.

**Nơi tự thêm của bài check-in** (TASK-230, V62) 📝 — `community_check_in.custom_place_name varchar(100)`; `place_id`, `destination_id` cho phép `NULL`. CHECK: đúng một trong `place_id`, `custom_place_name` có giá trị; có `place_id` thì phải có `destination_id`. Không có cột toạ độ. `custom_place_name` là chữ người dùng gõ: không log.

---

## 5. GĐ2 / GĐ3 — giữ ý của v1, chưa chốt cột

Chỉ ghi để cả nhóm biết hướng; **không tạo** trước khi có phiếu và (nếu cần) ADR. Khi làm, áp nguyên §1 (uuid, timestamptz, cascade, enum thường).

| Giai đoạn | Nhóm | Bảng v1 | Lưu ý khi làm |
|---|---|---|---|
| 🔵 GĐ2 | Chatbot chỉnh lịch (FL-21) | #34 `chat_conversation`, #35 `chat_message`, #36 `chat_proposal` | Đã làm ở TASK-073 → 075 thành `assistant_*` (§4.7); đề xuất nằm trong `assistant_message.proposal` |
| 🔵 GĐ2 | RAG | #37 `rag_document`, `vector_store` | **Cần ADR** (ADR-E02 Decision 8 đã gỡ pgvector) + số migration mới, image có pgvector |
| 🔵 GĐ2 | Chi tiêu thực tế (FL-28) | #23 `category_budget`, #24 `expense` | `amount_vnd`; `expense.activity_id → itinerary_activity ON DELETE SET NULL` |
| 🔵 GĐ2 | Nhắc lịch, thông báo (FL-29) | #9 `notification`, #10 `device_token` | FCM chỉ từ GĐ2 (DECISIONS 25/10/2026) |
| 🟣 GĐ3 | Chuyến đi nhóm (FL-27) | Thành viên, lời mời đã tách sang §4.8 (CR-027). Còn #27 `vote`, #25 `group_expense`, #26 `expense_split` | Q-DB-05 chốt: **một chủ + `trip_member`** — `trip.account_id` giữ là chủ (R-03 không đổi), thành viên đọc/sửa qua `trip_member`. Quyền chi tiết của thành viên ghi trong phiếu FL-27 |
| 🟣 GĐ3 | Mạng xã hội (FL-25, FL-26) | #28 `review`, #29 `saved_itinerary`, #30 `community_post`, #31 `post_like`, #32 `post_comment`, #33 `report`, #7 `user_follow` | Kiểm duyệt nội dung; xoá tài khoản xử lý bài đăng thế nào ⏳ |
| 🟣 GĐ3 | GPS (FL-23) | #22 `check_in` | Chỉ lưu khi người dùng chủ động; vị trí là dữ liệu nhạy cảm (không log) |
| 🟣 GĐ3 | Ảnh | #8 `file_asset`, #20 `place_image` | **Cần ADR** lưu trữ ảnh (chưa chọn nhà cung cấp) |

---

## 6. Ánh xạ 40 bảng v1 → v2

| v1 | Quyết định v2 | Lý do chính |
|---|---|---|
| #1 account | Giữ, theo V2 | Firebase giữ mật khẩu/provider (ADR-E06) |
| #2 refresh_token, #3 verification_token | Bỏ | Firebase giữ phiên, xác minh, đặt lại mật khẩu |
| #4 user_profile | → `travel_profile` (V4) | Theo `account-api.md` §3.2; `age` thay `birth_date`; avatar/bio không có ở GĐ1 |
| #5 interest, #6 user_interest | Bỏ | Enum 8 giá trị lưu mảng (DB-08) |
| #7 user_follow | 🟣 GĐ3 | FL-25 |
| #8 file_asset | 🟣 GĐ3, cần ADR | Chưa có nhà cung cấp lưu ảnh |
| #9 notification, #10 device_token | 🔵 GĐ2 | FL-29, FCM từ GĐ2 |
| #11 trip | Giữ, theo V5 | Thêm `version`, `timezone`, cờ lệch; bỏ `title/status/trip_type/is_public` (không có trong contract) |
| #12 destination, #13 trip_destination | Giữ, theo V5 | id cố định, `position` 1–5 |
| #14 trip_preference | Bỏ (gộp vào `trip`) | Contract để tuỳ chọn trên chuyến đi |
| #15 trip_member, #16 invitation | 🟣 GĐ3 | FL-27; mô hình một chủ + `trip_member` (Q-DB-05) |
| #17 itinerary | Tách: `plan_option` (chờ chọn) + `itinerary` (đã lưu, một mỗi chuyến) | `itinerary-api.md` §1.1, §3.9 |
| #18 itinerary_day | Giữ → `itinerary_day` | Thêm `destination_id`, `is_intercity_travel_day` |
| #19 place | Giữ ý, sửa: `geography`, giờ mở cửa tách bảng, nguồn theo trường ⏳ ADR-E04 | `place-api.md` §3 |
| #20 place_image | 🟣 GĐ3 | |
| #21 activity | → `itinerary_activity` + `itinerary_leg` | Contract tách `Activity` và `Leg` (có nguồn, ước tính) |
| #22 check_in | 🟣 GĐ3 | FL-23 |
| #23 category_budget, #24 expense | 🔵 GĐ2 | FL-28 |
| #25 group_expense, #26 expense_split, #27 vote | 🟣 GĐ3 | FL-27 |
| #28–#33 review … report | 🟣 GĐ3 | FL-25, FL-26 |
| #34–#36 chat_* | → `assistant_*` (§4.7) | FL-21, TASK-073 → 075 |
| #37 rag_document | 🔵 GĐ2, cần ADR | ADR-E02 Decision 8 |
| #38 recommendation_log | → `plan_option_report` (+ `generation_run` cho nhật ký AI) | Cần chống trùng báo cáo; nhật ký AI theo ADR-E03 |
| #39 planning_job | → `plan_job` | Trạng thái theo contract, bỏ idempotency riêng |
| #40 planning_run | → `generation_run` | Thêm dữ liệu ADR-E03 bắt buộc |
| (thiếu) | Thêm `consent`, `idempotency_key`, `deletion_request`, `deletion_log`, `place_opening_period`, `place_closed_date`, `rate_limit_counter`, `route_cache` | architecture §4, contract |

---

## 7. Câu hỏi mở cần chốt

Q-DB-01 → Q-DB-05 **đã chốt 17/11/2026** (ghi vết: `docs/progress/journal/2026-11-17-chot-q-db.md`). Giữ bảng để truy vết.

| Mã | Câu hỏi | Ảnh hưởng | Người chốt | Kết quả (17/11/2026) |
|---|---|---|---|---|
| Q-DB-01 | Đánh số migration: giữ tuần tự qua sổ `MIGRATIONS.md`, hay version theo thời gian từ V6? | Mọi task có migration | Backend TL | ✅ **Giữ tuần tự** qua sổ `MIGRATIONS.md` (DB-17 giữ nguyên) |
| Q-DB-02 | GĐ1 có cần vai trò quản trị và kiểm duyệt địa điểm (`role`, `place.status`, `suggested_by` của v1) không? Đề xuất: không — địa điểm do đội dự án nạp (AC-F34) | `account`, `place` | Sang | ✅ **Không** — không có `role`, `place.status`, `suggested_by` ở GĐ1; địa điểm do đội dự án nạp |
| Q-DB-03 | `plan_option` lưu bản chụp `jsonb` (đề xuất — chỉ đọc, bị bỏ khi chọn/sửa) hay tách bảng như `itinerary_*`? | TASK-011, TASK-012 | Backend TL | ✅ **Bản chụp `jsonb`** (`plan_option.snapshot`, §4.2) |
| Q-DB-04 | Nguồn dữ liệu địa điểm (ADR-E04) — khi nào tạo bảng `place*` thay cho dữ liệu mock trong code? | §4.1, BLOCKERS B-02, B-03 | Sang | ✅ **Ngay khi bắt đầu tích hợp nghiệp vụ địa điểm** — task đầu tiên thay mock bằng dữ liệu thật tạo bảng `place*` (§4.1) |
| Q-DB-05 | Chuyến đi nhóm GĐ3: một chủ + `trip_member`, hay đổi mô hình sở hữu? | §5, R-03 | Sang (ADR) | ✅ **Một chủ + `trip_member`** — `trip.account_id` giữ là chủ (R-03 không đổi), thành viên qua `trip_member` |
