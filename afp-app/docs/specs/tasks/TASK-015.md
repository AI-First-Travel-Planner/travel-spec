# TASK-015 — Đăng xuất và dọn phiên thật từ Cài đặt

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~8h · **Session**: 1 phiên triển khai
**Chain**: none
**Dependencies**: none — nền TASK-012, TASK-018 đã ở `main` · `account-api.md` v1.2 §2.6 đã ghim, route đã có trên staging
**Parallel**: no — `task-collision.sh "Must còn lại" TASK-015` (25/12, nguyên văn cuối phiếu). Trùng với phiếu chưa vào `main`: `lib/core/l10n/strings.dart` (TASK-045 đến 050), mỗi phiếu thêm dòng riêng. Ngoài nhóm: TASK-102, 103 trùng `settings_screen.dart`, `strings.dart`, `test/settings_screen_test.dart`, `test/privacy_delete_test.dart`; hai phiếu đó làm sau phiếu này
**Trạng thái**: Viết lại 25/12/2026 trên `main` `9207f34`. Sang duyệt 25/12, gồm Q1, Q2, Q3 theo đề xuất và hai câu mới ở A2. Task-review: lần 1, lần 2 NEEDS-FIX, đã sửa hết; lần 2 ghi sửa xong ba điểm còn lại là PASS, không cần chấm lại toàn bộ. Bản trước (20/12) dựng trên `10f6278` và bản giả đã xoá ở `1b0f150`. Quy trình cỡ L (chạm phiên đăng nhập, rule 11).

## 1. Mục đích & Phạm vi

Nút "Đăng xuất" ở Cài đặt hiện chỉ đưa app về màn chào. App chưa báo máy chủ thu hồi phiên và chưa đóng phiên Firebase, nên phiên cũ còn trên điện thoại. Dữ liệu trong bộ nhớ của người trước cũng còn khi người khác đăng nhập mà chưa tắt app. Phiếu này làm cho đăng xuất đóng phiên thật và dọn sạch dữ liệu của tài khoản đó.

**Trong phạm vi:** gọi máy chủ và đóng phiên Firebase khi đăng xuất · dọn dữ liệu theo tài khoản khi hết phiên · đóng phiên Firebase khi máy chủ báo phiên không còn hiệu lực.

**Ngoài phạm vi:**
- Tiền tệ, giao diện tối, loại thông báo (TASK-102 và phiếu khác) · xoá tài khoản (đã nối, BUG-008).
- Hàng đợi khi mất mạng (F-13, chờ ADR-AP) và báo trước "Còn thay đổi chưa gửi": xem Q1.
- Trở về đúng màn đang dùng sau khi đăng nhập lại (một vế của AC-TK-05.3; vế "bản đang sửa không mất" xem Q3).
- Gỡ thiết bị nhận thông báo đẩy: app chưa đăng ký thiết bị (FCM chờ ADR-AP). Đăng xuất các máy khác.

## 2. Truy vết

| Loại | Mục |
|---|---|
| FR | PRD v0.9 FR-TK-09: AC-TK-09.1, 09.3; AC-TK-09.2 theo Q1 · FR-TK-05: AC-TK-05.3 phần mở RD-71f, giữ dữ liệu theo Q3 |
| Quy tắc | USERFLOW v1.2 R-13.3 (theo Q1), R-00.2 |
| FL | F-09 (Must), F-05 |
| US + Journey | UF-13: RD-39 → RD-39o → RD-39p → RD-71 · UF-00: phiên hết hạn → RD-71f |
| NFR | PRD v0.9 NFR-02, NFR-10, NFR-11 |
| ADR | ADR-E06 (`Accepted`). Không có ADR mới |
| Design | `specs/afp-design/app/pages/rd-39-cai-dat.md` (khung RD-39o, 39p) · `rd-71-dang-ky-dang-nhap.md` (màn chào, RD-71f) · export cùng tên trong `exports/screens/` |
| Contract CONSUME | `account-api.md` v1.2 §2.6, §4.1 |
| Consumer | Người dùng cuối |
| Chain | none |

## 3. Yêu cầu chức năng

