# Bộ skill trong SpecFlow — ATP

> Skill dùng cho hồ sơ nằm ở `.claude/skills/` (gốc repo); skill thi công nằm ở `afp-{app,backend}/.claude/skills/` (`WORKFLOW.md` §10). Skill chỉ **soạn và soát**; quyết định vẫn do người ký (xem `ROLES-AND-AGENTS.md`).
> Thứ tự nguồn khi mâu thuẫn không đổi: `DECISIONS.md` > `Docs-BA/` > PRD giai đoạn > contract > PRD hệ > TASK. Skill không được đứng trên thứ tự này.
> v2.0 · 27/10/2026 · thay v1.0 (23/10): đổi tên thành `SKILLS.md`; cập nhật hiện trạng (đã có `project_configs/atp.md`), bỏ tham chiếu tới checklist không còn tồn tại

## 1. Năm skill

| Skill | Dùng để | Vào | Ra |
|---|---|---|---|
| `gen-brd` | Viết BRD 23 mục để ký; hoặc chế độ AUDIT-ONLY (37 tiêu chí) | Nguồn nghiệp vụ + `atp-brd-constants` | BRD (Schema BRD-1.2) |
| `gen-prd-feature-list` | PRD dạng bảng (PRD-1.0) và Feature List (FL-1.0) | Plan/SOW/BRD + `project_configs/atp.md` | PRD-1.0, FL-1.0 |
| `gen-dev-prd` | PRD dev-grade cho agent thi công | BRD/SOW/yêu cầu thô | MỘT file md (DEV-PRD-1.1) |
| `design-to-screen-spec` | Viết **prompt** phân rã design đã có thành spec từng màn + file chạy được mỗi màn | File/folder design export | File prompt `.md` cho Claude Code |
| `audit-spec` | Soát read-only, chấm điểm, verdict | Artifact có header `PRD-1.0` / `FL-1.0` / `DS-1.0` + nguồn | Báo cáo audit |

## 2. Phase / cổng SpecFlow → skill

| Chặng / nấc (WORKFLOW.md §1, §8) | Artifact ATP | Skill bắt buộc | Skill hỗ trợ | Ghi chú |
|---|---|---|---|---|
| ① Chuẩn bị · L1 BRD | `Docs-BA/BRD-ai-travel-planner.md` | `gen-brd` (viết hoặc audit-only) | `ba-elicitation-review` | Không soát BRD bằng `audit-spec` |
| ① Chuẩn bị · L1 Feature List | `Docs-BA/feature-list.md` | — (đã ký; đổi qua CR) | `gen-prd-feature-list` Phase B chỉ để đối chiếu/delta | Không sinh lại từ đầu |
| ① Chuẩn bị · ADR-E | `ecosystem-adrs/` | — (không có skill riêng) | `research`, agent kiến trúc | |
| ① Chuẩn bị · L1 PRD cột mốc (PRD-GDn) | `afp-ecosystem/prd/PRD-GDn.md` | Mẫu `prd/PRD-GD-TEMPLATE.md` (quyết định 24/10/2026) | `gen-dev-prd` sinh nháp nội dung rồi chuyển vào mẫu | Dùng checkpoint của skill trước khi ký |
| ① Chuẩn bị · L2 Design spec | `afp-design/**/pages/*.md` | — (spec do designer/UI agent) | `ba-ui-spec`, `figma:*` | |
| ① Chuẩn bị · L2 Design đã export → build | prompt phân rã màn | `design-to-screen-spec` | — | Chỉ khi đã có file design thật |
| 🚦 Cổng (3 điều kiện, WORKFLOW §5) | — | `audit-spec` nếu artifact mang schema PRD/FL/DS | — | Xem checklist `ALIGNMENT-PLAN.md` §4 |
| ② Triển khai · L3 làn A contract / làn B PRD hệ | `api-contracts/`, `docs/specs/` | `gen-dev-prd` cho PRD hệ (DEV-PRD-1.1) | `ba-sequence-spec` | Contract: theo `_conventions.md`, không dùng skill này |
| ② Triển khai · L4 TASK + test case | `TASK-NNN` | — (`/task-write`, `/task-review` của hệ) | — | |
| Lối A / B — cập nhật spec (WORKFLOW §9) | delta PRD · TASK mới · dòng TEST_PLAN | `/new-spec` (trong thư mục hệ) | `ba-impact-analysis`, `gen-dev-prd` | Đọc PRD bản mới nhất từ `main`; BA chịu trách nhiệm nội dung |

## 3. Quy tắc bắt buộc

1. Soạn BRD hoặc audit BRD: gọi `gen-brd`. Soạn PRD hệ: gọi `gen-dev-prd` (DEV-PRD-1.1). Soạn PRD giai đoạn: điền mẫu `afp-ecosystem/prd/PRD-GD-TEMPLATE.md`, được dùng `gen-dev-prd` để nháp nội dung. Không viết tay bỏ qua skill khi cùng loại tài liệu có skill.
2. Skill soạn phải dừng ở **checkpoint** của chính nó và chờ người ký xác nhận; không tự bỏ qua.
3. **Nạp constants dự án trước khi chạy** (bảng §4). Không chế thuật ngữ; từ cấm trong `project_constants.md` không được xuất hiện.
4. Đầu ra **Markdown trong repo**, không Notion, không `.docx`. Skill có bước "Notion" (`gen-brd` `assets/notion_ops.md`, `gen-prd-feature-list` "trang con Notion") thì đổi sang file `.md` đúng chỗ của SpecFlow; constants đã khai `brd_output: Docs-BA/BRD-ai-travel-planner.md`.
5. Không đưa chi phí dự án vào tài liệu; không nhắc đồ án. Chi phí chuyến đi của du khách (FL-13) thì có.
6. Skill chỉ ghi vào thư mục được giao (`Docs-BA/`, `afp-ecosystem/`, `afp-design/`, `docs/`). Không ghi vào `api-contracts/` (governance zone) và không sửa phiếu task đã ship.
7. `audit-spec` là read-only: không sửa artifact bị chấm; lưu báo cáo thành file riêng, không ghi vào artifact. Thiếu nguồn hoặc lệch version chain thì dừng và hỏi.
8. Mọi mâu thuẫn do skill phát hiện đẩy lên người ký; skill không tự chọn bên thắng.

