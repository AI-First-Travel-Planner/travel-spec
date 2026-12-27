# Solution Direction & Master Plan — AI Travel Planner

**Phiên bản:** v1.3 — 28/10/2026 (lịch sử thay đổi ở mục 8) · **Chủ dự án:** Sang
**Căn cứ:** [BRD v0.9](./BRD-ai-travel-planner.md) · [Feature List v2.3](./feature-list.md)
**Phạm vi tài liệu:** định hướng giải pháp, cấu trúc module, phân kỳ, cổng nghiệm thu và phụ thuộc. Không chọn công nghệ hay nhà cung cấp; việc này thuộc PRD và Technical Spec.

## 1. Định hướng giải pháp

AI Travel Planner là ứng dụng Android giúp du khách lập lịch trình trong nước. Người dùng nhập điểm đến, ngày đi, ngày về và ngân sách. Hệ thống tạo tối đa 3 phương án theo ngày, khác nhau ở nhịp đi, kèm chi phí ước tính so với ngân sách. Sản phẩm triển khai qua 3 giai đoạn, cổng cuối ngày 10/12/2026, mỗi giai đoạn kết thúc bằng một cổng nghiệm thu. Mục tiêu số một của Giai đoạn 1 là AI tạo được lịch trình.

**Nguyên tắc giải pháp**

| # | Nguyên tắc | Căn cứ BRD |
|---|---|---|
| 1 | AI đề xuất, người dùng quyết định. Hệ thống không tự thay đổi lịch trình. | BR-ATP-30, BRULE-ATP-01 |
| 2 | Minh bạch dữ liệu thiếu. Không đoán giờ mở cửa, thời lượng hay giá; ghi rõ "chưa xác định", "chưa gồm", "ước tính chưa đủ". | BRULE-ATP-13, 19, 33, 37 |
| 3 | Ngân sách là giới hạn mềm. Được vượt, nhưng phải nêu số tiền vượt. | BRULE-ATP-11, 17 |
| 4 | Lập lịch có ràng buộc thật. Phương án hợp lệ phải đúng số ngày, không chồng giờ, không ngoài giờ mở cửa đã biết, và mỗi ngày có ít nhất 1 hoạt động có giờ. | FR-ATP-20, 55; BRD mục 18 |
| 5 | Phạm vi hẹp, dữ liệu sâu. 6 điểm đến lúc ra mắt, mỗi điểm đến đủ dữ liệu để tạo phương án hợp lệ. | TR-ATP-02 |
| 6 | Sẵn sàng cho Google Play ngay từ thiết kế: xoá tài khoản trong ứng dụng và qua web, chính sách quyền riêng tư, khai báo an toàn dữ liệu, nút báo phương án AI không phù hợp. | FR-ATP-09, 29, 110; TR-ATP-04, 05 |
| 7 | Giai đoạn sau dùng lại nền của giai đoạn trước: tài khoản, chuyến đi, lịch trình của GĐ1 là đầu vào cho GĐ2, GĐ3. | BRD mục 13 |

## 2. Kiến trúc mức khối

Các khối dưới đây là vai trò trong giải pháp. Nhà cung cấp và công nghệ cụ thể chọn ở PRD và Technical Spec.

```mermaid
flowchart LR
  U[Du khách] --> App[Ứng dụng Android]
  App --> S[Máy chủ]
  S --> AI[Dịch vụ AI]
  S --> P[Dữ liệu địa điểm, giờ mở cửa, thời lượng, giá]
  S --> M[Dịch vụ bản đồ và tuyến đường]
  S --> E[Dịch vụ gửi email]
  S --> N[Thông báo đẩy - GĐ2]
  S --> WX[Thời tiết - GĐ3]
  S --> IMG[Lưu trữ ảnh - GĐ3]
  App --> G[Đăng nhập Google]
  App --> LOC[Vị trí thiết bị - GĐ3]
  W[Trang web: xoá tài khoản, chính sách quyền riêng tư] --> S
  App --> GP[Google Play]
```

