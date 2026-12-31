# TASK-192: RD-50 bước 3, viết và đăng check-in

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11 vì vượt 12 file và đổi kỳ vọng của test cũ, §11 A1; 1 màn mới, 1 endpoint, không chạm contract, không thêm package) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-188-check-in (5/7)
**Dependencies**: TASK-188 (blocks) — RD-09 mở bài vừa đăng kèm câu báo · TASK-189 (file) — cùng sửa `me_screen.dart` và test của màn · TASK-190, TASK-191 (blocks) — ảnh, nơi, vị trí · `community-api.md` v0.3 §2.12, §3.14 (contract, đã ký; staging có route)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-192` (31/12/2026), tính với phiếu chưa có mã trong `main`: `lib/features/checkin/data/checkin_api.dart`, `lib/features/checkin/data/remote_checkin_repository.dart`, `lib/features/checkin/domain/checkin_repository.dart`, `test/features/checkin/remote_checkin_repository_test.dart`, `test/support/fake_checkin_repository.dart` với TASK-191, 193; `lib/features/checkin/presentation/checkin_form_screen.dart`, `test/features/checkin/checkin_form_controller_test.dart` với TASK-193; `lib/features/checkin/presentation/checkin_flow.dart`, `lib/features/checkin/state/checkin_form_controller.dart` với TASK-193, 194; `test/features/checkin/checkin_flow_test.dart` với TASK-194; `test/features/profile/presentation/me_screen_trips_test.dart` với TASK-189; `lib/features/profile/presentation/me_screen.dart`, `test/me_screen_test.dart` với TASK-048, 189; `test/staging/community_checkin_staging_test.dart` với TASK-188, 191, 193; `docs/progress/CHECKLIST-TINH-NANG.md` với TASK-136, 184, 185, 186, 188, 189, 190, 193, 194, 195; `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 044, 094, 107, 136, 162, 164, 165, 184, 185, 186, 188, 190, 191, 193, 194, 195; `scripts/dashboard/data.mjs` với TASK-136, 184, 185, 186, 188, 189, 190, 191, 193, 194, 195. Làm sau TASK-188, 189, 190, 191. Với các phiếu ngoài chuỗi, mỗi phiếu sửa phần khác của tệp: làm trên worktree riêng được, PR vào sau thì gộp `main` và sinh lại l10n
**Trạng thái**: Sang duyệt phiếu và §11 A1 đến A4 ngày 31/12/2026. `/task-review` độc lập 31/12/2026: PASS. Mức "Công khai" ở từng bản Sang chốt 30/12/2026.

## 1. Mục đích & Phạm vi

Nối hai bước đã có với bước viết bài, đăng lên máy chủ và mở lối vào cho người dùng. Xong phiếu này check-in dùng được từ đầu tới cuối.

**Trong phạm vi:**
- Màn viết bài: lời kể có định dạng, chấm bốn mặt, ngày đi, chi phí, ai xem được.
- Đăng bài, xử lý lỗi, mở bài vừa đăng.
- Lối vào: mục Check-in ở menu nút giữa và nút ở thẻ Check-in trống của RD-36.

