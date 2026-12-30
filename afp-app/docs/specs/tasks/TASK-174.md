# TASK-174: Quên mật khẩu bằng số điện thoại, số điện thoại ở Cài đặt

**Complexity**: S (quy trình cỡ L theo rule 11: chạm đăng nhập, phiên, token) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-173-so-dien-thoai (2/3)
**Dependencies**: TASK-173 (blocks) — màn Nhập mã xác minh, chuẩn hoá số, mở phiên bằng `customToken` · `account-api.md` v1.2 §2.13 (contract, `signed`, đã có trên staging) · B-38 (data) — bật gửi SMS ở Firebase, chỉ chặn SP-39
**Parallel**: no — đụng các file `lib/features/auth/`, `lib/app/app.dart` với TASK-173; `app.dart`, `strings.dart` với TASK-152; `settings_screen.dart`, `strings.dart` với TASK-155; `settings_account_card_test.dart` với TASK-172 (`task-collision.sh` 30/12, bỏ phiếu đã vào `main`)
**Trạng thái**: Sang duyệt phiếu 30/12/2026. `/task-review` độc lập: đang chấm, chưa có kết luận; chưa PASS thì chưa code (journal `travel-connect/docs/progress/journal/2026-12-30-phieu-so-dien-thoai.md`).

## 1. Mục đích & Phạm vi

Tài khoản số điện thoại không nhận được liên kết qua email, nên quên mật khẩu phải đặt lại ngay trong app sau khi nhập mã SMS. Phiếu này cũng cho Cài đặt hiện số thay chỗ email.

**Trong phạm vi**
- Ô "Email hoặc số điện thoại" ở Quên mật khẩu (RD-72e). Số thì gửi mã, đúng mã thì mở Đặt mật khẩu mới (RD-72j).
- Lưu mật khẩu mới, vào thẳng Trang chủ; máy khác phải đăng nhập lại.
- Khối tài khoản ở Cài đặt (RD-39) hiện số dạng che và "Đăng nhập bằng số điện thoại".

**Ngoài phạm vi**
- Quên mật khẩu bằng email: giữ nguyên.
- Đổi mật khẩu khi đang đăng nhập, đổi số: contract không có.
- Email liên hệ: TASK-175.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.10 | FR-TK-91 (AC-TK-91.6 đến 91.8) · AC-TK-04.5 (đặt mật khẩu mới thì đóng mọi phiên cũ) |
| FEATURE-LIST | F-91 (Should) |
| NFR | NFR-02 · NFR-11 · NFR-13 |
| ADR | ADR-E06 sửa 16/12/2026 P1, P2 |
| Design | `afp-design/app/pages/rd-72-xac-minh-email-dat-lai-mat-khau.md`, `rd-39-cai-dat.md` (Δ 30/12 TASK-174); export `afp-design/app/exports/screens/rd-72-xac-minh-email-dat-lai-mat-khau.png`, `rd-39-cai-dat.png`. RD-72j chưa có trong export, dựng theo mô tả |
| Contract CONSUME | `account-api.md` v1.2 §2.13, §3.1, §4.2 · `registry.md` |
| Consumer | Khách chưa đăng nhập (KH), người dùng cuối (EU) |
| TEST_PLAN | SP-39 |
| **Chain** | TASK-173 (1/3) đăng ký, đăng nhập bằng số · TASK-175 (3/3) email liên hệ, chưa viết, chờ kết quả B-39 |

## 3. Yêu cầu chức năng

- **FR-T174-1 — Nhập số ở Quên mật khẩu.** Ô nhận email hoặc số theo cùng quy tắc FR-T173-1. Email đi đường cũ. Số hợp lệ thì gửi mã và mở RD-71j.
- **FR-T174-2 — Đặt mật khẩu mới.** Đúng mã thì mở RD-72j. Mật khẩu mới 8 đến 128 ký tự, hai ô giống nhau, thì gọi §2.13.
- **FR-T174-3 — Vào app.** Nhận `customToken` thì mở phiên, ghi tài khoản của phiên, vào Trang chủ và báo "Đã đặt mật khẩu mới".
- **FR-T174-4 — Số chưa có tài khoản.** Máy chủ trả `ACCOUNT_NOT_REGISTERED` thì đóng phiên tạm, về Quên mật khẩu và báo dưới ô.
- **FR-T174-5 — Số ở Cài đặt.** Tài khoản có `phoneNumber` thì khối tài khoản hiện số dạng che thay email và dòng "Đăng nhập bằng số điện thoại".

## 4. Giao diện & Trạng thái