| Khối | Vai trò | Giai đoạn | Feature |
|---|---|---|---|
| Ứng dụng Android | Giao diện người dùng, lưu phiên, bản đồ; lưu cục bộ khi offline (GĐ2) | GĐ1 → GĐ3 | FL-01 đến 31, 36, 37 |
| Máy chủ | Tài khoản, chuyến đi, lập lịch, xếp hạng, ước tính chi phí, xoá dữ liệu; cộng đồng và nhóm (GĐ3) | GĐ1 → GĐ3 | FL-01 đến 16, 19, 25 đến 29, 31, 32 |
| Dịch vụ AI | Sinh phương án, chatbot, gợi ý theo hoàn cảnh | GĐ1 → GĐ3 | FL-07, 08, 10, 11, 12, 18, 19, 20, 21, 23, 24, 26, 37 |
| Dữ liệu địa điểm | Địa điểm, giờ mở cửa, thời lượng, giá, đánh giá, đường dẫn nhà cung cấp cho 6 điểm đến | GĐ1 | FL-10 đến 14, 30, 35 |
| Bản đồ và tuyến đường | Toạ độ, tuyến, thời gian và khoảng cách | GĐ1 | FL-09, 17, 18, 37 |
| Gửi email | Xác minh email, đặt lại mật khẩu | GĐ1 | FL-01 |
| Trang web | Yêu cầu xoá tài khoản, chính sách quyền riêng tư | GĐ1 | FL-03, 31 |
| Thông báo đẩy | Nhắc lịch, cảnh báo chi tiêu | GĐ2 | FL-28, 29 |
| Vị trí thiết bị, thời tiết | Cảnh báo trễ, gợi ý gần, hoạt động thay thế | GĐ3 | FL-23, 24 |
| Lưu trữ ảnh, kiểm duyệt | Bài đăng cộng đồng, báo cáo vi phạm | GĐ3 | FL-25 |

## 3. Module → feature

| Module | GĐ1 — Must | GĐ1 — Should | GĐ1 — Could | GĐ2 | GĐ3 |
|---|---|---|---|---|---|
| M1 Tài khoản và hồ sơ | FL-01, 02, 03 | Google, xác minh email (trong FL-01) | — | — | — |
| M2 Tạo chuyến đi | FL-04, 05, 06 | — | — | — | — |
| M3 Lập lịch trình AI | FL-07, 09, 11, 13, 14 | FL-08, 10, 12 | FL-30 | — | — |
| M4 Lưu và chỉnh sửa | FL-15, 16 | — | FL-20; đánh dấu cố định (FL-16) | FL-19, 21 | — |
| M5 Bản đồ và thứ tự điểm đến | FL-17 | FL-18 | — | FL-22, 37 | — |
| M6 Gợi ý thời gian thực | — | — | — | — | FL-23, 24 |
| M7 Mạng xã hội | — | — | — | — | FL-25 |
| M8 Gợi ý cộng đồng | — | — | — | — | FL-26 |
| M9 Chuyến đi nhóm | — | — | — | — | FL-27 |
| M10 Chi tiêu thực tế | — | — | — | FL-28 | — |
| M11 Thông báo | — | — | — | FL-29 | — |
| M12 Phát hành và tuân thủ | FL-35 | FL-36 | — | — | FL-34 |
| M13 Chất lượng, bảo mật, vận hành | FL-31, 32, 33 | — | — | — | — |
| **Số feature** | 18 | 5 | 2 | 6 | 6 |

## 4. Phân kỳ

Giai đoạn sau chỉ bắt đầu khi giai đoạn trước đạt cổng. Chỉ ngày của ba cổng M1, M2, M3 được ghi; các bước bên trong giai đoạn không gắn ngày. Ngoại lệ có tên: điều kiện ngoài của Google cho phát hành ở GĐ3, bước 12 người thử × 14 ngày phải mở chậm nhất 26/11/2026 để kịp nộp xin production ở cổng M3 (chủ dự án quyết 28/10/2026).

