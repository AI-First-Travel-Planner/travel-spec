# CR-023 · Nhắn riêng giữa hai người

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). Contract [`chat-api.md`](../api-contracts/chat-api.md) v0.1 đi cùng PR phiếu này. CR-022 dành cho phiếu ghi chú, ngân sách, dự phòng.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 30/12/2026 |
| **Người lập** (BA/PM) | Backend |
| **Người yêu cầu** | Sang: travel-backend issue 162 (29/12/2026) · Bình chốt 30/12/2026: làm ngay sau check-in, App nối sau |
| **Sức ép thời gian** | Chưa có hạn riêng |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — tính năng mới ngoài GĐ1 |
| **Hệ bị chạm** | backend · app |
| **Contract đổi?** | Có: thêm `chat-api.md` v0.1 (12 endpoint, additive), CASC-E-055. Không đổi contract cũ |
| **Feature / mã liên quan** | RD PRD v0.8: FR-KP-73, phần nhắn riêng của FR-KP-72 · màn RD-03, RD-08, M04 |

## 1. Cần gì

Hai người nhắn riêng được với nhau: chữ, ảnh, nơi đã lưu, bài đăng; xem lại lịch sử, tìm lại, thu hồi tin gửi nhầm.

## 2. Vì sao

App đã dựng màn RD-03 trên dữ liệu mẫu (travel-connect PR 217) nhưng Backend chưa có route trò chuyện nào.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Backend, 30/12/2026: chưa có thành viên chuyến, chưa có WebSocket. Có sẵn chặn, hồ sơ, bài đăng, nơi đã lưu, ảnh `chat_image`. Module mới `chat` |
| **Người đối trọng** | Sang duyệt PR |
| **Ảnh hưởng cổng M1/M2/M3** | Không |
| **Ảnh hưởng contract / cascade** | Additive ⇒ App ACK hậu kiểm |
| **Phát hành / quyền riêng tư** | Tin nhắn là dữ liệu cá nhân, lưu ở Backend, không mã hoá đầu cuối. Chính sách quyền riêng tư cần thêm mục này trước khi mở cho người ngoài nhóm |
| **Dependency** | Không thêm |

## 4. Phương án

| | Nội dung | Rủi ro |
|---|---|---|
| **A** (chọn) | Nhắn riêng trước, App hỏi tin mới theo mốc; nhóm chuyến, WebSocket, đẩy làm sau | Tin mới đến chậm bằng chu kỳ hỏi của App |
| **B** | Làm cả nhóm chuyến | Phải làm "đi cùng nhau" (mời, vai trò, quyền trên lịch) trước |
| **C** | Thêm WebSocket ngay | Cần ADR và thư viện phía App; hỏi theo mốc vẫn phải có để bù tin |

Contract của A có sẵn `kind`, `seq`, `syncSeq`, nên B và C thêm vào sau mà không phá bản App đang dùng.

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | A |
| **Người quyết · ngày** | Bình · 30/12/2026 (làm chat ngay); phạm vi A chờ Sang duyệt trên PR |
| **Delta hồ sơ** | `chat-api.md` v0.1 · `registry.md` +12 dòng · CASC-E-055 · `afp-backend` PRD FR-BE-67 · TASK-193, TASK-194 |
| **Branch / PR** | `backend/spec/chat` |
| **Đã ghi DECISIONS** | Chưa — ghi khi Sang duyệt |
