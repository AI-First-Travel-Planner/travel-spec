# CR-010 · Tối ưu lịch trình: sắp lại điểm dừng cho bớt thời gian đi đường

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). Bước ba trong thứ tự tính năng RD phía Backend (ảnh → thông báo → **tối ưu lịch trình** → trợ lý AI La Cà bản nhỏ, Bình chốt 20/12/2026). Contract [`itinerary-api.md`](../api-contracts/itinerary-api.md) v0.11 §2.10 và TASK-071, TASK-072 đi cùng PR phiếu này.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 21/12/2026 |
| **Người lập** (BA/PM) | Backend (chờ P5 tiếp nhận) |
| **Người yêu cầu** | Chủ dự án — bộ prototype RD (màn RD-65) |
| **Sức ép thời gian** | Nằm trong kế hoạch RD khoảng một ngày cho mỗi tính năng |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — tính năng GĐ2 làm sớm theo RD |
| **Hệ bị chạm** | backend · app |
| **Contract đổi?** | Có: `itinerary-api.md` v0.10 → v0.11, thêm §2.10, §3.12 và field tuỳ chọn `isManuallyEdited` ở §2.8 (additive), CASC-E-032 |
| **Feature / mã liên quan** | FL-37 (FR-ATP-42) · FL-19 phần "gần hơn" (FR-ATP-32) · màn RD-65 |

## 1. Cần gì

Người dùng có lịch đã lưu bấm "Tối ưu", chọn "Gần hơn" hoặc "Sắp lại điểm dừng", xem lịch sắp lại theo từng ngày với thời gian đi đường trước và sau, tắt ngày nào không muốn rồi áp dụng. Lịch chỉ đổi khi họ bấm áp dụng.

## 2. Vì sao

- FR-ATP-42 và FR-ATP-32 đã chốt từ 23/10/2026; màn RD-65 đã có thiết kế nhưng contract chưa có endpoint.
- Lịch AI tạo đã được sắp trong từng buổi (TASK-040), nhưng sau khi người dùng sửa tay thì không còn cách sắp lại.
- Không làm: nút "Tối ưu" ở RD-63 phải ẩn.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Backend, 21/12/2026, rà `travel-backend` `main` `7053642`: đã có `DayOrderOptimizer` (sắp theo đường chim bay), `ActivityWarnings` (cảnh báo giờ), `JobRoutes` (thời gian chặng có bộ nhớ đệm), `PUT …/activities` (lưu, tính lại chặng). Chi phí chặng nội thành **chưa tính** (luôn `unknown`, §3.6). Quán ăn là ba lựa chọn riêng của ngày, không phải hoạt động |
| **Người đối trọng** | Chờ P5 |
| **Ảnh hưởng cổng M1/M2/M3** | Không gắn cổng |
| **Ảnh hưởng contract / cascade** | Additive ⇒ App ACK hậu kiểm |
| **Phát hành / quyền riêng tư** | Không gửi dữ liệu mới ra ngoài: chỉ gọi dịch vụ tuyến như §2.8. Không gọi nhà cung cấp AI |
| **Dependency** | Không thêm |

## 4. Phương án

| | Nội dung | Công | Rủi ro |
|---|---|---|---|
| **A** (chọn) | Một mục tiêu `less_travel_time` dùng cho cả "Gần hơn" và "Sắp lại điểm dừng": sắp lại thứ tự trong ngày, tính bằng code. Endpoint xem trước không lưu; áp dụng và hoàn tác qua `PUT …/activities` có sẵn. Không đổi bảng dữ liệu | 1 TASK (suy luận, chưa đo) | Hoạt động bị dời thành "đã sửa tay", nên lúc tạo lại lịch chúng được giữ. Hoàn tác trả cả cờ nhờ field `isManuallyEdited` ở §2.8 |
| **B** | A cộng "Rẻ hơn" (đổi quán, chỗ ở, cách đi) | Gấp đôi A; cần cột lưu lựa chọn quán, chỗ ở và phương tiện từng chặng | Đổi contract và schema lớn hơn |
| **C** | Chỉ "Sắp lại điểm dừng" | Như A | Bằng A vì chưa đổi quán |

Quyết định đi kèm A:
- Bỏ tab "Ít tiền đi lại" ở RD-65f cho tới khi tính được chi phí chặng nội thành.
- "Gần hơn" chưa đổi quán; đổi quán làm cùng "Rẻ hơn" ở CR sau.
- Hoàn tác gửi lại giờ và `isManuallyEdited` cũ qua `PUT …/activities` (Bình chốt 21/12/2026 sau review).
- Không gọi AI: thứ tự và giờ là ràng buộc tất định (rule 07). App vẫn ghi nhãn đề xuất theo MASTER §7.

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | **A** |
| **Người quyết · ngày** | Bình (Backend TL), 21/12/2026, chọn trên thẻ quyết định trong thread backend |
| **Delta hồ sơ** | `itinerary-api.md` v0.11 · `registry.md` +1 dòng · CASC-E-032 · DECISIONS · TASK-071 (xem trước) · TASK-072 (cờ khi hoàn tác) |
| **Branch / PR** | `ecosystem/spec/cr-010-toi-uu-lich-trinh` |
| **Đã ghi DECISIONS** | Có, 21/12/2026 |
