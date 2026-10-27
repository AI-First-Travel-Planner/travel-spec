# docs/specflow — mục lục quy trình ATP

> Quy trình làm việc của riêng ATP (AI Travel Planner), từ nguồn nghiệp vụ đến Google Play. Mọi đường dẫn, mã định danh và ví dụ lấy từ chính repo `travel-spec`.
> Mâu thuẫn giữa các file: dòng mới nhất trong `afp-ecosystem/progress/DECISIONS.md` thắng, rồi tới `WORKFLOW.md`. Đổi quy trình = một dòng DECISIONS + PR `(ecosystem)`, không cần phiếu CR.

> **Nguyên tắc gốc:** *«Hồ sơ đổi trước — mã đổi sau — và mọi thứ để lại vết.»* · **Câu duy nhất cần nhớ:** *«Thảo luận thì tự do — thực thi thì qua lệnh.»*

## Mục lục

| File | Phiên bản | Đọc khi | Ai |
|---|---|---|---|
| [`WORKFLOW.md`](./WORKFLOW.md) | v3.0 | Đầu tiên — luồng end-to-end, cổng 3 điều kiện, Done Feature, thang L1–L4, giai đoạn | Mọi người |
| [`NEW-FEATURE-WORKFLOW.md`](./NEW-FEATURE-WORKFLOW.md) | v2.0 | Có yêu cầu mới / spec sai / sự cố — Lối A/B/C, luật đóng băng §2.1 | PM · BA · TL · Dev · QA |
| [`TRACEABILITY.md`](./TRACEABILITY.md) | v1.1 | Cấp mã, branch, commit, PR, phiên bản tài liệu | Mọi người |
| [`ROLES-AND-AGENTS.md`](./ROLES-AND-AGENTS.md) | v1.5 | Ai quyết, ai đối trọng, gọi agent nào ở bước nào | Mọi người |
| [`SKILLS.md`](./SKILLS.md) | v2.0 | Skill nào dùng cho artifact nào; skill nào phải nạp constants | BA/PM |
| [`ALIGNMENT-PLAN.md`](./ALIGNMENT-PLAN.md) | v2.0 | Kế hoạch dựng nền và mở cổng, checklist cổng M1 | PM · TL |
| [`../HARNESS-GUIDE.md`](../HARNESS-GUIDE.md) | v2.0 | TL audit `.claude/` của hệ trước khi để Claude Code chạy | TL |

## Đọc theo vai

- **Ngày đầu, ai cũng đọc:** `WORKFLOW.md` §1–§9 và §15 (30 phút), rồi `afp-ecosystem/ONBOARDING-GUIDE.md`.
- **Dev:** thêm `TRACEABILITY.md` §4 (branch, commit, PR) và `NEW-FEATURE-WORKFLOW.md` §2, §2.1.
- **TL hệ:** thêm `../HARNESS-GUIDE.md` §3 (audit) và `WORKFLOW.md` §7 (vòng đời TASK).
- **BA/PM:** thêm `NEW-FEATURE-WORKFLOW.md` §1, `SKILLS.md`, `ALIGNMENT-PLAN.md` §4 (checklist cổng).

## Sổ ghi vết khi quy trình chạy

| Sổ | Ở đâu | Ghi gì |
|---|---|---|
| `DECISIONS.md` | `afp-ecosystem/progress/` | Quyết định xuyên hệ, kể cả đổi quy trình |
| `CASCADE-ALERTS.md` | `afp-ecosystem/progress/` | Mỗi lần đổi contract, design tokens, PRD giai đoạn (`CASC-E-NNN`) |
| `ESCALATION.md` · `SYSTEM-STATUS.md` | `afp-ecosystem/progress/` | Việc cần người quyết xuyên hệ · trạng thái cổng từng hệ |
| `BLOCKERS.md` · `journal/` · `bugs/` · `DEPLOYS.md` | `afp-{backend,app}/docs/progress/` | Sổ của từng hệ |
