# harness-audit-backend — travel-backend · 25/10/2026

> Nộp theo `docs/HARNESS-GUIDE.md` §3,§6. Chạy **trong repo code `travel-backend`** sau khi chép bộ khung từ `afp-backend` (ESC-002). Các mục ⬜ cần người thử tay. Người nộp chính thức: Thanh Bình.

## Kết quả

| Layer | Mục | Kết quả |
|---|---|---|
| Identity | `CLAUDE.md` < 30 dòng | ✅ 28 dòng |
| Identity | Ecosystem context đúng contract provide/consume | ✅ chép nguyên từ `afp-backend`, đường dẫn đổi sang `specs/…` |
| Capability | `skills/INDEX.md`, `commands/INDEX.md` có và khớp skill thực | ⚠️ thực có 16 skill / 15 lệnh (thêm `grill-me`, `grill-with-docs`, `grilling`, `domain-modeling`); HARNESS-GUIDE vẫn ghi 10. INDEX có nhắc nhóm grill — cần TL xác nhận có overlap hay không |
| Capability | Mỗi SKILL.md có Protocol + Gates | ⚠️ 4 skill grill/domain-modeling không có mục Protocol/Gates (là skill hội thoại, không phải skill thi công) |
| Constraint | `settings.json` hooks dạng ARRAY | ✅ |
| Constraint | Hook script tồn tại và chạy được | ✅ cả 2 exit 0. Cả hai vẫn là **stub** (cảnh báo, không chặn) |
| Constraint | Deny list khớp thực tế | ⬜ TL xem lại (chưa deny `Edit(specs/**)` — spec chỉ đọc; đề xuất raise) |
| Constraint | Thử vi phạm 1 hard rule có chủ đích | ⬜ chưa thử |
| Memory | BLOCKERS/JOURNAL seed; SessionStart cat được BLOCKERS | ✅ `docs/progress/` đã chép |
| Coordination | Sửa file contract → cascade-check cảnh báo | ⬜ chưa thử; **`specs/` chưa gắn** nên chưa có contract để sửa |
| Validation | Gọi `reviewer` trên 1 commit thử | ⬜ chưa thử (repo chưa có commit thi công) |
| Recovery | fix-bug có Type A/B/C · rule 07-ai-project ✅ | ✅ chép nguyên từ `afp-backend` |

## Điều chỉnh đã làm khi chép (đụng phần 🔒 theo lệnh ESC-002 / ALIGNMENT-PLAN P1.2)
- Đổi đường dẫn: `docs/specs/` → `specs/afp-backend/docs/specs/`; `../afp-ecosystem|afp-design|Docs-BA|docs/` → `specs/…`.
- `scripts/hook-guard-spec-edit.sh`: cảnh báo mọi sửa trong `specs/` (spec chỉ đọc ở repo code).
- Thêm mục "Nối với spec" vào `CLAUDE.md`.
- Chép agent thi công vào `.claude/agents/` kèm dòng nguồn.

## Còn mở
1. ⏳ Chưa gắn submodule `specs/` — `travel-spec` còn nhiều thay đổi chưa commit/push; gắn sau khi push, ghim commit.
2. Rule `02-tech-stack` còn `<điền>` — chờ ADR `Accepted`.
3. Các thư mục `sprints/`, ``evals/`, `prompts/`` nhắc trong rule chưa tạo ở repo code.
4. Máy chạy audit chưa có Java nên chưa build được `./gradlew`.
