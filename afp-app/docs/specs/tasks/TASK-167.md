# TASK-167: RD-36f Công tắc "Hồ sơ công khai" ở tấm Sửa hồ sơ

**Complexity**: S (công ~3h; quy trình cỡ M theo rule 11: 1 màn, 1 endpoint có sẵn, 12 file, không chạm contract) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: `community-api.md` v0.1.3 §2.1 (contract, `signed`, đã có trên staging) — field `profileVisibility` đã có, test chạy bằng repository giả
**Parallel**: no — trùng ba file chữ hiển thị (`app_vi.arb`, `app_localizations.dart`, `app_localizations_vi.dart`) với các phiếu chưa code: TASK-030, 035, 036, 037, 038, 039, 043, 044, 087, 094, 107, 133, 134, 135, 162, 164, 165, 166. Chỉ thêm 3 khoá, nên làm song song được nếu bên gộp sau sinh lại l10n. Các file còn lại không trùng phiếu nào đang mở (đã kiểm bằng `task-collision.sh`)
**Trạng thái**: Sang duyệt mockup và phiếu 29/12/2026. `/task-review` độc lập 29/12: lượt một NEEDS-FIX (6 điểm, đã sửa), lượt hai PASS; góp ý câu chữ còn lại đã sửa sau đó

## 1. Mục đích & Phạm vi

Hồ sơ mới mặc định riêng tư và app chưa có chỗ đổi, nên người khác mở trang của bất kỳ ai cũng chỉ thấy "Tài khoản riêng tư". Phiếu này cho người dùng tự mở hoặc đóng hồ sơ của mình.

**Trong phạm vi:** công tắc "Hồ sơ công khai" trong tấm Sửa hồ sơ (RD-36f); gửi `profileVisibility` khi lưu; giữ lựa chọn trong bản đang sửa.

**Ngoài phạm vi**
- Đổi mặc định sang công khai, hoặc mở mọi tài khoản một lượt: cần Backend và CR (nháp gác ở `travel-connect/docs/progress/cr-drafts/HANDOFF-backend-ho-so-cong-khai.md`).
- Mức xem của từng chuyến (RD-14, TASK-049).
- Trang người khác (RD-08): đã hiện đúng hai trường hợp công khai, riêng tư từ TASK-111, không sửa.
- Duyệt người theo dõi: contract không có, theo dõi có hiệu lực ngay.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 | FR-KP-68: AC-KP-68.4, AC-KP-68.5 (phần "Đã lưu hồ sơ") · FR-KP-70: AC-KP-70.1 |
| FEATURE-LIST v1.7 | F-68 (Should), F-70 (Should) |
| User flow | UF-12, R-12.4 |
| NFR | NFR-02, NFR-10, NFR-11 |
| ADR | Không có quyết định mới. Đi theo lớp có sẵn của TASK-016 |
| Design | `afp-design/app/pages/rd-36-trang-ca-nhan.md` (RD-36f, đoạn "Hồ sơ công khai"); mockup Sang duyệt `travel-connect/spikes/design/rd-36-cong-tac-cong-khai.html` |
| Contract CONSUME | `community-api.md` v0.1.3 §2 (Hồ sơ riêng tư), §2.1, §3.1, §4 · `registry.md`: `PUT`, `GET /community/me/profile` đều `impl` |
| Consumer | Người dùng cuối (EU) |
| TEST_PLAN | SP-33 |
| Phiếu trước | TASK-016 (tấm Sửa hồ sơ). Phiếu này thay phần "không gửi `profileVisibility`" ở §1, FR-T016-3, §5, AC-04 của TASK-016 |
| **Chain** | none |

## 3. Yêu cầu chức năng

