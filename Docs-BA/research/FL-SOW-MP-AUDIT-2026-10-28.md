# Báo cáo audit Feature List, SOW, Master Plan — AI Travel Planner

**Ngày audit:** 28/10/2026 · **Người yêu cầu:** Sang (chủ dự án) · **Chế độ:** audit chỉ đọc; Sang duyệt 28/10/2026 và các sửa đã áp dụng ở BRD v0.9, Feature List v2.3, SOW v0.6, Master Plan v1.3. Số liệu trong báo cáo là lúc audit (BRD v0.8: 87 mã, 29 AC).

**Đối tượng:**
- [feature-list.md](../feature-list.md) — v2.2
- [SOW-ai-travel-planner.md](../SOW-ai-travel-planner.md) — Nháp v0.5
- [master-plan.md](../master-plan.md) — v1.2

**Requirement làm thước đo** (khi vênh: DECISIONS.md > Docs-BA):
- [BRD v0.8](../BRD-ai-travel-planner.md): 87 mã yêu cầu mục 8, 56 quy tắc BRULE mục 9, 29 AC-ATP mục 16b. `requirements.md` đã bị BRD thay, chỉ còn giá trị lịch sử nên không dùng làm thước.
- [DECISIONS.md](../../afp-ecosystem/progress/DECISIONS.md) và [PRD-GD1](../../afp-ecosystem/prd/PRD-GD1.md) làm căn cứ cho điểm BRD chưa cập nhật.

**Cách làm:** đọc cả bốn tài liệu; script đối chiếu mã giữa BRD, Feature List và SOW (ghép mã, giai đoạn, MoSCoW, AC); tìm chuỗi để kiểm tham chiếu phiên bản và ngày.

**Mức độ:** **Chặn ký** (mâu thuẫn với requirement hoặc cam kết không có nguồn) · **Nên sửa** (lệch, lỗi thời, tiêu chí chưa đo được) · **Gợi ý** (không bắt buộc).

---

## 1. Kết luận

**Chưa nên ký SOW v0.5 và chưa chốt Feature List, Master Plan.** Có 2 phát hiện Chặn ký, 9 Nên sửa, 5 Gợi ý. Gốc của cả hai mục Chặn ký là cùng một việc: các quyết định ngày 23/10 và 26/10 đã vào PRD-GD1 và SOW nhưng chưa vào BRD và Feature List. DECISIONS 26/10 đã giao việc này cho BRD v0.9; BRD vẫn là v0.8.

Số tính năng, giai đoạn, ưu tiên và ngày cổng của cả ba tài liệu đang **khớp** BRD. Phần lệch nằm ở nội dung mô tả, quy tắc và tham chiếu.

Phần đã đúng, kiểm bằng script hoặc đối chiếu từng dòng:

| Hạng mục | Kết quả |
| --- | --- |
| 37 tính năng: FL-01 đến 37 = SOW-xx (37 dòng mục 12) | Khớp 1–1 |
| Giai đoạn của 37 tính năng giữa Feature List, SOW, BRD | Khớp cả 37 |
| Mã BRD của từng tính năng: dòng SOW so với dòng Feature List | Giống hệt cả 37 (chỉ so mã BR, SR, FR, NFR, TR) |
| 87 mã yêu cầu BRD mục 8 có mặt ở SOW mục 12 | Đủ 87/87, không mã lạ |
| MoSCoW của Feature List so với BRD | Khớp cả 37 (FL-31, 32, 33 là NFR, BRD ghi Must) |
| Số tính năng 26 · 6 · 5 = 37; GĐ1 19 Must · 5 Should · 2 Could | Khớp ở Feature List mục 4, Master Plan mục 3 và 4, SOW mục 3, 5, 12 |
| Ngày cổng M1 12/11 · M2 26/11 · M3 10/12/2026 | Khớp ba tài liệu và DECISIONS 25/10; không còn ngày 19/11 ngoài change log |
| Danh sách AC-ATP ở SOW mục 5.2 | Khớp BRD 16b: 18 AC ở GĐ1, 5 ở GĐ2, 6 ở GĐ3 = 29 |
| Mục tiêu OBJ-ATP-02, 01, 10, 20, 30 ở SOW mục 1 | Khớp BRD mục 4 |
| Khả năng và tác động 11 rủi ro ở SOW mục 7 | Khớp BRD mục 15 (kể cả RISK-ATP-09 lên Cao) |
| Chi phí dự án | Không có ở cả ba tài liệu |

---

## 2. Chặn ký

