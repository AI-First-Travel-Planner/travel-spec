# CR-001 · Bỏ phát hành Google Play

> Phiếu Change Request — `docs/specflow/NEW-FEATURE-WORKFLOW.md` Lối A.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 17/11/2026 |
| **Người lập** (BA/PM) | ⏳ điền tên |
| **Người yêu cầu** | Chủ dự án (Sang) |
| **Sức ép thời gian** (deadline thật, vì sao) | Điều kiện ngoài của Google (12 người thử × 14 ngày) phải mở chậm nhất 26/11/2026 để kịp nộp xin production ở cổng M3 (10/12/2026). Quyết trước 26/11 thì không phải chuẩn bị tài khoản và người thử |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — đổi Docs-BA (SOW, BRD, Feature List, Master Plan), chạy lại toàn chuỗi phía dưới |
| **Hệ bị chạm** | app · backend · design |
| **Contract đổi?** | Chưa rõ — phụ thuộc câu hỏi Q2 (§3.1) về `web-account-deletion.md` |
| **Feature / mã BRD liên quan** | FL-34 · FL-03 · FL-31 · FL-32 · SOW-50 · BG-01, BG-06 · TR-ATP-01, 04, 05 · FR-ATP-110 · NFR-ATP-12 · OBJ-ATP-30 · RISK-ATP-08 · Q-16, Q-19, Q-26 · F-GD1-37 |

## 1. Cần gì

Sản phẩm **không phát hành lên Google Play** ở bất kỳ giai đoạn nào. Ứng dụng được bàn giao và trình diễn bằng bản cài đặt phân phối ngoài cửa hàng (APK), như cách GĐ1 và GĐ2 đang thử.

Cụ thể:

- Bỏ hạng mục FL-34 (khai báo an toàn dữ liệu, nộp xin production) khỏi phạm vi.
- Bỏ điều kiện ngoài "tài khoản nhà phát triển Google Play + 12 người thử × 14 ngày".
- Cổng M3 không còn tiêu chí "đã nộp xin production trên Google Play".
- Kênh phân phối bản thử và bản bàn giao: APK cài trực tiếp, kèm kênh phân phối cho người thử (đề xuất ở §4).

## 2. Vì sao

**Giá trị nếu làm:**

- Dự án là đồ án sinh viên. Phát hành công khai không phải mục tiêu học thuật, nhưng kéo theo nhiều việc phụ thuộc bên ngoài: tài khoản nhà phát triển, 12 người thử opt-in đủ 14 ngày liên tục, thời gian Google xét duyệt không kiểm soát được (RISK-ATP-08, mức Cao).
- GĐ3 chỉ dài 14 ngày và không có ngày đệm cho bước closed testing. Bỏ Play gỡ được rủi ro lớn nhất của cổng M3.
- Điều khoản của nhà cung cấp bản đồ và dữ liệu nhẹ hơn khi dùng phi thương mại. Điều này mở đường đánh giá Vietmap (xe máy, địa chỉ Việt Nam) trong spike TASK-013 mà không vướng câu hỏi dùng thương mại hay phát hành trên cửa hàng.
- Bớt việc tuân thủ chỉ phục vụ Play: khai báo an toàn dữ liệu, đối chiếu chính sách Play trước khi nộp.

**Cái giá nếu không làm:** nhóm phải có tài khoản và mời đủ người thử trước 26/11/2026. Nếu trễ hoặc Google từ chối thì không đạt tiêu chí cổng M3, dù phần tính năng đã xong.

**Cái mất khi làm:** không còn "sản phẩm phát hành thật" (BRD mục 108, SOW mục 49). OBJ-ATP-30 (độ sẵn sàng 99,5% sau khi công khai) mất mốc đo.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | ⏳ App TL (Nhi) — phần phát hành, ký app, quyền vị trí · Backend TL (Bình) — trang web xoá tài khoản, URL chính sách |
| **Người đối trọng** (bắt buộc nếu TL kiêm người đề xuất) | ⏳ P5 (Senior PM), vì Sang là người yêu cầu |
| **Ảnh hưởng cổng M1/M2/M3** | M1, M2: không đổi (đã thử bằng APK). M3: bỏ tiêu chí nộp xin production; tổng tính năng 37 → 36 (GĐ3 6 → 5) nếu bỏ FL-34 |
| **Ảnh hưởng contract / cascade** | `web-account-deletion.md`: giữ nguyên hoặc Withdrawn theo Q2 — nếu đổi thì bump version + changelog + `CASC-E`. Không contract nào khác nhắc Play ở phần endpoint |
| **Ảnh hưởng Google Play** (Data safety, quyền mới, chính sách) | Không còn áp dụng. Bỏ TR-ATP-05 (Data safety). Ràng buộc "không xin quyền vị trí ở GĐ1" trong ADR-E05 không còn lý do chính sách Play, giữ hay nới do App TL quyết (Q3) |

