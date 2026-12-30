# CR-020 · Ảnh Google Maps cho quán ăn, chỗ ở ở bản demo nội bộ

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). Tiếp theo [CR-014](./CR-014-anh-dien-thoai-loai-quan.md). Trạng thái: chờ Sang duyệt trên PR.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 30/12/2026 |
| **Người lập** (BA/PM) | Backend (chờ P5 tiếp nhận) |
| **Người yêu cầu** | Nội bộ: Bình, 30/12/2026 |
| **Sức ép thời gian** (deadline thật, vì sao) | Dùng cho bản demo của nhóm; chưa có ngày cụ thể |
| **Nấc vào** (`WORKFLOW.md` §8) | L1, vì trái một câu của BRULE-ATP-50 (Q2). Không đổi màn |
| **Hệ bị chạm** | backend · app (chỉ kiểm lại) |
| **Contract đổi?** | Có: `place-api.md` v0.7 → v0.8, không đổi field |
| **Feature / mã BRD liên quan** | F-GD1-22, 23 · BRULE-ATP-50 · ADR-E11 |

## 1. Cần gì
Mở một quán ăn hay khách sạn thì thấy ảnh của nơi đó, không phải khung trống.

## 2. Vì sao
- Mới 85 trong 4.508 nơi có ảnh, đều là điểm tham quan. Quán ăn, chỗ ở (3.827 nơi) chưa nơi nào có.
- CR-014 §5.4 đã tìm nguồn có quyền dùng: quán ăn 0/160, chỗ ở 1/80 có mã Wikidata để tìm ảnh, nên gần như phải tự chụp hết.
- Không làm: hầu hết thẻ quán và khách sạn trong buổi demo không có ảnh.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Backend, 30/12/2026 |
| **Người đối trọng** (bắt buộc nếu TL kiêm người đề xuất) | Sang: đồng ý, Bình báo lại 30/12/2026; chờ Sang duyệt trên PR |
| **Ảnh hưởng cổng M1/M2/M3** | Không gắn cổng |
| **Ảnh hưởng contract / cascade** | CASC-E-048, App ACK hậu kiểm |
| **Phát hành / quyền riêng tư** | App tải ảnh thẳng từ máy chủ Google, nên Google thấy địa chỉ IP của máy xem. Ảnh thuộc về người chụp, nhóm **chưa có quyền dùng**: chỉ dùng trong bản demo nội bộ |

Đo trên máy ngày 30/12/2026, khớp nơi bằng mã Google:

| Loại | Đang hiện | Có link ảnh | Tỉ lệ |
|---|---|---|---|
| Quán ăn, cà phê | 2.874 | 2.548 | 89% |
| Chỗ ở | 953 | 791 | 83% |

Thử 48 nơi nhiều đánh giá ở Đà Lạt: cả 48 link mở được, đa số ảnh có cạnh dài 1.600 px. Xem bằng mắt thì **39 ảnh dùng được, 9 ảnh phải bỏ**: 3 rõ mặt người, 5 có biển hiệu tên khác, 1 ảnh 360 độ.

## 4. Phương án

| | Nội dung | Công | Rủi ro |
|---|---|---|---|
| **A** | Lưu link ngoài ở bảng riêng, có cờ tắt; ghi nguồn "Google Maps" | 1 phiếu backend; App theo mã hiện tại không phải sửa | Chưa có quyền dùng ảnh. Link có thể hết hạn. Không xem từng ảnh thì khoảng 1/5 sai nơi hoặc rõ mặt người |
| **B** | Tải ảnh về Cloudinary | Như A, thêm lệnh nạp | Như A, và nhóm giữ bản sao ảnh chưa có quyền; tốn hạn mức kho |
| **C** | Tự chụp, xin ảnh cho 10–20 nơi sẽ mở lúc demo | Đi chụp, sửa nhẹ lệnh nạp | Các nơi khác vẫn không có ảnh |

## 5. Điều kiện của phương án A (Backend đề xuất)
1. Chỉ `dining`, `lodging`; ảnh ở kho luôn được ưu tiên.
2. `author = "Google Maps"`, `license = null`, `sourceUrl` là trang nơi đó. Không ghi giấy phép giả.
3. Cờ `PLACES_EXTERNAL_PHOTOS` mặc định tắt.
4. Trước khi mở cho người ngoài nhóm: tắt cờ và xoá hết dữ liệu ảnh ngoài.
5. Chủ quán hoặc người chụp yêu cầu gỡ thì xoá ảnh đó ngay.
6. Tệp link để ngoài git, như dữ liệu quét trước đây.

## 6. Câu hỏi cho chủ dự án
- **Q1.** Nạp cho mọi nơi có link, hay chỉ những ảnh đã có người xem? Đề xuất: chỉ ảnh đã xem, bắt đầu từ khoảng 50 nơi nhiều đánh giá nhất mỗi điểm đến. **Chốt:** nạp 300 ảnh đã xem, 50 nơi mỗi điểm đến; Bình duyệt 30/12/2026.
- **Q2.** BRULE-ATP-50 đòi ảnh phải có quyền dùng, ảnh Google Maps không đạt. **Chốt:** thêm ngoại lệ vào BRULE-ATP-50, chỉ cho bản demo nội bộ. Sang đồng ý, Bình báo lại 30/12/2026; chờ duyệt trên PR.

## 7. Kết cục

| | |
|---|---|
| **Phương án chọn** | Dùng ảnh Google Maps; cách làm A do Backend đề xuất |
| **Người quyết · ngày** | Bình chọn 30/12/2026; Sang đồng ý, Bình báo lại 30/12/2026; chờ Sang duyệt trên PR |
| **Delta hồ sơ** | BRD (BRULE-ATP-50) · ADR-E11 mục 12 · `place-api.md` v0.8 + CASC-E-048 · PRD backend FR-BE-64 · data-model · TASK-180 |
| **Branch / PR** | `backend/spec/anh-ngoai-demo` · travel-spec PR 233 |
| **Đã ghi DECISIONS** | 30/12/2026, ghi rõ chờ duyệt |

## 8. Bổ sung 31/12/2026: thêm điểm tham quan, nạp mọi nơi có link

Bình chọn 31/12/2026; chờ Sang duyệt trên PR.

- **Đổi gì:** ảnh ngoài dùng cho cả điểm tham quan chưa có ảnh ở kho (sửa §5 điều kiện 1). Nạp mọi nơi có link, không chỉ ảnh đã có người xem (sửa Q1). Điều kiện 2 → 6 của §5 giữ nguyên.
- **Vì sao:** 208 trong 300 điểm tham quan App hiện đầu tiên chưa có ảnh (bản sao CSDL staging 30/12/2026).
- **Rủi ro:** đợt này có 3.950 ảnh, trong đó khoảng 550 ảnh đã xem bằng mắt. Phần còn lại có thể sai nơi hoặc rõ mặt người; ở lần thử trong §3 là 9 trong 48 ảnh. Thấy ảnh sai thì xoá dòng đó.
- **Delta hồ sơ:** BRD (BRULE-ATP-50) · ADR-E11 mục 12 · `place-api.md` v0.10 + CASC-E-060 · PRD backend FR-BE-64 · data-model · TASK-180.
