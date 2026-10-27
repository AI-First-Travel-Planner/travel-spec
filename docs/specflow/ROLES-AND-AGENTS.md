# Vai trò, người đối trọng và agent AI — ATP

> Team 4 người + agent AI: 2 người app (Sang · Yến Nhi), 2 người backend (Thanh Bình · Bích Là), thêm Senior PM (P5, chờ điền tên) giữ vai PM. Một người giữ nhiều vai là bình thường; điều bắt buộc là **mỗi điểm quyết có người đối trọng**.
> v1.5 · 27/10/2026 · thay v1.4: thêm Senior PM (P5) giữ vai PM, làm đối trọng độc lập của Sang ở ký BRD/PRD giai đoạn, phiếu CR, `/task-review` task do Sang viết (DECISIONS 27/10). v1.4 (25/10): người duyệt mọi PR ở 3 repo là Sang. v1.3 thêm điểm quyết merge PR chạm module critical. v1.2 chia lại theo năng lực thật của từng người (Sang xác nhận 26/10). Handle GitHub ở `CODEOWNERS`.

## 1. Phân vai

| # | Người · GitHub | Vai chính | Vai kiêm | Sở hữu thư mục |
|---|---|---|---|---|
| P1 | Sang · `@Sang-Dev-IT` | **PO · người ký** | BA · Frontend (app) · UI/UX lớp nghiệp vụ · admin Play Console · PM (giao P5 khi P5 có tên) | `Docs-BA/` · `afp-ecosystem/` · `docs/` · `afp-app/` · `afp-design/` (đồng sở hữu) |
| P2 | Thanh Bình · `@bifnh-ngth` | **Backend TL** | Đồng sở hữu `afp-ecosystem/` · người quyết `api-contracts/` · CI/deploy backend | `afp-backend/` · `afp-ecosystem/` · `api-contracts/` (provider) |
| P3 | Yến Nhi · `@insnhy` | **Mobile TL** | Frontend (app) · UI/UX lớp hình ảnh · Play Console, keystore, CI build AAB | `afp-app/` · `afp-design/` · `api-contracts/` (consumer) |
| P4 | Bích Là · `@TranThiBichLa123` | **Backend dev** | AI · dữ liệu 6 điểm đến · bộ 20 chuyến · review phần contract AI · trang web xoá tài khoản + chính sách (F-GD1-09, 36 theo PRD-GD1) | `afp-backend/` |

**Chia màn hình app.** Yến Nhi giữ luồng lõi: form chuyến đi, chờ AI và kết quả phương án, lịch trình theo ngày, bản đồ/tuyến, sửa tay, chi phí. Sang nhận: đăng nhập/đăng ký, onboarding và sở thích, tài khoản/cài đặt, xoá tài khoản trong app, màn tĩnh (chính sách, giới thiệu). Sang dành **≤40% thời gian** cho code; trễ thì màn của Sang chuyển cho Yến Nhi qua `/task-write`, không đổi vai.

**Chia design.** Sang làm lớp nghiệp vụ: danh sách màn, đối chiếu FR, `ba-ui-spec`, prompt mockup. Yến Nhi dẫn lớp hình ảnh: design system, Figma, export vào repo, kiểm khả thi. Hai bên phản biện chéo.

**QA — không có người QA riêng.**

- Trong hệ: người viết tự test; testcase sinh bằng skill `bmad-agent-qa` từ TEST_PLAN; PR do Sang duyệt cùng agent `reviewer` của hệ.
- E2E xuyên hệ (app gọi backend thật): người backend chạy trên app, luân phiên Thanh Bình / Bích Là.
- Nghiệm thu cổng M1–M3: Sang quyết, dựa trên báo cáo e2e của người backend và kết quả bộ 20 chuyến.

**Vai PM (P5).** Vai PM ở `WORKFLOW.md` §12 thuộc P5; Sang thôi kiêm PM từ khi P5 có tên. P5 không phải người thi công: không viết TASK, không merge PR, không nghiệm thu thay Sang.

| Việc | P5 | Sang |
|---|---|---|
| Cổng (WORKFLOW §5) | Tự kiểm 3 điều kiện cho từng nhóm feature theo checklist `ALIGNMENT-PLAN.md` §4, ghi MỞ / CHƯA MỞ (kèm điều kiện còn thiếu) vào cột "Cổng" của `SYSTEM-STATUS.md`; không chờ Sang duyệt | Đảo được bằng quyết định chốt tại chỗ, ghi DECISIONS (`00-authority.md`) |
| Phiếu CR | Nhận yêu cầu, lập `cr/CR-NNN-<slug>.md`, chạy `ba-impact-analysis`, trình phương án A/B/C, nói thẳng tension timeline; lập độc lập với người đề xuất, kể cả khi đó là Sang | Quyết phương án; kết cục ghi DECISIONS |
| Sổ trạng thái | Giữ `SYSTEM-STATUS.md` (cột Cổng, ba số đo nhịp khi đóng nhóm việc) và `ESCALATION.md` (mở mục khi hạn WORKFLOW §16 không đạt). TL hệ vẫn tự cập nhật dòng hệ mình qua `/sprint-close` | — |
| Nhịp | Giữ nhịp họp 30–60'; đầu ngày đọc `SYSTEM-STATUS` · `CASCADE-ALERTS` · `ESCALATION` · BLOCKERS hai hệ; theo dõi hạn tính ngược từ M1 | — |
| Ký, merge, nghiệm thu | Phản biện BRD/PRD giai đoạn trước khi Sang ký | Ký BRD/PRD giai đoạn · duyệt và merge mọi PR ở 3 repo · nghiệm thu M1–M3 |

