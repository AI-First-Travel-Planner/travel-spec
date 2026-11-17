# CR-001 · Bỏ phát hành Google Play

> Phiếu Change Request — `docs/specflow/NEW-FEATURE-WORKFLOW.md` Lối A.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 17/11/2026 |
| **Người lập** (BA/PM) | Sang (kiêm PM — P5 chưa có tên, ROLES-AND-AGENTS §55) |
| **Người yêu cầu** | Chủ dự án (Sang) |
| **Sức ép thời gian** (deadline thật, vì sao) | Nếu vẫn phát hành (phương án C), điều kiện ngoài của Google (12 người thử × 14 ngày) phải mở chậm nhất 26/11/2026 để kịp nộp xin production ở cổng M3 (10/12/2026). Q1 đã đóng 17/11/2026 (không cần phát hành thật), nên hạn này không còn ràng buộc |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — bỏ một feature khỏi cột mốc và đổi tiêu chí cổng M3; chạy lại toàn chuỗi phía dưới |
| **Hệ bị chạm** | app · backend · design |
| **Contract đổi?** | Có — `web-account-deletion.md` (đang `signed` v0.2) Withdrawn theo Q2; `registry.md` bỏ 2 dòng |
| **Feature / mã BRD liên quan** | FL-34 · FL-03 · FL-07 · FL-31 · FL-32 · SOW-50 · BG-01, BG-06 · TR-ATP-01, 04, 05 · FR-ATP-29, 110 · NFR-ATP-12 · OBJ-ATP-30 · RISK-ATP-08 · Q-16, Q-19, Q-26 · F-GD1-36, 37, 40 |

## 1. Cần gì

Sản phẩm **không phát hành lên cửa hàng ứng dụng nào** (Google Play, kể cả App Store) ở bất kỳ giai đoạn nào. Ứng dụng được bàn giao và trình diễn bằng bản cài đặt phân phối ngoài cửa hàng (APK), như kế hoạch thử của GĐ1 và GĐ2.

Cụ thể:

- FL-34 (khai báo an toàn dữ liệu, nộp xin production) chuyển **Ngoài phạm vi**, giữ ID. Đây là **chủ dự án đổi phạm vi**, không phải cắt vì trễ (FL-34 là Must duy nhất của GĐ3; sau CR, GĐ3 còn 0 Must).
- Bỏ điều kiện ngoài "tài khoản nhà phát triển Google Play + 12 người thử × 14 ngày".
- Cổng M3 không còn tiêu chí "đã nộp xin production trên Google Play".
- Kênh phân phối: APK cài trực tiếp, người thử nhận qua Firebase App Distribution (đã có trong ADR-E10 §7), bàn giao APK + video demo (§4).

## 2. Vì sao

**Giá trị nếu làm:**

- Dự án là đồ án sinh viên. Phát hành công khai không phải mục tiêu học thuật, nhưng kéo theo nhiều việc phụ thuộc bên ngoài: tài khoản nhà phát triển, 12 người thử opt-in đủ 14 ngày liên tục, thời gian Google xét duyệt không kiểm soát được (RISK-ATP-08, mức Cao).
- GĐ3 chỉ dài 14 ngày (26/11 → 10/12) và không có ngày đệm cho bước closed testing. Bỏ Play gỡ được rủi ro lớn nhất của cổng M3.
- Bớt việc tuân thủ chỉ phục vụ Play: khai báo an toàn dữ liệu, đối chiếu chính sách Play trước khi nộp.

**Cái giá nếu không làm:** nhóm phải có tài khoản và mời đủ người thử trước 26/11/2026. Nếu trễ hoặc Google từ chối thì không đạt tiêu chí cổng M3, dù phần tính năng đã xong.

**Cái mất khi làm:** không còn "sản phẩm phát hành thật" (BRD, ràng buộc phạm vi dòng 108; SOW, mở đầu dòng 49). OBJ-ATP-30 (độ sẵn sàng 99,5% sau khi công khai) mất mốc đo (Q4).

