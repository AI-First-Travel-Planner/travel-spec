# CR-024 · La Cà hỏi đủ thông tin rồi mở màn tạo lịch, và cuộc trò chuyện La Cà của từng chuyến

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). **Bản nháp**, Bình đã chốt Q1, Q2, chờ Sang Q3. Chưa có contract, chưa có TASK. Nối tiếp [CR-011](CR-011-tro-ly-la-ca.md) và BUG-015 của travel-backend.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 31/12/2026 |
| **Người lập** (BA/PM) | Backend |
| **Người yêu cầu** | Bình, 31/12/2026 |
| **Sức ép thời gian** | Chưa có hạn riêng; không kịp demo 31/12 |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 |
| **Hệ bị chạm** | backend · app · design |
| **Contract đổi?** | Có: `assistant-api.md` (thêm field, thêm endpoint). `chat-api.md` không đổi |
| **Feature / mã liên quan** | FL-21 · FR-ATP-31 · màn RD-28, RD-31, RD-03 |

## 1. Cần gì

> Bình 31/12/2026: "khi người dùng muốn tạo lịch […] nếu người dùng nhập đủ dữ kiện rồi thì chuyển qua màn chức năng tạo lịch luôn, còn nếu người dùng chưa nhập đủ trường thì hỏi thêm rồi làm tương tự […] khi user chọn chuyến rồi thì phần cộng đồng sẽ có đoạn hội thoại của chatbot trong chuyến đi thôi".

**Phần 1, tạo lịch qua chat.** Ở cuộc hỏi chung, người dùng nói muốn đi đâu. La Cà gom thông tin từ các câu đã nhắn, thiếu gì hỏi nấy, đủ thì mở màn tạo chuyến đã điền sẵn.

**Phần 2, cuộc trò chuyện của chuyến.** Người dùng chọn xong phương án thì màn Trò chuyện có thêm một dòng cho chuyến đó, tin đầu là lời chào của La Cà. Mở ra là La Cà của riêng chuyến này: hỏi về lịch, nhờ sửa lịch như nút La Cà ở màn lịch trình hiện nay.

## 2. Vì sao

- Người dùng nhắn "lên lịch Vũng Tàu 3 ngày 2 đêm" là đã muốn tạo chuyến. Sau BUG-015 La Cà chỉ mới chỉ đường sang màn khác, người dùng phải nhập lại từ đầu.
- La Cà theo chuyến đã có nhưng chỉ vào được từ màn lịch trình, và mất sạch khi rời màn.

## 3. Thẩm định

| | |
|---|---|
| **Hiện trạng Backend** | Cuộc trò chuyện có sẵn `tripId`; sửa lịch theo chuyến đã chạy. Cuộc bị xoá sau 2 giờ im lặng (CR-011) và không có endpoint danh sách |
| **Hiện trạng App** | Màn thông tin chuyến nhận sẵn dữ liệu nháp (`TripInfoScreen(initialDraft:)`). Màn Trò chuyện (RD-03) đã thiết kế dòng "La Cà" ghim đầu và nhóm chat của chuyến có lời chào La Cà |
| **Thông tin bắt buộc của chuyến** (`trip-api.md` §3.2) | Điểm đến, ngày đi, ngày về, ngân sách. Còn lại tuỳ chọn: giờ đi, giờ về, số người, sở thích, phương tiện |
| **Chat nhóm nhiều người** | Ngoài phạm vi: chưa có thành viên chuyến (CR-023 §4) |
| **Quyền riêng tư** | Phần 2 lưu lâu hơn 2 giờ ⇒ sửa chính sách quyền riêng tư |

## 4. Đề xuất

### 4.1 Phần 1

