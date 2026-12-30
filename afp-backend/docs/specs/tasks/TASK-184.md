# TASK-184: Tự chạy tiếp bước xoá người dùng Firebase khi xoá tài khoản
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 phiên làm việc
**Chain**: none
**Dependencies**: TASK-017 (file, đã xong) — `AccountDeletionService`, `deletion_log` · TASK-070 (file, đã xong) — mẫu hàng chờ `media_store_deletion` · `account-api.md` v1.2.1 §2.9 (contract, đã có trên `main`)
**Parallel**: no — cùng giữ số migration và sửa `docs/db/MIGRATIONS.md` với TASK-180 (PR travel-backend 177 đang mở), xem §5b. Các tệp khác trùng với TASK-037, 044, 045, 066, 067, 169, 170, 174, đều đã merge (kiểm bằng `task-collision.sh` 30/12/2026). Không trùng tệp với TASK-171, 172, 179, xem A1

> Viết 30/12/2026 theo issue travel-backend 173. Bình chọn đường A của issue cùng ngày: hàng chờ giữ tạm mã người dùng Firebase (`uid`), xoá dòng ngay khi Firebase xoá xong.

## 1. Mục đích & Phạm vi
Ví dụ: Lan xoá tài khoản lúc Firebase đang lỗi. Chuyến đi và hồ sơ đã mất, app báo "thử lại", Lan gỡ app. Hiện nay email của Lan nằm lại ở Firebase mãi vì không còn ai gọi lại. Sau phiếu này, máy chủ tự gọi lại Firebase tới khi xoá xong.

**In-scope:**
- Bảng hàng chờ giữ `uid`, ghi cùng giao dịch xoá dữ liệu.
- Bộ xoá chạy mỗi phút, thử lại giãn dần, cảnh báo trong nhật ký.
- Thời gian chờ tối đa cho lời gọi Firebase.
- Mô tả cách xử lý các dòng đã kẹt từ trước (§6.5), không chạy.

**Out-of-scope:** đổi request, response, mã lỗi; sửa app; chạy lệnh trên staging; công cụ duyệt người dùng Firebase; danh tính Firebase chưa từng có tài khoản (CQ-AC-02).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-08 (AC-F08.1, F08.4) · FL-03 | |
| BRD | FR-ATP-09 · BRULE-ATP-42 | Căn cứ là quyền riêng tư. Dự án không phát hành Google Play (CR-001) |
| PRD hệ | FR-BE-08 (AC-BE-08.1, 08.3, 08.4, 08.5) · NFR-BE-08, 09 | Thêm AC-BE-08.8, xem A4 |
| ADR | ADR-E02 Decision 1 (việc định kỳ bằng `@Scheduled`, một tiến trình) · ADR-E06 (Firebase) | Không có quyết định kiến trúc mới |
| Contract | `account-api.md` v1.2.1 §2.9 | Không đổi |
| Design (consumer) | `afp-design/app/pages/rd-74-xoa-tai-khoan.md` | App không đổi |
| Rule | `03-structure.md` luật 1, 4 · `04-conventions.md` (không log `uid`, email) | |

## 3. Yêu cầu chức năng
- **FR-T184-1 — Ghi hàng chờ.** Giao dịch xoá dữ liệu ghi thêm một dòng giữ `uid`. App gọi lại `DELETE` khi bước Firebase chưa xong mà chưa có dòng thì cũng ghi, nhờ vậy dòng kẹt cũ có người quay lại sẽ vào hàng chờ.
- **FR-T184-2 — Chốt xong.** Firebase xoá xong thì ghi `deletion_log.idp_deleted_at` và xoá dòng hàng chờ trong một giao dịch. Request và bộ xoá dùng chung một hàm.
- **FR-T184-3 — Bộ xoá.** Mỗi phút lấy các dòng đến hạn, gọi `IdentityProvider.deleteUser` ngoài giao dịch, rồi chốt (§6.1).
- **FR-T184-4 — Thử lại và cảnh báo.** Lỗi thì hẹn lại giãn dần, không bao giờ bỏ dòng (§6.2). Nhật ký chỉ có `deletion_log.id`, số lần thử, mã lỗi.
- **FR-T184-5 — Giữ hành vi `DELETE /account/me`.** `200`, `503`, `403` như TASK-017, kể cả khi bộ xoá đang chạy hoặc đã xoá xong trước.
- **FR-T184-6 — Giới hạn chờ Firebase.** Kết nối tối đa 5 giây, đọc tối đa 10 giây cho mỗi lần gọi (§6.4).