## 2. Người đối trọng tại các điểm quyết

| Điểm quyết | Người quyết | Đối trọng (bắt buộc) |
|---|---|---|
| Ký BRD / PRD giai đoạn | Sang | **P5 phản biện độc lập, bắt buộc** · Thanh Bình đọc phần backend · Yến Nhi đọc phần app · agent `Senior Project Manager` hỗ trợ P5 soạn phản biện |
| Design spec lớp nghiệp vụ | Sang | Yến Nhi |
| Chọn stack, nhà cung cấp (ADR-E) | Sang + TL hệ bị chạm | TL hệ kia + agent `Backend Architect` / `AI Engineer` / `Mobile App Builder` |
| Đổi API contract | Thanh Bình | Yến Nhi (consumer) ACK ≤24h · Bích Là review phần contract AI |
| Duyệt `/task-review` | Sang | Verdict của skill `/task-review` (read-only); task do Sang viết ⇒ P5 đọc phiếu và verdict, ghi xác nhận hoặc phản đối vào PR của phiếu |
| Duyệt và merge PR (cả 3 repo) | Sang | Agent `reviewer` verdict APPROVE, bắt buộc. PR do Sang mở ⇒ ⚖️ kiêm vai + dán kết luận agent phản biện |
| Merge PR chạm module critical | Sang | Như dòng trên; Sang đọc toàn bộ diff, không lướt |
| Phiếu CR | Sang | TL hệ bị chạm · P5 lập phiếu và thẩm định tác động, kể cả CR do Sang đề xuất |
| Kết luận cổng nhóm feature (WORKFLOW §5) | P5 | Thanh Bình (điều kiện kỹ thuật: ADR-E `Accepted`, contract có version) |
| Nộp Google Play production | Yến Nhi | Sang duyệt checklist |
| Nghiệm thu cổng M1/M2/M3 | Sang | Báo cáo e2e của người backend + kết quả bộ 20 chuyến (Bích Là) |

**Module critical** (sai là lộ dữ liệu cá nhân, vi phạm chính sách Play hoặc ra phương án hỏng): đăng nhập + xoá tài khoản · khai báo Data safety · bộ kiểm ràng buộc + adapter AI (`PlannerModel`) · tính chi phí FL-13.

⚖️ Khi người quyết và người đối trọng là cùng một người: ghi `⚖️ kiêm vai` vào DECISIONS và gọi agent phản biện, dán kết luận vào PR hoặc phiếu.

**Khi P5 chưa có tên:** Sang kiêm PM như v1.4 — ký BRD/PRD giai đoạn, `/task-review` task của Sang và phiếu CR dùng agent `Senior Project Manager` phản biện và ghi `⚖️ kiêm vai`; Sang kết luận cổng, Thanh Bình đối trọng. Từ khi P5 có tên, ba điểm có P5 làm đối trọng không cần ghi `⚖️ kiêm vai`; các điểm khác (vd PR do Sang mở) vẫn ghi.

## 3. Agent AI

Agent nằm ở `.claude/agents/` (gốc repo) và `afp-*/.claude/agents/reviewer.md` (theo hệ). Gọi bằng tên: *"Dùng Backend Architect …"*.

### 3.1 Bộ agent của từng người

| Người | Agent gọi chính | Agent phản biện | Skill / lệnh hay dùng |
|---|---|---|---|
| Sang | `Product Manager` · `Sprint Prioritizer` · `Meeting Notes Specialist` · `Feedback Synthesizer` (góp ý closed testing) · `UX Researcher` · `Mobile App Builder` (màn của Sang) | P5 · agent `Senior Project Manager` (BRD, PRD, CR của Sang) | `gen-brd` · `gen-dev-prd` · `audit-spec` · `ba-elicitation-review` · `ba-impact-analysis` · `ba-ui-spec` · `ba-mockup-prompt-gen` |
| Yến Nhi | `Mobile App Builder` · `UI Designer` · `Mobile Release Engineer` · `App Store Optimizer` | `reviewer` (afp-app) | `figma:*` · `ui-ux-pro-max` · `design-to-screen-spec` · `/task-write` · `/task-review` |
| Thanh Bình | `Backend Architect` · `Git Workflow Master` | `reviewer` (afp-backend) | `ba-sequence-spec` · `ba-integration-spec` · `research` · `/task-write` · `/task-review` |
| Bích Là | `AI Engineer` · `Data Engineer` · `Experiment Tracker` · `Frontend Developer` (trang web xoá tài khoản, chính sách) | `reviewer` (afp-backend) + Thanh Bình | `ba-erd-gen` · `tdd` · `/implement-task` |
| Senior PM (P5) | `Senior Project Manager` · `Sprint Prioritizer` · `Product Manager` · `Meeting Notes Specialist` | — (P5 là người phản biện của Sang) | `ba-impact-analysis` · `audit-spec` · `gen-brd` (audit) · `ba-elicitation-review` · `meeting_summarizer` · `/sprint-close` |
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
