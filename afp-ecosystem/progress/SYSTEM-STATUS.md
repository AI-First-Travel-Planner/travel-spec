# SYSTEM-STATUS.md — afp-ecosystem · seed 23/10/2026

> Mỗi hệ cập nhật dòng của mình lúc đóng một nhóm việc bằng `/sprint-close` (bắt buộc). Chủ dự án đọc file này + `CASCADE-ALERTS.md` mỗi ngày.
> Một ô ≤ 120 ký tự — chi tiết để ở BLOCKERS/JOURNAL của hệ.

| Hệ | Giai đoạn · nhóm việc | Task xong / tổng | Cổng (3 điều kiện, WORKFLOW §5) | Blockers xuyên hệ | Mốc kế |
|---|---|---|---|---|---|
| afp-backend | GĐ1 · Nền | 0 / 0 | Luồng AI 1/3: spec ✓ · export ✗ · PRD-GD1 chưa merge | ADR-E02, E03, E04 · ESC-001, 002 | ADR chốt · audit harness |
| afp-app | GĐ1 · Nền | 0 / 0 | Luồng AI 1/3: spec ✓ · export ✗ · PRD-GD1 chưa merge | ADR-E01, E05 · tài khoản Play · ESC-002 | Audit harness · mở closed testing |
| afp-design | GĐ1 · Nền | — | Điều kiện 1 ✓ (27 màn app, 4 web) · điều kiện 2 ✗ (chưa export) | Giá trị token chờ brand | Export board + màn luồng AI |
| Google Play | — | — | — | ADR-E08 | Closed testing → xin production |