1. Trả lời của La Cà ở cuộc hỏi chung có thêm `tripDraft` (null khi không nói chuyện tạo chuyến): các trường của `TripInput` đã biết, `missing` (những trường bắt buộc còn thiếu), `isReady`.
2. AI chỉ đọc ra thông tin người dùng đã nói. Code kiểm: điểm đến có trong danh mục, ngày không ở quá khứ, tối đa 14 ngày, ngân sách lớn hơn 0. Sai thì coi như thiếu và hỏi lại, không đoán.
3. Thông tin đã biết lưu cùng cuộc trò chuyện, vì AI chỉ được đọc 6 tin gần nhất.
4. Mỗi lượt hỏi một thứ, theo thứ tự: điểm đến → ngày đi và số ngày → ngân sách. Không hỏi các trường tuỳ chọn; người dùng tự nói thì điền luôn.
5. `isReady = true` ⇒ App mở màn tạo chuyến đã điền sẵn. Người dùng xem lại rồi bấm "Lên lịch với AI". La Cà không tự tạo chuyến.
6. Ở màn tạo chuyến vừa điền sẵn, hình La Cà đứng góc dưới phải kèm một bong bóng nhỏ, vd "Mình điền sẵn rồi nè. Bạn xem lại rồi bấm tạo nhé!". Câu soạn sẵn, không gọi AI. Bong bóng tự ẩn khi người dùng chạm vào nó hoặc bắt đầu sửa, không che nút tạo. Chỉ hiện khi vào màn này từ La Cà.

Ví dụ:

| Người dùng | La Cà |
|---|---|
| Lên lịch Vũng Tàu từ HCM 3 ngày 2 đêm, đi 7h sáng | Vũng Tàu 3 ngày 2 đêm nghe vui đó! Bạn định đi ngày nào? |
| Thứ Sáu tuần này | Vậy là 01/01 tới 03/01. Ngân sách cả chuyến khoảng bao nhiêu? |
| 5 triệu, thích biển với cafe | Đủ rồi, mình mở màn lên lịch cho bạn nhé. → màn tạo chuyến đã điền Vũng Tàu, 01/01–03/01, 07:00, 5.000.000đ, sở thích biển |

### 4.2 Phần 2

1. Mỗi chuyến đã chọn phương án có đúng một cuộc La Cà, giữ tới khi xoá chuyến hoặc xoá tài khoản.
2. Endpoint mới: danh sách cuộc La Cà theo chuyến (tên điểm đến, ảnh, tin cuối, giờ), và lịch sử tin của một cuộc.
3. Lời chào là câu soạn sẵn, tạo lúc chọn phương án, không gọi AI, không trừ lượt.
4. App gộp các dòng này vào màn Trò chuyện, ngay dưới dòng "La Cà" chung. Nút La Cà ở màn lịch trình mở cùng cuộc đó.
5. Cuộc hỏi chung vẫn xoá sau 2 giờ như cũ.

### 4.3 Thứ tự

Phần 1 trước (Backend rồi App), Phần 2 sau. Hai phần không phụ thuộc nhau.

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | §4 theo Q1, Q2 đã chốt; Sang đồng ý contract và phần App (Bình báo lại 31/12/2026). Phần 1: `assistant-api.md` v0.5, TASK-205. Phần 2: v0.6, TASK-206; lời chào sinh lúc đọc thay vì ghi lúc chọn phương án, nên chuyến cũ cũng có và không cần chuyển dữ liệu |
| **Đã ghi DECISIONS** | Chưa |

## 6. Cần chốt

| # | Câu hỏi | Đề xuất | Người quyết |
|---|---|---|---|
| Q1 | Đủ thông tin thì mở màn tạo chuyến điền sẵn cho người dùng bấm xác nhận, hay tạo lịch luôn không hỏi? | Mở màn điền sẵn: AI có thể hiểu sai ngày hoặc tiền, và mỗi lần tạo lịch tốn tiền AI | **Chốt** theo đề xuất, thêm bong bóng nhắc (§4.1 mục 6) · Bình 31/12/2026 |
| Q2 | Tin nhắn La Cà theo chuyến giữ bao lâu? Trước đây chốt 2 giờ (21/12/2026) | Giữ tới khi xoá chuyến; không giữ thì dòng ở màn Trò chuyện mở ra trống | **Chốt** theo đề xuất · Bình 31/12/2026; Sang xác nhận cùng Q3 |
| Q3 | Duyệt đổi contract `assistant-api.md` và phần App | — | **Đồng ý** · Sang, Bình báo lại 31/12/2026 |