RD-72e đổi nhãn ô, câu hướng dẫn và nút chính thành "Tiếp tục". RD-72j dùng khung chung của RD-71 và `AuthField`. RD-39 giữ bố cục.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Nút "Tiếp tục" hoặc "Lưu mật khẩu mới" quay, ô khoá. RD-39: như hiện nay |
| Rỗng | Không có danh sách. Ô trống theo §7 |
| Lỗi | Theo §7. Số và mật khẩu đã nhập giữ nguyên |
| Mất mạng | Snackbar "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." kèm "Thử lại" |

Bấm quay lại ở RD-72j: đóng phiên tạm, về Quên mật khẩu, giữ số.
Trình đọc màn hình: số dạng che đọc là "Số điện thoại, bốn số cuối 4567".

## 5. Giao diện tích hợp & Dữ liệu

`POST /api/app/v1/account/phone-password-resets` (§2.13). Header: `Authorization: Bearer <ID token sau khi đúng mã>`, `Idempotency-Key` bắt buộc.

| Field gửi | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `newPassword` | string | ✔ | 8–128 ký tự |

Trả `200 { success, data: { customToken: string, account: Account } }`, cùng hình dạng `SignedInAccount` ở TASK-173 §5.3.

RD-39 đọc `Account.phoneNumber` (string, null được) của `GET /account/me` đã nối.

## 5b. Data model & Migration

n/a: không lưu xuống máy.

## 6. Quy tắc nghiệp vụ & Biên

1. **Khoá chống gửi trùng:** sinh khi bắt đầu gọi, giữ khi thử lại cùng mật khẩu, đổi mật khẩu thì sinh khoá mới.
2. **Mất phản hồi sau khi máy chủ đã đổi mật khẩu.** Phiên tạm đã bị thu hồi nên lần thử lại nhận `401`. App đóng phiên tạm, về Đăng nhập, điền sẵn số và báo "Hãy đăng nhập bằng mật khẩu mới. Nếu chưa được, đặt lại lần nữa."
3. **Mở phiên bằng `customToken` lỗi sau `200`:** như mục 2.
4. **Dạng che:** ba số đầu của dạng `0…`, ba dấu chấm tròn, bốn số cuối: `+84901234567` thành `090•••4567` (contract §3.1). Không đúng dạng `+84` và 9 số thì chỉ hiện `•••` và bốn số cuối.
5. Email không đổi: tài khoản email, Google có `phoneNumber = null` nên RD-39 hiện như trước.
6. Không log số, mật khẩu, mã, `customToken` (NFR-02).

## 7. Xử lý lỗi

Ô nhập (kiểm trên máy): RD-72e như TASK-173 §7. RD-72j: "Nhập mật khẩu mới." · "Mật khẩu cần tối thiểu 8 ký tự." · "Nhập lại mật khẩu mới." · "Hai mật khẩu chưa giống nhau."

| error_code | HTTP | messageVi · messageEn | UX |
|---|---|---|---|
| `ACCOUNT_NOT_REGISTERED` | 403 | Vui lòng xác nhận đủ 18 tuổi và đồng ý điều khoản để tiếp tục. · Please confirm you are 18+ and accept the terms to continue. | Không dùng câu này: về RD-72e, dưới ô "Số này chưa có tài khoản." |
| `ACCOUNT_REGISTRATION_INVALID` | 422 | Thông tin đăng ký chưa hợp lệ. · Some registration fields are invalid. | `fieldErrors` `newPassword` dưới ô Mật khẩu mới |
| `AUTH_TOKEN_*`, `AUTH_SESSION_REVOKED` | 401 | theo contract §4.1 | §6 mục 2 |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | Yêu cầu trước đang được xử lý, vui lòng chờ. · The previous request is still being processed. | Snackbar kèm "Thử lại" |
| `COMMON_SERVICE_UNAVAILABLE` | 503 | Dịch vụ tạm thời gián đoạn, vui lòng thử lại. · Service temporarily unavailable. | Snackbar kèm "Thử lại" |

Lỗi gửi và kiểm mã: như TASK-173 §7.

## 8. NFR liên quan

- NFR-02: §6 mục 6. NFR-13: §6 mục 1. NFR-11: RD-72j ở cỡ chữ 130% không tràn, nút cao ít nhất 48dp.

## 9. Acceptance Criteria (EARS)