- **FR-T015-1 — Xác nhận.** Bấm "Đăng xuất" mở RD-39o. "Huỷ" thì giữ phiên, không gọi máy chủ. Xác nhận thì hiện "Đang đăng xuất…", che màn và chặn Back cho tới khi xong. Bấm lặp chỉ tạo một lần đăng xuất.
- **FR-T015-2 — Đóng phiên.** Gửi `POST /account/sign-out`, sau đó đóng phiên Firebase trên máy dù máy chủ trả gì. Chờ máy chủ tối đa 5 giây. Đóng được phiên trên máy thì coi là đã đăng xuất. Không đóng được thì ở lại Cài đặt, báo lỗi, cho bấm lại.
- **FR-T015-3 — Dọn dữ liệu của tài khoản.** Đăng xuất hoặc xoá tài khoản: dọn ngay theo bảng ở §5b. Phiên hết hiệu lực: giữ phần ghi "theo Q3" tới lúc đăng nhập lại; cùng email thì giữ tiếp, khác email hoặc không rõ thì dọn trước khi mở Trang chủ. Mã tài khoản đọc lại khác thì dọn ngay, vì tài khoản xoá rồi đăng ký lại có thể cùng email. Kết quả của phiên cũ về muộn bị bỏ. Back không mở lại màn cũ. Lựa chọn của máy (giao diện tối, tiền tệ…) giữ nguyên.
- **FR-T015-4 — Phiên không còn hiệu lực.** Ở các chỗ app đang kết thúc phiên theo phản hồi máy chủ (`401`; `403 ACCOUNT_NOT_REGISTERED`; mã tài khoản đọc lại khác), đóng thêm phiên Firebase trên máy trước khi mở màn đăng nhập. Không gọi `POST /account/sign-out`. Câu báo và điều hướng giữ như TASK-018.

## 4. Giao diện & Trạng thái

Màn: RD-39 (khung 39o, 39p) theo page spec. Không thêm màn, không đổi bố cục.

| Trạng thái | Hiển thị |
|---|---|
| Hỏi lại | Hộp thoại "Đăng xuất?" như hiện có |
| Đang tải | Hộp chờ "Đang đăng xuất…" có vòng chờ; không đóng được bằng Back hay chạm ngoài |
| Rỗng | Không áp dụng: thao tác, không có danh sách |
| Lỗi | Phiên trên máy chưa đóng được: đóng hộp chờ, snackbar "Chưa đăng xuất được. Vui lòng thử lại." |
| Mất mạng | Vẫn đăng xuất trên máy như bình thường (page spec: "Lỗi mạng vẫn xoá phiên trên máy") |
| Xong | Màn chào RD-71 a, không kèm câu "Phiên đăng nhập đã hết hạn" |

## 5. Giao diện tích hợp & Dữ liệu

**`POST /api/app/v1/account/sign-out`** (`account-api.md` v1.2 §2.6)

- Request: `Authorization: Bearer <ID token>` bắt buộc. Không có body, không có `Idempotency-Key`. `AuthApi.signOut()` hiện gửi body `{}`: bỏ.
- Response `200`, envelope `{ success, data }`:

```ts
interface SignOut { signedOutAt: string } // ISO UTC, không null
```

**Tầng dữ liệu (tên đề xuất, chữ ký chốt):**

| Hàm của `AuthRepository` | Kết quả |
|---|---|
| `signOut()` (có sẵn, làm chặt nghĩa) | `Ok(thời điểm)`: máy chủ đã thu hồi. `Ok(null)`: đã đóng trên máy, máy chủ trả `401` hoặc chưa xác nhận. `Err`: **chỉ khi** chưa đóng được phiên trên máy |
| `closeLocalSession()` (mới) | Chỉ đóng phiên trên máy, không gọi mạng. `Err` khi SDK lỗi |

`IdentityClient.signOut()` giữ chữ ký; repository bắt lỗi và đổi về `Result` (rule 04). `deleteAccount()` cũng gọi hàm này: máy chủ đã xoá thì vẫn trả `Ok` dù SDK lỗi, để hộp thoại "đang xoá" không kẹt.

`LaunchScope` có thêm hai thao tác: đăng xuất, trả `Future<bool>`, cho Cài đặt; và chạy một việc kết thúc phiên dưới cờ ở §6, cho màn Xoá tài khoản. `onSignOut` hiện có giữ nguyên nghĩa "dọn trên máy": màn Xoá tài khoản đang gọi sau khi repository đã đóng phiên, nên không gửi thêm yêu cầu nào.

## 5b. Data model & Migration

