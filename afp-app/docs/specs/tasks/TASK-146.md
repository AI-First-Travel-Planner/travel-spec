# TASK-146: Che URL ảnh ký trong nhật ký gỡ lỗi (khoá `url` của body)

**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~2h · **Session**: 1 Claude Code session
**Chain**: CH-147-ban-do-anh-dia-chi (2/3): TASK-147 địa chỉ thật → **TASK-146 che URL ảnh ký trong nhật ký** → TASK-145 dải ảnh của nơi.
**Dependencies**: none cho phiếu này (sửa một file `lib/core/debug_log/logger/` đã ở `main`). TASK-145 (blocks bởi phiếu này): phải có trước khi app đọc `photos[].url`. ADR-E11 mục 5 (URL ký, CDN giữ tới 30 ngày).
**Parallel**: yes (thứ tự làm 147 → 146 → 145 là thứ tự đề xuất, không phải phụ thuộc: phiếu này không `blocks` bởi 147) — `TASKS_DIR=afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-146` (28/12) ra "không có — §12 rời hoàn toàn": hai file `lib/core/debug_log/logger/debug_log_redactor.dart` và `test/core/debug_log/logger/debug_log_redactor_test.dart` không phiếu nào cùng nhóm khai. Dep `blocks`/`data`: không có.
**Trạng thái**: Nháp 28/12/2026. Phát hiện khi chấm TASK-145: bản dev, staging ghi body phản hồi vào nhật ký gỡ lỗi (lắc máy để xem), bộ che chỉ che khoá `token`, `password`, `secret`, `apikey`, `address`, `lat`, `lng`, … nên `photos[].url` (URL ký) sẽ nằm nguyên trong nhật ký. Chạm chỗ ghi log nên theo rule 11 là dấu hiệu L; phiếu rất nhỏ nhưng đi quy trình L: `test(TASK-146)` đỏ trước, `feat(TASK-146)` sau, reviewer trên PR. Sang chốt 28/12 tách phiếu này ra khỏi TASK-145 (journal `2026-12-28-task-145-146-147-ban-do-anh-dia-chi.md`).

## 1. Mục đích & Phạm vi

URL ảnh do Backend ký (`media-api.md` §1, `place-api.md` §3.7) là chuỗi mang quyền truy cập ảnh; ADR-E11 mục 5 ghi CDN giữ tới 30 ngày. Nhật ký gỡ lỗi của bản dev, staging (rule 02: không log token, email, vị trí) hiện ghi nguyên body phản hồi, nên nhật ký chia sẻ ra ngoài có thể mang URL ký còn dùng được. Phiếu này che mọi giá trị của khoá `url` trong body.

**Trong phạm vi**
- Thêm khoá `url` và `thumbUrl` vào `DebugLogRedactor.defaultExactKeys` (so khớp nguyên tên khoá, không phân biệt hoa thường, bỏ `-` và `_`).
- Test của bộ che: ca `photos[].url`, ca `sourceUrl` và `licenseUrl` không đổi.

**Ngoài phạm vi**
- Che khoá khác của ảnh (`sourceUrl`, `licenseUrl` là trang công khai); che theo mẫu `https://…` trong chuỗi tự do.
- Đổi cấu hình bộ che ở chỗ khác, đổi giao diện màn nhật ký.
- Bản prod: không có nhật ký gỡ lỗi (rule 05).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD / NFR | NFR-02 (không log nội dung nhạy cảm) · quyền riêng tư `00-authority` §D (không log token, email, vị trí) |
| CR / ADR | CR-014 §5 (ảnh), ADR-E11 mục 5 (URL ký, không lưu lâu dài) |
| Contract | `place-api.md` v0.5 §3.7 `Photo.url` · `media-api.md` §1 (nếu có trong repo; không đọc field mới) |
| Rule | `.claude/rules/02-tech-stack.md`, `04-conventions.md` (Bảo mật và quyền riêng tư) · rule 11 (chỗ ghi log là dấu hiệu L) |
| Design | n/a: không có màn |
| Chain | TASK-145 đọc `photos[].url` và phải chạy sau phiếu này |

## 3. Yêu cầu chức năng

**FR-T146-1: Che khoá `url` và `thumbUrl`.**
- `lib/core/debug_log/logger/debug_log_redactor.dart`: thêm `'url'` và `'thumburl'` (`media-api.md` §1 ghi `url` và `thumbUrl` là URL ký, không ghi log) vào `defaultExactKeys`. `isSensitiveKey('url')`, `'URL'`, `'Url'`, `'thumbUrl'` trả `true`; `'sourceUrl'`, `'licenseUrl'`, `'urlPath'` trả `false` (chỉ khớp nguyên tên, theo `_normalize`).
- Body JSON có `photos[].url` ra `***` ở cả phản hồi lẫn request. Giá trị `url` ở mọi độ sâu bị che.
- Hệ quả đi kèm (cùng hàm `isSensitiveKey`): `url(Uri)` che tham số query tên `url`; `_maskPairs` che giá trị sau `url:` hoặc `url=` trong chuỗi tự do. Chỉ che thêm, chấp nhận. Phần che theo giá trị (`_maskValue`) không đổi.