- **AC-T174-1** — WHEN khách nhập số hợp lệ ở Quên mật khẩu và bấm "Tiếp tục", THE SYSTEM SHALL gửi mã và mở màn Nhập mã xác minh.
- **AC-T174-2** — WHEN khách nhập email, THE SYSTEM SHALL gửi yêu cầu liên kết như trước phiếu này.
- **AC-T174-3** — WHEN mã đúng, THE SYSTEM SHALL mở màn Đặt mật khẩu mới.
- **AC-T174-4** — WHEN máy chủ nhận mật khẩu mới, THE SYSTEM SHALL mở phiên, vào Trang chủ và báo "Đã đặt mật khẩu mới".
- **AC-T174-5** — IF số chưa có tài khoản, THEN THE SYSTEM SHALL đóng phiên tạm, về Quên mật khẩu và báo "Số này chưa có tài khoản."
- **AC-T174-6** — IF lần thử lại nhận `401`, THEN THE SYSTEM SHALL đưa về Đăng nhập, điền sẵn số và báo như §6 mục 2.
- **AC-T174-7** — WHEN tài khoản số mở Cài đặt, THE SYSTEM SHALL hiện số dạng che và "Đăng nhập bằng số điện thoại".

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T174-1 | data | `resetPasswordWithPhone` thành công | Body chỉ có `newPassword`; có `Idempotency-Key`; `signInWithCustomToken` nhận đúng token; trả `AuthAccount` |
| TC-T174-2 | data | Trả `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_SESSION_REVOKED` | `ApiFailure` đúng mã; `UnauthenticatedFailure`; cả hai không gọi `signInWithCustomToken` |
| TC-T174-3 | widget | RD-72e: `an@example.com`; `0901234567`; `090123` | Gọi `requestPasswordReset`; gửi mã và mở RD-71j; "Số điện thoại không đúng định dạng." |
| TC-T174-4 | widget | RD-72j: hai ô trống; 7 ký tự; hai ô khác nhau | Câu §7 dưới đúng ô, không gọi máy chủ |
| TC-T174-5 | widget | RD-72j: thành công; `503` rồi thử lại | Gọi `onAccount`, `onLogin`, có câu báo; hai request cùng khoá |
| TC-T174-6 | widget | §2.13 trả `ACCOUNT_NOT_REGISTERED` | Ở RD-72e, câu "Số này chưa có tài khoản.", `closeLocalSession` được gọi |
| TC-T174-7 | widget | Thử lại nhận `401` | Ở Đăng nhập, ô có số, câu §6 mục 2 |
| TC-T174-8 | widget | RD-72j cỡ chữ 130%, máy 360 × 640 | Không tràn; nút cao ≥ 48 |
| TC-T174-9 | widget | RD-39: `phoneNumber = +84901234567`; tài khoản email; tài khoản Google | "090•••4567" và "Đăng nhập bằng số điện thoại"; hai ca sau như trước phiếu này |
| TC-T174-10 | app | Từ Đăng nhập, gõ số, bấm "Quên mật khẩu?" | RD-72e điền sẵn số |

SP-39 trên máy thật với staging, cần B-38. Giữ nguyên giá trị kỳ vọng của mọi test cũ.

## 11. Giả định & Câu hỏi mở

- **A1 — Chưa có hình cho RD-72j.** Dùng lại khung, ô và câu chữ của trang web đặt mật khẩu (RD-72h). Duyệt phiếu là duyệt bố cục mô tả.
- **A2 — Lộ số chưa đăng ký.** Chỉ báo sau khi đúng mã, tức người hỏi đã giữ số đó; contract §2.13 cho phép.
- **A3 — Nút "Tiếp tục" ở RD-72e** thay "Gửi liên kết" vì ô nhận cả số. Test cũ của `forgot_password_screen_test.dart` tìm nút theo hằng `L10n.authSendLink`: giữ tên hằng, đổi nội dung.
- Không còn câu hỏi mở.

## 12. Files to Create/Modify

- `lib/features/auth/domain/phone_number.dart` — sửa (dạng che)
- `lib/features/auth/domain/auth_repository.dart` — sửa
- `lib/features/auth/data/auth_api.dart` — sửa
- `lib/features/auth/data/remote_auth_repository.dart` — sửa
- `lib/features/auth/presentation/forgot_password_screen.dart` — sửa
- `lib/features/auth/presentation/new_password_screen.dart` — tạo mới
- `lib/features/auth/presentation/auth_screen.dart` — sửa (nhận số điền sẵn và câu báo khi quay về)
- `lib/app/app.dart` — sửa
- `lib/app/account_scope.dart` — sửa (số dạng che cho RD-39)
- `lib/features/profile/presentation/settings_screen.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `test/features/auth/domain/phone_number_test.dart` — sửa (thêm ca)
- `test/features/auth/data/remote_auth_repository_test.dart` — sửa (thêm ca)
- `test/features/auth/presentation/forgot_password_screen_test.dart` — sửa (thêm ca)
- `test/features/auth/presentation/new_password_screen_test.dart` — tạo mới
- `test/features/profile/presentation/settings_account_card_test.dart` — sửa (thêm ca)
- `test/app/phone_session_test.dart` — sửa (thêm ca)
