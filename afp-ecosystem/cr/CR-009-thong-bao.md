# CR-009 · Thông báo: hộp thông báo và thông báo đẩy

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). Bước hai trong thứ tự tính năng RD phía Backend (ảnh → **thông báo** → đi cùng nhau → chi tiêu → chat, Bình chốt 19/12/2026, ghi ở PR CR-008). Không phụ thuộc CR-008. Contract [`notification-api.md`](../api-contracts/notification-api.md) v0.1 và [ADR-E12](../ecosystem-adrs/ADR-E12-thong-bao-day-fcm.md) đi cùng PR phiếu này.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 19/12/2026 |
| **Người lập** (BA/PM) | Backend (chờ P5 tiếp nhận) |
| **Người yêu cầu** | Chủ dự án — bộ prototype RD |
| **Sức ép thời gian** | Chưa có hạn riêng. Nên xong trước nhóm "đi cùng nhau" vì lời mời cần thông báo |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — tính năng mới ngoài GĐ1 |
| **Hệ bị chạm** | backend · app |
| **Contract đổi?** | Có: thêm `notification-api.md` v0.1 (8 endpoint, additive), CASC-E-030. Không đổi contract cũ |
| **Feature / mã liên quan** | FL-29 (một phần) · RD PRD v0.8: FR-KP-76, 77 · FR-TK-12 · FR-NN-90 (chỉ AC-NN-90.3, phần phương án AI xong) · màn RD-05 |

## 1. Cần gì

Người dùng biết khi có người theo dõi, thích, bình luận, trả lời mình, hoặc khi lịch trình AI tạo xong. Họ xem lại được trong một hộp thông báo, đánh dấu đã đọc, và nếu muốn thì nhận thông báo trên màn khoá. Loại nào không thích thì tắt được.

## 2. Vì sao

- Cộng đồng (CR-007) đã có theo dõi, thích, bình luận nhưng người nhận không hề biết.
- Tạo phương án có thể gần một phút; người dùng rời màn chờ thì không biết khi nào xong.
- Lời mời đi cùng, chi tiêu chung và chat đều cần thông báo. Làm khung trước thì nhóm sau chỉ thêm loại.
- Không làm: các nhóm đó phải tự làm hoặc không báo được.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Backend, 19/12/2026, rà `travel-backend` `main` `6c31e32`: chưa có hộp thông báo, bảng thiết bị, outbox, mã FCM. `firebase-admin` 9.2.0 đã có và gửi theo lô được. Module mới `notification`; adapter `integrations/push` |
| **Người đối trọng** | Chờ P5 |
| **Ảnh hưởng cổng M1/M2/M3** | Không gắn cổng. Chạm `planner` ở một điểm: ghi thông báo khi job `succeeded`, cùng giao dịch lưu phương án |
| **Ảnh hưởng contract / cascade** | Additive ⇒ App ACK hậu kiểm |
| **Phát hành / quyền riêng tư** | Không phát hành Google Play (CR-001). Token máy gửi Google FCM ⇒ thêm vào chính sách quyền riêng tư. App xin quyền `POST_NOTIFICATIONS` ⇒ sửa danh sách quyền ở ADR-E10 |
| **Dependency** | Backend: không thêm. App: cần package nhận FCM, duyệt theo rule của App |

## 4. Phương án

| | Nội dung | Lịch | Công | Rủi ro |
|---|---|---|---|---|
| **A** (đề xuất) | Hộp thông báo + đẩy FCM cho 5 loại đã có sự kiện thật; công tắc theo nhóm | Sau khi duyệt ADR-E12 và thử FCM (≤4 giờ) | Suy luận, chưa đo: 4 TASK (hộp + số chưa đọc; gắn 5 loại sự kiện; thiết bị + công tắc; outbox + bộ gửi FCM) | Chưa thử FCM bằng khoá của dự án; phần đẩy chỉ kiểm thật được khi App có bản nhận đẩy |
| **B** | Chỉ hộp thông báo, đẩy làm sau | Sớm hơn A | 2 TASK đầu của A | Rời app thì không biết phương án đã xong |
| **C** | Dời tới khi làm "đi cùng nhau" | — | — | Nhóm đi cùng nhau phải gánh thêm khung thông báo |

Bốn TASK của A xếp để dừng được sau TASK thứ hai: khi đó đã có đủ phương án B.

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | ⏳ Chờ duyệt — đề xuất **A** |
| **Người quyết · ngày** | |
| **Delta hồ sơ** | `notification-api.md` v0.1 · ADR-E12 · `registry.md` +8 dòng · CASC-E-030 · khi duyệt: ADR-E01, E02, E06, E10, rule 02, rule 03, `data-model.md`, `afp-backend` PRD, TASK mới |
| **Branch / PR** | `ecosystem/spec/cr-009-thong-bao` (chưa đẩy) |
| **Đã ghi DECISIONS** | Chưa — ghi khi duyệt |
