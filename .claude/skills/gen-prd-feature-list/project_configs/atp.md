# Project Config — ATP (AI Travel Planner)

> Config sống DUY NHẤT ở skill gen-prd-feature-list. Downstream (gen-design-spec, audit-spec) đọc rule qua khối **Config digest** nhúng trong artifact PRD/FL — không giữ bản sao config. Config thắng default của skill khi mâu thuẫn.
> Nguồn cấp trên: `Docs-BA/feature-list.md` (v2.2) thắng mọi nguồn khác khi vênh · `afp-ecosystem/prd/PRD-GD1.md` §6 (Persona và vai trò, v2.0) · `.claude/skills/atp-brd-constants/project_constants.md` · `Docs-BA/BRD-ai-travel-planner.md`. Không dùng Notion; mọi đầu ra là Markdown (`.md`), không `.docx`.

## 1. Role → Workspace mapping

| Role thực tế | Mã WS | Platform | Ghi chú |
|---|---|---|---|
| Người dùng (đã đăng nhập) và Khách (chưa đăng nhập) — mã vai KH, ND, NT | APP | mobile app Android (phát hành Google Play); stack theo ADR-E | Workspace chính. GĐ1 không có vai quản trị trong ứng dụng. Khách chỉ đăng ký, đăng nhập, đặt lại mật khẩu, xem hướng dẫn và chính sách; không tạo hay xem chuyến đi |
| Chủ tài khoản qua web — mã vai CTK | WEB | web responsive, trang đơn (không đăng nhập vào app) | Chỉ có trang xoá tài khoản (FL-03) và trang chính sách quyền riêng tư (FL-34). Không spec màn build web khác |
| Hệ thống — mã vai HT | SYS | backend, không có màn hình | Sinh, kiểm, xếp hạng phương án; ước tính chi phí. Không vào Sitemap, chỉ vào Feature Inventory ở cột Actor |
| Chủ dự án, Người chấm — mã vai CDA, NC | OPS | công cụ nội bộ, ngoài app | Quản lý dữ liệu 6 điểm đến, chấm bộ kiểm thử 20 chuyến (FL-33, FL-35). Không spec màn riêng ở GĐ1; ghi "Khối OPS" thay mã FR nếu cần |

## 2. Terminology lock

- Bắt buộc dùng: **Chuyến đi · Điểm đến · Lịch trình · Phương án · Gợi ý chưa xếp giờ · Hoạt động · Hoạt động cố định · Hồ sơ du lịch · Chi phí ước tính**. Định nghĩa đầy đủ ở `atp-brd-constants/project_constants.md` (`terminology_locked`).
- "Giai đoạn 1/2/3" viết tắt GĐ1/GĐ2/GĐ3; cổng nghiệm thu M1/M2/M3. CẤM "Phase", "Pha", "Sprint" trong tài liệu đối ngoại.
- CẤM: **đồ án, sinh viên, giảng viên, ngày bảo vệ, hội đồng, Sponsor**; "thành phố" khi nói về nơi người dùng đi (dùng "điểm đến"). Tài liệu viết như dự án sản phẩm thật.
- Mọi giá do hệ thống đưa ra gọi là "chi phí ước tính", luôn kèm nhãn ước tính.
- Không đưa chi phí dự án (báo giá, công tiền, chi phí hạ tầng vận hành) vào tài liệu. Chi phí chuyến đi của du khách (FL-13) thì có.
- Viết tắt chưa giải thích: cấm. Chỗ chờ quyết định ghi mã `Q-xx`, không dùng ❓.

## 3. Hệ Priority

- MoSCoW lấy nguyên từ `feature-list.md` (cột MoSCoW); không tự gán. GĐ1 theo quyết định 22/10/2026. GĐ2, GĐ3: High → Must, Medium → Should, Low → Could.
- Coverage Matrix ghi 2 cột: **MoSCoW** và **Giai đoạn (GĐ1/GĐ2/GĐ3)**. Feature có MoSCoW tách theo thành phần (vd. FL-01: đăng nhập email = Must, Google và xác minh email = Should) thì ghi tách, không gộp.
- Mã PRD convention: `FR-ATP-xx`, `BR-ATP-xx`, `BRULE-ATP-xx`, `NFR-ATP-xx` theo dải số nhóm nghiệp vụ ở `project_constants.md` (01–09 Tài khoản · 10–19 Tạo chuyến đi · 20–29 Lập lịch trình AI · 30–39 Lưu và chỉnh sửa · 40–49 Bản đồ · 50–59 Thời gian thực · 60–69 Mạng xã hội · 70–79 Gợi ý RAG · 80–89 Chuyến đi nhóm · 90–99 Chi phí · 100–109 Thông báo · 110–119 Tuân thủ phát hành). Feature ID giữ dạng `FL-xx`. Rủi ro dùng `RISK-ATP-xx` để không trùng `R-NN` (rule PRD).

