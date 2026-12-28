# ADR-E12: Thông báo — hộp thông báo trong CSDL, đẩy qua FCM bằng outbox

**Status**: Accepted (Sang duyệt 28/12/2026, chưa chạy ba bước thử ở Consequences; xem ghi chú dưới) · **Scope**: afp-backend (`notification`, `integrations/push`) · afp-app (quyền thông báo, nhận đẩy) · contract [`notification-api.md`](../api-contracts/notification-api.md) · chính sách quyền riêng tư
**Người quyết**: Sang (P1) · **Đối trọng**: Bình (Backend TL) · **Chặn**: [CR-009](../cr/CR-009-thong-bao.md) · thông báo của nhóm đi cùng nhau, chi tiêu, chat, nhắc lịch

> Soạn 19/12/2026. Nguồn nghiệp vụ: RD PRD v0.8 FR-KP-76, FR-KP-77, FR-NN-90, FR-TK-12 (`travel-connect/docs/rd-spec/PRD.md`, nhánh `spike/rd-01-ngan-sach-so-tien`); hướng: TECH-ARCHITECTURE §4.9. Liên quan: ADR-E01, E02 (Decision 8: không dùng FCM tới khi FL-29 vào GĐ2), E06 (`firebase-admin` cho danh tính), E07 (mock-first), E10 (danh sách quyền Android).

## Context

- Backend `main` chưa có hộp thông báo, bảng thiết bị, outbox hay mã FCM nào. Sự kiện đã có thật: theo dõi, thích, bình luận, trả lời (`community-api.md` v0.1.3) và lượt tạo phương án xong (`itinerary-api.md` v0.10).
- `firebase-admin` 9.2.0 đã nằm trong `build.gradle` để kiểm đăng nhập. Đã kiểm trong bản 9.2.0: có `FirebaseMessaging.sendEach` và `MessagingErrorCode` (`UNREGISTERED`, `UNAVAILABLE`, `QUOTA_EXCEEDED`…). Chưa gửi thử tới máy thật.
- Backend chạy **một replica** (E02 Decision 4); việc định kỳ đã dùng `@Scheduled`.
- ADR-E02, E06, E10 và rule 02 đang cấm FCM và quyền `POST_NOTIFICATIONS` ở GĐ1 (FL-29 là GĐ2). Tính năng RD đi ngoài GĐ1 (như CR-007), nên duyệt ADR này là **mở các chỗ cấm đó**.
- Dữ liệu cá nhân: nội dung đẩy đi qua Google và hiện trên màn khoá.

## Options

| Tiêu chí | A. FCM qua `firebase-admin` đã có | B. FCM HTTP v1 bằng `RestClient` | C. Chỉ hộp thông báo, không đẩy |
|---|---|---|---|
| Đáp ứng FR | Đủ FR-KP-76, 77 | Đủ | Thiếu FR-KP-77; sau này nhắc lịch, lời mời không tới khi app đóng |
| Thư viện mới ở Backend | Không | Không | Không |
| Công tự viết | Ít: gửi theo lô, mã lỗi có kiểu, lấy token Google có sẵn | Nhiều hơn: tự lấy và làm mới OAuth token, tự đọc mã lỗi | Ít nhất |
| Rủi ro khoá nhà cung cấp | Trung bình, sau interface `PushSender` | Như A | Không |
| Quyền riêng tư | Token máy và chữ chung chung qua Google | Như A | Không gửi ra ngoài |
| Cách thử nhanh (spike ≤4h) | Gửi thử một thông báo tới máy thật bằng khoá đang có, rồi gỡ app và xem mã `UNREGISTERED` | Như A | — |

## Decision

Chọn **A**.

1. **Hộp thông báo là nguồn chính**, đẩy chỉ để báo. Đẩy mất thì người dùng vẫn thấy trong hộp.
2. **Outbox cùng giao dịch:** module nghiệp vụ gọi service của `notification` **trong cùng giao dịch** với hành động (thích, bình luận…). Giao dịch đó ghi dòng hộp thông báo và, nếu được đẩy, mỗi thiết bị một dòng `push_outbox`. Hành động rollback ⇒ không có thông báo. Không gọi FCM trong giao dịch.
3. **Bộ gửi:** `@Scheduled` mỗi 5 giây, lấy tối đa 100 dòng đến hạn, nhận việc bằng hạn giữ (lease) 60 giây, gọi `sendEach` ngoài giao dịch, rồi ghi kết quả từng dòng. Tiến trình chết giữa chừng ⇒ hết hạn giữ, dòng được gửi lại.
4. **Thử lại:** lỗi tạm (`UNAVAILABLE`, `INTERNAL`, `QUOTA_EXCEEDED`, lỗi mạng) ⇒ sau 30 giây, 2 phút, 8 phút, 30 phút; bỏ khi quá 1 giờ kể từ lúc tạo. `UNREGISTERED`, `SENDER_ID_MISMATCH` ⇒ xoá token của máy, không thử lại. `INVALID_ARGUMENT` ⇒ bỏ dòng, ghi log mã lỗi; không xoá token vì lỗi có thể do nội dung gửi.
5. **Chống trùng:**
   - Trong CSDL: khoá duy nhất (thông báo, thiết bị) ở `push_outbox`; khoá chống trùng sự kiện theo `notification-api.md` §1.3.
   - Trên máy: gửi đẩy với `tag = notificationId`. Giao hàng là **ít nhất một lần**; lần gửi lặp thay dòng cũ trên thanh thông báo, không thêm dòng mới.
