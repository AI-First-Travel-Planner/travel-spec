# TASK-207: Trang chờ của link chia sẻ chuyến
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 phiên làm việc
**Chain**: none
**Dependencies**: TASK-052 (contract) — cấp `linkToken`, `linkUrl`; TASK-195 của App (contract) — nhận `travelconnect://s/{linkToken}`, đã vào `main`
**Parallel**: yes — không migration; chung `ApiPaths.java`, `SecurityConfig.java` với CR-026, chỉ thêm dòng

> Sang duyệt yêu cầu 30/12/2026 ở travel-backend issue #188. Bình chọn làm 31/12/2026.

## 1. Mục đích & Phạm vi
Ví dụ: Lan gửi link chuyến Vũng Tàu cho Minh qua Zalo. Minh bấm link, thấy trang có nút "Mở app", bấm vào thì app mở đúng chuyến. Máy chưa cài app thì sang trang tải.

**In-scope:** trang web công khai `GET /s/{linkToken}`; hai nút; ba biến cấu hình; giao ước mở app trong contract.

**Out-of-scope:** hiện nội dung chuyến trên web; App Links tự mở app; iOS; chọn tên miền prod; phần App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-48, F-64 (RD) | |
| RD PRD | FR-CD-48 · AC-CD-48.6 · R-08.4 | |
| PRD hệ | FR-BE-51 · AC-BE-51.4 → 51.6 | |
| Contract | `community-api.md` v0.4 §1.3, §3.12 | CASC-E-059, đóng ESC-007 |
| Consumer | TASK-195, SP-53 (App) | |

## 3. Yêu cầu chức năng
- **FR-T207-1** — `GET /s/{linkToken}` trả `200` HTML tiếng Việt, không cần đăng nhập, không đọc CSDL.
- **FR-T207-2** — "Mở app" là liên kết `intent://` ghi rõ `package` (§5). Không tự chuyển trang.
- **FR-T207-3** — "Tải ứng dụng" dẫn tới `APP_DOWNLOAD_URL`.
- **FR-T207-4** — Token sai dạng không xuất hiện trong HTML; "Mở app" chỉ mở app.

## 4. Giao diện & Trạng thái
Một trạng thái duy nhất cho mọi token: tên sản phẩm "Travel Connect", câu "Có người chia sẻ một chuyến đi với bạn.", hai nút, dòng "Không mở được? Hãy mở trang này bằng Chrome. Ứng dụng hiện chỉ có trên Android." Thẻ `og:title` chỉ có tên sản phẩm.

## 5. Giao diện tích hợp & Dữ liệu
| Token | Liên kết "Mở app" |
|---|---|
| Khớp `^[A-Za-z0-9_-]{1,128}$` | `intent://s/{linkToken}#Intent;scheme=travelconnect;package={ANDROID_PACKAGE};S.browser_fallback_url={APP_DOWNLOAD_URL mã hoá URL};end` |
| Không khớp, hoặc trống | `intent://s#Intent;…` phần sau như trên |

| Biến | Mặc định | Ràng buộc |
|---|---|---|
| `WEB_BASE_URL` | `http://localhost:8080` | Đã có (TASK-052). Staging: địa chỉ công khai của staging |
| `ANDROID_PACKAGE` | `vn.travelconnect.app.staging` | Dạng tên gói Android |
| `APP_DOWNLOAD_URL` | trống | `https://…`. Trống: ẩn "Tải ứng dụng", bỏ `S.browser_fallback_url` |

Header: `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex`, `Content-Security-Policy` chặn script và mọi tài nguyên ngoài. Không cookie.

## 5b. Data model & Migration
n/a — trang không đọc, không ghi dữ liệu.

## 6. Quy tắc nghiệp vụ & Biên
| Tình huống | Xử lý |
|---|---|
| Token đã đổi, đã thu hồi, chưa từng có | Đúng trang đó; App báo "Link cũ không mở được nữa" |
| Zalo, Messenger thêm `?…` vào link | Bỏ qua phần `?…`, vẫn mở đúng chuyến |
| `/s`, `/s/`, `/s/a/b`, `/s/{token}/` | Token sai dạng |
| Đường dẫn có `;`, `//`, `%2F`, `%25` | Tường lửa của Spring Security trả `400` trước khi tới trang; không lặp lại chuỗi đó |

Không có phần AI.

## 7. Xử lý lỗi
Không có mã lỗi mới. Biến cấu hình sai dạng: ứng dụng không khởi động, thông báo nêu tên biến.

## 8. NFR liên quan
Token mang quyền xem chuyến: log ứng dụng không có token. Nhật ký HTTP của nơi chạy (Railway) có thể ghi đường dẫn, xem §11.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T207-1** — WHEN mở `/s/{linkToken}` không đăng nhập, THE SYSTEM SHALL trả `200` HTML có hai nút, không có thông tin chuyến.
- [ ] **AC-T207-2** — THE SYSTEM SHALL trả trang giống nhau cho mọi token đúng dạng, trừ chuỗi token trong "Mở app".
- [ ] **AC-T207-3** — IF token sai dạng THEN THE SYSTEM SHALL trả trang đó mà không chèn chuỗi nhận được.
- [ ] **AC-T207-4** — THE SYSTEM SHALL gửi các header ở §5, không cookie, không script.
- [ ] **AC-T207-5** — WHEN trang được mở, THE SYSTEM SHALL không ghi token vào log ứng dụng.

## 10. Test Cases
| # | Lớp | Case |
|---|---|---|
| TC-01 | Unit `ShareLinkPageTest` | Liên kết `intent://` đúng từng ký tự; token sai dạng; mã hoá URL tải; biến trống, biến sai |
| TC-02 | Web `ShareLinkPageControllerTest` | Không token đăng nhập vẫn `200`; header; giống nhau giữa các token; `/s/a/b`; `?…`; log không có token |
| TC-03 | Tích hợp `PublicPathsTest` | Trang mở được khi chạy cả ứng dụng |

**Map TEST_PLAN:** SP-53 (App), chạy khi trang đã lên staging.

## 11. Giả định & Câu hỏi mở
- Tên miền prod của `WEB_BASE_URL`: chờ Sang. Không chặn staging. Link đã gửi dùng mãi nên chọn một lần.
- Issue #188 ghi prod tải từ Google Play. CR-001 đã bỏ phát hành Google Play, nên contract chỉ ghi "trang tải theo môi trường"; hiện là Firebase App Distribution.
- Nhật ký HTTP của Railway nằm ngoài mã nguồn. Người đọc được là thành viên dự án Railway. Muốn token không tới máy chủ thì phải đổi dạng link sang `/s#{token}`, kéo theo đổi contract và App.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/community/api/ShareLinkPageController.java` — tạo mới
- `src/main/java/com/aitravelplanner/community/application/ShareLinkPage.java` — tạo mới
- `src/main/java/com/aitravelplanner/community/application/TripShareService.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/main/java/com/aitravelplanner/common/security/SecurityConfig.java` — sửa
- `src/main/resources/application.yaml` — sửa
- `src/test/java/com/aitravelplanner/community/ShareLinkPageTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/community/ShareLinkPageControllerTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/common/security/PublicPathsTest.java` — sửa
- `.env.example` — sửa
- `docs/deploy/staging-railway.md` — sửa