Không có CSDL, không migration, không thêm khoá lưu trữ. Bảng dọn khi kết thúc phiên:

| Dữ liệu | Hiện nay | Sau phiếu này |
|---|---|---|
| Tài khoản đọc từ `GET /me`, khoá gửi lại email | Đã xoá | Giữ như cũ |
| `LaunchStore`: `signedIn`, `email`, `verified`, `google` | Đã xoá | Giữ như cũ |
| `LaunchStore`: `referralCode`, `aiNotes`, `aiMemory`, `shareOnGoogle`, `offline` | Còn lại | Về mặc định: là của tài khoản |
| `LaunchStore`: `onboarded`, `language`, `currency`, `darkMode`, `autoTranslate`, `sendBugReports`, `pushKinds`, `notificationsOn`, `locationOn`, `locationBackground` | Còn lại | Giữ: lựa chọn của máy. TASK-102 đổi nguồn của `pushKinds`, `notificationsOn` |
| `AppState` (chuyến trong máy, nháp hồ sơ, ảnh, đã lưu, check-in, thông báo, lượt lên lịch) | Còn lại | Thay bằng bản mới như lúc mở app (hết phiên: theo Q3). Không `dispose` bản cũ ngay: `profile_screen.dart:54` còn ghi vào nó sau khung hình |
| Bản đang sửa hồ sơ, tương tác cộng đồng | Đã xoá | Giữ như cũ |
| `planJobControllerProvider` | Còn chạy, giữ `AppState` cũ | Kết thúc lượt đang chạy trong `AppState` (`endPlanning`, như khi hỏi gặp `401`), dừng hỏi, về rảnh, bỏ tham chiếu `AppState` cũ. Hết phiên cũng làm; chỉ giữ `results` |
| `unclearSavesProvider`, `itineraryNoticeProvider`, `recentPlaceSearchesProvider` | Còn lại | Xoá mọi chuyến (hết phiên: theo Q3) |
| `tripManageRepositoryProvider`, `tripDeletionControllerProvider` | Giữ `AppState` cũ trong bộ nhớ | Làm mới cùng lúc thay `AppState` |

Provider `autoDispose` tự mất khi màn đóng. Chuyến đi trên máy chủ không bị ảnh hưởng.

## 6. Quy tắc nghiệp vụ & Biên

- Thứ tự: gọi máy chủ → đóng Firebase → dọn trên máy → mở màn chào. Chưa đóng được Firebase thì chưa dọn gì.
- Quá 5 giây chưa có phản hồi: đi tiếp, không gửi lại. Không giữ token để thử sau.
- **Cờ "đang kết thúc phiên"** dùng chung cho đăng xuất, xoá tài khoản và phiên hết hiệu lực. Khi cờ bật: không bắt đầu `GET /me` hay gửi lại email; bỏ kết quả của các yêu cầu đã gửi từ trước, kể cả `401`; không chạy lần kết thúc phiên thứ hai. Nhờ vậy màn đăng nhập không báo nhầm "Phiên đăng nhập đã hết hạn".
- Đăng xuất hoặc xoá tài khoản không thành: gỡ cờ, trạng thái đang đọc và đang gửi email về bình thường, đọc lại `GET /me` một lần, có làm mới token vì máy chủ có thể đã thu hồi token cũ.
- App bị tắt sau khi máy chủ thu hồi mà chưa đóng Firebase: lần mở sau `401` thì theo FR-T015-4. Nếu SDK đã lấy token mới thì người dùng vẫn còn đăng nhập và bấm lại; máy chủ chỉ thu hồi đúng token đã gửi.
- Lần lưu lịch trình (`PUT`) của phiên cũ về sau khi đã dọn: không ném lỗi, không ghi vào phiên mới.
- Đóng Firebase xong mới cho hiện màn đăng nhập, để việc đóng phiên cũ không đóng nhầm phiên người dùng vừa mở.
- FR-T015-4 mà đóng Firebase lỗi: vẫn mở màn đăng nhập, vì máy chủ đã từ chối phiên; lần đăng nhập sau thay phiên cũ.
- Đăng xuất Google chỉ là dọn phụ: lỗi hoặc quá 3 giây thì bỏ qua, để hộp chờ không treo.
- Không log token, email hay nội dung lỗi thô.

## 7. Xử lý lỗi