**Ngoài phạm vi:**
- Sửa, xoá bài: TASK-193.
- Gắn chuyến, ảnh vào Kỷ niệm, tiền vào Chi tiêu (AC-KP-62.5): Backend chưa có, `BLOCKERS.md` B-43.
- Nút "Check-in tại đây" ở RD-06, RD-57: việc riêng.
- Lưu bài nháp khi đóng app: PRD không có.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-62: AC-KP-62.3, 62.4, 62.6 · FR-NN-87: AC-NN-87.3 |
| FEATURE-LIST | F-62, F-87 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-09, màn RD-50i, 50k, 50l, 50m, 50n, 50o; R-09.6, R-09.7 |
| NFR | NFR-02, NFR-03, NFR-10, NFR-11 |
| ADR | ADR-AP-04 (sửa 30/12/2026) · ADR-AP-01 (`checkin`) |
| Design | `afp-design/app/pages/rd-50-check-in.md` bước 3 và Trạng thái (sửa cùng PR spec) · `rd-36-trang-ca-nhan.md` thẻ Check-in trống · export `rd-50-check-in@states.png` khung RD-50i, 50k, 50l, 50m, 50n, 50o |
| Contract CONSUME | `afp-ecosystem/api-contracts/community-api.md` v0.3 (signed) §1.3, §2.12 `POST posts`, §3.14, §4 · `media-api.md` v0.1.2 §4 |
| Backend thật | `travel-backend` `origin/main`: `CheckInService` (thứ tự kiểm lỗi, 20 bài mỗi ngày, 1 km) |
| Consumer | TASK-193 dùng lại màn này để sửa |
| Dashboard | Dòng J19 "Check-in"; B-32 |
| Chain | TASK-188 đọc bài ở RD-60, RD-09, lưu bài · TASK-189 thẻ Check-in ở RD-08, RD-36 · TASK-190 chụp, chọn, tải ảnh · TASK-191 chọn nơi · **TASK-192 viết và đăng** · TASK-193 sửa, xoá, đổi người xem · TASK-194 bộ lọc, khung ảnh |

## 3. Yêu cầu chức năng

- **FR-T192-1 — Luồng ba bước.** Ảnh → nơi → viết bài. Quay lại từng bước không mất gì. "Sửa ảnh", bấm thẻ nơi ở bước 3 thì về đúng bước đó. Đóng luồng khi đã nhập thì hỏi "Bỏ những gì bạn đã nhập?".
- **FR-T192-2 — Viết và chấm.** Ô lời kể tối đa 2.000 ký tự, có In đậm, In nghiêng, Danh sách. Chấm 1 đến 5 cho Đồ ăn, Giá cả, Không gian, Dịch vụ; bấm lại mức đang chọn thì bỏ. Nơi không bán đồ ăn thì không hỏi Đồ ăn.
- **FR-T192-3 — Ngày, chi phí, ai xem được.** Ngày: hôm nay và 6 ngày trước. Chi phí: 1 đồng tới 10 tỉ đồng, bỏ được. Ai xem được: "Công khai", "Bạn bè", "Chỉ mình tôi"; bản prod không có "Công khai".
- **FR-T192-4 — Dòng vị trí.** Cho biết trước bài sẽ được xác thực hay không, theo khoảng cách tới nơi và ngày đi (§6.3).
- **FR-T192-5 — Đăng.** Chờ ảnh tải xong rồi gửi. Xong thì đóng cả luồng, mở bài vừa đăng ở RD-09, báo "Đã đăng check-in" ("Đã lưu check-in" với mức Chỉ mình tôi); các danh sách đang mở đọc lại. Lỗi thì giữ nguyên mọi thứ đã nhập và cho gửi lại.
- **FR-T192-6 — Lối vào.** Mở mục "Check-in" ở menu nút giữa của mọi tab. Thẻ Check-in trống ở RD-36 thay "Sắp có" bằng nút "Check-in".

## 4. Giao diện & Trạng thái

Theo `rd-50-check-in.md` bước 3. Thứ tự từ trên xuống: thẻ nơi (ảnh của nơi, thiếu thì icon loại nơi ⟨Δ 01/01 TASK-192⟩; tên, địa chỉ), dòng vị trí, dải ảnh và "Sửa ảnh", "Đánh giá trải nghiệm" (ô chữ, bốn hàng chấm), ba chip ngày, chi phí, ai xem được. Chân màn là nút chính "Đăng check-in", hoặc "Lưu check-in" với mức Chỉ mình tôi.

| Trạng thái | Hiển thị |
|---|---|
| Rỗng (mới vào) | Chỉ có ảnh và nơi; đăng được ngay |
| Đang gửi | Nút chính quay vòng, khoá; "Đang tải ảnh {k}/{n}" khi còn chờ ảnh, sau đó "Đang đăng bài"; các ô khoá; nút Đóng hỏi trước khi bỏ |
| Lỗi | Snackbar câu ở §7, nút chính bấm lại được, dữ liệu còn nguyên |
| Mất mạng | "Không có mạng. Bài vẫn còn ở đây, bấm để đăng lại." |
| Ảnh có vấn đề | Dấu cảnh báo trên ảnh, dòng "Có ảnh chưa dùng được" và nút "Sửa ảnh" về bước 1 |
| Thiếu dữ liệu | Nơi không có địa chỉ: "Địa chỉ: chưa xác định" |

