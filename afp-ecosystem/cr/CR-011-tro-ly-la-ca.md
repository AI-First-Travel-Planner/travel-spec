# CR-011 · Trợ lý La Cà: sửa lịch bằng câu nói và hỏi chung

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). Bước cuối trong thứ tự tính năng RD phía Backend (ảnh → thông báo → tối ưu lịch trình → **trợ lý AI**, Bình chốt 20/12/2026). Contract [`assistant-api.md`](../api-contracts/assistant-api.md) v0.1 và các phiếu TASK-073, 074, 075, 078, 079 đi cùng PR phiếu này.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 21/12/2026 |
| **Người lập** (BA/PM) | Backend (chờ P5 tiếp nhận) |
| **Người yêu cầu** | Chủ dự án — bộ prototype RD, màn RD-28 |
| **Sức ép thời gian** | Chưa có hạn riêng |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — tính năng mới ngoài GĐ1 |
| **Hệ bị chạm** | backend · app |
| **Contract đổi?** | Có: thêm `assistant-api.md` v0.1 (3 endpoint); `itinerary-api.md` v0.12 thêm field tuỳ chọn. Additive, CASC-E-033 |
| **Feature / mã liên quan** | FL-21 · SR-ATP-30 · FR-ATP-31 · AC-ATP-33 · OFL-37 (phần chữ) · màn RD-28 |

## 1. Cần gì

- Mở từ một chuyến, người dùng gõ một câu như "Ngày 2 bắt đầu muộn hơn" và nhận một đề xuất cũ → mới. Lịch chỉ đổi khi họ bấm "Đồng ý".
- Mở từ Trang chủ, người dùng hỏi chung như "Tháng này đi biển ở đâu?" và nhận câu trả lời kèm thẻ nơi đi.
- Trong chuyến, người dùng nhờ đổi quán của một ngày hoặc khách sạn của một điểm đến, thấy trước chi phí cả chuyến đổi bao nhiêu.
- Cuộc trò chuyện chỉ giữ tạm trong phiên để hỏi tiếp; không có màn xem lại.
- Mở từ Trang chủ, người dùng hỏi thời tiết. Phần này chờ duyệt nguồn dự báo (§6.5).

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
| **Quyền riêng tư** | Câu người dùng gõ là loại dữ liệu mới gửi Google Gemini và được giữ tạm ở máy chủ tới 2 giờ sau câu cuối ⇒ sửa trang chính sách quyền riêng tư trong cùng đợt. Chỉ dùng khoá thuộc dự án đã bật thanh toán (staging bật từ 08/12/2026). Chỉ gửi ngày lịch trình liên quan, không rõ ngày thì hỏi lại chứ không gửi cả lịch; che email và số điện thoại. Google giữ câu gửi, dữ liệu gửi kèm và câu trả lời tới 55 ngày để phát hiện lạm dụng; phần còn lại của OQ-27 vẫn mở |
| **Chi phí AI** | Câu được hoàn lượt vẫn tốn lần gọi ⇒ trần riêng 60 lần gọi mỗi ngày mỗi người, không hoàn. Dùng chung dự án Google Cloud và khoá với bộ tạo lịch trình; tách dự án khi cần hạn mức riêng |
| **Dependency** | Không thêm |

## 4. Phương án

| | Nội dung | Rủi ro |
|---|---|---|
| **A** | Chỉ sửa lịch bằng câu nói, không lưu cuộc trò chuyện | Nút "Hỏi La Cà" ở Trang chủ không dùng được |
| **B rút gọn** (chọn) | A + đổi quán, khách sạn, xem trước chi phí + hỏi chung (nơi đi, thời tiết); cuộc trò chuyện giữ tạm trong phiên | Câu trả lời chung có thể sai kiến thức nền. Giảm bằng: chỉ thẻ địa điểm có trong dữ liệu, không nêu giá và giờ ngoài dữ liệu |
| **C** | B rút gọn + lưu, xem lại, xoá các cuộc trò chuyện + gửi ảnh để hỏi + ghi nhớ sở thích | Thêm dữ liệu cá nhân, quyền máy ảnh, công kiểm ảnh |

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | **B rút gọn** |
| **Người quyết · ngày** | Bình · 21/12/2026 · chờ Sang duyệt ở PR |
| **Đã chốt kèm** | 30 lượt mỗi ngày mỗi người, là giá trị cấu hình; câu không làm được hoặc AI lỗi thì không trừ lượt · trần 60 lần gọi AI mỗi ngày · cuộc trò chuyện tự xoá sau 2 giờ không nhắn · đổi quán, khách sạn dùng lại `PUT …/activities`, không thêm endpoint · dự báo thời tiết chờ duyệt nguồn |
| **Delta hồ sơ** | `assistant-api.md` v0.1 · `itinerary-api.md` v0.12 (`validUntil`, `diningPlaceIds`, `lodgingOptions`) · `registry.md` +3 dòng · CASC-E-033 · `data-model.md` §4.7 · TEST_PLAN SP-08 · TASK-073, 074, 075, 078, 079 (số 076, 077 đã bỏ cùng phần lưu cuộc trò chuyện, không dùng lại) |
| **Branch / PR** | `ecosystem/spec/cr-011-tro-ly-la-ca` |
| **Đã ghi DECISIONS** | Có, 21/12/2026 |

## 6. Khác thiết kế và nháp

1. Nháp `assistant.md` (repo tham khảo) có endpoint đồng ý và từ chối đề xuất. Bỏ: màn RD-28 đã ghi App áp dụng bằng `PUT …/itinerary/activities`, có sẵn `version` và hoàn tác.
2. Màn RD-28 hiện "20 lượt" làm số minh hoạ; số thật lấy từ `GET /assistant/quota`. MASTER §5 ghi "Không hiện số lượt còn lại" cho lượt tạo lịch trình; có hiện ở La Cà hay không do App và thiết kế quyết.
3. Dòng tiền chênh lệch trên thẻ đề xuất lấy từ `proposal.cost`; nơi được đổi chưa có giá thì hiện "chưa xác định". Đo ở CSDL máy phát triển 21/12/2026: 24/117 quán và 13/54 chỗ ở có giá, nên trường hợp này sẽ hay gặp; nhờ "rẻ hơn" cũng thường nhận câu chưa tìm được nơi hợp hơn.
4. Màn RD-28i (xem lại các cuộc trò chuyện) không làm ở lượt này.
5. La Cà chưa có nguồn dự báo thời tiết: chỉ nói mức thường gặp theo mùa, hỏi ngày cụ thể thì nói chưa có dữ liệu. Nguồn đề xuất ở [ADR-E13](../ecosystem-adrs/ADR-E13-du-bao-thoi-tiet.md) (`Proposed`), nối sau khi Sang duyệt.
6. Chưa làm: gửi ảnh, ghi nhớ sở thích, nút hỏi tiếp do AI viết (App dùng ba gợi ý cố định của RD-28).