| `error_code` | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `AUTH_TOKEN_MISSING` | 401 | Vui lòng đăng nhập. | Please sign in. | Coi là đã đăng xuất, không hiện câu lỗi |
| `AUTH_TOKEN_INVALID` | 401 | Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại. | Invalid session. Please sign in again. | Như trên |
| `AUTH_TOKEN_EXPIRED` | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. | Session expired. Please sign in again. | Như trên |
| `AUTH_SESSION_REVOKED` | 401 | Bạn đã đăng xuất. Vui lòng đăng nhập lại. | You have signed out. Please sign in again. | Như trên |
| Lỗi máy chủ, sai hình dạng phản hồi | 5xx, 200 | Không hiện | Không hiện | Đăng xuất trên máy |
| Mất mạng, quá 5 giây | — | Không hiện | Không hiện | Đăng xuất trên máy |
| SDK Firebase không đóng được phiên | — | Chưa đăng xuất được. Vui lòng thử lại. | — | Ở lại Cài đặt, bấm lại được |

## 8. NFR liên quan

- NFR-02: token chỉ do SDK giữ; không ghi token, email vào log, `LaunchStore` hay bằng chứng test.
- NFR-10, NFR-11: hộp chờ có nhãn cho trình đọc màn hình; chữ 130% ở bốn cỡ màn không tràn; vùng chạm ≥48dp.
- Coverage dòng ≥85% cho `lib/features/profile/`, ≥70% toàn hệ.

## 9. Acceptance Criteria (EARS)

AC-01 đến AC-05 giữ nguyên văn bản đã duyệt 20/12. Phần không còn đúng với `main` ghi ở Q1, Q2.

- **AC-01.** WHEN người dùng Huỷ hộp xác nhận hoặc còn thay đổi chưa gửi đã nhận diện, THE SYSTEM SHALL giữ phiên và dữ liệu, không gửi POST. Với thay đổi chưa gửi, hiển thị cảnh báo đã duyệt.
- **AC-02.** WHEN người dùng xác nhận ở bản live và không còn thay đổi chờ, THE SYSTEM SHALL gửi đúng một POST sign-out cho mỗi thao tác, xử lý 200 và 401 theo contract, đóng phiên SDK và đi từ RD-39p về màn chào.
- **AC-03.** WHEN backend không liên lạc được, THE SYSTEM SHALL vẫn đóng phiên trên thiết bị nếu SDK thành công và không báo đã thu hồi từ xa. WHEN SDK không đóng được phiên, THE SYSTEM SHALL báo lỗi có thể thử lại và không báo thành công.
- **AC-04.** WHEN người dùng mở lại app hoặc đăng nhập tài khoản B sau khi A đã đăng xuất, THE SYSTEM SHALL giữ trạng thái đăng xuất qua mở lại và không hiển thị dữ liệu phiên A cho B, kể cả kết quả từ yêu cầu A đến muộn. Back không mở được route riêng tư cũ.
- **AC-05.** WHEN phiên đã mất hiệu lực qua đường Auth hiện có, THE SYSTEM SHALL mở RD-71f và dọn phiên local. WHEN dùng main_dev.dart, THE SYSTEM SHALL giữ hành vi đăng xuất giả hiện có.
- **AC-06.** WHEN máy chủ chưa trả lời sau 5 giây, THE SYSTEM SHALL đóng phiên trên máy và về màn chào.
- **AC-07.** WHEN app quay lại từ nền trong lúc đang đăng xuất, THE SYSTEM SHALL không đọc tài khoản và không báo phiên hết hạn.
- **AC-08.** WHEN đăng xuất hoặc xoá tài khoản xong, THE SYSTEM SHALL dọn dữ liệu theo §5b và giữ lựa chọn của máy.
- **AC-09.** WHEN xoá tài khoản xong, THE SYSTEM SHALL dọn trên máy mà không gửi `POST /account/sign-out`, kể cả khi SDK lỗi.
- **AC-10.** WHEN phiên hết hiệu lực vì `401` hoặc `403` rồi đăng nhập lại, THE SYSTEM SHALL giữ phương án đang chờ và dữ liệu trong máy nếu cùng email, và dọn hết trước khi mở Trang chủ nếu khác email.

## 10. Test Cases

TC-01 đến TC-05 giữ mã và ý của bản trước, viết lại theo mã hiện tại. Bỏ ca "có dữ liệu chờ" của TC-01 (Q1) và ca đăng xuất giả của TC-04 (Q2).

