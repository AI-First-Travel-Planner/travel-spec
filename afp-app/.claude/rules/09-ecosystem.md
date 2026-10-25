# Ecosystem Rules — afp-app

- Hệ này thuộc `../afp-ecosystem/` — toàn cảnh `prd/ECOSYSTEM-PRD.md`; feature giai đoạn ở `prd/PRD-GDn.md`.
- **CONSUMER** contract trong `../afp-ecosystem/api-contracts/`. Provider: `afp-backend`.
- Trước task đụng API: đọc contract + `registry.md`. Field cần mà contract chưa có ⇒ **không tự thêm**, ghi `ESCALATION.md` + mục 11 của task.
- Contract đã pin ⇒ code bằng mock, không chờ Backend (`Dependencies: … (contract)` + `Parallel: yes`).
- ACK `CASC-E` trong `CASCADE-ALERTS.md` ≤24h; breaking ⇒ ACK trước khi Backend merge.
- Không gọi thẳng dịch vụ ngoài trừ ngoại lệ đã ghi ở ADR-E05 (bản đồ hiển thị), ADR-E06 (đăng nhập Google).
- Không import code từ `afp-backend`.
- Khi đóng nhóm việc (`/sprint-close`): cập nhật dòng `afp-app` trong `../afp-ecosystem/progress/SYSTEM-STATUS.md`.