| Giai đoạn | Số feature | Cổng |
|---|---|---|
| GĐ1 | 25 | M1: 12/11/2026 |
| GĐ2 | 6 | M2: 26/11/2026 |
| GĐ3 | 6 | M3: 10/12/2026 |

### Giai đoạn 1 — AI tạo được lịch trình, cổng M1 ngày 12/11/2026

**Mục tiêu số một: AI tạo được lịch trình** cho chuyến đi thật trên 6 điểm đến (OBJ-ATP-02). Mọi bước của GĐ1 ưu tiên luồng tạo chuyến đi → AI tạo phương án → chọn và lưu, trước các phần khác.

| Bước | Nội dung | Đầu ra | Điều kiện chuyển |
|---|---|---|---|
| G1 Đặc tả gọn | Chọn nhà cung cấp; PRD và Technical Spec GĐ1; chính sách quyền riêng tư; bản khung (đăng nhập, tạo chuyến đi) | PRD, Technical Spec được duyệt; bản khung chạy được | Nhà cung cấp đã chọn |
| G2 Bản thử APK | Phân phối bản khung (đăng nhập, tạo chuyến đi) cho người thử bằng APK cài trực tiếp, bản staging; cập nhật bản dần | Người thử cài và dùng được bản khung | Bản khung chạy được |
| G3 Xây dựng Must | Làm trước luồng AI tạo lịch trình (FL-04 đến 07, 13, 14, 15) trên dữ liệu mẫu 1 điểm đến; sau đó các Must còn lại. Design Spec làm song song theo từng màn hình | Luồng đầu–cuối: tạo chuyến đi → AI tạo 3 phương án → lưu → sửa → bản đồ | Tiêu chí nghiệm thu BRD 16b của Must đạt trên môi trường thử |
| G4 Hoàn thiện | Should, Could; dữ liệu 6 điểm đến; bộ kiểm thử 20 chuyến; đo hiệu năng | Kết quả bộ kiểm thử, kết quả đo p95 | OBJ-ATP-02, 01, 10, 20 đạt |
| G5 Nghiệm thu | UAT 25 feature (độ sẵn sàng 99,5% đo từ tháng đầu sau khi công khai, không thuộc UAT); tài liệu vận hành | Biên bản UAT | Đạt cổng M1 |

GĐ1 không phát hành trên Google Play; bản thử phân phối ngoài Google Play. Phát hành Google Play thuộc GĐ3 (FL-34).

### Giai đoạn 2 — mở rộng trên dữ liệu lịch trình đã có, cổng M2 ngày 26/11/2026

6 feature, dùng lại dữ liệu lịch trình của GĐ1 và không cần quyền thiết bị mới ngoài thông báo:

| Feature | Lý do xếp vào GĐ2 |
|---|---|
| FL-21 Chatbot, FL-19 tối ưu theo yêu cầu | Dùng lại lập lịch và ước tính chi phí của GĐ1 |
| FL-37 Tối ưu mọi điểm dừng | Mở rộng thứ tự điểm đến (FL-18) của GĐ1 |
| FL-22 Offline | Dùng lại lịch trình đã lưu (FL-15) |
| FL-28 Chi tiêu thực tế, FL-29 Nhắc lịch | Gắn với chuyến đi đang diễn ra; dùng ngân sách và lịch trình đã có |

### Giai đoạn 3 — cần quyền vị trí, dữ liệu cộng đồng hoặc phân quyền nhóm, cổng M3 ngày 10/12/2026

6 feature:

| Feature | Lý do xếp vào GĐ3 | Cần chốt trước khi viết PRD GĐ3 |
|---|---|---|
| FL-23 GPS, FL-24 Thời tiết | Cần quyền vị trí nền và chính sách quyền riêng tư vị trí | Q-07 |
| FL-25 Mạng xã hội | Cần kiểm duyệt nội dung và lưu trữ ảnh | Q-08 |
| FL-26 Gợi ý cộng đồng | Phụ thuộc dữ liệu công khai từ FL-25 | Q-30 |
| FL-27 Chuyến đi nhóm | Cần phân quyền và xử lý xung đột chỉnh sửa | Q-09 |
| FL-34 Phát hành Google Play | Chuyển từ GĐ1 theo quyết định 28/10/2026; cổng M3 đòi nộp xin production, công khai sau khi Google duyệt. Điều kiện ngoài: tài khoản cá nhân mới phải chạy 12 người thử × 14 ngày, mở chậm nhất 26/11/2026 | Q-19 |