| Case | AC | Kiểm |
|---|---|---|
| TC-01 | 01, 02 | Widget: "Huỷ" thì không gọi repository. Xác nhận, bấm lặp: gọi đúng 1 lần. Đang chờ thì có "Đang đăng xuất…", Back không đóng. Xong thì về màn chào, Back không về Cài đặt |
| TC-02 | 02, 03 | Repository: `POST` đúng đường dẫn, không body, không `Idempotency-Key`. `200` → `Ok(thời điểm)`; `401`, `500`, mất mạng, sai hình dạng → `Ok(null)`. Mỗi ca đóng SDK đúng 1 lần. SDK ném lỗi → `Err`, gọi lại được |
| TC-03 | 04, 08 | App: tài khoản A có chuyến trong máy, ảnh, mã giới thiệu, ghi nhớ, lượt lên lịch đang hỏi, lần lưu chưa rõ. Đăng xuất, đăng nhập B: không còn gì của A; giao diện tối, tiền tệ giữ nguyên. `GET /me`, gửi lại email, lượt lên lịch của A về muộn: không ghi vào phiên B. `PUT` lịch trình của A về muộn: không ném lỗi. Mở lại app bằng `LaunchPersistence`: vẫn ở màn đăng nhập |
| TC-04 | 05 | `401`, `403 ACCOUNT_NOT_REGISTERED`, đổi mã tài khoản: gọi `closeLocalSession` 1 lần, không gọi `signOut`; câu báo như TASK-018. Mất mạng khi quay lại app: giữ phiên. `closeLocalSession` lỗi: vẫn về đăng nhập. Bộ test gửi lại email của TASK-012, 018 vẫn xanh |
| TC-05 | staging | Không token: `POST /account/sign-out` trả `401`. Có token thử: đăng xuất rồi dùng lại token cũ → `401 AUTH_SESSION_REVOKED`. Trên máy: đăng xuất, tắt hẳn, mở lại vẫn ở màn chào; tắt mạng vẫn đăng xuất được; máy thứ hai cùng tài khoản vẫn đăng nhập. Chụp RD-39o, 39p, 71f đã che dữ liệu riêng, đối chiếu export |
| TC-06 | 06 | Repository, đồng hồ giả: máy chủ treo, sau 5 giây trả `Ok(null)`, SDK đã đóng |
| TC-07 | 07 | Không có câu hết hạn và chỉ kết thúc phiên một lần khi: app quay lại từ nền lúc đang đăng xuất (không gọi `fetchAccount`) · `GET /me` hoặc gửi lại email đã gửi từ trước về `401` · app quay lại lúc đang xoá tài khoản, vẫn báo đã xoá · đang chờ `closeLocalSession` mà bấm Đăng xuất |
| TC-08 | 03 | SDK lỗi: ở lại Cài đặt, dữ liệu còn nguyên, có câu lỗi, đọc lại tài khoản với `forceRefresh: true`; bấm lại thành công thì về màn chào |
| TC-09 | 09 | Xoá tài khoản xong: không gọi `signOut`. Máy chủ `200` hoặc `401` mà SDK ném lỗi: vẫn `Ok`, hộp thoại đóng |
| TC-10 | — | Hộp chờ ở 360×800, 393×852, 400×650, 430×932, chữ 130%, sáng và tối: không tràn; có nhãn đọc màn hình |
| TC-11 | 10 | Hết phiên khi có phương án đang chờ: đăng nhập lại cùng email thì mở lại được từ dòng chờ ở Trang chủ; khác email, email trống hoặc mã tài khoản đọc lại khác thì không còn. Hết phiên khi AI đang lên lịch: đăng nhập lại không còn dòng đang chạy, lên lịch chuyến khác được |
| TC-12 | — | `FirebaseIdentityClient`: đăng xuất Google treo thì sau 3 giây vẫn xong, Firebase đã đóng |

Smoke: SP-22 (thêm vào TEST_PLAN). Test cũ không đổi giá trị kỳ vọng nào; `MockAuthRepository` thêm trả lời mặc định cho hai hàm đăng xuất.

## 11. Giả định & Câu hỏi đã chốt