- **FR-T167-1 — Hiện công tắc.** Tấm Sửa hồ sơ có hàng "Hồ sơ công khai", nằm dưới ô "Giới thiệu ngắn", trên câu lỗi lưu và nút "Lưu". Vị trí ban đầu lấy từ `MyProfile.visibility` của máy chủ: `public` là bật; `private` hoặc giá trị lạ là tắt. Thiếu hẳn field thì cả hồ sơ là lỗi đọc như TASK-016, không mở được tấm. Bấm vào bất kỳ đâu trên hàng đều đổi được. Câu dưới tên đổi ngay theo vị trí công tắc (§4).
- **FR-T167-2 — Lưu.** Đổi công tắc chưa gọi máy chủ. Bấm "Lưu" thì `PUT /community/me/profile` gửi `profileVisibility` đúng vị trí đang hiện, cùng `displayName`, `username`, `bio`. Luôn gửi, kể cả khi không đổi công tắc. Thành công thì như TASK-016: đóng tấm, báo "Đã lưu hồ sơ", mở lại thấy giá trị máy chủ trả về.
- **FR-T167-3 — Đang lưu và lưu lỗi.** Trong lúc chờ, bấm công tắc không có tác dụng. Lỗi hoặc mất mạng thì tấm còn mở và công tắc giữ vị trí vừa chọn.
- **FR-T167-4 — Bản đang sửa.** Đóng tấm khi chưa lưu rồi mở lại thì công tắc giữ vị trí đang sửa, như ba ô chữ. Chỉ ghi vị trí công tắc vào bản đang sửa sau khi người dùng đã chạm công tắc; chưa chạm thì để `null`, mở lại lấy theo hồ sơ app đọc gần nhất (mở tấm không gọi thêm `GET`). Bản đang sửa chỉ ở bộ nhớ, gắn với tài khoản, xoá khi lưu thành công.

## 4. Giao diện & Trạng thái

Dùng `AppSwitchRow` (`lib/core/widgets/app_widgets.dart`) trên nền `surfaceVariant`, bo `AppRadius.md`, cách ô trên `AppSpace.s4`, không icon. Bọc nền bằng `Material` để hiệu ứng chạm hiện được.

| Trạng thái | Hiển thị |
|---|---|
| Tắt | "Hồ sơ công khai" · "Người khác mở trang của bạn chỉ thấy tên và tên người dùng." |
| Bật | "Hồ sơ công khai" · "Người khác xem được giới thiệu, người theo dõi, lượt thích và chuyến bạn để công khai." |
| Đang lưu | Nút Lưu có vòng chờ; công tắc giữ vị trí, bấm không đổi |
| Đang tải, lỗi đọc hồ sơ | Phần hồ sơ của RD-36 chưa hiện nên chưa mở được tấm; Thử lại ở trang (TASK-016, không đổi) |
| Rỗng (chưa từng lưu hồ sơ) | Công tắc tắt. Lưu khoá tới khi có tên hiển thị và tên người dùng hợp lệ (TASK-016, không đổi) |
| Lưu lỗi | `stateErrorMessage` trong tấm, giữ công tắc |
| Mất mạng khi lưu | `stateOfflineMessage` trong tấm, giữ công tắc |

Không có bước xác nhận khi bật. Hàng cao ít nhất 48dp. Trình đọc màn hình đọc một mục gộp có tên, câu giải thích, trạng thái bật hoặc tắt và chạm được (`MergeSemantics`). Chữ 130% xuống dòng, tấm cuộn được tới nút Lưu.

## 5. Giao diện tích hợp & Dữ liệu

`PUT /api/app/v1/community/me/profile` · Bearer · tự idempotent, không gửi `Idempotency-Key`.

**Request**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `displayName` | string | ✔ | Như TASK-016 |
| `username` | string | ✔ | Như TASK-016 |
| `bio` | string \| null | — | Như TASK-016 |
| `profileVisibility` | enum | — | `private` · `public`; vắng thì máy chủ giữ giá trị cũ. Phiếu này luôn gửi từ tấm Sửa hồ sơ |

**Response `200`**, bọc envelope `{ success, data }`: `Profile`. Field dùng: `accountId` string, `displayName` string \| null, `username` string \| null, `bio` string \| null, `profileVisibility` enum (không null), `followerCount` integer \| null, `followingCount` integer \| null.

`GET /api/app/v1/community/me/profile` trả cùng `Profile`; app đã đọc `profileVisibility` từ TASK-016.

Kiểu trong app:
- `ProfileEdit` thêm `visibility` kiểu `ProfileVisibility?`, không bắt buộc. `null` thì không có khoá `profileVisibility` trong body, để TC-03 của TASK-016 giữ nguyên.
- `ProfileDraft` thêm `visibility` kiểu `ProfileVisibility?`, không bắt buộc, có trong `==` và `hashCode`. `null` là chưa chạm công tắc (FR-T167-4), tấm dùng giá trị của hồ sơ.

## 5b. Data model & Migration

