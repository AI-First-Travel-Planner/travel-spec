# travel-spec — SpecFlow · AI Travel Planner

> Repo chứa toàn bộ hồ sơ spec của dự án AI Travel Planner: nguồn nghiệp vụ, "hiến pháp" ecosystem, 2 hệ thi công (backend, app) và design — **chung một cấu trúc**. Mỗi người làm phần của mình, mở Claude Code tại thư mục hệ, push branch, review qua PR.

Đây là sản phẩm thật, bắt buộc phát hành lên Google Play, gồm 6 điểm đến. Tài liệu không chứa chi phí dự án (báo giá, công tiền); chỉ có chi phí chuyến đi của du khách (FL-13).

## Cấu trúc

```
travel-spec/
├── Docs-BA/           L0 — BRD · Feature List · SOW · Master Plan. Chủ dự án ký.
├── afp-ecosystem/     "Hiến pháp" — PRD tổng + PRD giai đoạn · api-contracts · ADR-E · CR · progress xuyên hệ. SỬA QUA PR.
├── afp-backend/       Hệ máy chủ + AI + trang web  ─┐  chung cấu trúc: CLAUDE.md · .claude/{rules,skills,commands,agents,settings.json}
├── afp-app/           Hệ ứng dụng Android          ─┘  docs/specs/{PRD,architecture,TEST_PLAN,tasks/} · docs/progress/ · sprints/ · scripts/
├── afp-design/        Design spec + export theo màn (app, web)
├── docs/specflow/     ⭐ Quy trình — ĐỌC TRƯỚC
├── document/          Kho tri thức SpecFlow gốc (handbook, generator, harness guide)
└── .claude/           Agent + skill dùng chung ở gốc (BA, review, research)
```

## Bắt đầu

1. Đọc `docs/specflow/WORKFLOW.md` (30 phút) để nắm toàn cảnh, cổng và sprint.
2. Đọc `afp-ecosystem/ONBOARDING-GUIDE.md` — việc của vai mình trong S0.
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
- Cuối sprint, TL cập nhật dòng hệ mình trong `afp-ecosystem/progress/SYSTEM-STATUS.md`.
- Gặp spec thiếu hoặc mâu thuẫn: **dừng**, ghi `BLOCKERS.md` (hệ) hoặc `ESCALATION.md` (xuyên hệ), không đoán.

### Thứ tự nguồn khi mâu thuẫn

`afp-ecosystem/progress/DECISIONS.md` > `Docs-BA/` > PRD giai đoạn > contract > PRD hệ > TASK

## Lịch

| Giai đoạn | Thời gian | Cổng |
|---|---|---|
| GĐ1 | 23/10 → 12/11/2026 | M1 · 12/11 — closed testing 26/10 → 09/11 · xin production 09/11 |
| GĐ2 | 13/11 → 19/11/2026 | M2 · 19/11 — công khai Google Play trước mốc này |
| GĐ3 | 20/11 → 26/11/2026 | M3 · 26/11 |

## Trạng thái harness

`.claude/` của 2 hệ dựng từ bản fallback SpecFlow v1.7. Hook trong `scripts/` hiện là **stub** (cảnh báo, không chặn). Các rule `02`, `03`, `05` chờ ADR về stack — TL điền và audit theo `document/HARNESS-GUIDE.md` §3 trong S0.