Tấm "Ai xem được bài này?": "Công khai" (Mọi người xem được ở Khám phá) · "Bạn bè" (Người đang theo dõi bạn xem được) · "Chỉ mình tôi" (Không ai khác thấy bài này).
Tấm "Bạn đã chi bao nhiêu?": ô tiền, dòng "Ai xem được bài cũng thấy số tiền này.", nút "Lưu", thêm "Bỏ chi phí" khi đã có.

Trợ năng: mỗi hàng chấm là một nhóm, đọc "Đồ ăn, 4 trên 5"; nút định dạng đọc tên và trạng thái đang bật. Vùng chạm ≥ 48dp. Bàn phím mở thì ô chữ và thanh định dạng vẫn thấy.

## 5. Giao diện tích hợp & Dữ liệu

**`POST /api/app/v1/community/posts`** (`community-api.md` v0.3 §2.12) — Bearer, `Idempotency-Key` bắt buộc.

Request:

| Field | Kiểu | Bắt buộc | Giá trị app gửi |
|---|---|---|---|
| `placeId` | string | ✔ | Nơi chọn ở bước 2 |
| `mediaIds` | string[] 1–6 | ✔ | Theo thứ tự dải ảnh, không trùng |
| `story` | string ≤ 2000 | — | Bỏ khoảng trắng hai đầu; trống thì bỏ field |
| `ratings` | `{ food, price, space, service }`, mỗi mặt 1–5 hoặc `null` | — | Không chấm mặt nào thì bỏ field; `food` là `null` khi nơi không phải `dining` |
| `costVnd` | integer 1–10.000.000.000 | — | Không ghi thì bỏ field |
| `visibility` | `public` · `followers` · `private` | ✔ | |
| `visitedOn` | `YYYY-MM-DD` | — | Luôn gửi, theo ngày giờ Việt Nam |
| `location` | `{ lat, lng }` | — | Chỉ gửi khi ngày đi là hôm nay và đã đọc được vị trí; làm tròn 4 chữ số |

Response `201`: `CheckIn` (TASK-188 §5). App dùng `id` để mở RD-09.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Bài đang viết chỉ ở bộ nhớ của luồng.

## 6. Quy tắc nghiệp vụ & Biên

1. **Khoá gửi lại.** Cùng nội dung thì giữ nguyên `Idempotency-Key`; đổi bất kỳ field nào thì tạo khoá mới. Nhờ vậy gửi lại sau khi mất mạng không tạo hai bài.
2. **Ai xem được, mặc định "Bạn bè"** ở mọi bản (§11 A2). "Công khai" chỉ có khi cờ `SHARE_LEVELS_ENABLED` bật: dev, staging có, prod không. Provider của cờ nằm ở feature `share`, nên tầng app đọc cờ rồi truyền vào luồng; `checkin` không import `share` (rule 03).
3. **Dòng vị trí:**

| Điều kiện | Câu |
|---|---|
| Ngày đi là hôm nay, cách nơi tới 1 km | "Bạn đang ở đây" |
| Hôm nay, xa hơn 1 km | "Bạn đang cách địa điểm này {x}. Bài sẽ ghi “Chưa xác thực vị trí”." |
| Hôm nay, có vị trí, nơi thiếu toạ độ | "Nơi này chưa có vị trí trên bản đồ. Bài sẽ ghi “Chưa xác thực vị trí”." |
| Hôm nay, chưa có vị trí | "Chưa bật vị trí. Bài sẽ ghi “Chưa xác thực vị trí”." |
| Ngày đã qua | "Check-in cho ngày đã qua. Bài sẽ ghi “Chưa xác thực vị trí”." |

   Máy chủ quyết định cuối cùng; RD-09 hiện theo `isVerified` máy chủ trả.