n/a: không lưu xuống máy. Bản đang sửa chỉ ở bộ nhớ của phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. Mặc định vẫn là riêng tư (R-12.4). App không tự bật và không nhắc bật.
2. Luôn gửi giá trị đang hiện: thứ người dùng thấy lúc bấm Lưu là thứ được lưu. Nếu chỉ gửi khi có đổi, người dùng có thể thấy "tắt", bấm Lưu mà hồ sơ vẫn công khai do máy khác vừa bật.
3. Giá trị lạ từ máy chủ hiện là tắt; bấm Lưu thì thành `private`. Chọn phía an toàn.
4. Bật công khai không đổi mức xem của chuyến: chuyến Riêng tư và Chỉ link không hiện trên trang người khác.
5. Tắt công khai không gỡ chuyến đã đăng công khai khỏi bảng tin, và không bỏ ai khỏi danh sách theo dõi (`community-api.md` §2).
6. Người khác đang mở sẵn trang của mình thì thấy thay đổi ở lần mở sau; app không đẩy tức thì.

## 7. Xử lý lỗi

| Mã | HTTP | messageVi · messageEn | UX |
|---|---|---|---|
| `COMMUNITY_USERNAME_TAKEN` | 409 | Tên này đã có người dùng. · This username is taken. | Dưới ô tên người dùng như TASK-016; công tắc giữ vị trí |
| `COMMON_VALIDATION_FAILED` | 422 | Theo `account-api.md` §4.1 | `fieldErrors` của ba ô chữ: dưới ô. Ô khác, kể cả `profileVisibility`: `stateErrorMessage` trong tấm |
| Mất mạng, 5xx | — | — | Câu trong tấm (§4), bấm Lưu để thử lại |

## 8. NFR liên quan

- NFR-02: không log nội dung hồ sơ, kể cả `profileVisibility` kèm mã tài khoản.
- NFR-10: đủ trạng thái ở §4. NFR-11: vùng chạm ≥ 48dp, chữ 130%, trình đọc màn hình.

## 9. Acceptance Criteria (EARS)

- **AC-T167-1** — WHEN người dùng mở tấm Sửa hồ sơ, THE SYSTEM SHALL hiện công tắc "Hồ sơ công khai" bật khi máy chủ trả `public`, tắt khi trả `private` hoặc giá trị lạ.
- **AC-T167-2** — WHEN người dùng đổi công tắc mà chưa bấm Lưu, THE SYSTEM SHALL đổi câu giải thích và không gọi máy chủ.
- **AC-T167-3** — WHEN người dùng bấm Lưu, THE SYSTEM SHALL gửi `profileVisibility` đúng vị trí công tắc đang hiện, kể cả khi không đổi.
- **AC-T167-4** — WHILE đang lưu, THE SYSTEM SHALL bỏ qua lần bấm công tắc.
- **AC-T167-5** — IF lưu không thành công, THEN THE SYSTEM SHALL giữ tấm mở, giữ vị trí công tắc và báo lỗi.
- **AC-T167-6** — WHEN người dùng đóng tấm khi chưa lưu rồi mở lại, THE SYSTEM SHALL hiện vị trí công tắc đang sửa nếu người dùng đã chạm công tắc, ngược lại theo hồ sơ app đọc gần nhất.
- **AC-T167-7** — WHEN hồ sơ đã lưu là công khai và người khác mở trang đó, THE SYSTEM SHALL hiện giới thiệu, số người theo dõi, lượt thích và các chuyến công khai.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T167-1 | data | `saveMine` với `visibility` là `public`; `private`; `null` | Body có `"profileVisibility": "public"`; `"private"`; không có khoá `profileVisibility` |
| TC-T167-2 | data | `PUT` trả `profileVisibility` là `"public"`; `"friends"` | `MyProfile.visibility` là `public`; `private` |
| TC-T167-3 | widget | Hồ sơ `public`; hồ sơ `private` | Công tắc bật và câu "Bật" ở §4; công tắc tắt và câu "Tắt" |
| TC-T167-4 | widget | Hồ sơ `private`, chạm vào chữ "Hồ sơ công khai" | Công tắc bật, câu đổi, `repo.saved` rỗng |
| TC-T167-5 | widget | Bật rồi Lưu; mở lại tấm | `repo.saved.single.visibility == public`; tấm đóng, có "Đã lưu hồ sơ"; mở lại thấy bật |
| TC-T167-6 | widget | Hồ sơ `public`, chỉ sửa giới thiệu rồi Lưu | `repo.saved.single.visibility == public` |
| TC-T167-7 | widget | Hồ sơ `public`, tắt rồi Lưu | `repo.saved.single.visibility == private` |
| TC-T167-8 | widget | Đang lưu (`saveGate`), chạm công tắc | Vị trí không đổi |
| TC-T167-9 | widget | Bật rồi Lưu với `OfflineFailure`; `ServerFailure`; `409` | Tấm còn mở, công tắc còn bật, có câu lỗi tương ứng |
| TC-T167-10 | widget | Bật, đóng tấm không lưu, mở lại; ca khác: bản đang sửa của tài khoản khác | Còn bật; tấm theo giá trị máy chủ |
| TC-T167-14 | widget | Hồ sơ `public`, chỉ sửa giới thiệu, đóng tấm; hồ sơ trên máy chủ thành `private`, đọc lại, mở tấm rồi Lưu | Giới thiệu đang sửa còn, công tắc tắt; `repo.saved.single.visibility == private` |
| TC-T167-15 | state | Hai `ProfileDraft` chỉ khác `visibility`; lưu lỗi; lưu xong | Khác nhau; bản đang sửa giữ `visibility`; bản đang sửa bị xoá |
| TC-T167-11 | widget | Màn 360 × 780, chữ 130%, công tắc bật | Không tràn, cuộn tới được nút Lưu; hàng cao ≥ 48dp |
| TC-T167-12 | widget | Đọc cây trợ năng của hàng | Một mục gộp có tên, câu giải thích, cờ bật hoặc tắt và thao tác chạm |
| TC-T167-13 | staging, có token | Đọc hồ sơ; lưu `public`, đọc lại; lưu `private`, đọc lại | `public`; `private`. Trả lại `visibility` và tên người dùng ban đầu khi test xong, kể cả khi đỏ; tài khoản chưa có tên người dùng thì giữ tên thử |