## 4. Giao diện & Trạng thái
Máy chủ không có màn. Người dùng gặp `503` vẫn thấy "Thử lại" như nay. Nếu không bấm, máy chủ tự xoá tiếp, không báo gì thêm.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint. `DELETE /api/app/v1/account/me`: header `Authorization: Bearer`, không body.

| Trường response | Kiểu | Nullable |
|---|---|---|
| `success` | boolean, `true` | không |
| `data.deletedAt` | chuỗi ISO UTC, thời điểm xoá dữ liệu lần đầu | không |

`IdentityProvider.deleteUser(String subject)` giữ nguyên: người dùng không còn thì coi là xong; lỗi khác ném `IdentityUnavailableException`.

## 5b. Data model & Migration
**Module sở hữu:** `account`. Bảng mới `identity_deletion`, không sửa bảng cũ:

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `deletion_log_id` | `uuid` PK, FK tới `deletion_log (id) ON DELETE CASCADE` | Mỗi lần xoá tối đa một dòng chờ |
| `firebase_uid` | `varchar(128) NOT NULL` | Dữ liệu duy nhất gắn với người dùng; không lưu email, số điện thoại |
| `attempts` | `int NOT NULL DEFAULT 0` | Số lần bộ xoá gặp lỗi |
| `created_at` | `timestamptz NOT NULL` | Tính thời gian đã chờ |
| `next_attempt_at` | `timestamptz NOT NULL` | Có index |

- Không có FK tới `account` vì dòng phải còn sau khi tài khoản mất. `deletion_log` vẫn chỉ có dấu băm.
- Migration không chèn dữ liệu cũ, vì dòng cũ không có `uid`.
- **Tên tệp: tạm `V46__identity_deletion.sql`.** Ngày 30/12/2026 `main` ở V44; V45 thuộc TASK-180 (`V45__place_external_photo.sql`, PR travel-backend 177 đang mở). TASK-171, 172, 179 không có migration.
- **Luật chọn số lúc ghép:** ngay trước khi merge, lấy số liền sau số lớn nhất trên `main`. Phiếu này merge trước TASK-180 thì đổi thành V45, và TASK-180 đổi số. Không merge V46 khi `main` chưa có V45: Flyway sẽ từ chối V45 đến sau trên CSDL đã chạy V46.
- Thêm một dòng vào `docs/db/MIGRATIONS.md`.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Bộ xoá
1. Mỗi lượt cách nhau 60 giây (`app.account.identity-deletion-delay-ms`), tối đa 20 dòng.
2. Lấy **từng dòng một**: giao dịch ngắn, dòng đến hạn sớm nhất, `FOR UPDATE SKIP LOCKED`, dời `next_attempt_at` thêm 5 phút để giữ chỗ.
3. Gọi Firebase ngoài giao dịch.
4. Xong thì chốt theo FR-T184-2 rồi lấy dòng kế. Firebase lỗi thì hẹn lại và **dừng lượt**: Firebase đang hỏng thì các dòng sau cũng hỏng, và bộ xoá dùng chung luồng định kỳ với bộ gửi thông báo.

Dòng mới ghi có hạn đầu tiên sau 2 phút, để request của người dùng tự xoá trước. Không có gì sai nếu hai bên trùng nhau.

### 6.2 Thử lại
| Lần lỗi thứ | Thử lại sau |
|---|---|
| 1 | 1 phút |
| 2 | 5 phút |
| 3 | 30 phút |
| 4 trở đi | 6 giờ |

- Khác với ảnh ở TASK-070: **không bỏ sau 7 ngày**. Bỏ dòng là mất `uid`, người dùng Firebase kẹt lại như lỗi đang sửa.
- Mỗi lần lỗi ghi một dòng `WARN`. Dòng chờ quá 24 giờ có thêm `overdue=true` để lọc.
- Chỉ ghi `getMessage()` của `IdentityUnavailableException` (tên thao tác và mã lỗi). Không ghi kèm ngoại lệ gốc, vì thông điệp của Firebase có thể chứa `uid`. Ngoại lệ khác chỉ ghi tên lớp.

### 6.3 Ba câu hỏi giao dịch
**Chết giữa chừng**

| Chết ở đâu | Kết quả |
|---|---|
| Trước khi commit xoá dữ liệu | Không mất gì, không có dòng chờ |
| Sau commit, trước khi gọi Firebase | Dòng chờ còn, bộ xoá làm tiếp sau 2 phút |
| Firebase đã xoá, chưa chốt | Dòng chờ còn; lần sau Firebase báo không còn người dùng, coi là xong và chốt |
| Bộ xoá chết khi đang giữ dòng | Hết 5 phút giữ chỗ, lượt sau lấy lại |