## 4. Giao diện & Trạng thái

n/a: phiếu không có màn. Màn nhật ký (lắc máy, bản dev và staging) chỉ hiện chuỗi đã che.

## 5. Giao diện tích hợp & Dữ liệu

Không gọi endpoint, không đọc field mới. Chỉ ảnh hưởng chuỗi ghi vào bộ nhớ nhật ký.

## 5b. Data model & Migration

n/a: nhật ký giữ trong bộ nhớ (ring buffer), không lưu cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

- Khoá `url` thuộc mọi phản hồi, không riêng ảnh: giá trị bị che ở mọi lời gọi. Chấp nhận (chỉ ảnh hưởng gỡ lỗi); không che theo đường dẫn lời gọi.
- `sourceUrl`, `licenseUrl`, `providerUrl`: không che (liên kết công khai, hữu ích khi gỡ lỗi).
- Khoá viết `URL`, `Url`, `u-r-l`: `_normalize` bỏ `-`, `_` và chữ hoa, nên `u_r_l` cũng khớp `url`; ghi nhận là hành vi chấp nhận được.
- Che xảy ra trước khi đưa vào bộ nhớ nhật ký (hiện trạng); phiếu không đổi điểm che.

## 7. Xử lý lỗi

Không có mã lỗi.

## 8. NFR liên quan

NFR-02: không ghi URL ký vào nhật ký. Hiệu năng: thêm một phần tử vào tập khoá, không đổi độ phức tạp.

## 9. Acceptance Criteria (EARS)

- AC-T146-1: WHEN body phản hồi có khoá `url` ở bất kỳ độ sâu nào THE SYSTEM SHALL thay giá trị bằng `***` trong nhật ký.
- AC-T146-2: WHEN body có khoá `sourceUrl` hoặc `licenseUrl` THE SYSTEM SHALL giữ nguyên giá trị.
- AC-T146-3: WHEN body request có khoá `url` THE SYSTEM SHALL che như body phản hồi.

## 10. Test Cases

Cỡ S theo khối lượng nhưng đi quy trình L (dấu hiệu rule 11). Test viết trước và chạy đỏ trước.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-T146-1 | `isSensitiveKey` với `url`, `URL`, `Url`, `thumbUrl` | `true` | — |
| TC-T146-2 | `isSensitiveKey` với `sourceUrl`, `licenseUrl`, `providerUrl`, `urlPath` | `false` | — |
| TC-T146-3 | `body` của map `{data: {photos: [{url: "https://x/a?sig=abc", width: 100}]}}` | Chuỗi kết quả chứa `"url": "***"` và `"width": 100`, không chứa `sig=abc` | — |
| TC-T146-4 | `body` của map `{data: {photos: [{sourceUrl: "https://commons.wikimedia.org/x"}]}}` | Giữ nguyên `sourceUrl` | — |
| TC-T146-5 | `body(isRequest: true)` với `{url: "https://x/?t=1"}` | `"url": "***"` | — |
| TC-T146-6 | Mọi test hiện có của `debug_log_redactor_test.dart` và `app_redaction_test.dart` | Vẫn xanh, không đổi giá trị kỳ vọng nào | — |
| TC-T146-7 | `url(Uri.parse('https://x/p?url=https://y/a&n=1'))` và chuỗi tự do `"url: https://x/a?s=1"` | `url=***` (tham số `n=1` giữ); chuỗi tự do thành `url: ***` | — |

## 11. Giả định & Câu hỏi mở

- **Q1, chặn thêm theo mẫu `https://…` trong chuỗi tự do:** không làm (nhiều liên kết công khai hữu ích khi gỡ lỗi). Nếu Sang muốn che mọi URL thì mở phiếu riêng, vì phải đổi cả URL của chính lời gọi.
- **Giả định:** `defaultExactKeys` là hằng dùng cho `const DebugLogRedactor()` mặc định ở `debug_logger.dart`; không nơi nào truyền `exactKeys` riêng. (`git grep "exactKeys:"` lúc làm.)

## 12. Files to Create/Modify

- `lib/core/debug_log/logger/debug_log_redactor.dart` — sửa
- `test/core/debug_log/logger/debug_log_redactor_test.dart` — sửa

Kiểm đụng file (28/12): `task-collision.sh` ra "không có", dán ở dòng `Parallel`. TASK-142 nhắc `debug_log_redactor` trong lời văn nhưng không khai file này ở §12 (đã `grep` kiểm).