AC-T167-7: phần hiện của RD-08 đã có test ở TASK-111 (`person_screen_test.dart`); phiếu này kiểm nối đầu cuối bằng SP-33.
Giữ nguyên mọi test của TASK-016, gồm TC-03 (không truyền `visibility` thì body không có `profileVisibility`) và ca "422 chỉ có ô ngoài ba ô của tấm".

## 11. Giả định & Câu hỏi mở

- A1: chữ, vị trí công tắc và việc không có bước xác nhận theo mockup Sang duyệt 29/12/2026.
- A2: `AppSwitchRow` có cỡ chữ 15 và 13, mockup vẽ 16 và 14; tên hàng ở mockup đậm 600, `AppSwitchRow` không đậm. Theo component có sẵn (rule 08), không thêm biến thể mới.
- A3: PRD chưa có AC nói rõ người dùng đổi được mức công khai; căn cứ là "mặc định riêng tư" ở AC-KP-68.4, field có sẵn trong contract và lời Sang chốt 29/12. Đề xuất thêm một AC vào FR-KP-68 khi sửa PRD lần tới.
- A4: `fake_profile_repository.dart` đang nằm trong `lib/` (BLOCKERS B-16). Phiếu này chỉ thêm một dòng để bản giả giữ `visibility`, không dời file.
- A5: bản app cũ không gửi `profileVisibility` nên máy chủ giữ giá trị cũ; hai bản app dùng chung một tài khoản không ghi đè nhau ở field này.
- Không còn câu hỏi mở.

## 12. Files to Create/Modify

- `lib/features/profile/domain/my_profile.dart` — sửa (`ProfileEdit`, `ProfileDraft`)
- `lib/features/profile/data/community_profile_api.dart` — sửa (`putMine`)
- `lib/features/profile/data/remote_profile_repository.dart` — sửa
- `lib/features/profile/data/fake_profile_repository.dart` — sửa
- `lib/features/profile/presentation/sheets/edit_sheet.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa (3 khoá)
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/features/profile/data/remote_profile_repository_test.dart` — sửa (thêm ca)
- `test/features/profile/presentation/edit_sheet_test.dart` — sửa (thêm ca)
- `test/features/profile/state/my_profile_controller_test.dart` — sửa (thêm ca bản đang sửa)
- `test/staging/community_profile_staging_test.dart` — sửa (thêm ca)