**Chồng nhau**

| Hai bên | Kết quả |
|---|---|
| App gọi lại trong lúc bộ xoá đang gọi Firebase | Cả hai gọi được, bên sau thấy "không còn người dùng"; app nhận `200` |
| App gọi lại sau khi bộ xoá xong | Đọc `idp_deleted_at`, trả `200` với `deletedAt` cũ, không gọi Firebase |
| App gọi lại đúng lúc bộ xoá chốt | Nhánh gọi lại khoá dòng `deletion_log` rồi mới đọc và ghi hàng chờ, nên không tạo lại dòng chờ sau khi đã chốt |
| Bộ xoá báo lỗi sau khi request đã chốt | Lệnh hẹn lại không khớp dòng nào, bỏ qua |
| Tài khoản bị tạo lại do đua rồi xoá lần nữa (test đã có ở TASK-017) | Dùng lại dòng `deletion_log`; dòng chờ được đặt lại `attempts`, `created_at`, hạn |

Mọi giao dịch đụng cả hai bảng đều theo thứ tự `deletion_log` rồi `identity_deletion`, nên không khoá chéo.

**Ghi lỗi:** ghi hàng chờ lỗi thì hoàn cả giao dịch, tài khoản còn nguyên, `500`, chưa gọi Firebase. Chốt lỗi thì dòng chờ còn, bộ xoá làm lại.

### 6.4 Giới hạn chờ Firebase
`firebase-admin` 9.2.0 mặc định không giới hạn thời gian chờ và tự thử lại tối đa 4 lần khi gặp `503`. Một lời gọi treo sẽ chặn mọi việc định kỳ, gồm gửi thông báo và kiểm ảnh. Đặt 5 giây và 10 giây ở `FirebaseOptions`. Cấu hình này dùng chung cho mọi lời gọi Firebase của máy chủ, xem Q2.

### 6.5 Dòng đã kẹt từ trước (chỉ mô tả, không chạy ở phiếu này)
Các dòng cũ chỉ có dấu băm nên bộ xoá không biết `uid`. Sau khi triển khai, người vận hành đếm bằng lệnh chỉ đọc:

```sql
SELECT count(*) FROM deletion_log d
WHERE d.idp_deleted_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM identity_deletion q WHERE q.deletion_log_id = d.id);
```

- **Bằng 0:** không làm gì.
- **Lớn hơn 0:** chạy đường B của issue một lần. Duyệt người dùng Firebase theo trang, băm SHA-256 từng `uid`, so với `account_hash` của các dòng trên, bỏ qua `uid` đang có trong `account`. Khớp thì **chèn vào `identity_deletion`**, không xoá thẳng; bộ xoá làm phần còn lại. Dòng không khớp ai nghĩa là Firebase không còn người dùng đó, chỉ cần ghi `idp_deleted_at`.
- Đường B xoá thật ở Firebase, không hoàn tác được. Phải có số đếm và Bình đồng ý trước khi chạy, xem Q3.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `COMMON_SERVICE_UNAVAILABLE` | 503 | Đã có | Đã có | Firebase lỗi ở request; app cho "Thử lại", bộ xoá cũng tự làm tiếp |
| `ACCOUNT_NOT_REGISTERED` | 403 | Đã có | Đã có | Chưa từng có tài khoản, không ghi hàng chờ |

Không thêm mã.