> Ghi chú: việc bỏ Play có thể làm nhẹ câu hỏi điều khoản "dùng thương mại" của nhà cung cấp bản đồ, nhưng **chưa kiểm** và **không** là lý do của CR này. Chọn nhà cung cấp bản đồ xử lý ở spike TASK-013 và ADR-E05 (đang `Accepted` Mapbox).

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | ⏳ App TL (Nhi) — phát hành, khoá ký, SHA-1, quyền vị trí · Backend TL (Bình) — trang web xoá tài khoản, URL chính sách |
| **Người đối trọng** | ⚖️ kiêm vai (Sang yêu cầu và quyết, P5 chưa có tên) · agent `Senior Project Manager` phản biện ở PR travel-spec#22 · Thanh Bình đối trọng phần cổng |
| **Ảnh hưởng cổng M1/M2/M3** | M1, M2: kế hoạch thử bằng APK không đổi. M3: bỏ tiêu chí nộp xin production; tổng tính năng 37 → 36 (25 · 6 · 6 → 25 · 6 · 5); "6/6 tính năng GĐ3" → 5/5 |
| **Ảnh hưởng contract / cascade** | `web-account-deletion.md` (signed v0.2): Withdrawn theo Q2 ⇒ bump + changelog + `CASC-E`, sửa `registry.md` và `data-model.md` (bảng `deletion_request`). Phần "dữ liệu gửi đi" trong `itinerary-api.md` §3.11, §8 và `_conventions.md` **giữ nội dung**, đổi nhãn "khai Data safety" thành "khai trong chính sách quyền riêng tư" |
| **Ảnh hưởng Google Play** (Data safety, quyền mới, chính sách) | Không còn áp dụng; TR-ATP-05 Withdrawn. **Đăng nhập Google:** SHA-1 đang đăng ký là của khoá ký Play và khoá upload (ADR-E06 dòng 95, ADR-E10 dòng 74). Bỏ Play mà không đăng ký SHA-1/SHA-256 của khoá ký APK bàn giao vào Firebase/OAuth client prod thì đăng nhập Google hỏng trên APK bàn giao (Q6) |

### 3.1 Câu hỏi cần chốt

| ID | Câu hỏi | Đề xuất | Người quyết | Hạn |
|---|---|---|---|---|
| Q1 | Giảng viên hướng dẫn / tiêu chí chấm có đòi "phát hành thật" (công khai trên cửa hàng) không? | **Đóng 17/11/2026: không.** Giảng viên không yêu cầu phát hành thật ⇒ giữ phương án A, phương án C không còn cần | Sang | ✅ |
| Q2 | Trang web xoá tài khoản (FR-ATP-110, BG-06, SOW-03, BRULE-ATP-49, F-GD1-09) có giữ không? Nó tồn tại vì chính sách Play | **Đóng 17/11/2026:** trang web chưa làm ⇒ **bỏ** (FR-ATP-110 Withdrawn, BG-06 bỏ phần trang web, `web-account-deletion.md` Withdrawn + bump + `CASC-E`, sửa `registry.md` và bảng `deletion_request` trong `data-model.md`). **Giữ** xoá trong ứng dụng (FR-ATP-09) | Sang | ✅ |
| Q3 | ADR-E05 "GĐ1 không xin quyền vị trí" có giữ không? | **Đóng 17/11/2026: giữ** (Sang đồng ý). Ràng buộc dựa trên NFR-ATP-02 (GĐ1 không dùng vị trí); Play chỉ nằm ở phần hệ quả "Tốt" của ADR-E05. Chỉ sửa câu hệ quả | Sang | ✅ |
| Q4 | OBJ-ATP-30 / NFR-ATP-12 (99,5% mỗi tháng) đo từ lúc nào? | **Đóng 17/11/2026:** giữ 99,5% là **mục tiêu tham khảo khi vận hành production**, không phải tiêu chí cổng. Nghiệm thu dựa trên kiểm thử chức năng, hiệu năng và độ ổn định trong thời gian kiểm thử được xác định | Sang | ✅ |
| Q5 | Chính sách quyền riêng tư (TR-ATP-04, FL-31) có giữ không? | **Đóng 17/11/2026: giữ**: app có tài khoản và dữ liệu cá nhân (Luật 91/2025/QH15). Bỏ ý "gắn vào trang Google Play" | Sang | ✅ |
| Q6 | APK bàn giao là bản nào, ký khoá nào? | **Đóng 17/11/2026 (đồng ý):** bản `prod` (`flutter build apk --flavor prod --release`), ký khoá release prod riêng, trỏ backend prod; đăng ký SHA-1/SHA-256 của khoá này vào Firebase + OAuth client Android prod; smoke test đăng nhập Google trên chính APK bàn giao | Sang | ✅ |
| Q7 | Q-19 (nghị định hướng dẫn Luật 91/2025) đang hẹn chốt "trước khi nộp xin production" — mốc mới là gì? | **Đóng 17/11/2026 (đồng ý):** trước khi viết PRD GĐ3 | Sang | ✅ |