## 4. Skill nào phải nạp constants

Constants và config của ATP: `.claude/skills/atp-brd-constants/project_constants.md` (thuật ngữ khoá, mã module, người ký, quy ước tham chiếu) và `.claude/skills/gen-prd-feature-list/project_configs/atp.md` (workspace APP/WEB/SYS/OPS, terminology lock, cặp cross-ref, PII). Quy tắc riêng của ATP đặt ở hai file này, **không sửa engine của skill** cho riêng ATP.

| Skill | Nạp `atp-brd-constants` | Ghi chú |
|---|---|---|
| `gen-brd` | **Bắt buộc** | Engine đọc `project_constants.md` theo `constants_schema.md`. Thiếu thì chỉ chạy generic sau khi hỏi 1 câu |
| `gen-prd-feature-list` | **Bắt buộc** | Dùng config `project_configs/atp.md` |
| `gen-dev-prd` | **Bắt buộc (terminology lock)** | Lấy `terminology_locked/banned`, mã dải nhóm; thiếu thì hỏi |
| `design-to-screen-spec` | Nên nạp | Dùng cho mục "Hằng số kiểm chứng" (thuật ngữ cấm, persona) |
| `audit-spec` | Không nạp riêng | Đọc rule từ **Config digest** trong header artifact; artifact thiếu digest = lỗi `[SAI CẤU TRÚC]` |

## 5. Checklist gate dùng `audit-spec`

Chạy trước khi artifact đi qua cổng. Chỉ áp cho artifact khai schema `PRD-1.0` / `FL-1.0` / `DS-1.0`.

- [ ] Header artifact khai Schema + Version + nguồn + Config digest.
- [ ] Đủ input: nguồn đúng version chain (PRD cần nguồn; FL cần PRD; DS cần PRD + FL).
- [ ] Chấm theo thứ tự PRD -> FL -> DS; tầng trước FAIL thì dừng.
- [ ] Báo cáo ghi traceability dạng tử/mẫu (xuôi và ngược), score /10, verdict từng workspace và tổng.
- [ ] Zero P0 (không có phần tử bịa/không nguồn); xuôi = ngược = 100%; không còn mâu thuẫn chưa xử lý -> mới `PASS`.
- [ ] `PASS-với-điều-kiện`: ghi điều kiện vá vào DECISIONS hoặc PR, người ký chấp nhận bằng tên.
- [ ] `FAIL-rebuild` hoặc `INCOMPLETE`: trả về người soạn, sửa xong chạy **delta re-audit** (không full lại).
- [ ] Mâu thuẫn nguồn đã chuyển cho người ký; báo cáo lưu thành file riêng.

Artifact **không** có schema trên thì `audit-spec` không áp dụng:

| Artifact | Cách soát |
|---|---|
| BRD | `gen-brd` chế độ AUDIT-ONLY (37 tiêu chí) |
| PRD giai đoạn (`PRD-GD-TEMPLATE.md`) | Đối chiếu mẫu: đủ mục; mọi `F-GDn-xx` có `FL-xx` + mã BRD + AC (`TRACEABILITY.md` §1); không còn `🔴 [CẦN LÀM RÕ]` chặn feature; rồi phản biện theo `ROLES-AND-AGENTS.md` §2 |
| PRD hệ (DEV-PRD-1.1) | Checkpoint + Definition of Done của `gen-dev-prd`, rồi đối trọng theo `ROLES-AND-AGENTS.md` §2 |
| Contract, TASK | Quy trình hiện có (`CASC-E`, `/task-review`) |

## 6. Lưu ý khi áp dụng

- `gen-prd-feature-list` đã có config `project_configs/atp.md`. Chưa có skill `gen-design-spec`: các mục 4 (cặp cross-ref) và 5 (PII) của config được nhúng vào Config digest để dùng khi có skill đó hoặc khi viết design spec thủ công.
- `design-to-screen-spec` có module surface Flutter/web. Stack app đã chốt ở ADR-E01 (Flutter): prompt không để chọn framework khác ADR. Script `audit_bundle.py` do prompt sinh ra yêu cầu tạo, không nằm trong skill.
- `gen-dev-prd` và `gen-prd-feature-list` sinh schema khác nhau (DEV-PRD-1.1 và PRD-1.0). Chuẩn theo tầng (quyết định 24/10/2026): PRD giai đoạn dùng mẫu `PRD-GD-TEMPLATE.md`; PRD hệ dùng DEV-PRD-1.1. Không dùng PRD-1.0 cho hai tầng này; PRD-1.0 chỉ dùng khi nhánh design cần PRD dạng bảng + Feature List.
- Lệnh `/new-spec` hiện là bản rút gọn (đề xuất TASK + delta PRD, chờ duyệt rồi mới commit `spec(...)`). Kiểm bằng một delta nhỏ trước khi dựa vào nó cho Lối A (`ALIGNMENT-PLAN.md` P1.7).
