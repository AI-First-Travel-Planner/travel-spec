# Vai trò, người đối trọng và agent AI — ATP

> Team 4 người + agent AI: 2 người app (Sang · Yến Nhi), 2 người backend (Thanh Bình · Bích Là). Một người giữ nhiều vai là bình thường; điều bắt buộc là **mỗi điểm quyết có người đối trọng**.
> v1.4 · 25/10/2026 · thay v1.3 (cùng ngày): người duyệt mọi PR ở 3 repo là Sang (DECISIONS 25/10). v1.3 thêm điểm quyết merge PR chạm module critical. v1.2 chia lại theo năng lực thật của từng người — chờ Sang xác nhận. Handle GitHub ở `CODEOWNERS`.

## 1. Phân vai

| # | Người · GitHub | Vai chính | Vai kiêm | Sở hữu thư mục |
|---|---|---|---|---|
| P1 | Sang · `@Sang-Dev-IT` | **PO · người ký** | BA · PM · Frontend (app) · UI/UX lớp nghiệp vụ · admin Play Console | `Docs-BA/` · `afp-ecosystem/` · `docs/` · `afp-app/` · `afp-design/` (đồng sở hữu) |
| P2 | Thanh Bình · `@bifnh-ngth` | **Backend TL** | Đồng sở hữu `afp-ecosystem/` · người quyết `api-contracts/` · CI/deploy backend | `afp-backend/` · `afp-ecosystem/` · `api-contracts/` (provider) |
| P3 | Yến Nhi · `@insnhy` | **Mobile TL** | Frontend (app) · UI/UX lớp hình ảnh · Play Console, keystore, CI build AAB | `afp-app/` · `afp-design/` · `api-contracts/` (consumer) |
| P4 | Bích Là · `@TranThiBichLa123` | **Backend dev** | AI · dữ liệu 6 điểm đến · bộ 20 chuyến · review phần contract AI · trang web xoá tài khoản + chính sách (F-GD1-09, 36 theo PRD-GD1) | `afp-backend/` |

**Chia màn hình app.** Yến Nhi giữ luồng lõi: form chuyến đi, chờ AI và kết quả phương án, lịch trình theo ngày, bản đồ/tuyến, sửa tay, chi phí. Sang nhận: đăng nhập/đăng ký, onboarding và sở thích, tài khoản/cài đặt, xoá tài khoản trong app, màn tĩnh (chính sách, giới thiệu). Sang dành **≤40% thời gian** cho code; trễ thì màn của Sang chuyển cho Yến Nhi qua `/task-write`, không đổi vai.

**Chia design.** Sang làm lớp nghiệp vụ: danh sách màn, đối chiếu FR, `ba-ui-spec`, prompt mockup. Yến Nhi dẫn lớp hình ảnh: design system, Figma, export vào repo, kiểm khả thi. Hai bên phản biện chéo.

**QA — không có người QA riêng.**

- Trong hệ: người viết tự test; testcase sinh bằng skill `bmad-agent-qa` từ TEST_PLAN; PR do Sang duyệt cùng agent `reviewer` của hệ.
- E2E xuyên hệ (app gọi backend thật): người backend chạy trên app, luân phiên Thanh Bình / Bích Là.
- Nghiệm thu cổng M1–M3: Sang quyết, dựa trên báo cáo e2e của người backend và kết quả bộ 20 chuyến.

## 2. Người đối trọng tại các điểm quyết

| Điểm quyết | Người quyết | Đối trọng (bắt buộc) |
|---|---|---|
| Ký BRD / PRD giai đoạn | Sang | Thanh Bình đọc phần backend · Yến Nhi đọc phần app · agent `Senior Project Manager` |
| Design spec lớp nghiệp vụ | Sang | Yến Nhi |
| Chọn stack, nhà cung cấp (ADR-E) | Sang + TL hệ bị chạm | TL hệ kia + agent `Backend Architect` / `AI Engineer` / `Mobile App Builder` |
| Đổi API contract | Thanh Bình | Yến Nhi (consumer) ACK ≤24h · Bích Là review phần contract AI |
| Duyệt `/task-review` | Sang | Verdict của skill `/task-review` (read-only); task do Sang viết ⇒ ⚖️ kiêm vai |
| Duyệt và merge PR (cả 3 repo) | Sang | Agent `reviewer` verdict APPROVE, bắt buộc. PR do Sang mở ⇒ ⚖️ kiêm vai + dán kết luận agent phản biện |
| Merge PR chạm module critical | Sang | Như dòng trên; Sang đọc toàn bộ diff, không lướt |
| Phiếu CR | Sang | TL hệ bị chạm |
| Nộp Google Play production | Yến Nhi | Sang duyệt checklist |
| Nghiệm thu cổng M1/M2/M3 | Sang | Báo cáo e2e của người backend + kết quả bộ 20 chuyến (Bích Là) |