- **Q1 · "Còn thay đổi chưa gửi" (AC-01 vế hai, AC-TK-09.2).** Bản 20/12 yêu cầu giữ phiên khi còn thay đổi chưa gửi. App chưa có hàng đợi thật: mục "Chờ gửi" ở RD-39 chỉ mô phỏng. Lưu chuyến và lịch trình gửi thẳng máy chủ. Ảnh đại diện và quyền xem chuyến ở RD-36 chỉ nằm trong bộ nhớ, chưa có API, nên mất khi đăng xuất cũng như khi tắt app. **Sang chốt 25/12:** làm phần báo trước cùng F-13.
- **Q2 · `main_dev.dart` (AC-05 vế hai).** Bản dev đã dùng Firebase và staging thật, không còn đăng xuất giả. **Sang chốt 25/12:** bản dev đăng xuất thật như bản thường.
- **Q3 · Phiên hết hạn có dọn dữ liệu trong máy ngay không (AC-TK-05.3 "bản đang sửa không mất").** (a) Giữ tới lúc đăng nhập lại, cùng email thì giữ, khác thì dọn: không mất phương án AI đang chờ, thêm một bước so email. (b) Dọn ngay như đăng xuất: đơn giản hơn, nhưng đăng nhập lại thì dòng chờ chọn phương án ở Trang chủ không còn. **Sang chốt 25/12:** (a). Bản đang sửa hồ sơ vẫn bị xoá theo TASK-016 FR-T016-3.
- **A1 ·** Chờ máy chủ tối đa 5 giây. Mặc định của app là 15 giây kết nối và 30 giây nhận, quá lâu cho đăng xuất.
- **A2 ·** Hai câu mới "Đang đăng xuất…" và "Chưa đăng xuất được. Vui lòng thử lại." chưa có trong page spec.
- **A3 ·** Máy chủ chưa xác nhận thu hồi thì không báo người dùng. ID token cũ tự hết hạn (Firebase: 1 giờ) và không còn trên máy.
- Gỡ thiết bị nhận thông báo khi đăng xuất: làm cùng phiếu FCM.

## 12. Files to Create/Modify

- `lib/app/app.dart` — sửa
- `lib/app/launch_store.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `lib/features/auth/domain/auth_repository.dart` — sửa
- `lib/features/auth/data/auth_api.dart` — sửa
- `lib/features/auth/data/remote_auth_repository.dart` — sửa
- `lib/core/firebase/firebase_identity_client.dart` — sửa
- `lib/features/profile/presentation/settings_screen.dart` — sửa
- `lib/features/profile/presentation/account_delete_screen.dart` — sửa
- `lib/features/itinerary/state/saved_itinerary_controller.dart` — sửa
- `lib/features/itinerary_options/state/plan_job_controller.dart` — sửa
- `test/app/sign_out_test.dart` — tạo mới
- `test/features/auth/data/remote_auth_repository_test.dart` — sửa
- `test/core/firebase/firebase_identity_client_test.dart` — sửa
- `test/settings_screen_test.dart` — sửa
- `test/privacy_delete_test.dart` — sửa
- `test/support/auth_mocks.dart` — sửa
- `test/staging/sign_out_staging_test.dart` — tạo mới
- `docs/progress/BLOCKERS.md` — sửa
- `docs/progress/journal/2026-12-25-task-015-dang-xuat.md` — tạo mới

### Kết quả task-collision

```
# File TASK-015 đụng chung với task khác (nhóm việc Must còn lại)
- lib/core/l10n/strings.dart → TASK-012 TASK-015 TASK-016 TASK-021 TASK-022 TASK-025 TASK-026 TASK-045 TASK-046 TASK-047 TASK-048 TASK-049 TASK-050
- test/settings_screen_test.dart → TASK-012 TASK-014 TASK-015 TASK-018 TASK-027
- lib/features/profile/presentation/settings_screen.dart → TASK-012 TASK-015 TASK-018 TASK-027
- lib/app/app.dart → TASK-004 TASK-012 TASK-015 TASK-018
- lib/features/itinerary_options/state/plan_job_controller.dart → TASK-015 TASK-021 TASK-022
- lib/features/auth/domain/auth_repository.dart → TASK-012 TASK-015 TASK-018
- lib/features/auth/data/remote_auth_repository.dart → TASK-012 TASK-015 TASK-018
- test/support/auth_mocks.dart → TASK-015 TASK-018
- test/privacy_delete_test.dart → TASK-015 TASK-027
- test/features/auth/data/remote_auth_repository_test.dart → TASK-015 TASK-018
```