6. **Kiểm lại lúc gửi:** công tắc còn bật, máy còn quyền, máy còn thuộc tài khoản nhận, thông báo chưa đọc, hai người chưa chặn nhau. Không đạt ⇒ bỏ dòng.
7. **Nội dung đẩy tối thiểu:** `data` chỉ có `type`, `notificationId`; chữ hiện trên màn khoá là **câu cố định theo loại**, không có tên người, tên chuyến hay nội dung bình luận. App chạm vào thì hỏi Backend để lấy đích.
8. **Adapter** `PushSender` trong `integrations/push`: bản thật FCM, bản giả ghi vào bộ nhớ (ADR-E07); `INTEGRATION_PUSH=mock|fcm`. Dùng chung khoá dịch vụ Firebase đang có. Token máy không ghi log.
9. **Tránh phụ thuộc vòng:** `community`, `planner` gọi `notification`. `notification` cần tên hiển thị và quan hệ chặn thì hỏi qua interface do module sở hữu dữ liệu cài đặt; không đọc thẳng bảng (rule 03 luật 4).

## Consequences

- Tốt: không thêm thư viện ở Backend; các nhóm tính năng sau chỉ thêm loại thông báo; hành động và thông báo luôn khớp nhau.
- Phải chấp nhận: đẩy chậm tối đa khoảng 5 giây; có thể gửi lặp khi tiến trình chết đúng lúc; mỗi lượt thích, theo dõi thêm vài lệnh ghi CSDL trong giao dịch.
- **Cần thử trước khi đổi sang `Accepted`** (≤4 giờ, cần một máy Android thật hoặc máy ảo có Google Play services và một bản app nhận đẩy):
  1. Khoá dịch vụ Firebase của staging có quyền gửi FCM không, API FCM của project đã bật chưa.
  2. Gửi lặp cùng `tag` có thay dòng cũ không, khi app ở nền và khi đã đóng.
  3. Gỡ app rồi gửi có trả `UNREGISTERED` không, sau bao lâu.
- Việc phát sinh khi duyệt: sửa ADR-E01, E02 Decision 8, E06, E10 (mở `POST_NOTIFICATIONS`), rule 02 (bỏ dòng "không dùng FCM tới GĐ2"), rule 03 (module `notification`), ghi chú trong `build.gradle`; `data-model.md` mục `notification`, `device_token`; App chọn package nhận FCM (cần duyệt dependency phía App); chính sách quyền riêng tư thêm token máy gửi Google; xoá tài khoản xoá hộp, thiết bị, outbox.

## Ghi chú duyệt (28/12/2026)

- Sang duyệt `Accepted` khi **chưa chạy** ba bước thử ở Consequences. Căn cứ: Backend staging đã gửi FCM thật (`travel-backend` `integrations/push/FcmPushSender.java`, origin/main `0334072`). Ba bước thử chuyển thành ca thử trên máy thật ở app TASK-153; kết quả ghi vào journal của phiếu đó. Bước nào không đạt ⇒ sửa ADR này, không âm thầm bỏ.
- Việc phát sinh đã làm cùng lượt duyệt: ADR-E10 mở `POST_NOTIFICATIONS`. Phía app chọn package nhận FCM ở ADR-AP-02 (`afp-app/docs/specs/architecture.md` §6).
- Việc phát sinh còn lại, làm ở phiếu tương ứng: rule 02 app (bỏ dòng FCM "chờ ADR-AP") và bảng `docs/tech-stack-deps.md` ở TASK-153; Data safety ("Mã thiết bị hoặc mã khác", chia sẻ với Google) trước track Google Play đầu tiên có bản nhận đẩy; chính sách quyền riêng tư nêu token máy gửi Google; ADR-E01 mục "Thao tác chạy lâu" và ADR-E02 Revisit còn ghi theo giai đoạn cũ, chỉ là lịch sử.
- Contract `notification-api.md` v0.1 §3.6 ("app đang mở: không hiện thông báo hệ thống") đang được đề nghị đổi ở CR-017; ADR này không phụ thuộc dòng đó.

## Revisit khi

- Chạy từ 2 replica trở lên: nhận việc bằng `FOR UPDATE SKIP LOCKED`.
- Làm chat hoặc WebSocket: số đẩy tăng, cần giới hạn và gộp riêng.
- Làm nhắc 30 phút (FR-NN-90): cần lịch gửi theo giờ hẹn, và câu màn khoá có tên nơi, giờ (trái mục 7).
- Phát hành iOS.