**Module critical** (sai là lộ dữ liệu cá nhân, vi phạm chính sách Play hoặc ra phương án hỏng): đăng nhập + xoá tài khoản · khai báo Data safety · bộ kiểm ràng buộc + adapter AI (`PlannerModel`) · tính chi phí FL-13.

⚖️ Khi người quyết và người đối trọng là cùng một người: ghi `⚖️ kiêm vai` vào DECISIONS và gọi agent phản biện, dán kết luận vào PR hoặc phiếu.

## 3. Agent AI

Agent nằm ở `.claude/agents/` (gốc repo) và `afp-*/.claude/agents/reviewer.md` (theo hệ). Gọi bằng tên: *"Dùng Backend Architect …"*.

### 3.1 Bộ agent của từng người

| Người | Agent gọi chính | Agent phản biện | Skill / lệnh hay dùng |
|---|---|---|---|
| Sang | `Product Manager` · `Sprint Prioritizer` · `Meeting Notes Specialist` · `Feedback Synthesizer` (góp ý closed testing) · `UX Researcher` · `Mobile App Builder` (màn của Sang) | `Senior Project Manager` (BRD, PRD, CR của Sang) | `gen-brd` · `gen-dev-prd` · `audit-spec` · `ba-elicitation-review` · `ba-impact-analysis` · `ba-ui-spec` · `ba-mockup-prompt-gen` |
| Yến Nhi | `Mobile App Builder` · `UI Designer` · `Mobile Release Engineer` · `App Store Optimizer` | `reviewer` (afp-app) | `figma:*` · `ui-ux-pro-max` · `design-to-screen-spec` · `/task-write` · `/task-review` |
| Thanh Bình | `Backend Architect` · `Git Workflow Master` | `reviewer` (afp-backend) | `ba-sequence-spec` · `ba-integration-spec` · `research` · `/task-write` · `/task-review` |
| Bích Là | `AI Engineer` · `Data Engineer` · `Experiment Tracker` · `Frontend Developer` (trang web xoá tài khoản, chính sách) | `reviewer` (afp-backend) + Thanh Bình | `ba-erd-gen` · `tdd` · `/implement-task` |
| Người chạy e2e (luân phiên) | — | — | `bmad-agent-qa` (sinh testcase từ TEST_PLAN) |

Không gán cho ai, không gọi: `Rapid Prototyper` · `Project Shepherd` · `Studio Operations` · `Studio Producer` · `Jira Workflow Steward` · `Multi-Agent Systems Architect` · `DX Engineer` · `Trend Researcher` · `Behavioral Nudge Engine`.

### 3.2 Gọi ai ở bước nào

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
| Thi công | `Mobile App Builder` · `Backend Architect` · `AI Engineer` · `Frontend Developer` (trang web) | `/implement-task` · `tdd` | Code + test |
| Testcase, e2e | — | `bmad-agent-qa` · TEST_PLAN của hệ | Bảng testcase + báo cáo e2e |
| Review code | `reviewer` (theo hệ, read-only) | `code-review` | APPROVE / REQUEST CHANGES / BLOCK |
| Eval AI | `AI Engineer` · `Experiment Tracker` | rule `07-ai-project.md` | Kết quả EVAL-xx |
| Release Play, trang Play | `Mobile Release Engineer` · `App Store Optimizer` | `RELEASE-GOOGLE-PLAY.md` | AAB, Data safety, track, nội dung trang Play |
| Góp ý closed testing | `Feedback Synthesizer` | — | Nhóm góp ý → ứng viên CR |
| Biên bản họp | `Meeting Notes Specialist` | `meeting_summarizer` | Quyết định, việc, câu hỏi mở |
| Git, branch, PR | `Git Workflow Master` | `pr` | PR đúng quy ước |
| Retro, tiến độ | `Senior Project Manager` | `/sprint-close` | Retro từ ledger, không bịa số |

**Agent không quyết.** Agent soạn, phản biện, kiểm. Quyết định ghi tên người.

## 4. Mẫu yêu cầu ngắn cho agent

```text
Dùng <Agent>. Đọc <file 1>, <file 2>. Dự án ATP: app Android, 6 điểm đến, bắt buộc Google Play, không đưa chi phí.
Việc: <một câu>. Ràng buộc: chỉ ghi vào <thư mục>; không sửa <thư mục>. Trả về: <định dạng>.
```

Agent con khởi động với ngữ cảnh trống — luôn nêu file, mục tiêu, thư mục được ghi.
