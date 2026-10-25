# travel-spec — SpecFlow · AI Travel Planner

> Repo chứa toàn bộ hồ sơ spec của dự án AI Travel Planner: nguồn nghiệp vụ, "hiến pháp" ecosystem, 2 hệ thi công (backend, app) và design — **chung một cấu trúc**. Mỗi người làm phần của mình, mở Claude Code tại thư mục hệ, push branch, review qua PR.

Đây là sản phẩm thật, bắt buộc phát hành lên Google Play, gồm 6 điểm đến. Tài liệu không chứa chi phí dự án (báo giá, công tiền); chỉ có chi phí chuyến đi của du khách (FL-13).

## Cấu trúc

```
travel-spec/
├── Docs-BA/           Nguồn nghiệp vụ tầng ecosystem — BRD · Feature List · SOW · Master Plan. Chủ dự án ký.
├── afp-ecosystem/     "Hiến pháp" — PRD tổng + PRD giai đoạn · api-contracts · ADR-E · CR · progress xuyên hệ. SỬA QUA PR.
├── afp-backend/       Hệ máy chủ + AI + trang web  ─┐  chung cấu trúc: CLAUDE.md · .claude/{rules,skills,commands,agents,settings.json}
├── afp-app/           Hệ ứng dụng Android          ─┘  docs/specs/{PRD,architecture,TEST_PLAN,tasks/} · docs/progress/ · sprints/ · scripts/
├── afp-design/        Design spec + export theo màn (app, web) — `exports/{board,screens}/`
├── docs/
│   ├── specflow/      ⭐ Quy trình ATP — ĐỌC TRƯỚC (`README.md` là mục lục)
│   └── HARNESS-GUIDE.md  Checklist audit `.claude/` của hệ
└── .claude/           Agent + skill dùng chung ở gốc (BA, review, research)

../nexlab-reference/   NGOÀI repo, chỉ để tham khảo — chuẩn SpecFlow Nexlab gốc · Generator · gói scaffold · tài liệu dự án khác
```

## Bắt đầu

1. Đọc `docs/specflow/WORKFLOW.md` (30 phút) — bản áp cho ATP của chuẩn `../nexlab-reference/specflow-nexlab-quy-trinh.md`: luồng, cổng 3 điều kiện, thang L1–L4, giai đoạn.
2. Đọc `afp-ecosystem/ONBOARDING-GUIDE.md` — việc của vai mình trong GĐ1.
3. Mở Claude Code **tại thư mục hệ**, không mở ở gốc:
   ```bash
   cd afp-backend && claude      # hoặc: cd afp-app && claude
   /task-write TASK-001
   ```
4. Push branch `{hệ}/{loại}/{mô tả}` → mở PR tiêu đề `(hệ) …` → TL review → merge.

Ở **gốc repo** chỉ làm việc hồ sơ: BRD, PRD, contract, ADR, CR, design spec, review và phản biện bằng agent trong `.claude/agents/`. Thi công code chỉ làm ở thư mục hệ.

## Quy tắc

- **Không push thẳng `main`.** Mọi thay đổi đi qua PR; tiêu đề bắt đầu bằng `(backend)`, `(app)`, `(ecosystem)`, `(design)` hoặc `(ba)`.
- **Chỉ đụng thư mục mình sở hữu** (xem `CODEOWNERS`). Sửa thư mục hệ khác ⇒ PR riêng, TL hệ đó duyệt.
- **`afp-ecosystem/api-contracts/` là governance zone**: đổi contract ⇒ bump version + changelog + `CASC-E`; hệ bị ảnh hưởng ACK trong 24 giờ, thay đổi breaking thì ACK trước khi merge.
- **Phiếu task đã ship thì đóng băng**: muốn đổi, tạo phiếu mới kèm banner con trỏ (`docs/specflow/NEW-FEATURE-WORKFLOW.md` §2.1).
- Commit theo 9 tiền tố (`docs/specflow/TRACEABILITY.md` §4). Spec đổi = commit `spec(...)` riêng, không trộn với code.
- Khi đóng một nhóm việc hoặc trước mỗi cột mốc, TL cập nhật dòng hệ mình trong `afp-ecosystem/progress/SYSTEM-STATUS.md`.
- Gặp spec thiếu hoặc mâu thuẫn: **dừng**, ghi `BLOCKERS.md` (hệ) hoặc `ESCALATION.md` (xuyên hệ), không đoán.

### Thứ tự nguồn khi mâu thuẫn

`afp-ecosystem/progress/DECISIONS.md` > `Docs-BA/` > PRD giai đoạn > contract > PRD hệ > TASK

## Giai đoạn và cột mốc

Dự án chia theo giai đoạn; mỗi giai đoạn kết thúc ở một cột mốc (cổng). Không chia lịch chi tiết theo ngày hay sprint.

| Giai đoạn | Công việc chính | Cột mốc |
|---|---|---|
| GĐ1 | Nền (ADR, PRD-GĐ1, scaffold 2 hệ, khung đăng nhập + tạo chuyến đi) → luồng AI đầu–cuối → mọi Must → hoàn thiện (6 điểm đến, bộ 20 chuyến, đo hiệu năng) → closed testing và xin production → UAT | M1 |
| GĐ2 | 6 feature GĐ2 | M2 — công khai Google Play trước mốc này |
| GĐ3 | 5 feature GĐ3 | M3 |

## Trạng thái harness

`.claude/` của 2 hệ dựng từ bản fallback SpecFlow v1.7. Hook trong `scripts/` hiện là **stub** (cảnh báo, không chặn). Các rule `02`, `03`, `05` chờ ADR về stack — TL điền và audit theo `docs/HARNESS-GUIDE.md` §3 trong GĐ1.