4. Vị trí là lần đọc ở bước 2. Quay lại bước 2 chọn nơi khác thì tính lại theo nơi đó.
5. Mở luồng trước nửa đêm, đăng sau nửa đêm giờ Việt Nam: ngày đã chọn giữ nguyên, dòng vị trí và `location` tính lại lúc bấm đăng.
6. Đổi sang nơi không bán đồ ăn thì bỏ điểm Đồ ăn đã chấm.
7. Lời kể gửi dạng chữ với `**đậm**`, `*nghiêng*`, `- `; người dùng thấy đúng kiểu khi gõ. Dán chữ từ nơi khác thì chỉ giữ chữ. Đếm ký tự trên chuỗi gửi đi.
8. Chạm hai lần nút đăng chỉ gửi một lần.
9. `MEDIA_NOT_READY`: chờ rồi gửi lại cùng khoá, tối đa một lần tự động. `MEDIA_NOT_FOUND`: gọi "tải lại tất cả" của TASK-190 (§6.14) rồi mời bấm đăng lại, vì máy chủ không báo ảnh nào mất.
10. `MEDIA_IN_USE` sau một lần gửi không có trả lời: có thể bài đã lên. Báo "Bài có thể đã được đăng. Hãy xem ở trang của bạn." kèm "Xem", mở RD-36.
11. Đăng xong không có Hoàn tác (§11 A3).
12. Đóng luồng trong lúc đang gửi: ngừng chờ và bỏ bài đang viết; hộp hỏi nói rõ "Bài đang được gửi, có thể vẫn được đăng."

## 7. Xử lý lỗi

Máy chủ kiểm theo thứ tự trong bảng và trả lỗi đầu tiên gặp.

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Quá 6 ảnh | `COMMUNITY_PHOTO_LIMIT_EXCEEDED` (422) | "Mỗi bài tối đa 6 ảnh." · "Each post can have up to 6 photos." | Snackbar; app chặn trước |
| Field sai | `COMMON_VALIDATION_FAILED` (422) | theo máy chủ | Snackbar |
| Nơi không còn | `COMMUNITY_PLACE_NOT_FOUND` (404) | "Không tìm thấy địa điểm." · "Place not found." | Snackbar có "Chọn nơi khác" về bước 2 |
| Quá 20 bài một ngày | `COMMON_RATE_LIMITED` (429) | theo máy chủ | Snackbar, giữ bài |
| Ảnh không còn | `MEDIA_NOT_FOUND` (404) | "Không tìm thấy ảnh này. Hãy chọn lại ảnh." · "Photo not found." | §6.9 |
| Ảnh sai loại | `MEDIA_KIND_MISMATCH` (422) | "Ảnh này không dùng được ở đây. Hãy chọn lại ảnh." · "This photo can't be used here." | "Sửa ảnh" |
| Ảnh bị từ chối | `MEDIA_REJECTED` (422) | "Ảnh này không phù hợp quy tắc cộng đồng." · "This photo doesn't meet our community guidelines." | "Sửa ảnh" |
| Ảnh chưa xong | `MEDIA_NOT_READY` (409) | "Ảnh chưa xử lý xong. Hãy đợi một chút rồi thử lại." · "The photo isn't ready yet." | §6.9 |
| Ảnh đã gắn vào bài | `MEDIA_IN_USE` (409) | "Ảnh đang được dùng, không thể xoá ở đây." · "This photo is in use." | §6.10; ngoài ca đó báo "Ảnh này đã nằm trong một bài khác." và "Sửa ảnh" |
| Lần gửi trước còn đang chạy | `COMMON_IDEMPOTENCY_IN_PROGRESS` (409) | theo máy chủ | Giữ khoá; chờ 2 giây rồi tự gửi lại một lần, vẫn lỗi thì mời bấm lại |
| Khoá đã dùng cho nội dung khác | `COMMON_IDEMPOTENCY_KEY_MISMATCH` (422) | theo máy chủ | Lần bấm sau dùng khoá mới |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | — | Theo §4, giữ khoá |

## 8. NFR liên quan

