# TASK-103: RD-39, RD-47 — Mở chính sách, điều khoản thật và gỡ dòng chưa có máy chủ

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-101-cai-dat (3/3): TASK-101 người đã chặn → TASK-102 loại thông báo → **TASK-103 văn bản pháp lý và gỡ dòng chưa có máy chủ**
**Dependencies**: TASK-102 (file) — cùng sửa `settings_screen.dart`, `privacy_screen.dart`; hai phiếu đổi các dòng khác nhau của cùng màn nên không tách tệp được
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-103` (25/12) ra tệp trùng với phiếu chưa làm: TASK-102 (`settings_screen.dart`, `privacy_screen.dart`, `test/privacy_delete_test.dart`, `test/settings_screen_test.dart`; làm trước) · TASK-101 (hai tệp test; làm trước) · `lib/core/di/data_overrides.dart` (TASK-030, 034, 035, 037–040, 043, 086) và `lib/core/l10n/strings.dart` (TASK-030, 033, 034, 040–042, 099, 100), mỗi phiếu chỉ thêm hoặc bớt dòng riêng, ai merge sau thì gộp. Các phiếu trùng còn lại đã merge
**Trạng thái**: Task-review PASS (tự chấm 25/12). Sang duyệt 25/12, gồm phần Type B (§10) và giả định (§11). Quy trình cỡ M (rule 11).

## 1. Mục đích & Phạm vi

"Chính sách quyền riêng tư" và "Điều khoản sử dụng" trong Cài đặt đang hiện chữ mẫu với địa chỉ `example.com`. Màn đăng ký thì đã mở đúng trang thật. Phiếu này cho Cài đặt và Quyền riêng tư mở cùng trang thật đó.

Phiếu cũng gỡ tám dòng không có máy chủ phía sau (Sang chốt 25/12/2026 "Ẩn và ghi handoff"). Trong đó "Góp ý và báo lỗi" đang báo "Đã gửi" và "Nhập mã giới thiệu" đang báo thành công dù app không gửi gì.

**Trong phạm vi:** bốn lối mở văn bản ở RD-39 và RD-47; gỡ tám dòng, hai tấm trượt, màn "La Cà đang nhớ" và trang văn bản mẫu.

**Ngoài phạm vi:**
- Màn đăng ký: đã mở trang thật, giữ nguyên.
- Nội dung hai trang trên máy chủ.
- "Gửi báo cáo lỗi", "Vị trí", "Dùng khi mất mạng", "Ngôn ngữ", "Tự động dịch bài viết" (Q1).
- Xoá trường cũ trong `LaunchStore` (A2).

## 2. Truy vết

| Loại | Mục |
|---|---|
| FR | PRD v0.9 FR-TK-10: "chính sách quyền riêng tư và điều khoản mở ngay trong app", AC-TK-10.4 · FR-TK-15 (gỡ tạm, chờ máy chủ) · Mục 1 Non-goals: F-14, F-79 |
| FL | F-10 (Must) · F-14, F-79 (Won't) · F-15 (Should) · F-38 (Could) |
| US + Journey | UF-13: RD-39, RD-47, 47g, 47h |
| NFR | PRD v0.9 NFR-10, NFR-11 |
| ADR | Không có ADR mới |
| Design | `specs/afp-design/app/pages/rd-39-cai-dat.md` (mục "Dữ liệu hiển thị": dòng chưa có contract thì ẩn; chân trang) · `rd-47-quyen-rieng-tu.md` (khung 47g, 47h) · `exports/screens/rd-39-cai-dat.png`, `rd-47-quyen-rieng-tu.png` |
| Contract CONSUME | `account-api.md` v1.2 §2.1 (`impl`) |
| Consumer | Người dùng cuối |
| Chain | TASK-101 (1/3), TASK-102 (2/3) làm trước |

## 3. Yêu cầu chức năng

- **FR-T103-1 — Mở văn bản thật.** Bốn lối ở chân trang Cài đặt và mục "Văn bản và tài khoản" của Quyền riêng tư đọc `GET /account/legal` rồi mở `privacyPolicyUrl` hoặc `termsUrl` bằng trang web trong app, cùng cách với màn đăng ký. Đóng trang thì về đúng màn vừa mở.
- **FR-T103-2 — Lúc chờ và lỗi.** Đang lấy đường dẫn thì lối vừa bấm hiện vòng chờ, bấm thêm không mở lần hai. Lỗi hoặc mất mạng thì snackbar có "Thử lại". Máy không mở được trang thì snackbar cho sao chép liên kết. Rời màn trong lúc chờ thì không mở trang.
- **FR-T103-3 — Gỡ dòng ở Cài đặt.** Gỡ cả mục "Hoạt động của bạn" (Đóng góp địa điểm, Đóng góp của tôi, Lời mời, Yêu cầu), "Nhập mã giới thiệu" cùng "Đã nhập mã giới thiệu", và "Góp ý và báo lỗi".
- **FR-T103-4 — Gỡ dòng ở Quyền riêng tư.** Gỡ "La Cà nhớ sở thích", "La Cà đang nhớ" và "Hiện trang cá nhân trên Google". Mục "Lựa chọn của bạn" còn "Gửi báo cáo lỗi".

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| **Đang tải** (lấy đường dẫn) | Vòng chờ ở lối vừa bấm, phần còn lại của màn vẫn dùng được |
| **Rỗng** | Không có: hai đường dẫn là bắt buộc trong contract. Thiếu hoặc không phải HTTPS thì xử lý như lỗi |
| **Lỗi** | Snackbar câu lỗi chung, "Thử lại" |
| **Mất mạng** | Snackbar câu mất mạng, "Thử lại" |
| Không mở được trang | Snackbar như màn đăng ký, có nút sao chép liên kết |

Không có chuỗi mới. Các chuỗi chỉ dùng cho phần bị gỡ thì xoá.

## 5. Giao diện tích hợp & Dữ liệu

Trích `account-api.md` v1.2 §2.1:

| Method · path | Request | Response `200` |
|---|---|---|
| `GET /api/app/v1/account/legal` | không có; không cần đăng nhập | `{ success, data: { termsVersion, termsUrl, privacyPolicyUrl } }` |

`termsVersion` string · `termsUrl` string URL HTTPS · `privacyPolicyUrl` string URL HTTPS; cả ba luôn có.

App đã có lời gọi này (`AuthRepository.fetchLegal`) và phần mở trang (`AuthLegalDocuments`). Feature `profile` không import `auth` (rule 03 luật 3): thêm một provider ở `profile`, gắn ở `lib/core/di/data_overrides.dart` như `accountDeletionProvider`.

## 5b. Data model & Migration

n/a: không lưu cục bộ, không sửa `LaunchStore`.

## 6. Quy tắc nghiệp vụ & Biên

- Chỉ mở URL HTTPS có tên miền và không kèm tên đăng nhập, như phần kiểm hiện có.
- "Thử lại" sau khi đã rời màn: không mở trang.
- Bản lưu cũ trên máy còn mã giới thiệu hoặc ghi nhớ: đọc được, không hiện ra, không lỗi.
- Không để lại tiêu đề mục trống hay đường kẻ thừa ở chỗ đã gỡ.
- Phần cần máy chủ (góp ý, ghi nhớ La Cà, đóng góp, lời mời, yêu cầu) ghi ở `HANDOFF-backend-cai-dat.md`; có API thì mở lại bằng phiếu mới. Mã giới thiệu và "Hiện trên Google" là Won't nên không xin.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `COMMON_INTERNAL_ERROR` | 500 | Câu lỗi chung của app | — | Snackbar "Thử lại" |
| Hết thời gian chờ | — | Câu lỗi chung của app | — | Snackbar "Thử lại" |
| Mất mạng | — | Câu mất mạng của app | — | Snackbar "Thử lại" |

## 8. NFR liên quan

- NFR-10 theo mục 4. NFR-11: lối mở văn bản cao ít nhất 48dp; lúc chờ, trình đọc màn hình vẫn đọc tên lối đó; chữ 130% không tràn.

## 9. Acceptance Criteria (EARS)

- AC-1 (FR-1): WHEN người dùng bấm "Chính sách quyền riêng tư" ở Cài đặt hoặc Quyền riêng tư THE SYSTEM SHALL mở trang ở `privacyPolicyUrl` ngay trong app.
- AC-2 (FR-1): WHEN người dùng bấm "Điều khoản sử dụng" THE SYSTEM SHALL mở trang ở `termsUrl` ngay trong app.
- AC-3 (FR-1): THE SYSTEM SHALL không hiện văn bản mẫu hay địa chỉ `example.com` ở bất kỳ màn nào.
- AC-4 (FR-2): WHILE đang lấy đường dẫn THE SYSTEM SHALL báo đang chờ và bỏ qua lần bấm thêm.
- AC-5 (FR-2): IF không lấy được đường dẫn THEN THE SYSTEM SHALL báo lỗi hoặc mất mạng kèm "Thử lại".
- AC-6 (FR-3, FR-4): THE SYSTEM SHALL không hiện tám dòng ở FR-3, FR-4.
- AC-7 (FR-3): THE SYSTEM SHALL không báo đã gửi hay thành công cho việc chưa gửi lên máy chủ trong Cài đặt.

## 10. Test Cases

| ID | Kịch bản | Kỳ vọng | SP |
|---|---|---|---|
| TC-01 | Cài đặt: bấm "Chính sách quyền riêng tư" · "Điều khoản sử dụng" | Mở đúng `privacyPolicyUrl` · `termsUrl`, mỗi lần 1 lượt | SP-21 |
| TC-02 | Quyền riêng tư: hai dòng tương ứng | Như TC-01 | SP-21 |
| TC-03 | **Đang tải**: `GET` chưa trả, bấm thêm 2 lần | Có vòng chờ; 1 `GET`, 1 lần mở | — |
| TC-04 | **Lỗi** 500 rồi "Thử lại" thành công | Snackbar câu chung; mở đúng trang | — |
| TC-05 | **Mất mạng** | Snackbar câu mất mạng, có "Thử lại"; không mở trang | SP-21 |
| TC-06 | URL `http://` · **rỗng** | Xử lý như lỗi, không mở trang | — |
| TC-07 | Máy không mở được trang | Snackbar có nút sao chép; bấm thì đúng URL vào bộ nhớ tạm | — |
| TC-08 | Rời màn khi `GET` chưa trả | Không mở trang, không exception | — |
| TC-09 | Cài đặt, cuộn hết màn | Không có tiêu đề "Hoạt động của bạn" và sáu dòng đã gỡ; các dòng còn lại đủ | SP-21 |
| TC-10 | Quyền riêng tư | Không có "La Cà nhớ sở thích", "La Cà đang nhớ", "Hiện trang cá nhân trên Google"; còn "Gửi báo cáo lỗi" | — |
| TC-11 | Bản lưu cũ có `referralCode`, `aiMemory`, `shareOnGoogle` | Mở Cài đặt, Quyền riêng tư bình thường, không hiện mã | — |
| TC-12 | Bốn cỡ màn, chữ 1,3, sáng và tối | Không tràn; lối mở văn bản ≥48dp | — |

