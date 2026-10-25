# Bộ skill Nexlab trong SpecFlow — ATP

> Skill nằm ở `.claude/skills/` (cấp dự án). Nạp 23/10/2026 từ `nexlab-skill/` (5 file `.skill`). Skill chỉ **soạn và soát**; quyết định vẫn do người ký (xem `ROLES-AND-AGENTS.md`).
> Thứ tự nguồn khi mâu thuẫn không đổi: `DECISIONS.md` > `Docs-BA/` > PRD giai đoạn > contract > PRD hệ > TASK. Skill không được đứng trên thứ tự này.

## 1. Năm skill

| Skill | Dùng để | Vào | Ra |
|---|---|---|---|
| `gen-brd` | Viết BRD 23 mục để ký; hoặc chế độ AUDIT-ONLY (37 tiêu chí) | Nguồn nghiệp vụ + `atp-brd-constants` | BRD (Schema BRD-1.2) |
| `gen-prd-feature-list` | PRD dạng bảng (PRD-1.0) và Feature List (FL-1.0) | Plan/SOW/BRD + project config | PRD-1.0, FL-1.0 |
| `gen-dev-prd` | PRD dev-grade cho agent thi công | BRD/SOW/yêu cầu thô | MỘT file md (DEV-PRD-1.1) |
| `design-to-screen-spec` | Viết **prompt** phân rã design đã có thành spec từng màn + file chạy được mỗi màn | File/folder design export | File prompt `.md` cho Claude Code |
| `audit-spec` | Soát read-only, chấm điểm, verdict | Artifact có header `PRD-1.0` / `FL-1.0` / `DS-1.0` + nguồn | Báo cáo audit |

## 2. Phase / cổng SpecFlow → skill

| Chặng / nấc (WORKFLOW.md §1, §8) | Artifact ATP | Skill bắt buộc | Skill hỗ trợ | Ghi chú |
|---|---|---|---|---|
| ① Chuẩn bị · L1 BRD | `Docs-BA/BRD-ai-travel-planner.md` | `gen-brd` (viết hoặc audit-only) | `ba-elicitation-review` | Không soát BRD bằng `audit-spec` |
| ① Chuẩn bị · L1 Feature List | `Docs-BA/feature-list.md` | — (đã ký; đổi qua CR) | `gen-prd-feature-list` Phase B chỉ để đối chiếu/delta | Không sinh lại từ đầu |
| ① Chuẩn bị · ADR-E | `ecosystem-adrs/` | — (không có skill Nexlab) | `research`, agent kiến trúc | |
| ① Chuẩn bị · L1 PRD cột mốc (PRD-GDn) | `afp-ecosystem/prd/PRD-GDn.md` | Mẫu `prd/PRD-GD-TEMPLATE.md` (chuẩn Nexlab — quyết định 24/10/2026) | `gen-dev-prd` sinh nháp nội dung rồi chuyển vào mẫu | Dùng checkpoint của skill trước khi ký |
| ① Chuẩn bị · L2 Design spec | `afp-design/**/pages/*.md` | — (spec do designer/UI agent) | `ba-ui-spec`, `figma:*` | |
| ① Chuẩn bị · L2 Design đã export → build | prompt phân rã màn | `design-to-screen-spec` | — | Chỉ khi đã có file design thật |
| 🚦 Cổng (3 điều kiện, WORKFLOW §5) | — | `audit-spec` nếu artifact mang schema PRD/FL/DS | — | Xem checklist `ALIGNMENT-PLAN.md` §4 |
| ② Triển khai · L3 làn A contract / làn B PRD hệ | `api-contracts/`, `docs/specs/` | `gen-dev-prd` cho PRD hệ (DEV-PRD-1.1) | `ba-sequence-spec` | Contract: theo `_conventions.md`, không dùng skill này |
| ② Triển khai · L4 TASK + test case | `TASK-NNN` | — (`/task-write`, `/task-review` của hệ) | — | |

## 3. Quy tắc bắt buộc