- NFR-02: app không tự ghi log lời kể, số tiền, nơi, toạ độ. Nhật ký gỡ lỗi của bản dev, staging che `story`, `costVnd`, `distanceMeters` (TASK-190) và `location`; còn `placeId`, tên nơi. Bản prod không có nhật ký này.
- NFR-03: chỉ gửi ảnh đã bỏ vị trí và đã kiểm nội dung.
- Google Play: khai ảnh, nội dung bài và vị trí chính xác của check-in ở Data safety (`RELEASE-GOOGLE-PLAY.md`, sửa cùng PR spec).
- NFR-10, NFR-11: theo §4.

## 9. Acceptance Criteria (EARS)

- **AC-T192-1** — WHEN người dùng có ít nhất một ảnh và một nơi, THE SYSTEM SHALL cho đăng, các phần khác bỏ trống được.
- **AC-T192-2** — IF nơi không bán đồ ăn, THEN THE SYSTEM SHALL không hỏi mặt Đồ ăn (AC-KP-62.4).
- **AC-T192-3** — IF người dùng ở xa nơi đó hơn 1 km hoặc chọn ngày đã qua, THEN THE SYSTEM SHALL vẫn cho đăng và báo trước bài sẽ ghi "Chưa xác thực vị trí" (AC-KP-62.3).
- **AC-T192-4** — WHEN gửi lời kể, THE SYSTEM SHALL chỉ giữ in đậm, in nghiêng, danh sách và xuống dòng (AC-KP-62.6).
- **AC-T192-5** — WHEN đăng xong, THE SYSTEM SHALL mở bài vừa đăng và báo đã đăng hoặc đã lưu.
- **AC-T192-6** — IF đăng lỗi, THEN THE SYSTEM SHALL giữ ảnh, nơi và mọi nội dung đã nhập, và gửi lại không tạo bài thứ hai.
- **AC-T192-7** — IF có ảnh không phù hợp quy tắc cộng đồng, THEN THE SYSTEM SHALL chưa đăng, báo rõ và cho bỏ ảnh đó (AC-NN-87.3).
- **AC-T192-8** — WHERE bản là prod, THE SYSTEM SHALL không hiện mức "Công khai".

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T192-1 | data | Đăng đủ field, hôm nay, có vị trí | `POST community/posts`; body đúng §5; có `Idempotency-Key`; trả bài có `id` |
| TC-T192-2 | data | Chỉ ảnh, nơi, ngày đã qua | Body chỉ có `placeId`, `mediaIds`, `visibility`, `visitedOn` |
| TC-T192-3 | state | Mất mạng, bấm đăng lại; ca khác sửa lời kể rồi đăng lại | Ca đầu cùng khoá; ca sau khoá mới |
| TC-T192-4 | state | Còn hai ảnh đang tải khi bấm đăng | Chờ cả hai rồi gửi đúng một lần, `mediaIds` theo thứ tự |
| TC-T192-5 | state | Một ảnh bị từ chối khi bấm đăng | Không gửi; có "Sửa ảnh" |
| TC-T192-6 | state | `MEDIA_NOT_READY` một lần rồi được; `COMMON_IDEMPOTENCY_IN_PROGRESS` một lần rồi được; `COMMON_IDEMPOTENCY_KEY_MISMATCH` rồi bấm lại | Hai ca đầu tự gửi lại một lần, cùng khoá; ca cuối dùng khoá mới |
| TC-T192-7 | state | `MEDIA_NOT_FOUND` | Mọi ảnh tải lại, thứ tự và nội dung giữ nguyên |
| TC-T192-8 | state | Lần đầu mất mạng, lần sau `MEDIA_IN_USE`; ca khác `MEDIA_IN_USE` ngay lần đầu | "Bài có thể đã được đăng…"; "Ảnh này đã nằm trong một bài khác." |
| TC-T192-9 | state | Nơi quán ăn, chấm Đồ ăn 5, Giá cả 4, đổi sang bãi biển; ca khác chỉ chấm Đồ ăn | `food` là `null`, `price` là 4; ca sau không gửi `ratings` |
| TC-T192-10 | unit | Cách 1000 m; 1010 m; `null`; chưa có vị trí; hôm qua | Năm câu đúng bảng §6.3 |
| TC-T192-11 | unit | Chọn hôm nay lúc 23:50, đăng lúc 00:10 giờ Việt Nam | `visitedOn` là hôm trước, không gửi `location` |
| TC-T192-12 | widget | Bôi đen chữ, bấm In đậm; bấm Danh sách ở dòng thứ hai | Chữ hiện đậm; chuỗi gửi đi `**…**` và `- …` |
| TC-T192-13 | widget | Gõ quá 2.000 ký tự | Không nhận thêm, có bộ đếm |
| TC-T192-14 | widget | Chi phí 0; 60000; bỏ | Nút Lưu khoá; chip "60.000 đ"; chip "Ghi chi phí" |
| TC-T192-15 | widget | Mở luồng ở bản có cờ và không có cờ | Mặc định "Bạn bè" ở cả hai; ba mức, hai mức |
| TC-T192-16 | widget | Đăng mức Bạn bè; mức Chỉ mình tôi | Mở RD-09 của bài mới, "Đã đăng check-in"; "Đã lưu check-in"; quay lại là màn lúc bắt đầu |
| TC-T192-17 | widget | Lỗi máy chủ; mất mạng; `COMMUNITY_PLACE_NOT_FOUND`; 429 | Đúng câu, dữ liệu còn nguyên, bấm lại được |
| TC-T192-18 | widget | Bấm Đóng khi đã nhập: "Ở lại", "Bỏ" | Còn nguyên; đóng cả luồng. Ca thêm: từ bước 3 về bước 1, xoá hết ảnh, bấm Đóng thì vẫn hỏi |
| TC-T192-19 | widget | Chạm hai lần nút đăng | Một lần gửi |
| TC-T192-20 | widget | Menu nút giữa, bấm "Check-in"; RD-36 thẻ trống, bấm "Check-in" | Mở bước chụp ảnh |
| TC-T192-21 | widget | 360×640, cỡ chữ 130%, bàn phím đang mở | `tester.takeException()` là `null` |
| TC-T192-22 | staging | Tài khoản thử đăng bài mức Chỉ mình tôi với một ảnh, đọc lại bằng `GET posts/{id}`, rồi gửi lại cùng khoá | Bài đúng nội dung; lần gửi lại trả cùng `id`. Bài để lại tới khi TASK-193 có xoá, hoặc xoá bằng lệnh gọi trong test |