### C1. SOW cam kết ba việc mà BRD và Feature List không có

- **Vị trí:** SOW-50 (nút báo phương án AI không phù hợp), SOW-60 (xác nhận đủ 18 tuổi và đồng ý điều khoản; mật khẩu từ 8 ký tự; khoá 15 phút sau 5 lần sai), SOW mục 4.1.4.
- **Căn cứ:** DECISIONS 26/10 quyết đưa F-GD1-39, F-GD1-40, mật khẩu ≥8 và khoá 15 phút vào BRD v0.9 dưới 4 mã mới (FR-ATP-29, FR-ATP-111, NFR-ATP-06, NFR-ATP-07). BRD hiện vẫn v0.8, chưa có 4 mã này. PRD-GD1 mục 5 ghi F-GD1-39 thuộc FL-31 và FL-34, F-GD1-40 thuộc FL-07 và FL-34, "không thêm tính năng vào SOW". Feature List không có chữ nào về 18 tuổi, mật khẩu, khoá đăng nhập hay báo phương án (tìm chuỗi: 0 kết quả ở feature-list.md và master-plan.md).
- **Vì sao chặn ký:** SOW mục 12 không có mã BRD nào cho ba việc này, SOW mục 5.2 không có AC, và BRD mục 14 không có nguồn chính sách nội dung AI của Google Play (chỉ có N1 đến N4). Ký SOW thì chủ dự án cam kết thứ không truy vết được về requirement.
- **Đề xuất sửa:**
  1. BRD v0.9: thêm 4 mã, AC Given/When/Then, nguồn chính sách Google Play cho nút báo AI.
  2. Feature List: thêm vào mô tả FL-31 (18+, mật khẩu, khoá), FL-07 và FL-34 (báo phương án); cột mã BRD thêm 4 mã. Không thêm FL mới, số 26 giữ nguyên.
  3. SOW: thêm 4 mã vào dòng SOW-50, SOW-60 ở mục 12; thêm AC tương ứng vào mục 5.2.
- **Lưu ý:** DECISIONS không ghi rõ mã nào ứng với việc nào; thứ tự ghép trên là suy ra từ thứ tự trong dòng quyết định. Cần Sang xác nhận khi viết BRD v0.9.

### C2. FL-15 và FL-03 trái BRD v0.8 và DECISIONS

- **FL-15:** ghi "mở lại trên thiết bị đang dùng". BRD FR-ATP-34 và BRULE-ATP-36 ghi "đăng nhập trên bất kỳ thiết bị nào", SOW-30 đã sửa theo. DECISIONS 26/10 ghi rõ cần "sửa BRD, FL-15 theo OQ-05". Feature List chưa sửa.
- **FL-03:** ghi "bản sao lưu và nhật ký xoá theo chu kỳ" và "chu kỳ sao lưu chọn ở PRD (Q-25)"; Feature List mục 6 vẫn liệt Q-25 là thông tin còn thiếu. BRD đã đóng Q-25 từ 23/10: sao lưu và nhật ký xoá trong tối đa 30 ngày (BRULE-ATP-42). FL-03 cũng chưa nêu xoá qua web xử lý tối đa 7 ngày (BRULE-ATP-49), SOW-03 đã nêu.
- **Đề xuất sửa:** FL-15 thành "mở lại trên mọi thiết bị khi đăng nhập"; giữ ghi chú "không đồng bộ offline hay thời gian thực giữa nhiều thiết bị". FL-03 ghi 30 ngày và 7 ngày; bỏ Q-25 khỏi mục 6.
- **Cùng gốc ở BRD:** BRD mục 5 (dòng "Lưu và mở lại phương án đã chọn trên thiết bị đang dùng") vẫn là câu cũ, mâu thuẫn FR-ATP-34 ngay trong BRD. Sửa cùng BRD v0.9.

---

## 3. Nên sửa

### S1. Feature List thiếu 7 quy tắc nghiệp vụ BRULE-ATP-43 đến 49

Script: 7 quy tắc này không xuất hiện ở dòng Feature List nào. BRD mục 19b gán chúng vào 5 feature:

