# Vai trò, người đối trọng và agent AI — ATP

> Team 4 người + agent AI. Một người giữ nhiều vai là bình thường; điều bắt buộc là **mỗi điểm quyết có người đối trọng**.
> v1.1 · 23/10/2026 · Tên theo `CODEOWNERS` (chủ dự án điền 23/10). Vai kiêm của P4 là đề xuất — chủ dự án xác nhận.

## 1. Phân vai đề xuất

| # | Người | Vai chính | Vai kiêm | Sở hữu thư mục |
|---|---|---|---|---|
| P1 | Sang (chủ dự án) | **PO · người ký** | BA/PM | `Docs-BA/` · `afp-ecosystem/` · `docs/` |
| P2 | Bình | **Backend TL** | Ecosystem TL (đồng sở hữu `afp-ecosystem/`) · trang web xoá tài khoản | `afp-backend/` · `afp-ecosystem/` |
| P3 | Nhi | **Mobile TL** | Release Google Play · design app | `afp-app/` · `afp-design/` · `api-contracts/` (consumer) |
| P4 | Bichla | **Backend dev** | AI và dữ liệu 6 điểm đến · bộ 20 chuyến · QA (đề xuất) | `afp-backend/` · `api-contracts/` |

## 2. Người đối trọng tại các điểm quyết

| Điểm quyết | Người quyết | Đối trọng (bắt buộc) |
|---|---|---|
| Ký BRD / PRD giai đoạn | P1 | P2 hoặc P3 đọc phản biện + agent `Senior Project Manager` |
| Chọn stack, nhà cung cấp (ADR-E) | P1 + P2 | P3 + agent `Backend Architect` / `AI Engineer` |
| Đổi API contract | P2 | P3 (consumer) ACK ≤24h |
| Duyệt `/task-review` | TL hệ | Không phải người viết task — dùng agent `reviewer` hoặc TL hệ kia |
| Merge PR code | TL hệ | agent `reviewer` verdict APPROVE + P4 test |
| Phiếu CR | P1 | TL hệ bị chạm |
| Nộp Google Play production | P3 | P1 duyệt checklist |
| Nghiệm thu cổng M1/M2/M3 | P1 | P4 kết quả bộ kiểm thử |

⚖️ Khi người quyết và người đối trọng là cùng một người: ghi `⚖️ kiêm vai` vào DECISIONS và gọi agent phản biện, dán kết luận vào PR hoặc phiếu.

## 3. Agent AI — gọi ai ở bước nào

Agent nằm ở `.claude/agents/` (gốc repo) và `afp-*/.claude/agents/reviewer.md` (theo hệ). Gọi bằng tên: *"Dùng Backend Architect …"*.

| Bước | Agent | Skill / lệnh đi kèm | Đầu ra |
|---|---|---|---|
| Phản biện BRD, Feature List | `Senior Project Manager` · `Product Manager` | `ba-elicitation-review` · `gen-brd` (audit) | Danh sách vênh + câu hỏi |
| Ưu tiên, cắt phạm vi khi trễ | `Sprint Prioritizer` | `ba-impact-analysis` | Phương án A/B/C cho CR |
| PRD giai đoạn | `Product Manager` | Mẫu `prd/PRD-GD-TEMPLATE.md` · `gen-dev-prd` (nháp nội dung) | `PRD-GDn.md` |
| ADR stack, nhà cung cấp | `Backend Architect` · `AI Engineer` · `Mobile App Builder` | `research` · `bmad-technical-research` | ADR-E `Proposed` có ≥2 phương án |
| Dữ liệu 6 điểm đến | `Data Engineer` | `ba-erd-gen` | Pipeline + báo cáo độ phủ dữ liệu |
| Design spec, màn hình | `UI Designer` · `UX Researcher` | `ba-ui-spec` · `ui-ux-pro-max` · `ba-mockup-prompt-gen` · `figma:*` | `afp-design/app/pages/*.md` + export |
| API contract, sequence | `Backend Architect` | `ba-sequence-spec` · `ba-integration-spec` | `api-contracts/*.md` |
| Viết / duyệt task | — (TL hệ) | `/task-write` · `/task-review` | TASK PASS |
| Thi công | `Mobile App Builder` · `Backend Architect` · `AI Engineer` | `/implement-task` · `tdd` | Code + test |
| Review code | `reviewer` (theo hệ, read-only) | `code-review` | APPROVE / REQUEST CHANGES / BLOCK |
| Eval AI | `AI Engineer` · `Experiment Tracker` | rule `07-ai-project.md` | Kết quả EVAL-xx |
| Release Play | `Mobile Release Engineer` | `RELEASE-GOOGLE-PLAY.md` | AAB, Data safety, track |
| Git, branch, PR | `Git Workflow Master` | `pr` | PR đúng quy ước |
| Retro, tiến độ | `Senior Project Manager` | `/sprint-close` | Retro từ ledger, không bịa số |

**Agent không quyết.** Agent soạn, phản biện, kiểm. Quyết định ghi tên người.

## 4. Mẫu yêu cầu ngắn cho agent

```text
Dùng <Agent>. Đọc <file 1>, <file 2>. Dự án ATP: app Android, 6 điểm đến, bắt buộc Google Play, không đưa chi phí.
Việc: <một câu>. Ràng buộc: chỉ ghi vào <thư mục>; không sửa <thư mục>. Trả về: <định dạng>.
```

Agent con khởi động với ngữ cảnh trống — luôn nêu file, mục tiêu, thư mục được ghi.