## 4. Phương án

| | Nội dung | Lịch | Công | Rủi ro |
|---|---|---|---|---|
| **A** | Bỏ hẳn cửa hàng. Người thử nhận APK `staging` qua Firebase App Distribution (đã có trong ADR-E10 §7). Bàn giao: APK `prod` ký khoá release riêng (Q6) + video demo; người chấm nhận qua App Distribution hoặc file. FL-34 Ngoài phạm vi, TR-ATP-05 Withdrawn, ADR-E08 → Superseded | Sửa hồ sơ trong GĐ2, xong trước 26/11/2026 | Thấp: sửa tài liệu; CI đã có bước App Distribution, thêm build APK prod ký khoá riêng | (a) ~~Không thoả tiêu chí chấm nếu Q1 = có~~ — Q1 đóng: không. (b) APK cài ngoài cửa hàng có thể bị Play Protect cảnh báo; cần kiểm chương trình xác minh nhà phát triển Android có áp cho Việt Nam trước M3 không. (c) App Distribution cần dự án Firebase + service account trong secret CI; email người thử là dữ liệu cá nhân gửi cho Firebase (ghi vào chính sách quyền riêng tư). (d) Mất Android vitals của Play; theo dõi lỗi chỉ còn Crashlytics (ADR-E09). (e) Đăng nhập Google hỏng nếu chưa đăng ký SHA-1 khoá APK (Q6) |
| **B** | Chỉ dùng internal testing trên Google Play, không xin production | Như A, thêm tạo tài khoản nhà phát triển | Trung bình: tài khoản Play, ký AAB qua Play App Signing | Giá trị duy nhất so với A: cài qua Play và có Play App Signing. **Không** công khai ứng dụng, nên không thoả Q1 = có |
| **C** | Giữ kế hoạch 28/10/2026 (nộp xin production ở M3) | Mở closed testing ≤ 26/11/2026 | Cao | RISK-ATP-08 mức Cao, không có ngày đệm. Là phương án duy nhất nếu Q1 = có |

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | **A** — Sang duyệt 17/11/2026. Hiệu lực khi PR travel-spec#22 merge. Q1 đã đóng (giảng viên không yêu cầu phát hành thật) |
| **Người quyết · ngày** | Sang ⚖️ kiêm vai · 17/11/2026 |
| **Delta hồ sơ** | Xem §6 |
| **Branch / PR** | `ecosystem/cr-001-bo-phat-hanh-google-play` · travel-spec#22 |
| **Đã ghi DECISIONS** | có (17/11/2026) |

## 6. Delta hồ sơ (dự kiến, theo thứ tự nấc)

Q1–Q7 đã chốt 17/11/2026; sửa sau khi PR này merge. `Docs-BA/research/*` là hồ sơ lịch sử, giữ nguyên.

**L1 · Docs-BA — PR `(ba)`**