## 8. NFR liên quan
- NFR-BE-08: nhật ký không có `uid`, email, token.
- NFR-BE-09, BRULE-ATP-42: `uid` chỉ còn trong hàng chờ tới khi Firebase xoá xong, bình thường vài giây. Firebase lỗi kéo dài thì có thể quá 30 ngày, xem Q1.
- Bản sao lưu có thể chứa dòng chờ, hết trong 30 ngày như các bảng khác. Khôi phục bản cũ thì bộ xoá gọi lại Firebase, nhận "không còn người dùng" và chốt.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T184-1** — WHEN Firebase lỗi ở lần xoá đầu và app không gọi lại, THE SYSTEM SHALL tự xoá người dùng Firebase, ghi `idp_deleted_at` và xoá dòng hàng chờ.
- [ ] **AC-T184-2** — WHEN Firebase lỗi nhiều lần liên tiếp, THE SYSTEM SHALL thử lại theo §6.2, giữ dòng hàng chờ và ghi cảnh báo không có `uid` hay email.
- [ ] **AC-T184-3** — WHEN app gọi lại `DELETE /account/me` cùng lúc với bộ xoá hoặc sau khi bộ xoá xong, THE SYSTEM SHALL trả `200` với `deletedAt` của lần đầu.
- [ ] **AC-T184-4** — WHEN xoá xong rồi đăng ký lại cùng email, THE SYSTEM SHALL tạo tài khoản mới, không có dữ liệu cũ.
- [ ] **AC-T184-5** — WHEN bước Firebase xong, THE SYSTEM SHALL không còn `uid` của tài khoản đó ở `account`, `identity_deletion`, `idempotency_key`.
- [ ] **AC-T184-6** — IF ghi hàng chờ lỗi THEN THE SYSTEM SHALL hoàn cả giao dịch xoá và không gọi Firebase.
- [ ] **AC-T184-7** — WHEN app gọi lại `DELETE` cho một dòng kẹt cũ và Firebase vẫn lỗi, THE SYSTEM SHALL đưa dòng đó vào hàng chờ để bộ xoá làm tiếp.
- [ ] **AC-T184-8** — THE SYSTEM SHALL giới hạn mỗi lần gọi Firebase ở 5 giây kết nối, 10 giây đọc.

## 10. Test Cases
Test gọi thẳng bộ xoá với mốc thời gian truyền vào; bộ hẹn giờ nghỉ trong `WebLayerTest` như bộ xoá ảnh. Firebase dùng bản giả.

| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Tích hợp `IdentityDeleterIT` | Firebase lỗi 1 lần, `DELETE` nhận `503`, không gọi lại; chạy bộ xoá ở phút 1 rồi phút 2 | Phút 1: chưa gọi. Phút 2: đã xoá đúng `uid`, `idp_deleted_at` có giá trị, hàng chờ rỗng |
| TC-02 | Tích hợp `IdentityDeleterIT` | Bộ xoá lỗi 5 lần liên tiếp, chạy đúng hạn từng lần | Hẹn lại sau 1, 5, 30 phút, 6 giờ, 6 giờ; `attempts` = 5; dòng còn |
| TC-03 | Tích hợp `IdentityDeleterIT` | Đọc toàn bộ nhật ký của TC-02, có ngoại lệ gốc chứa `uid`, email; dòng chờ quá 24 giờ | Có `WARN`, có `overdue=true`; không có `uid`, email |
| TC-04 | Tích hợp `IdentityDeleterIT` | Dòng chờ 40 ngày, Firebase chạy lại | Vẫn xoá được, không bị bỏ |
| TC-05 | Tích hợp `IdentityDeleterIT` | Giữ bộ xoá ở giữa lời gọi Firebase, app gọi `DELETE`, rồi thả | App `200`, bộ xoá không lỗi, hàng chờ rỗng, một dòng `deletion_log` |
| TC-06 | Tích hợp `IdentityDeleterIT` | Bộ xoá xong, app gọi `DELETE` hai lần | Cả hai `200`, cùng `deletedAt`; không gọi Firebase thêm |
| TC-07 | Tích hợp `IdentityDeleterIT` | Firebase xoá xong nhưng chốt lỗi (trigger thử); gỡ trigger, chạy lại sau 5 phút | Lần một dòng chờ còn, `idp_deleted_at` trống; lần hai chốt đủ |
| TC-08 | Tích hợp `IdentityDeleterIT` | 3 dòng đến hạn, Firebase lỗi ở dòng đầu; lượt sau Firebase chạy lại | Lượt một gọi đúng 1 lần; lượt sau hai dòng kia xong, dòng đầu xong khi đến hạn |
| TC-09 | Tích hợp `IdentityDeleterIT` | Xoá xong bằng bộ xoá, tạo tài khoản bằng `uid` khác cùng email qua `AccountService.create` | Tạo mới, 0 chuyến đi |
| TC-10 | Tích hợp `DeleteAccountIT` | Xoá thành công ngay lần đầu | `200`; không còn `uid` ở ba bảng của AC-T184-5 |
| TC-11 | Tích hợp `DeleteAccountIT` | Ghi hàng chờ lỗi (trigger thử) | `500`; tài khoản, chuyến đi còn nguyên; không gọi Firebase |
| TC-12 | Tích hợp `DeleteAccountIT` | Ghi sẵn dòng kẹt cũ không có hàng chờ, Firebase lỗi, app gọi `DELETE`; sau đó chạy bộ xoá | `503`, có dòng chờ; bộ xoá chốt xong |
| TC-13 | Unit `IdentityConfigTest` | Đọc cấu hình Firebase dựng ra | Kết nối 5 giây, đọc 10 giây |

