# CR-017 · Hiện thông báo đẩy cả khi app đang mở

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). **Đã ký 30/12/2026.** Sang chốt hướng 28/12/2026 (giữ banner, mở CR); Bình (Backend TL) duyệt phần contract, Sang báo lại 30/12/2026. Có hiệu lực khi PR spec sửa contract merge.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 28/12/2026 |
| **Người lập** (BA/PM) | |
| **Người yêu cầu** | Chủ dự án: Sang, 28/12/2026 (journal app `2026-12-28-noi-day-va-tai-anh.md`) |
| **Sức ép thời gian** (deadline thật, vì sao) | Chưa có hạn riêng. Chặn app TASK-152 (tách từ TASK-154 ngày 28/12) |
| **Nấc vào** (`WORKFLOW.md` §8) | L2 — đổi hành vi hiển thị ở app, một dòng contract |
| **Hệ bị chạm** | app (hành vi) · ecosystem (contract). Backend không đổi mã |
| **Contract đổi?** | có: `notification-api.md` v0.1.1 §3.6, thêm bản v0.1.2 (v0.1.1 đã dùng cho ảnh đại diện, CASC-E-047) |
| **Feature / mã BRD liên quan** | F-77 · FR-KP-77 (AC-KP-77.1) · R-13.1 · NFR-06 |

## 1. Cần gì

Khi người dùng đang mở app mà có thông báo đẩy tới (lời mời, bình luận, phương án AI đã xong…), app hiện một banner ngắn ở đầu màn hình, giống khi app đang ở nền. Trước CR này contract cấm: "App đang mở: không hiện thông báo hệ thống, chỉ gọi lại §2.4" (`notification-api.md` v0.1.1 §3.6), nên người đang dùng app chỉ thấy số chưa đọc tăng ở nút chuông.

## 2. Vì sao

- Làm: người dùng thấy ngay việc cần xử lý (lời mời vào chuyến, hai người cùng sửa) mà không phải để ý nút chuông; giống cách các app mạng xã hội lớn làm.
- Không làm: thông báo tới lúc đang dùng app dễ bị bỏ qua; người dùng chỉ thấy khi mở hộp thông báo.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Nhi (Mobile TL) |
| **Người đối trọng** (bắt buộc nếu TL kiêm người đề xuất) | Bình (Backend TL): xác nhận Backend không phải đổi gì |
| **Ảnh hưởng cổng M1/M2/M3** | Không |
| **Ảnh hưởng contract / cascade** | `notification-api.md` §3.6 đổi một dòng, không đổi field, endpoint, mã lỗi; non-breaking. Backend không đổi mã: vẫn gửi `notification` + `data { type, notificationId }` với `tag = notificationId` (ADR-E12 mục 5). Thêm một dòng CASC-E khi sửa contract |
| **Ảnh hưởng Google Play** (Data safety, quyền mới, chính sách) | Không thêm dữ liệu: banner dùng đúng câu cố định của §3.3, không có tên người, nội dung. Quyền: `POST_NOTIFICATIONS` (ADR-E10 sửa 28/12/2026); package khai thêm `VIBRATE` (quyền thường, không hỏi người dùng), Sang cho phép 30/12/2026 (ADR-E10 sửa cùng ngày). App thêm package `flutter_local_notifications` (ADR-AP-02) và bật core library desugaring của Android |

## 4. Phương án

| | Nội dung | Lịch | Công | Rủi ro |
|---|---|---|---|---|
| **A** | Sửa §3.6: app đang mở thì **hiện banner** bằng thông báo cục bộ với câu cố định nhận được, cùng `tag = notificationId` để không trùng dòng, và gọi lại §2.4. Banner chỉ có tiêu đề = `notification.title` (câu cố định §3.3), không có `body`. Ngoại lệ giữ như cũ: đang ở màn chờ của chính lượt tạo đó (`plan.job.completed`) thì không hiện; đẩy không mang `jobId` nên app bỏ mọi `plan.job.completed` khi đang ở màn chờ (xấp xỉ). App gọi lại §2.4 mỗi khi có đẩy lúc đang mở (bộ đếm của app TASK-150) | Sau khi CR ký | App ~6h (TASK-152); contract một dòng | Thêm một package và cấu hình Gradle ở app |
| **B** | Giữ §3.6: app đang mở chỉ gọi lại §2.4, không banner | Ngay | 0 | Người dùng dễ bỏ lỡ thông báo khi đang dùng app |
| **C** | Banner tự vẽ trong app (không dùng thông báo hệ thống), vẫn cần sửa §3.6 vì contract nói "chỉ gọi lại §2.4" | Sau khi CR ký | App ~8h, thêm component chưa có trong MASTER | Lệch giao diện với thông báo khi app ở nền |

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | A |
| **Người quyết · ngày** | Sang · 28/12/2026 (hướng), 30/12/2026 (ký) · Bình duyệt phần Backend, Sang báo lại 30/12/2026 |
| **Delta hồ sơ** | `notification-api.md` v0.1.1 → v0.1.2 (§3.6, changelog) · CASC-E-049 · ADR-E10 (`VIBRATE`) · app TASK-152 · ADR-AP-02 |
| **Branch / PR** | Phiếu này: travel-spec `app/spec/task-151-154-day-anh`. Sửa contract: `ecosystem/spec/cr-017-banner-app-dang-mo` |
| **Đã ghi DECISIONS** | có (28/12/2026, 30/12/2026) |