## 4. Cặp cross-ref bắt buộc (Paired SCR — áp ở tầng design spec)

| Cặp | Vế A | Vế B | Phải thống nhất |
|---|---|---|---|
| Xoá tài khoản | APP: màn xoá tài khoản (FL-03) | WEB: trang xoá tài khoản (FL-03) | Điều kiện xác thực lại, nội dung cảnh báo, thời hạn giữ bản sao lưu (Q-25), thông điệp kết quả và lỗi |
| Nhãn tin cậy dữ liệu | APP: màn xem phương án | APP: màn xem chi tiết lịch trình | Tên nhãn (ước tính / đã kiểm chứng nếu chốt), quy tắc hiển thị theo mức thấp nhất |
| Chính sách quyền riêng tư | APP: màn chính sách | WEB: trang chính sách công khai (FL-34) | Nội dung, phiên bản, ngày hiệu lực |

> Cặp "nhãn tin cậy" chỉ có hiệu lực khi chủ dự án chốt nhãn "đã kiểm chứng" (xem Q liên quan trong `.scratch/sprint-plan/03-ux-flows.md` §11). Chưa chốt thì chỉ dùng nhãn "ước tính".

## 5. PII / độ nhạy dữ liệu (áp ở tầng design spec)

| Field | Quy tắc che | Role thấy đầy đủ |
|---|---|---|
| Email | Ở màn xác nhận hiển thị `a•••@domain.com` | Chủ tài khoản (ND, CTK) trên chính tài khoản mình |
| Mật khẩu | Luôn ẩn, có nút hiện tạm thời; không bao giờ hiển thị lại | Không ai |
| Vị trí GPS (GĐ3, FL-23) | Chỉ lấy khi cần; không lưu lịch sử vượt mục đích; GĐ1 không xin quyền vị trí | Người dùng trên chính thiết bị |
| Nội dung chuyến đi, Hồ sơ du lịch | Riêng tư theo tài khoản; không hiển thị cho người khác trừ khi người dùng chia sẻ (GĐ3) | Chủ chuyến đi |

## 6. Input substitutes & tài liệu chuỗi

- Vision/BRD: có `Docs-BA/BRD-ai-travel-planner.md` (Markdown). SOW: `Docs-BA/SOW-ai-travel-planner.md`. Khi SOW chưa phủ thì dùng `Docs-BA/feature-list.md` (FL-xx) làm nguồn.
- Master plan: `Docs-BA/master-plan.md`. Architecture & Flows: chưa có file riêng; lấy từ `afp-ecosystem/` (ADR-E) và `.scratch/sprint-plan/02-architecture.md`, `03-ux-flows.md` chỉ như tham khảo (chưa phải nguồn đã ký).
- Thứ tự nguồn khi mâu thuẫn: `afp-ecosystem/progress/DECISIONS.md` > `Docs-BA/` > PRD giai đoạn > contract > PRD hệ > TASK.
- Đầu ra: Markdown tại `afp-ecosystem/prd/` (PRD giai đoạn, theo `PRD-GD-TEMPLATE.md`) và `Docs-BA/`. Không xuất Notion, không `.docx`.

## 7. Ràng buộc khác

- Sản phẩm thật, bắt buộc phát hành Google Play; 6 điểm đến: Hà Nội, Đà Nẵng, Hội An, Đà Lạt, TP.HCM, Vũng Tàu.
- Người ký duy nhất: Sang (Chủ dự án; kiêm BA, PM, Business owner, Tech Lead).
- Định dạng ngày `dd/MM/yyyy`; ngôn ngữ tài liệu tiếng Việt; câu ngắn; không dùng mã `FR-xx` của `requirements.md` trong thân văn, chỉ ở cột Nguồn.
- Phiếu task đã ship thì đóng băng; đổi bằng phiếu mới (xem `docs/specflow/NEW-FEATURE-WORKFLOW.md` §2.1). `afp-ecosystem/api-contracts/` là governance zone, không sinh nội dung vào đó.
- Chưa có skill `gen-design-spec` trong `.claude/skills/`; mục 4 và 5 ở trên được nhúng vào Config digest để dùng khi có skill đó hoặc khi viết Design Spec thủ công.
- Skill này mặc định xuất Notion: với ATP luôn đổi sang file `.md` (xem `docs/specflow/SKILLS.md`).
