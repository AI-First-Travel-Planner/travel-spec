# CR-011 · Trợ lý La Cà: sửa lịch bằng câu nói và hỏi chung

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). Bước cuối trong thứ tự tính năng RD phía Backend (ảnh → thông báo → tối ưu lịch trình → **trợ lý AI**, Bình chốt 20/12/2026). Contract [`assistant-api.md`](../api-contracts/assistant-api.md) v0.1 và phiếu [TASK-073](../../afp-backend/docs/specs/tasks/TASK-073.md) đi cùng PR phiếu này.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 21/12/2026 |
| **Người lập** (BA/PM) | Backend (chờ P5 tiếp nhận) |
| **Người yêu cầu** | Chủ dự án — bộ prototype RD, màn RD-28 |
| **Sức ép thời gian** | Chưa có hạn riêng |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — tính năng mới ngoài GĐ1 |
| **Hệ bị chạm** | backend · app |
| **Contract đổi?** | Có: thêm `assistant-api.md` v0.1 (7 endpoint, additive), CASC-E-033. Không đổi contract cũ |
| **Feature / mã liên quan** | FL-21 · SR-ATP-30 · FR-ATP-31 · AC-ATP-33 · OFL-37 (phần chữ) · màn RD-28 |

## 1. Cần gì

- Mở từ một chuyến, người dùng gõ một câu như "Ngày 2 bắt đầu muộn hơn" và nhận một đề xuất cũ → mới. Lịch chỉ đổi khi họ bấm "Đồng ý".
- Mở từ Trang chủ, người dùng hỏi chung như "Tháng này đi biển ở đâu?" và nhận câu trả lời kèm thẻ nơi đi.
- Các cuộc trò chuyện được lưu để xem lại, hỏi tiếp, xoá.

## 2. Vì sao

- FL-21 là Must của GĐ2 trong BRD.
- Sửa tay nhiều hoạt động trên điện thoại chậm; một câu nói thay được nhiều thao tác.
- Không làm: vẫn sửa tay (FL-16) và tối ưu lịch trình (CR-010) như hiện nay.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Backend, 21/12/2026, rà `travel-backend` `main` `47385e4`: đã có adapter Gemini, sửa lịch có `version`, dữ liệu 352 địa điểm, khuôn job nền. Module mới `assistant`; adapter mới `AssistantModel` trong `integrations/ai` |
| **Người đối trọng** | Chờ P5 |
| **ADR-E03 "đánh giá lại adapter cho hội thoại"** | Đã rà: giữ Gemini REST, cùng mã mô hình, cùng khoá. Hội thoại không cần luồng chữ chạy dần (streaming): câu trả lời ngắn, App hỏi trạng thái mỗi 2 giây như job tạo phương án. Không cần WebSocket (ADR-E02 Decision 8) |
| **Tra dữ liệu cho AI** | Lấy bằng SQL và lọc bằng code từ bảng địa điểm rồi đưa vào yêu cầu. Không dùng vector: 352 địa điểm có cấu trúc, lọc theo điểm đến và loại là đủ |
| **Ảnh hưởng cổng M1/M2/M3** | Không gắn cổng, không chạm `planner` |
| **Ảnh hưởng contract / cascade** | Additive ⇒ App ACK hậu kiểm |
| **Quyền riêng tư** | Câu người dùng gõ là loại dữ liệu mới gửi Google Gemini và được lưu ở máy chủ ⇒ sửa trang chính sách quyền riêng tư trong cùng đợt. Chỉ dùng khoá thuộc dự án đã bật thanh toán (staging bật từ 08/12/2026). Chỉ gửi ngày lịch trình liên quan, không rõ ngày thì hỏi lại chứ không gửi cả lịch; che email và số điện thoại. Google giữ câu gửi, dữ liệu gửi kèm và câu trả lời tới 55 ngày để phát hiện lạm dụng; phần còn lại của OQ-27 vẫn mở |
| **Chi phí AI** | Câu được hoàn lượt vẫn tốn lần gọi ⇒ trần riêng 60 lần gọi mỗi ngày mỗi người, không hoàn. Dùng chung dự án Google Cloud và khoá với bộ tạo lịch trình; tách dự án khi cần hạn mức riêng |
| **Dependency** | Không thêm |

## 4. Phương án

| | Nội dung | Rủi ro |
|---|---|---|
| **A** | Chỉ sửa lịch bằng câu nói, không lưu cuộc trò chuyện | Nút "Hỏi La Cà" ở Trang chủ không dùng được |
| **B** (chọn) | A + hỏi chung + lưu các cuộc trò chuyện | Câu trả lời chung có thể sai kiến thức nền. Giảm bằng: chỉ thẻ địa điểm có trong dữ liệu, không nêu giá và giờ ngoài dữ liệu |
| **C** | B + gửi ảnh để hỏi + ghi nhớ sở thích | Thêm dữ liệu cá nhân, quyền máy ảnh, công kiểm ảnh |

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | **B** |
| **Người quyết · ngày** | Bình · 21/12/2026 · chờ Sang duyệt ở PR |
| **Đã chốt kèm** | 30 lượt mỗi ngày mỗi người, là giá trị cấu hình; câu không làm được hoặc AI lỗi thì không trừ lượt · trần 60 lần gọi AI mỗi ngày · lưu cuộc trò chuyện trên máy chủ, xoá được · đổi quán ăn, khách sạn để TASK sau · chưa có dự báo thời tiết |
| **Delta hồ sơ** | `assistant-api.md` v0.1 · `itinerary-api.md` v0.12 (`validUntil`) · `registry.md` +7 dòng · CASC-E-033 · `data-model.md` §4.7 · TEST_PLAN SP-08 · TASK-073 → TASK-077 |
| **Branch / PR** | `ecosystem/spec/cr-011-tro-ly-la-ca` |
| **Đã ghi DECISIONS** | Có, 21/12/2026 |

## 6. Khác thiết kế và nháp

1. Nháp `assistant.md` (repo tham khảo) có endpoint đồng ý và từ chối đề xuất. Bỏ: màn RD-28 đã ghi App áp dụng bằng `PUT …/itinerary/activities`, có sẵn `version` và hoàn tác.
2. Màn RD-28 hiện "20 lượt" làm số minh hoạ; số thật lấy từ `GET /assistant/quota`. MASTER §5 ghi "Không hiện số lượt còn lại" cho lượt tạo lịch trình; có hiện ở La Cà hay không do App và thiết kế quyết.
3. Dòng tiền chênh lệch trên thẻ đề xuất chưa có ở v0.1 ⇒ App ẩn dòng này; chi phí mới có sau khi áp dụng.
4. Câu gợi ý "Đổi quán ăn ngày 1" của RD-28 chưa dùng được ở v0.1 ⇒ App thay bằng "Thêm một điểm tham quan vào ngày 1". Đổi quán và khách sạn cần lưu lựa chọn theo ngày, theo điểm đến và xem trước chi phí, nên là TASK riêng.
5. La Cà không có nguồn dự báo thời tiết: chỉ nói mức thường gặp theo mùa, hỏi ngày cụ thể thì nói chưa có dữ liệu. Thêm nguồn dự báo là CR khác.
6. Chưa làm: gửi ảnh, ghi nhớ sở thích, nút hỏi tiếp do AI viết (App dùng ba gợi ý cố định của RD-28).