Eval AI: n/a.

### Test cũ đổi (Type B, Sang duyệt 25/12)

`test/settings_screen_test.dart`:
- "a: đủ nhóm và hàng…": bỏ sáu chuỗi "Hoạt động của bạn", "Đóng góp địa điểm", "Đóng góp của tôi", "Lời mời", "Yêu cầu", "Góp ý và báo lỗi" khỏi danh sách phải có.
- Xoá "m: nhập mã giới thiệu…" và "n: gửi góp ý".

`test/privacy_delete_test.dart`:
- Xoá "b: bật ghi nhớ…" và "c: xoá từng điều đã nhớ…".
- "g: chính sách…" và "h: điều khoản…": kỳ vọng mở `TextPageScreen` và chữ mẫu đổi thành mở đúng loại văn bản qua provider.
- "màn mới ở 4 cỡ màn…": bỏ `TextPageScreen` khỏi danh sách màn.

Test nào phải đổi kỳ vọng ngoài danh sách này thì dừng và hỏi Sang (hard rule #3).

## 11. Giả định & Câu hỏi mở

- A1 — "Mở ngay trong app" là trang web hiện chồng lên app (Custom Tab), đúng cách màn đăng ký đang làm. Thanh "Đóng", "Mở bằng trình duyệt" của RD-47g là của trang đó, không vẽ riêng. Máy không có trình duyệt hỗ trợ thì mở trình duyệt thường.
- A2 — Các trường `referralCode`, `aiMemory`, `aiNotes`, `shareOnGoogle`, `pushKinds` của `LaunchStore` không còn màn đọc; dọn ở phiếu dọn dữ liệu giả (B-16) để phiếu này không chạm phần lưu trên máy.
- Q1 (không chặn) — RD-39 còn vài dòng chưa đúng PRD: "Ngôn ngữ" trái AC-TK-11.3 (app chỉ có tiếng Việt); "Tự động dịch bài viết", "Gửi báo cáo lỗi", "Vị trí" và "Dùng khi mất mạng" chỉ ghi lựa chọn trên máy, chưa có chức năng thật. Cần Sang quyết ở phiếu riêng.

## 12. Files to Create/Modify

- lib/core/di/data_overrides.dart — sửa
- lib/core/l10n/strings.dart — sửa
- lib/features/profile/state/legal_documents.dart — tạo mới
- lib/features/profile/presentation/settings_screen.dart — sửa
- lib/features/profile/presentation/privacy_screen.dart — sửa
- lib/features/profile/presentation/sheets/settings_sheets.dart — sửa
- lib/features/profile/presentation/text_page_screen.dart — sửa (xoá tệp)
- test/features/profile/presentation/settings_legal_documents_test.dart — tạo mới
- test/privacy_delete_test.dart — sửa
- test/settings_screen_test.dart — sửa
- docs/progress/journal/2026-12-25-noi-backend-cai-dat.md — sửa
- docs/progress/cr-drafts/HANDOFF-backend-cai-dat.md — sửa