| Feature | Mã BRD ghi nhưng Feature List chưa có | Nội dung cần thêm vào mô tả |
| --- | --- | --- |
| FL-03 | BRULE-ATP-49 | Xoá qua web: email + mã xác minh, xử lý tối đa 7 ngày |
| FL-04 | BRULE-ATP-43, 44 | Số điểm đến không vượt số ngày; hệ thống tự chia ngày, mỗi điểm đến ≥1 ngày |
| FL-07 | BRULE-ATP-45, 47 | Khung giờ 08:00–21:00; mỗi ngày có ≥1 hoạt động có giờ; quy tắc khi hoà tổng ước tính |
| FL-13 | BRULE-ATP-46, 47 | Công thức chi phí (phòng, bữa, vé, xe); dự phòng làm tròn lên 1.000 VND |
| FL-15 | BRULE-ATP-48 | Đổi thông tin chuyến đi khi đã có lịch trình: giữ lịch cũ, cảnh báo lệch |

SOW đã có phần lớn nội dung này (SOW-03, 10, 20); lệch nằm ở Feature List, tài liệu dùng làm đầu vào cho PRD và Design Spec.

### S2. Phiên bản căn cứ lệch

| Tài liệu | Ghi | Thực tế |
| --- | --- | --- |
| Feature List, dòng "Căn cứ" | BRD v0.7 | BRD v0.8 |
| Master Plan, dòng "Căn cứ" | BRD v0.7 | BRD v0.8 |
| BRD §0 và §19a (nguồn, cần sửa cùng) | SOW v0.4 · PRD-GD1 v1.7 | SOW v0.5 · PRD-GD1 v2.2 (DECISIONS 26/10) |

### S3. Master Plan mục 7 "Tài liệu kế tiếp" đã lỗi thời

Mục 7 vẫn liệt "SOW v0.3" là việc sắp làm. SOW đã là v0.5; PRD-GD1 và các ADR đã có. Đề xuất đổi thành bảng trạng thái (đã có, đang làm, chưa làm) hoặc bỏ mục này.

### S4. Master Plan và Feature List chưa có ngoại lệ ngày của closed testing

Master Plan mục 4 viết "Chỉ ngày của ba cổng M1, M2, M3 được ghi", còn SOW v0.5 ghi thêm hai ngày: mở closed testing chậm nhất 29/10/2026 và nộp xin production 12/11/2026. DECISIONS 25/10 gọi đây là "ngoại lệ có tên" của quy tắc bỏ ngày mức bước. Master Plan G2 và FL-34 không có ngày nào, nên người đọc Master Plan không thấy mốc ràng buộc cả M1.
**Đề xuất:** thêm vào Master Plan mục 4 (G2) và ghi chú FL-34: "Mốc có ngày ngoài ba cổng: mở closed testing chậm nhất 29/10/2026, nộp xin production 12/11/2026 (không có ngày đệm)."
**Lưu ý thời điểm:** mốc 29/10 là ngày mai.

### S5. Master Plan mục 6: RISK-ATP-09 ghi ảnh hưởng sai cổng

Master Plan gộp RISK-ATP-08 và 09 vào một dòng, cột ảnh hưởng ghi "Cổng M2". SOW v0.5 và BRD hiệu chỉnh 28/10 xác định RISK-ATP-09 ảnh hưởng cổng M1: nộp xin production ngày 12/11 trùng cổng, không có ngày đệm; bộ đếm 14 ngày đứt thì ngày nộp trượt theo. Nên tách dòng RISK-ATP-09 và ghi M1.

### S6. Độ sẵn sàng 99,5% có vẻ nằm trong UAT cổng M1

FL-32 là Must GĐ1, Master Plan G5 ghi "UAT 26 feature". Nhưng SOW-61 v0.5 đã làm rõ: độ sẵn sàng đo từ tháng đầu sau khi công khai, không thuộc UAT cổng M1, và SOW mục 5.2 ghi chỉ số này không phải tiêu chí của cổng nào. Feature List và Master Plan chưa nói điều này, nên "26/26 qua UAT" đọc ra thành gồm cả chỉ số không đo được trước M1. Thêm một dòng ghi chú ở FL-32 và Master Plan G5.

### S7. SOW mục 5.2 chỉ viện dẫn AC ở BRD 16b, trong khi 16 tính năng không có AC-ATP nào

Script ghép mã BRD của từng feature với cột ánh xạ của 29 AC-ATP:

| Giai đoạn | Tính năng không có AC-ATP |
| --- | --- |
| GĐ1 (13) | FL-06, 08, 09, 10, 12, 18, 20, 30, 31, 32, 33, 34, 36 |
| GĐ2 (2) | FL-19, 37 |
| GĐ3 (1) | FL-26 |

