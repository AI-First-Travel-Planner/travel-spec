# CR-008 · Ảnh người dùng: dịch vụ tải ảnh dùng chung (media)

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). Mở đầu chuỗi tính năng RD mới phía Backend theo thứ tự người dùng chốt 19/12/2026: **ảnh → thông báo → đi cùng nhau → chi tiêu → chat**. Contract [`media-api.md`](../api-contracts/media-api.md) v0.1 và [ADR-E11](../ecosystem-adrs/ADR-E11-kho-anh-cloudinary.md) đi cùng PR phiếu này.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 19/12/2026 |
| **Người lập** (BA/PM) | Backend (chờ P5 tiếp nhận) |
| **Người yêu cầu** | Chủ dự án — bộ prototype RD |
| **Sức ép thời gian** | Chặn check-in, ảnh đại diện (`community-api.md` v0.1 §1.2), ảnh bìa và kỷ niệm chuyến, ảnh hoá đơn, ảnh trong chat. Chưa có hạn riêng |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — tính năng mới ngoài GĐ1 |
| **Hệ bị chạm** | backend · app |
| **Contract đổi?** | Có: thêm `media-api.md` v0.1 (4 endpoint, additive), CASC-E-029. Không đổi contract cũ |
| **Feature / mã liên quan** | RD PRD v0.8: FR-NN-87 · NFR-03 · AC-NN-87.1 → 87.3; dùng bởi FR-CD-42, 44, 57 · FR-KP-62, 68, 72 → 75 · FR-LT-37 |

## 1. Cần gì

Người dùng đưa được ảnh vào ứng dụng (ảnh đại diện, bài check-in, ảnh bìa và kỷ niệm chuyến, ảnh hoá đơn, ảnh trong tin nhắn). Ảnh không quá 10 MB, đúng định dạng ảnh, không lộ vị trí chụp, và ảnh có thể lộ ra người khác phải qua kiểm nội dung trước.

## 2. Vì sao

- Nhiều màn RD có ảnh; `community-api.md` v0.1 đã hoãn check-in và ảnh đại diện vì chưa có ADR ảnh.
- Một dịch vụ dùng chung tránh mỗi tính năng tự làm tải ảnh, kiểm cỡ, bỏ GPS, kiểm nội dung, xoá khi xoá tài khoản.
- Không làm: mọi tính năng có ảnh ở trên không mở được.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Backend, 19/12/2026. Module mới `media` sở hữu bảng `media_object` và quan hệ giữ ảnh; adapter `MediaStorage` trong `integrations/media` (thật Cloudinary, giả trong bộ nhớ). Contract khác chỉ nhận `mediaId` và gọi service của `media` để giữ, bỏ giữ ảnh (rule 03 luật 4). Bản nháp RD (`media.md` v0.1-draft) rà Backend ở commit cũ `24ed059`; trên `main` `6c31e32` vẫn chưa có gì về ảnh, nên phạm vi nháp còn đúng |
| **Người đối trọng** | Chờ P5 |
| **Ảnh hưởng cổng M1/M2/M3** | RD PRD bỏ chia giai đoạn; không gắn cổng. Không chạm luồng lập lịch GĐ1 |
| **Ảnh hưởng contract / cascade** | Additive ⇒ App ACK hậu kiểm. Endpoint gắn ảnh thêm vào contract của từng đối tượng sau (`media-api.md` §1.2) |
| **Phát hành / quyền riêng tư** | Không phát hành Google Play (CR-001). Ảnh tới bên thứ ba (Cloudinary) ⇒ thêm mục ảnh vào chính sách quyền riêng tư; xoá tài khoản xoá ảnh trong 7 ngày (Luật 91/2025) |
| **Spike** | Đã chạy 19/12/2026, kết quả tóm tắt ở ADR-E11 Consequences (bản đầy đủ `KET-QUA.md` trong ghi chú máy Bình, không nằm trong repo). ADR-E11 Decision 2, 4, 5, 6 đã sửa theo |
| **Dependency** | Không thêm: gọi REST bằng `RestClient` (ADR-E11 Decision 8, Bình chốt 19/12/2026) |

## 4. Phương án

| | Nội dung | Lịch | Công | Rủi ro |
|---|---|---|---|---|
| **A** (đề xuất) | `media-api.md` v0.1 đủ 4 endpoint + ADR-E11; Backend làm module `media`, adapter thật và giả, dọn ảnh, bước xoá tài khoản. Gắn ảnh làm ở từng contract sau | Spike ADR-E11 đã xong 19/12/2026 | Suy luận, chưa đo: 3 TASK (khung + §2.1/§2.2 với mock; adapter Cloudinary + kiểm nội dung; dọn ảnh + xoá tài khoản), khoảng 20–24 giờ | Demo chưa kiểm nội dung thật (chưa có add-on); GPS trong ảnh HEIC thật chưa kiểm |
| **B** | Như A nhưng app gửi ảnh qua Backend (ADR-E11 phương án B) | Như A | Thêm xử lý multipart 10 MB trong tiến trình | Tải lên chiếm thread, băng thông của replica duy nhất |
| **C** | Dời ảnh, làm thông báo trước | — | — | Check-in, ảnh đại diện, ảnh bìa tiếp tục bị chặn |

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | ⏳ Chờ duyệt — đề xuất **A** |
| **Người quyết · ngày** | |
| **Delta hồ sơ** | `media-api.md` v0.1 · ADR-E11 · `registry.md` +4 dòng · CASC-E-029 · `afp-backend` PRD thêm mục `media` · rule 02 dòng "Kho ảnh" · rule 03 module `media` · TASK mới sau khi duyệt |
| **Branch / PR** | `ecosystem/spec/cr-008-anh-media`, đã merge qua travel-spec #101 |
| **Đã ghi DECISIONS** | Chưa — ghi khi duyệt |