### 3.1 Câu hỏi cần chốt trước khi sửa hồ sơ

| ID | Câu hỏi | Đề xuất | Người quyết |
|---|---|---|---|
| Q1 | Giảng viên hướng dẫn / tiêu chí chấm có đòi "phát hành thật" không? | Hỏi trước khi ký CR. Nếu có ⇒ cân nhắc phương án B | Sang |
| Q2 | Trang web xoá tài khoản (FR-ATP-110, BG-06) có giữ không? Nó tồn tại vì chính sách Play | **Giữ xoá trong ứng dụng (FR-ATP-09)**. Trang web: Withdrawn nếu chưa làm; nếu đã làm thì giữ, không mở rộng | Sang + Backend TL |
| Q3 | ADR-E05 "GĐ1 không xin quyền vị trí" có giữ không? | Giữ ở GĐ1 (GĐ1 không dùng vị trí — NFR-ATP-02). Bỏ lý do "xét duyệt Play" khỏi ADR | App TL |
| Q4 | OBJ-ATP-30 / NFR-ATP-12 (99,5% mỗi tháng) đo từ lúc nào? | Đo trong thời gian chạy thử bản bàn giao (staging/prod nội bộ), hoặc chuyển thành mục tiêu tham khảo, không phải tiêu chí cổng | Sang |
| Q5 | Chính sách quyền riêng tư (TR-ATP-04, FL-31) có giữ không? | **Giữ**: app có tài khoản và dữ liệu cá nhân (Luật 91/2025/QH15, Q-19). Bỏ ý "gắn vào trang Google Play" | Sang |

## 4. Phương án

| | Nội dung | Lịch | Công | Rủi ro |
|---|---|---|---|---|
| **A** | Bỏ hẳn Google Play. Phân phối bằng APK ký bản release + **Firebase App Distribution** cho người thử (bản staging, đúng DECISIONS 26/10/2026); bàn giao APK + video demo. Bỏ FL-34, TR-ATP-05, ADR-E08 → Superseded | Sửa hồ sơ trong GĐ2, xong trước 26/11/2026 | Thấp: sửa tài liệu + một bước upload trong CI (ADR-E10) | Mất tiêu chí "phát hành thật" nếu giảng viên cần (Q1) |
| **B** | Chỉ dùng **internal testing** trên Google Play (không xin production, không cần 12 người × 14 ngày) | Như A, thêm tạo tài khoản nhà phát triển | Trung bình: vẫn cần tài khoản, ký app cho Play, khai báo tối thiểu | Vẫn phụ thuộc tài khoản Google Play |
| **C** | Giữ nguyên kế hoạch 28/10 (nộp xin production ở M3) | Mở closed testing ≤ 26/11/2026 | Cao | RISK-ATP-08 mức Cao, không có ngày đệm |

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | **A** — Sang duyệt bỏ phát hành Google Play (17/11/2026, báo lại trong phiên). Kênh Firebase App Distribution: ⏳ chờ Sang xác nhận |
| **Người quyết · ngày** | Sang · 17/11/2026 |
| **Delta hồ sơ** | Xem §6 |
| **Branch / PR** | ⏳ |
| **Đã ghi DECISIONS** | có (17/11/2026) |

## 6. Delta hồ sơ (dự kiến, theo thứ tự nấc)

**L1 · Docs-BA — PR `(ba)`**