| File | Sửa |
|---|---|
| `Docs-BA/SOW-ai-travel-planner.md` | Dòng 49 (mở đầu), 65 (OBJ-30), 79, 93, 97, 201 (§4.3.2), 211 (BG-01), 216 (BG-06 nhắc trang Play), 226 (M3: bỏ nộp production, 6/6 → 5/5, 37/37 → 36/36), 233, 239, 251, 255–256, 259–260, 274 (RISK-ATP-08 đóng), 316 (phụ thuộc ngoài), 334, 352 (Q-19 theo Q7), 402 (SOW-50 Withdrawn), 404 (số feature); thuật ngữ dòng 33–34. SOW-03 (dòng 121) theo Q2. Bump phiên bản + changelog |
| `Docs-BA/BRD-ai-travel-planner.md` | TR-ATP-01, 05 Withdrawn; TR-ATP-04 bỏ ý gắn trang Play; FR-ATP-110 theo Q2; FR-ATP-29 giữ, lý do mới (minh bạch nội dung AI, không còn là chính sách Play); OBJ-ATP-30, NFR-ATP-12 theo Q4; tiêu chí thành công số 5, 6 (dòng 433–434); dòng 81, 96, 108, 123, 128, 335, 362, 369, 379, 389; Q-16, Q-26 đóng; Q-19 theo Q7; thuật ngữ dòng 565–567; dòng đếm mã. Bump phiên bản |
| `Docs-BA/feature-list.md` | FL-34 → Ngoài phạm vi (giữ ID); FL-03 bỏ "yêu cầu bắt buộc của Google Play"; FL-32 bỏ "sau khi công khai trên Google Play"; dòng 12, 14, 34, 88 (GĐ3 còn 0 Must), 103; số feature 25 · 6 · 6 → 25 · 6 · 5 |
| `Docs-BA/master-plan.md` | Dòng 20 (viết lại "Sẵn sàng cho Google Play ngay từ thiết kế"), 41 (sơ đồ), 72 (M12 bỏ FL-34), 98, 121, 140, 145, 153, 156, 157 (Q-19) |
| `Docs-BA/research/SOW-TEMPLATE.md` | Đổi dòng Play nếu còn dùng làm mẫu |

**L1 · ecosystem — PR `(ecosystem)`**

| File | Sửa |
|---|---|
| `afp-ecosystem/prd/PRD-GD1.md` | **Chỉ rút F-GD1-37.** Ánh xạ lại F-GD1-36 → FL-31 và F-GD1-40 → FL-07 (giữ cả hai). Gộp phần còn nợ từ quyết định 28/10: G-06 còn ghi "nộp xin production trước M1", F-GD1-37 vẫn nằm ở GĐ1 |
| `ecosystem-adrs/ADR-E08-google-play-account-closed-testing.md` | Status → Superseded by CR-001 |
| `ecosystem-adrs/ADR-E10-environments-cicd-app-signing.md` | Bỏ khoá ký Play / khoá upload; thêm APK prod ký khoá release riêng (Q6); SHA-1 của khoá này vào Firebase/OAuth prod; smoke test trên APK bàn giao (thay "bản tải từ Play") |
| `ecosystem-adrs/ADR-E06-identity-google-signin-email.md` | Dòng 95 (SHA-1 khoá ký Play → khoá APK), 105 (URL khai Play Console) |
| `ecosystem-adrs/ADR-E09-observability-crash-logs-monitoring.md` | Bỏ Android vitals, closed testing, Data safety |
| `ecosystem-adrs/ADR-E05-maps-and-routing.md` | Sửa câu hệ quả nhắc xét duyệt Play (Q3); dòng Data safety → chính sách quyền riêng tư |
| `ecosystem-adrs/ADR-E01`, `E02`, `E03`, `E04`, `E07` | E02: Data safety ở scope và hệ quả; E04 dòng 15, 68: hạn "trước khi mở closed testing"; E07 dòng 14: bản closed testing chạy prod; E01, E03: rà |
| `api-contracts/web-account-deletion.md`, `account-api.md`, `registry.md` | Theo Q2; đổi thì bump + changelog + `CASC-E` |
| `api-contracts/itinerary-api.md` §3.11, §8, `_conventions.md` | Đổi nhãn "khai Data safety" → "khai trong chính sách quyền riêng tư", giữ nội dung |
| `prd/ECOSYSTEM-PRD.md`, `OPEN-QUESTIONS-TRACKER.md`, `progress/SYSTEM-STATUS.md`, `ONBOARDING-GUIDE.md` (dòng 19–22) | Rà và cập nhật hạn theo closed testing |