**Khi bị trễ:** chuyển feature Could, rồi Should, sang giai đoạn sau bằng Change Request; không chuyển Must. **Khi cổng không đạt:** khắc phục trong 3 ngày làm việc rồi nghiệm thu lại theo tiêu chí ban đầu; giai đoạn sau dời tương ứng. Chi tiết ở [SOW](./SOW-ai-travel-planner.md) mục 5 và 10.

## 5. Phụ thuộc chính

```mermaid
flowchart TD
  NCC[Chọn nhà cung cấp] --> DATA[Dữ liệu 6 điểm đến FL-35]
  NCC --> AI[AI tạo lịch trình FL-07]
  DATA --> AI
  DATA --> HOURS[Giờ mở cửa, thời lượng FL-14]
  HOURS --> AI
  AUTH[Tài khoản FL-01] --> TRIP[Tạo chuyến đi FL-04]
  TRIP --> AI
  AI --> SAVE[Lưu lịch trình FL-15]
  SAVE --> EDIT[Sửa tay FL-16]
  AI --> MAP[Bản đồ FL-17]
  AUTH --> DEL[Xoá tài khoản FL-03]
  CT[12 người thử x 14 ngày: điều kiện ngoài Google, mở chậm nhất 26/11] --> GP[Nộp xin production FL-34]
  QA[Bộ kiểm thử FL-33] --> M1
  AI --> M1{Cổng M1 12/11}
  M1 --> GD2[GĐ2: chatbot, offline, chi tiêu, nhắc lịch]
  GD2 --> M2{Cổng M2 26/11}
  M2 --> GD3[GĐ3: GPS, thời tiết, cộng đồng, nhóm, phát hành Google Play]
  GP --> GD3
  GD3 --> M3{Cổng M3 10/12}
```

| Phụ thuộc | Chặn | Phải xong trước |
|---|---|---|
| Chọn nhà cung cấp AI, bản đồ, dữ liệu địa điểm, email | G3 | Bước G3 |
| Tài khoản Google Play và 12 người thử trên Google Play (điều kiện ngoài của Google, tài khoản cá nhân) | Nộp xin production | Mở chậm nhất 26/11/2026 |
| Dữ liệu mẫu 1 điểm đến | Luồng AI tạo lịch trình | Luồng AI tạo lịch trình |
| Nguồn dữ liệu đủ giờ mở cửa, thời lượng, giá cho 6 điểm đến | FL-07, 13, 14, 33 | Cổng M1 |
| Google duyệt đơn xin production | Công khai trên Google Play | Sau cổng M3, không gắn ngày |
| Nghị định hướng dẫn Luật 91/2025/QH15 | FL-31, chính sách quyền riêng tư; FL-23, 25 | Nộp xin production (Q-19) |
| Q-07, Q-08, Q-09, Q-30 | PRD GĐ3 | Viết PRD GĐ3 |

## 6. Rủi ro chính

Chi tiết ở BRD mục 15.