| File | Sửa |
|---|---|
| `Docs-BA/SOW-ai-travel-planner.md` | Bỏ "phát hành trên Google Play" ở mục mở đầu, §4.3.2, BG-01; SOW-50 Withdrawn; M3 bỏ nộp xin production, 37/37 → 36/36; bỏ giả định tài khoản Play và 12 người thử; RISK-ATP-08 đóng; bảng phụ thuộc bên ngoài bỏ dòng Google Play; thuật ngữ Closed testing / Production / Khai báo an toàn dữ liệu bỏ hoặc ghi lịch sử. Bump phiên bản + changelog |
| `Docs-BA/BRD-ai-travel-planner.md` | TR-ATP-01, 05 Withdrawn; TR-ATP-04 bỏ ý gắn trang Play; FR-ATP-110 theo Q2; OBJ-ATP-30, NFR-ATP-12 theo Q4; ràng buộc kỹ thuật "phát hành trên Google Play kênh production" bỏ; bảng bên liên quan / tích hợp bỏ Google Play; Q-16, Q-26 đóng. Bump v0.9 → v1.0 (hoặc vX tiếp theo) |
| `Docs-BA/feature-list.md` | FL-34 Withdrawn (giữ ID, không đánh lại số); FL-03 bỏ ghi chú "yêu cầu bắt buộc của Google Play"; FL-32 bỏ "sau khi công khai trên Google Play"; số feature 25 · 6 · 6 → 25 · 6 · 5 |
| `Docs-BA/master-plan.md` | Bỏ FL-34 khỏi M12; bỏ sơ đồ closed testing → production; bảng phụ thuộc ngoài bỏ tài khoản Play; mục "Sẵn sàng cho Google Play ngay từ thiết kế" viết lại |

**L1 · ecosystem — PR `(ecosystem)`**

| File | Sửa |
|---|---|
| `afp-ecosystem/prd/PRD-GD1.md` | F-GD1-37 (phát hành) và các chỗ nhắc Play / Data safety |
| `afp-ecosystem/ecosystem-adrs/ADR-E08-google-play-account-closed-testing.md` | Status → Superseded by CR-001 |
| `afp-ecosystem/ecosystem-adrs/ADR-E10-environments-cicd-app-signing.md` | Bỏ ký app cho Play; thêm bước phân phối Firebase App Distribution trong CI (service account trong secret, không commit) |
| `afp-ecosystem/ecosystem-adrs/ADR-E05-maps-and-routing.md` | Bỏ lý do "xét duyệt Play" ở quyền vị trí (Q3); dòng Data safety ghi "không áp dụng" |
| `afp-ecosystem/ecosystem-adrs/ADR-E01`, `ADR-E03` | Rà các chỗ nhắc Play |
| `afp-ecosystem/api-contracts/web-account-deletion.md`, `account-api.md` | Theo Q2; đổi thì bump + changelog + `CASC-E` |
| `afp-ecosystem/prd/ECOSYSTEM-PRD.md`, `OPEN-QUESTIONS-TRACKER.md`, `progress/SYSTEM-STATUS.md` | Rà và cập nhật |

**L2 · design — PR `(design)`**

| File | Sửa |
|---|---|
| `afp-design/web/pages/account-deletion.md`, `privacy-policy.md` | Theo Q2, Q5 |
| `afp-design/app/pages/privacy-policy-viewer.md`, `settings.md`, `plan-report.md`, `MASTER.md` | Bỏ chữ nhắc Google Play |

**L3 · PRD hệ và tài liệu hệ**

| File | Sửa |
|---|---|
| `afp-app/docs/specs/RELEASE-GOOGLE-PLAY.md` | Thay bằng tài liệu phát hành APK + App Distribution |
| `afp-app/docs/specs/PRD.md`, `TEST_PLAN.md`, `afp-app/CLAUDE.md` | Rà các chỗ nhắc Play |
| `afp-backend/docs/specs/PRD.md` | Rà các chỗ nhắc Play (URL chính sách, trang xoá tài khoản) |

**Quy trình và harness**

| File | Sửa |
|---|---|
| `travel-spec/CLAUDE.md` | Bỏ "bắt buộc phát hành Google Play" |
| `docs/specflow/WORKFLOW.md` §13, `README.md`, `ROLES-AND-AGENTS.md` | Bỏ hoặc thay track phát hành Google Play |
| `afp-ecosystem/cr/CR-TEMPLATE.md`, `ecosystem-adrs/ADR-TEMPLATE.md`, `prd/PRD-GD-TEMPLATE.md` | Đổi dòng "Ảnh hưởng Google Play" thành "Ảnh hưởng quyền riêng tư / quyền thiết bị" |

**Việc mở khoá sau CR:** spike TASK-013 đưa Vietmap vào làm ứng viên chính cho bản đồ và tuyến (vẫn cần xác nhận điều khoản lưu kết quả với Vietmap).