**L2 · design — PR `(design)`**

| File | Sửa |
|---|---|
| `afp-design/web/pages/account-deletion.md`, `privacy-policy.md` | Theo Q2, Q5 |
| `afp-design/app/pages/privacy-policy-viewer.md`, `settings.md`, `plan-report.md`, `MASTER.md` | Bỏ chữ nhắc Google Play |

**L3 · PRD hệ và tài liệu hệ**

| File | Sửa |
|---|---|
| `afp-app/docs/specs/RELEASE-GOOGLE-PLAY.md` | Thay bằng tài liệu phát hành APK + App Distribution |
| `afp-app/docs/specs/PRD.md`, `TEST_PLAN.md`, `architecture.md` (dòng 30: track Play) | Rà các chỗ nhắc Play |
| `afp-app/.claude/rules/02-tech-stack.md`, `05-commands.md`, `afp-app/.claude/skills/deploy/SKILL.md` | AAB, Play App Signing, targetSdk theo Play, quality gate theo track Play |
| `afp-backend/docs/specs/PRD.md`, `data-model.md` (DB-09 dẫn nguồn Play; `deletion_request` theo Q2) | Rà |
| `afp-app/sprints/SPRINT-0.md`, `afp-backend/sprints/SPRINT-0.md` | Bỏ việc tạo tài khoản Play, mời 12 người |
| `afp-app/docs/progress/BLOCKERS.md`, `afp-backend/docs/progress/BLOCKERS.md` | Đóng B-02 (tài khoản Play); B-03 đổi hạn |

**Quy trình, harness và skill** — sửa cùng đợt, vì agent và skill đọc các file này mỗi phiên và sẽ đưa lại "bắt buộc Google Play" vào tài liệu sinh sau

| File | Sửa |
|---|---|
| `CLAUDE.md` (gốc repo) | Bỏ "bắt buộc phát hành Google Play" |
| `README.md` (gốc repo) | Dòng 5 ("bắt buộc phát hành lên Google Play"), dòng 56 ("M2 — công khai Google Play", đã lệch từ trước) |
| `afp-app/.claude/rules/00-authority.md`, `afp-backend/.claude/rules/00-authority.md` | Dòng 48–49 "Google Play … Bắt buộc phát hành" |
| `docs/specflow/WORKFLOW.md` §13, `docs/specflow/README.md` (dòng 3), `NEW-FEATURE-WORKFLOW.md` (dòng 16) | Bỏ hoặc thay track phát hành Google Play, "người thử closed testing" |
| `docs/specflow/ROLES-AND-AGENTS.md` | Dòng 10, 12 (vai Play Console), 48 (điểm quyết nộp production), 51 (module critical Data safety), 90–91 (agent release Play), 101 (mẫu prompt) |
| `.claude/skills/atp-brd-constants/project_constants.md` (dòng 47), `.claude/skills/gen-prd-feature-list/project_configs/atp.md` (dòng 10, 58) | Bỏ milestone / ràng buộc "Google Play production" |
| `.claude/agents/engineering-mobile-release-engineer.md` | Ghi chú phạm vi: không phát hành cửa hàng |
| `afp-ecosystem/cr/CR-TEMPLATE.md`, `ecosystem-adrs/ADR-TEMPLATE.md`, `prd/PRD-GD-TEMPLATE.md` | Đổi dòng "Ảnh hưởng Google Play" thành "Ảnh hưởng quyền riêng tư / quyền thiết bị" |