1. Soạn BRD hoặc audit BRD: gọi `gen-brd`. Soạn PRD hệ: gọi `gen-dev-prd` (DEV-PRD-1.1). Soạn PRD giai đoạn: điền mẫu `afp-ecosystem/prd/PRD-GD-TEMPLATE.md`, được dùng `gen-dev-prd` để nháp nội dung. Không viết tay bỏ qua skill khi cùng loại tài liệu có skill.
2. Skill soạn phải dừng ở **checkpoint** của chính nó và chờ người ký xác nhận; không tự bỏ qua.
3. **Nạp constants dự án trước khi chạy** (bảng §4). Không chế thuật ngữ; từ cấm trong `project_constants.md` không được xuất hiện.
4. Đầu ra **Markdown trong repo**, không Notion, không `.docx`. Skill có bước "Notion" (`gen-brd` `assets/notion_ops.md`, `gen-prd-feature-list` "trang con Notion") thì đổi sang file `.md` đúng chỗ của SpecFlow; `constants` đã khai `brd_output: Docs-BA/BRD-ai-travel-planner.md`.
5. Không đưa chi phí dự án vào tài liệu; không nhắc đồ án. Chi phí chuyến đi của du khách (FL-13) thì có.
6. Skill chỉ ghi vào thư mục được giao (`Docs-BA/`, `afp-ecosystem/`, `afp-design/`, `docs/`). Không ghi vào `api-contracts/` (governance zone) và không sửa phiếu task đã ship.
7. `audit-spec` là read-only: không sửa artifact bị chấm; lưu báo cáo thành file riêng, không ghi vào artifact. Thiếu nguồn hoặc lệch version chain thì dừng và hỏi.
8. Mọi mâu thuẫn do skill phát hiện đẩy lên người ký; skill không tự chọn bên thắng.

## 4. Skill nào phải nạp constants

| Skill | Nạp `atp-brd-constants` | Ghi chú |
|---|---|---|
| `gen-brd` | **Bắt buộc** | Engine đọc `project_constants.md` theo `constants_schema.md`. Thiếu thì chỉ chạy generic sau khi hỏi 1 câu |
| `gen-prd-feature-list` | **Bắt buộc** | Cần thêm file project config trong `project_configs/` (xem §6); config hiện có là của dự án khác |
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
| PRD giai đoạn (mẫu Nexlab) | Checklist "Kiểm trước khi merge" ở `afp-ecosystem/prd/README.md`, rồi đối trọng theo `ROLES-AND-AGENTS.md` §2 |
| PRD hệ (DEV-PRD-1.1) | Checkpoint + Definition of Done của `gen-dev-prd`, rồi đối trọng theo `ROLES-AND-AGENTS.md` §2 |
| Contract, TASK | Quy trình hiện có (`CASC-E`, `/task-review`) |

## 6. Lưu ý khi áp dụng

- Skill đã nạp là bản gốc, chưa chỉnh cho ATP. `gen-brd` trùng bản đã có sẵn trong `.claude/skills/` (giữ nguyên).
- `gen-prd-feature-list/project_configs/hbp-aifirst-hospital.md` là config của dự án khác, chỉ để tham khảo. Muốn chạy skill này cho ATP cần tạo `project_configs/atp.md` theo `_template.md` (việc riêng, chưa làm).
- `design-to-screen-spec` có module surface Flutter/web; nền tảng ATP do ADR-E quyết. Chỉ chạy khi stack đã `Accepted`, và không để prompt chọn framework thay ADR. Script `audit_bundle.py` do prompt sinh ra yêu cầu tạo, không nằm trong skill.
- `gen-dev-prd` và `gen-prd-feature-list` sinh schema khác nhau (DEV-PRD-1.1 và PRD-1.0). Chuẩn theo tầng (quyết định 24/10/2026): PRD giai đoạn dùng mẫu Nexlab `PRD-GD-TEMPLATE.md`; PRD hệ dùng DEV-PRD-1.1. Không dùng PRD-1.0 cho hai tầng này.