- Mọi test cũ của `DeleteAccountIT`, `AccountCleanupJobIT` giữ nguyên giá trị mong đợi. Có test cũ đỏ thì dừng và hỏi (hard rule #3).
- **Nơi chạy:** toàn bộ test, gồm biên dịch, chạy trên máy ảo. Không dùng Docker trên máy Bình.
- TC-09 chỉ chứng minh phần máy chủ. Việc Firebase nhả email cần thử trên staging khi Bình cho phép.

**Map TEST_PLAN:** SP-06 (có bước xoá tài khoản). TEST_PLAN chưa có kịch bản riêng cho xoá trong ứng dụng.

## 11. Giả định & Câu hỏi mở
- **Q1 (Sang) — Giữ `uid` quá 30 ngày khi Firebase lỗi kéo dài.** BRULE-ATP-42 cho nhật ký tối đa 30 ngày. Đề xuất: vẫn giữ tới khi xoá xong, vì bỏ `uid` thì email nằm lại Firebase mãi.
- **Q2 (Sang) — Giới hạn 5 giây, 10 giây áp cho mọi lời gọi Firebase** của máy chủ, gồm xác minh email, đặt lại mật khẩu số điện thoại, gửi thông báo. Đề xuất: đồng ý. Mạng chậm hơn mức này thì các lời gọi đó báo lỗi thay vì chờ mãi.
- **Q3 (Bình) — Dòng kẹt cũ trên staging.** Ai chạy lệnh đếm ở §6.5 sau khi triển khai; nếu lớn hơn 0 thì có chạy đường B không.
- **A1 — Gần TASK-171.** TASK-171 (chưa bắt đầu) sửa `IdempotencyService`, `IdempotencyRepository` và phần xoá chuyến. Phiếu này không sửa ba chỗ đó, nhưng `AccountDeletionService` gọi `IdempotencyService.deleteForSubject`. TASK-171 không được đổi hành vi hàm này; phiếu nào merge sau thì ghép `main` và chạy lại `DeleteAccountIT`, `DeleteTripIT`.
- **A2 — Request ghi đang bay đúng lúc xoá.** Request đã qua bước kiểm phiên có thể ghi một dòng `idempotency_key` sau khi tài khoản mất; dòng này có `uid` và tự hết sau 24 giờ. Có từ trước, không sửa ở phiếu này.
- **A3 — Contract không đổi.** App không thấy khác biệt nào; `deletion_log` vẫn chỉ có dấu băm như §2.9 bước 4.
- **A4 — Tài liệu sửa cùng PR spec khi phiếu được duyệt:** `data-model.md` §4.4 thêm bảng `identity_deletion`; `PRD.md` FR-BE-08 thêm "AC-BE-08.8 — Given bước xoá danh tính IdP lỗi When app không gọi lại Then Backend tự chạy tiếp tới khi xong".

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V46__identity_deletion.sql` — tạo mới (số theo §5b)
- `src/main/java/com/aitravelplanner/account/persistence/IdentityDeletionRepository.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/application/IdentityDeleter.java` — tạo mới (bộ xoá, hàm chốt dùng chung)
- `src/main/java/com/aitravelplanner/account/application/AccountDeletionService.java` — sửa
- `src/main/java/com/aitravelplanner/account/persistence/AccountSessionStore.java` — sửa (khoá dòng `deletion_log` ở nhánh gọi lại)
- `src/main/java/com/aitravelplanner/integrations/identity/IdentityConfig.java` — sửa (thời gian chờ)
- `src/main/java/com/aitravelplanner/integrations/identity/MockIdentityProvider.java` — sửa (giữ lời gọi giữa chừng cho TC-05)
- `src/test/java/com/aitravelplanner/account/application/IdentityDeleterIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/api/DeleteAccountIT.java` — sửa (chỉ thêm ca)
- `src/test/java/com/aitravelplanner/integrations/identity/IdentityConfigTest.java` — sửa (thêm ca)
- `src/test/java/com/aitravelplanner/support/WebLayerTest.java` — sửa (bộ xoá nghỉ)
- `docs/db/MIGRATIONS.md` — sửa
- `docs/progress/journal/2026-12-30-task-184-tu-xoa-nguoi-dung-firebase.md` — tạo mới (ngày theo lúc làm)