FL-32 và FL-33 có ngưỡng đo ở BRD mục 16, nên thực chất chỉ 11 tính năng GĐ1 không có tiêu chí nào ở mục 16 và 16b. Mỗi mã yêu cầu ở BRD mục 8 vẫn có cột "Tiêu chí chấp nhận", nhưng SOW mục 5.2 viết "toàn bộ tiêu chí nghiệm thu BRD mục 16b đạt", nên các tính năng trên không có chỗ đo ở cổng.
**Đề xuất:** SOW mục 5.2 viện dẫn thêm cột "Tiêu chí chấp nhận" của BRD mục 8 cho mọi mã; hoặc BRD v0.9 bổ sung AC cho các tính năng trên (ưu tiên GĐ1).

### S8. Master Plan mục 2: bảng khối ↔ feature không khớp Feature List

Feature List đánh dấu "AI đề xuất" cho 13 feature: FL-07, 08, 10, 11, 12, 18, 19, 20, 21, 23, 24, 26, 37. Dòng "Dịch vụ AI" ở Master Plan chỉ liệt FL-07, 08, 20, 21, 23, 26, thiếu 7 feature (FL-10, 11, 12, 18, 19, 24, 37). Dòng "Ứng dụng Android" dừng ở FL-22 và FL-30, FL-36, thiếu giao diện của FL-23 đến 29, 37. Sửa theo Feature List.

### S9. TR-ATP-01 (BRD) viết "trước cổng M1" nhưng ngày nộp là 12/11

TR-ATP-01 AC ghi "đã nộp xin production trước cổng M1 (12/11/2026)". SOW, Master Plan và DECISIONS đều xếp ngày nộp là 12/11, trùng cổng, là ngày sớm nhất đủ 14 ngày. Chữ "trước" loại trừ chính ngày 12/11. Sửa ở BRD thành "đến hết ngày cổng M1"; SOW mục 5.1 đã viết đúng ý ("đã nộp xin production" tại cổng).

---

## 4. Gợi ý

- **G1.** "Chờ chủ dự án xác nhận" còn nguyên ở các dòng đổi ngày cổng: Feature List (2 dòng, mục 7), SOW (2 dòng v0.4 hiệu chỉnh), BRD (3 dòng). DECISIONS ghi Sang đã xác nhận ngày 26/10/2026. Đổi thành "Sang xác nhận 26/10/2026".
- **G2.** Master Plan nguyên tắc 4 mô tả phương án hợp lệ thiếu điều kiện "mỗi ngày có ít nhất 1 hoạt động có giờ" (BRD mục 18, SOW thuật ngữ đã có).
- **G3.** Master Plan không có bảng lịch sử thay đổi (chỉ có chú thích trên dòng phiên bản), trong khi Feature List và SOW có. Nên thêm để truy vết các lần chỉnh 23/10, 24/10, 25/10.
- **G4.** SOW mục 7 bỏ RISK-ATP-07 (không xoá được ngay ở bản sao lưu), BRD mục 15 có. Có thể chấp nhận vì Q-25 đã đóng; nên ghi một dòng "đã giảm thiểu bằng BRULE-ATP-42".
- **G5.** BRD RISK-ATP-01 ghi "đo từ cuối G2 (Master Plan)". Master Plan G2 là bước mở closed testing; bộ kiểm thử chạy ở G3 ngay khi luồng AI chạy được. Sửa BRD cho khớp Master Plan.

---

## 5. Thứ tự xử lý đề xuất

| # | Việc | Tài liệu | Chặn |
| --- | --- | --- | --- |
| 1 | BRD v0.9: 4 mã mới + AC (C1), sửa mục 5 "thiết bị đang dùng" (C2), TR-ATP-01 (S9), tham chiếu phiên bản (S2), RISK-ATP-01 (G5), AC cho tính năng thiếu (S7) | BRD | Là gốc của C1, C2 |
| 2 | Feature List v2.3: FL-03, 04, 07, 13, 15, 31, 34 + mục 6 + căn cứ BRD v0.9 (C1, C2, S1, S2, S4, S6) | Feature List | Sau bước 1 |
| 3 | SOW v0.6: mã mới ở mục 12, AC ở mục 5.2 (C1, S7) | SOW | Sau bước 1 |
| 4 | Master Plan v1.3: S2 đến S6, S8, G2, G3 | Master Plan | Sau bước 2 |

Sau bước 1 đến 3, chạy lại script đối chiếu mã để xác nhận 7 mã BRULE-43 đến 49 và 4 mã mới đã có ở Feature List và SOW. Số tính năng 26 · 6 · 5 không đổi nếu duyệt theo PRD-GD1 v1.5 (không thêm FL mới).