SP: SP-56 (`TEST_PLAN.md`, cùng PR spec).

## 11. Giả định & Câu hỏi mở

**Sang chốt 30/12/2026:** tách chuỗi bảy phiếu; "Công khai" mở ở dev, staging, ẩn ở prod.

**Sang duyệt 31/12/2026:**
- **A1 — Đổi kỳ vọng của test cũ** (hard rule #3), vì mục Check-in từ "Sắp có" thành dùng được:

| File · ca | Đang kiểm | Đổi thành |
|---|---|---|
| `test/app/quick_action_menu_test.dart` · AC3 | Ba mục "Sắp có", gồm Check-in | Hai mục: Thêm chi tiêu, Tham gia chuyến đi |
| `test/app/tab_screens_quick_menu_test.dart` · "… nút giữa bung bốn mục" (ba màn) | Ba chữ "Sắp có" | Hai chữ "Sắp có" |
| `me_screen_trips_test.dart` · TC-T172-11 "danh sách rỗng …" | "Sắp có" ở thẻ Check-in, không có nút Check-in | Có nút "Check-in" ở thẻ Check-in, không còn "Sắp có"; hai thẻ kia vẫn không có |
| `me_screen_trips_test.dart` · TC-T172-11 "thẻ Check-in không phụ thuộc mạng" | "Sắp có" khi đọc chuyến lỗi | Nút "Check-in" khi đọc chuyến lỗi |
| `me_screen_test.dart` · "ba tab và trạng thái rỗng …" | "Sắp có", một `AppButton` | Không có "Sắp có", hai `AppButton` |

- **A2 — Mặc định "Bạn bè".** Bản chạy thử mặc định "Công khai", nhưng bản prod chưa có mức này. "Bạn bè" giữ một mặc định cho mọi bản và không đưa bài lên Khám phá khi người dùng chưa chọn. Chữ mô tả đổi thành "Người đang theo dõi bạn xem được" vì ai cũng theo dõi được, không cần chấp nhận.
- **A3 — Bỏ bốn phần trong design:** Hoàn tác sau khi đăng (máy chủ xoá hẳn, đã có Xoá bài ở TASK-193); danh sách đánh số và nút "Mở rộng" (AC-KP-62.6 chỉ có danh sách); công tắc "Hiện trong bài" (máy chủ luôn cho người xem thấy chi phí); chip chuyến và công tắc "Ghi vào Chi tiêu" (Backend chưa có, B-43). Phần Backend chưa có đã gửi: `docs/progress/cr-drafts/HANDOFF-backend-check-in.md` (travel-backend #191).
- **A4 — Thẻ nơi không có ảnh.** Design vẽ ảnh nơi, nhưng gợi ý nơi của máy chủ không có ảnh (`community-api.md` §3.16). Dùng icon loại nơi.
  **Hết hiệu lực** ⟨Δ 01/01 TASK-192⟩: `community-api.md` v0.5 thêm `PlaceSuggestion.coverPhoto`, Sang giao làm ngày 01/01/2027. Thẻ nơi và dòng nơi ở bước 2 hiện ảnh, thiếu hoặc lỗi thì icon loại nơi. Tiêu chí và ca kiểm (TC-T192-23 đến 29) ở travel-connect `docs/progress/journal/2027-01-01-task-192-anh-noi-check-in.md`.

**Cần người làm phát hành biết:** bản prod có TASK-192 thì bài mức Bạn bè đã tới người khác. Báo cáo, chặn đã có (TASK-112), nhưng hàng chờ xử lý báo cáo chưa có (B-21). Xét cùng B-21 trước khi lên track Google Play.

## 12. Files to Create/Modify

Journal ở `docs/progress/journal/` là sổ ghi, không tính vào 24 file.

- `lib/features/checkin/domain/checkin_repository.dart` — sửa (nội dung bài gửi đi, `createPost`)
- `lib/features/checkin/data/checkin_api.dart` — sửa
- `lib/features/checkin/data/remote_checkin_repository.dart` — sửa
- `lib/features/checkin/state/checkin_form_controller.dart` — tạo mới
- `lib/features/checkin/presentation/checkin_flow.dart` — tạo mới
- `lib/features/checkin/presentation/checkin_form_screen.dart` — tạo mới (gồm ba tấm ngày, chi phí, ai xem được)
- `lib/app/shell/app_tab_bar.dart` — sửa (hàm mở luồng, dùng chung với RD-36: đọc cờ, nhận bài vừa đăng rồi mở RD-09 kèm câu báo)
- `lib/app/shell/quick_action_menu.dart` — sửa
- `lib/features/profile/presentation/me_screen.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh)
- `test/support/fake_checkin_repository.dart` — sửa
- `test/features/checkin/remote_checkin_repository_test.dart` — sửa (thêm ca)
- `test/features/checkin/checkin_form_controller_test.dart` — tạo mới
- `test/features/checkin/checkin_flow_test.dart` — tạo mới
- `test/app/quick_action_menu_test.dart` — sửa (§11 A1)
- `test/app/tab_screens_quick_menu_test.dart` — sửa (§11 A1)
- `test/features/profile/presentation/me_screen_trips_test.dart` — sửa (§11 A1)
- `test/me_screen_test.dart` — sửa (§11 A1)
- `test/staging/community_checkin_staging_test.dart` — sửa (thêm ca)
- `docs/progress/BLOCKERS.md` — sửa (B-32: bỏ Check-in khỏi các mục "Sắp có")
- `scripts/dashboard/data.mjs` — sửa (rule 13)
- `docs/progress/CHECKLIST-TINH-NANG.md` — sửa (rule 13)