| Rủi ro | Ảnh hưởng tới Master Plan | Giảm thiểu |
|---|---|---|
| RISK-ATP-06 25 feature ở GĐ1, 6 feature ở GĐ2, 6 feature ở GĐ3 | Cổng M1, M2, M3 | Làm luồng AI tạo lịch trình trước; chuyển Could, rồi Should sang giai đoạn sau bằng Change Request |
| RISK-ATP-02 Dữ liệu ngoài thiếu hoặc sai | G3, G4 | Chọn nguồn dữ liệu trong G1, thử trước với 1 điểm đến |
| RISK-ATP-03 Chọn nhà cung cấp muộn | G3 | Chốt trước bước G3 |
| RISK-ATP-08 Điều kiện ngoài của Google (12 người thử × 14 ngày, rồi xét duyệt) làm trễ nộp xin production hoặc công khai | Cổng M3: GĐ3 chỉ dài 14 ngày nên không có ngày đệm; đứt bộ đếm thì ngày nộp trượt qua cổng | Mở chậm nhất 26/11/2026; mời nhiều hơn 12 người; nộp ngay khi đủ 14 ngày; dùng tài khoản tổ chức nếu có thì được miễn |
| RISK-ATP-01 Chất lượng gợi ý không đạt 2/3 | G4 | Chạy bộ kiểm thử ngay khi luồng AI tạo lịch trình chạy được |
| RISK-ATP-12 Cổng không đạt, kéo lùi giai đoạn sau | GĐ2, GĐ3 | Khắc phục trong 3 ngày làm việc; giai đoạn sau dời tương ứng |

## 7. Chuỗi tài liệu

| Tài liệu | Vai trò | Vị trí | Trạng thái |
|---|---|---|---|
| BRD | Yêu cầu nghiệp vụ, quy tắc, tiêu chí nghiệm thu | [BRD](./BRD-ai-travel-planner.md) | v0.9, nháp chờ ký |
| Feature List | Phạm vi theo module và feature | [Feature List](./feature-list.md) | v2.3 |
| SOW | Phạm vi công việc, cổng M1, M2, M3, nghiệm thu | [SOW](./SOW-ai-travel-planner.md) | v0.6, nháp chờ ký |
| PRD giai đoạn | FR, tiêu chí nghiệm thu, dữ liệu, tích hợp theo giai đoạn | `afp-ecosystem/prd/` | GĐ1 đã có; GĐ2, GĐ3 chưa viết |
| Quyết định kỹ thuật | Tech stack, kiến trúc, nhà cung cấp | `afp-ecosystem/ecosystem-adrs/` | Xem DECISIONS.md |
| Design Spec | Màn hình và luồng | `afp-design/` | Theo từng nhóm feature |

## 8. Lịch sử thay đổi

**v1.3 hiệu chỉnh (27/12/2026)**
- Mục 1: ba phương án theo nhịp đi thay cách xếp theo ngân sách (CR-015). Bình chốt hướng 27/12/2026, chờ Sang duyệt.

**v1.3 (28/10/2026)**
- Theo audit 28/10/2026 và quyết định 28/10/2026. Ngày ba cổng không đổi.
- Căn cứ đổi sang BRD v0.9, Feature List v2.3.
- Chủ dự án quyết 28/10/2026: phát hành Google Play chuyển sang GĐ3, bỏ closed testing khỏi phạm vi. Số feature đổi từ 26 · 6 · 5 thành 25 · 6 · 6; FL-34 sang GĐ3; bỏ mốc 29/10 và 12/11; bước G2 thành bản thử APK; cổng M3 đòi nộp xin production.
- Mục 4: ghi một ngoại lệ có tên cho điều kiện ngoài của Google (bước 12 người thử × 14 ngày mở chậm nhất 26/11/2026).
- Mục 6: bỏ RISK-ATP-09, viết lại RISK-ATP-08 cho cổng M3.
- Mục 4, bước G5: độ sẵn sàng 99,5% không thuộc UAT cổng M1.
- Mục 2: bảng khối ↔ feature khớp Feature List (dịch vụ AI 13 feature; ứng dụng gồm FL-23 đến 29, 37).
- Mục 1: nguyên tắc 4 thêm "mỗi ngày có ít nhất 1 hoạt động có giờ"; nguyên tắc 6 thêm nút báo phương án AI.
- Mục 7: đổi "Tài liệu kế tiếp" (SOW v0.3) thành bảng chuỗi tài liệu.

**v1.2 (23/10/2026)**
- Hiệu chỉnh 24/10/2026: bỏ ngày mức bước, giữ ngày ba cổng.
- Hiệu chỉnh 25/10/2026: đổi ngày cổng M2 thành 26/11, M3 thành 10/12/2026 (Sang xác nhận 26/10/2026).
