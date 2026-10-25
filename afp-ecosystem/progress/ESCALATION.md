# ESCALATION.md — afp-ecosystem · seed 23/10/2026

> Việc cần NGƯỜI quyết, xuyên hệ — khác BLOCKERS của từng hệ. Quá 24h chưa có chủ ⇒ báo chủ dự án.
> Deadlock giữa App và Backend ⇒ báo ngay. Một dòng ≤ 300 ký tự. Cấp mã sau `git grep ESC-` trên mọi ref.

| ID | Ngày | Vấn đề | Hệ | Chủ | Hạn | Trạng thái |
|---|---|---|---|---|---|---|
| ESC-001 | 25/10 | Mã `travel-backend` đi trước hồ sơ: đã có Spring Boot 3.5 + Spring AI Gemini + pgvector + WebSocket + FCM, trong khi ADR-E02 (`Proposed`) ghi NestJS/Drizzle, ADR-E03 chưa chọn nhà cung cấp AI, WebSocket/FCM thuộc FL-21/FL-29 (GĐ2). Cần chốt E02/E03 rồi mới thêm mã | backend | Bình + Sang | Trước khi dựng scaffold | Đã chốt 25/10 (DECISIONS): giữ Spring Boot, gỡ phần chưa cần trong task khung backend, sửa ADR-E02 |
| ESC-002 | 25/10 | Chưa chốt cách nối repo code (`travel-backend`, `travel-connect`) với harness `.claude/` của `afp-backend`/`afp-app`: submodule `specs/` chỉ đọc + chép harness vào repo code, hay cách khác. Không chốt thì `/implement-task` không chạy được ở repo code | backend · app | Bình + Nhi | ADR-E10, trước TASK đầu | Đã chốt 25/10 (DECISIONS): chép harness + submodule `specs/`; ghi vào ADR-E10 |
| ESC-003 | 25/10 | Governance GitHub chưa bật: `CODEOWNERS` dùng handle giả (`@backend-Bình` không hợp lệ), chưa bảo vệ nhánh `main`, chưa có CI `contracts.yml`. Không có thì luật "không push thẳng main" và ACK contract chỉ là lời dặn | ecosystem | Sang | Trước PR đầu vào `main` | Một phần: CODEOWNERS + PR template (PR #1 ở 3 repo); bảo vệ nhánh chờ nâng GitHub Team |
