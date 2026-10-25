# ONBOARDING GUIDE — SpecFlow AI Travel Planner

> Đọc ngày đầu. 60 phút đọc + 30 phút dựng môi trường.

## 1. Đọc theo thứ tự (đừng đảo)

1. `docs/specflow/WORKFLOW.md` — toàn cảnh, cổng, giai đoạn (15')
2. `Docs-BA/feature-list.md` §2–§5 + `Docs-BA/master-plan.md` §4–§5 — phạm vi và lịch (15')
3. `afp-ecosystem/prd/ECOSYSTEM-PRD.md` §2 — hệ nào làm phần nào (5')
4. `afp-ecosystem/api-contracts/_conventions.md` — envelope, kiểu dữ liệu (5')
5. Thư mục hệ của mình: `CLAUDE.md` → `docs/specs/PRD.md` → `docs/progress/BLOCKERS.md` (10')
6. `docs/specflow/TRACEABILITY.md` §4 — branch, commit, PR (5')
7. TL: `docs/HARNESS-GUIDE.md` — audit `.claude/` của hệ (20')

## 2. Việc của từng vai trong GĐ1 (khởi động)

| Vai | Việc | Đầu ra | Xong khi |
|---|---|---|---|
| **P1 Chủ dự án** | Chốt ADR-E03, E04, E08 cùng TL; điền tên vào `CODEOWNERS`; duyệt PRD-GD1 | ADR `Accepted` · PRD-GD1 merge | Trước khi mở closed testing |
| **P1 (BA/PM)** | Sinh PRD-GD1 bằng `gen-dev-prd`, phản biện bằng agent | `afp-ecosystem/prd/PRD-GD1.md` | Trước khi mở closed testing |
| **P2 Backend TL** | ADR-E02, E06, E07; audit harness backend; điền rule 02/03/05 | Harness audit PASS | Trước khi mở closed testing |
| **P3 Mobile TL** | ADR-E01, E05; tài khoản Play; mời ≥12 người thử; audit harness app | Sẵn sàng mở closed testing | Trước khi mở closed testing |
| **P4 Dev + QA** | Dữ liệu mẫu 1 điểm đến; khung bộ 20 chuyến (FL-33) | `afp-backend/evals/` seed | Trong GĐ1 |

## 3. Làm việc với Claude Code

```bash
cd afp-backend && claude      # hoặc: cd afp-app && claude — KHÔNG mở phiên thi công ở gốc
/task-write TASK-001          # viết hoặc nâng cấp phiếu
/task-review TASK-001         # phải PASS
/implement-task TASK-001      # test đỏ trước, rồi code
/finish-task TASK-001
```

- Ở **gốc repo** chỉ làm việc hồ sơ: BRD, PRD, contract, ADR, CR, design spec, review.
- Gặp spec thiếu hoặc mâu thuẫn: **dừng**, ghi `BLOCKERS.md` (hệ) hoặc `ESCALATION.md` (xuyên hệ). Không đoán.
- Chủ dự án chốt tại chỗ ⇒ agent ghi vết theo `00-authority.md` rồi làm tiếp.

## 4. Nhịp

| Khi nào | Việc | Ai |
|---|---|---|
| Đầu ngày | Đọc `SYSTEM-STATUS.md` + `CASCADE-ALERTS.md` + BLOCKERS hệ mình | Mọi người |
| Đổi contract | PR + `CASC-E`; hệ kia ACK ≤24h | Backend TL |
| Khi đóng một nhóm việc hoặc trước cổng | `/sprint-close` → cập nhật `SYSTEM-STATUS.md` | TL hệ |
| Trước cổng M1/M2/M3 | UAT theo AC BRD 16b + bộ 20 chuyến | P1 + P4 |

## 5. FAQ

- **Feature chưa có design có được code không?** Phần máy chủ không UI thì được (cổng feature không UI). Phần màn hình thì chưa.
- **Contract chưa xong, App làm gì?** Contract đã pin ⇒ chạy mock. Chưa pin ⇒ làm task nền hoặc task khác.
- **Muốn thêm thư viện?** Rule 01 #5: dừng, đề xuất, TL duyệt, cập nhật `02-tech-stack.md`. Chủ dự án gật ⇒ được, theo `00-authority.md` §C.
- **Phiếu task đã ship mà sai?** Phiếu mới + banner con trỏ. Xem `NEW-FEATURE-WORKFLOW.md` §2.1.
