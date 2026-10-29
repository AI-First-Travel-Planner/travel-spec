# Báo cáo audit SOW — AI Travel Planner v0.4

**Ngày audit:** 28/10/2026 · **Người yêu cầu:** Sang (chủ dự án) · **Chế độ:** chỉ đọc — chưa sửa SOW, chờ chủ dự án duyệt báo cáo.

**Đối tượng:** [SOW-ai-travel-planner.md](../SOW-ai-travel-planner.md), Nháp v0.4.
**Thước đo:** [SOW-TEMPLATE.md](./SOW-TEMPLATE.md), gồm các khối HƯỚNG DẪN trong mẫu.
**Nguồn đối chiếu** (khi vênh: DECISIONS.md > Docs-BA): [DECISIONS.md](../../afp-ecosystem/progress/DECISIONS.md) · [BRD v0.8](../BRD-ai-travel-planner.md) · [Feature List v2.2](../feature-list.md) · [Master Plan v1.2](../master-plan.md) · [PRD-GD1](../../afp-ecosystem/prd/PRD-GD1.md) · `atp-brd-constants`.

**Ba chiều chấm:** (a) đúng khung mẫu · (b) khớp nội dung với nguồn, ưu tiên số một · (c) chất lượng nội dung.

**Mức độ:** **Chặn ký** (mâu thuẫn nguồn, thiếu mục bắt buộc) · **Nên sửa** (lệch quy ước mẫu, tiêu chí chưa đo được, thiếu thuật ngữ) · **Gợi ý** (không bắt buộc).

---

## 1. Kết luận

**Chưa nên ký v0.4.** Có 2 phát hiện Chặn ký, 10 Nên sửa, 6 Gợi ý. Cả hai mục Chặn ký đều đến từ quyết định ngày 26/10/2026 mà SOW chưa ghi.

Phần SOW đã đúng, đã kiểm bằng đối chiếu từng dòng hoặc script:

| Hạng mục | Kết quả |
| --- | --- |
| Khung mục 1 → 9 (thứ tự, tên mục) và mục mở rộng 10 → 13 | Đủ, đúng thứ tự |
| Số tính năng 26 · 6 · 5 = 37 (Mục 3, 5.1, 5.2, 12, Feature List mục 4, Master Plan mục 3 và 4) | Khớp ở mọi nơi |
| MoSCoW GĐ1: 19 Must · 5 Should · 2 Could | Khớp Feature List mục 4 và Master Plan mục 3 |
| Ngày cổng M1 12/11 · M2 26/11 · M3 10/12/2026 | Khớp SOW, BRD, Feature List, Master Plan, DECISIONS (dòng 25/10) |
| Danh sách AC-ATP ở Mục 5.2 (GĐ1: 01–03, 10–14, 20–25, 30–32, 40 · GĐ2: 33, 41, 42, 90, 100 · GĐ3: 50, 51, 60, 61, 80, 81) | Khớp BRD mục 16b |
| Khả năng và tác động của 11 RISK-ATP trong Mục 7 | Khớp BRD mục 15 |
| Nhãn `AI đề xuất` | 13/13 tính năng khớp ghi chú "AI đề xuất" của Feature List |
| MoSCoW và FL-xx của 37 dòng truy vết (Mục 12) | Khớp Feature List |
| Chi phí dự án trong SOW | Không có |
| Tham chiếu tới tổ chức, dự án khác | Không có |

---

## 2. Chặn ký

### C1. Chưa ghi mốc mở closed testing 29/10/2026

- **Vị trí:** SOW-50 (Mục 4.1.4), Mục 3 (đoạn Giai đoạn 1), Mục 6, Mục 9 ("Ba điểm cần lưu ý").
- **Căn cứ:** DECISIONS 26/10: "ghi mốc closed testing 29/10 vào SOW, PRD"; DECISIONS 25/10: mở closed testing bằng bản khung "trước hết 29/10 = M1 − 14 ngày"; SOW-TEMPLATE 4.1.4 yêu cầu dòng "Mốc: mở closed testing dd/mm; nộp xin production dd/mm; công khai trước cổng M2". SOW hiện chỉ ghi "mở closed testing sớm".
- **Vì sao chặn ký:** M1 đòi "closed testing đủ 12 người và đã nộp xin production" (Mục 5.1). ADR-E08 ghi rõ cách đếm: ngày 1 là ngày người thử opt-in, ngày 14 là ngày thứ 14 liên tục, nộp xin production sớm nhất ngay sau ngày 14, "không có ngày đệm". Mở ngày 29/10 thì nộp ngày 12/11, trùng ngày cổng M1. Không có mốc trong SOW thì không ai kiểm được điều kiện này.
- **Đề xuất sửa:** thêm vào SOW-50 và Mục 3 một dòng: mở closed testing chậm nhất 29/10/2026 bằng bản khung; nộp xin production ngày 12/11/2026 (ngay sau đủ 14 ngày); công khai trước cổng M2. Thêm vào Mục 6: "Đủ 12 người thử đã opt-in từ ngày mở".
- **Lưu ý thời điểm:** tính đến 28/10/2026 chỉ còn một ngày tới mốc này.

### C2. SOW-03 không phản ánh quy trình xoá qua web đã chốt

- **Vị trí:** SOW-03 (Mục 4.1.1), BG-05 (Mục 5).
- **Căn cứ:** DECISIONS 26/10: "xoá qua web ≤7 ngày sau xác minh (app: ngay; sao lưu 30 ngày từ lúc xoá)"; BRD BRULE-ATP-49: người gửi nhập email tài khoản và mã xác minh gửi tới email đó, yêu cầu hợp lệ xử lý thủ công, hoàn tất trong tối đa 7 ngày, báo kết quả qua email.
- **Hiện trạng SOW-03:** "Gửi yêu cầu xoá qua trang web, không cần mở ứng dụng" rồi "Dữ liệu đang dùng xoá ngay", áp chung cho cả hai đường. Người đọc hiểu đường web cũng xoá ngay, trái với thời hạn xử lý 7 ngày.
- **Đề xuất sửa:** tách hai đường. Trong ứng dụng: xoá ngay sau xác nhận. Qua web: xác minh bằng mã gửi về email, xử lý trong tối đa 7 ngày, báo kết quả qua email. Giữ dòng 30 ngày cho bản sao lưu và nhật ký.

---

## 3. Nên sửa

### S1. Đầu tài liệu và change log (mẫu: "MỚI NHẤT Ở TRÊN CÙNG, đúng thứ tự version")

- Khối trạng thái ghi "Nháp v0.4 — 24/10/2026" nhưng change log đã có mục 25/10 đổi ngày cổng. Ngày trên khối trạng thái chưa theo kịp.
- Change log xếp cũ ở trên, và thứ tự đang lộn: v0.1 → v0.2 → v0.4 (25/10) → v0.4 (24/10) → v0.4 (24/10) → v0.3 (23/10).
- Ba dòng cùng nhãn v0.4. Các thay đổi 24/10 (hiệu chỉnh) và 25/10 (hiệu chỉnh) đều đổi nội dung nên nên có số version riêng.
- **Đề xuất sửa:** gộp thành v0.5 sau khi xử lý C1, C2; xếp lại mới nhất ở trên, version giảm dần; cập nhật ngày trên khối trạng thái.

### S2. Truy vết (Mục 12) thiếu 6 mã so với BRD mục 19a

Script đối chiếu 87 mã BRD với 37 dòng SOW; 81 mã khớp, 6 mã lệch:

| Mã BRD | BRD 19a ghi | SOW Mục 12 ghi |
| --- | --- | --- |
| BR-ATP-01 | SOW-01, SOW-02 | không có dòng nào |
| BR-ATP-10 | SOW-10, SOW-11 | chỉ SOW-10 |
| BR-ATP-20 | SOW-20, SOW-26 | chỉ SOW-20 |
| BR-ATP-30 | SOW-30, SOW-31 | chỉ SOW-30 |
| BR-ATP-50 | SOW-70, SOW-71 | chỉ SOW-70 |
| FR-ATP-35 | SOW-31, SOW-32 | chỉ SOW-31 |

Feature List cũng gắn các mã này vào FL tương ứng, nên thiếu là ở phía SOW. **Đề xuất sửa:** thêm đủ 6 mã vào các dòng SOW-01, 02, 11, 26, 31, 32, 71.

### S3. SOW-61 có điều kiện không thể qua UAT trước cổng M1

SOW-61 (Must, GĐ1) gồm dòng "Máy chủ sẵn sàng 99,5% mỗi tháng". Mục 5.2 nói chỉ số này đo trong tháng đầu sau khi công khai, tức sau M1, và "không phải tiêu chí của cổng nào". Nhưng Mục 5.1 đòi "26/26 tính năng GĐ1 qua UAT", và BRD NFR-ATP-12 lấy bằng chứng từ báo cáo giám sát sau khi công khai. **Đề xuất sửa:** trong SOW-61 ghi rõ UAT ở M1 chỉ gồm hai ngưỡng p95 (NFR-ATP-10, 11); độ sẵn sàng 99,5% (NFR-ATP-12) theo dõi sau khi công khai và không nằm trong UAT.

### S4. SOW-10 và SOW-20 thiếu ba quy tắc BRD v0.8

Mẫu yêu cầu số, ngưỡng, giới hạn chép nguyên từ BRD. BRD v0.8 (24/10) đã thêm các quy tắc mà SOW chưa chép:

- **SOW-10:** số điểm đến không vượt số ngày lịch; vượt thì báo lỗi tại trường điểm đến và không tạo chuyến đi (BRULE-ATP-43).
- **SOW-20:** phương án hợp lệ còn phải có ít nhất 1 hoạt động có giờ mỗi ngày (BRD mục 18, trừ ngày di chuyển liên tỉnh và ngày đầu khi tạo sau 20:00).
- **SOW-20:** hoạt động có giờ nằm trong 08:00–21:00 giờ địa phương (BRULE-ATP-45).

### S5. Danh mục thuật ngữ thiếu và diễn đạt lệch nguyên văn

Mẫu: "mỗi thuật ngữ xuất hiện trong SOW phải có dòng ở đây; lấy nguyên văn từ project_constants.md và BRD".

- **Có dùng trong SOW nhưng chưa có dòng:** Hoạt động, Phương án hợp lệ, Phương án thay thế, Ngày lịch, Trưởng nhóm, Withdrawn, Liên kết nhà cung cấp, Quản trị viên nội dung.
- **Diễn đạt khác nguyên văn:**
  - "Chuyến đi": SOW bỏ cụm "một hoặc nhiều điểm đến tại Việt Nam" của BRD mục 18.
  - "Lịch trình": SOW viết "Phương án người dùng đã chọn, gồm các hoạt động theo ngày"; constants và BRD viết "Kế hoạch theo ngày của một chuyến đi, gồm các hoạt động. Là phương án người dùng đã chọn".

### S6. SOW-52 chỉ có một dòng, không có hành vi kiểm chứng được

Mẫu: câu tóm tắt rồi gạch đầu dòng hành vi cụ thể. SOW-52 chỉ có "Hướng dẫn ngay lần đầu mở ứng dụng." PRD-GD1 F-GD1-35 đã có AC; có thể chép tối thiểu: hiện ngay lần mở đầu tiên; người dùng mới tạo được chuyến đi đầu tiên mà không cần tài liệu ngoài (BRD TR-ATP-03).

### S7. Quyết định 26/10 về F-GD1-39, F-GD1-40, mật khẩu chưa có chỗ trong SOW

- PRD-GD1: F-GD1-39 (xác nhận đủ 18 tuổi và đồng ý điều khoản khi đăng ký, Must) thuộc FL-31 và FL-34; F-GD1-40 (báo phương án AI không phù hợp, Must) thuộc FL-34 và là điều kiện xét duyệt Google Play. Cả hai ghi "không thêm tính năng vào SOW".
- DECISIONS 26/10: đưa F-GD1-39, 40, mật khẩu ≥ 8 ký tự, khoá 15 phút vào BRD v0.9 (FR-ATP-29, 111, NFR-ATP-06, 07).
- SOW-50 và SOW-60 chưa nhắc hai hành vi này, và Mục 12 chưa có các mã mới.
- **Đề xuất sửa:** thêm một bullet vào SOW-60 (đồng ý 18+, mật khẩu) và SOW-50 (nút báo phương án AI). Cập nhật Mục 12 và tham chiếu BRD khi BRD v0.9 ra.

### S8. Mục 9 thiếu dịch vụ hạ tầng máy chủ; tên nhà cung cấp đã chốt chưa phản ánh

- DECISIONS 26/10: hạ tầng VPS + Docker Compose; bản đồ và tuyến đường dùng Mapbox (ADR-E05 `Accepted`); Firebase Auth cho danh tính (ADR-E06 còn `Proposed`).
- OBJ-ATP-30 (99,5% mỗi tháng) phụ thuộc trực tiếp vào máy chủ, nhưng Mục 9 không có dòng nào cho hạ tầng máy chủ.
- Các cột "Nhà cung cấp" vẫn ghi "Chọn ở PRD" cho bản đồ và tuyến đường.
- **Đề xuất sửa:** thêm một dòng "Hạ tầng máy chủ" vào Mục 9.1 (GĐ1 Cao, GĐ2 Cao, GĐ3 Cao; dự phòng: sao lưu và quy trình dựng lại). Có nên ghi tên nhà cung cấp đã chốt vào SOW hay giữ trung lập là quyết định của chủ dự án (xem mục 5).

### S9. Mục 10 và 11 lệch mẫu hoặc BRD

- **Mục 11** thiếu Q-28 (đặt KPI kinh doanh sau 1 tháng vận hành). Mẫu: "Q-xx: câu hỏi còn mở của BRD mục 17"; BRD mục 17 còn mở Q-07, 08, 09, 19, 28, 30. SOW Mục 8 đã nhắc Q-28 nhưng Mục 11 không liệt kê.
- **Mục 10** bỏ đường dẫn tới mẫu phiếu CR (mẫu: `afp-ecosystem/cr/CR-TEMPLATE.md`).

### S10. Rủi ro lịch M1 chưa phản ánh việc không có ngày đệm

RISK-ATP-09 (không đủ 12 người thử trong 14 ngày) đang ở khả năng Trung. Với mốc mở 29/10 và nộp xin production 12/11 trùng M1, bộ đếm đứt một ngày là M1 không đạt điều kiện "đã nộp xin production". **Đề xuất sửa:** nêu trong biện pháp giảm thiểu rằng không có ngày đệm; nâng khả năng lên Cao nếu chủ dự án đồng ý (đồng bộ BRD mục 15).

---

## 4. Gợi ý

- **G1. Mẫu cần cập nhật.** SOW-TEMPLATE vẫn yêu cầu "Dự án bắt đầu {dd/mm/yyyy}", cột "Thời gian" ở Mục 3, và ngày ở tiêu đề 4.1/4.2/4.3. Quyết định 24/10 đã bỏ lịch chi tiết nên SOW không có các phần này. Cập nhật mẫu theo: chỉ ngày ba cổng, cộng ngoại lệ có tên là mốc closed testing 29/10 (C1).
- **G2. Câu về mã SOW ở Mục 12.** "Mã SOW-01 đến 62 giữ nguyên từ SOW v0.1; mã GĐ2, GĐ3 cấp mới ngày 23/10" không khớp với SOW-33, 34, 42, 43 (GĐ2, số nhỏ hơn 62). Không kiểm chứng được vì không còn bản v0.1; nên sửa câu cho chính xác.
- **G3. Mục 10, ví dụ cắt phạm vi.** DECISIONS 25/10 đã chốt hai ngưỡng cắt GĐ1 (01/11 và 05/11) với danh sách F-GD1 cụ thể (đều là Could hoặc Should, khớp quy tắc "không chuyển Must"). Cắt "đánh dấu hoạt động cố định" (F-GD1-29) chỉ là một phần của SOW-31 (Must), không đổi số tính năng của cổng. Có thể thêm một câu giải thích cách đếm khi cắt một phần.
- **G4. Mục 7.** BRD có RISK-ATP-07 (không xoá "ngay" được ở bản sao lưu, nhật ký) mà SOW không đưa vào; mẫu không bắt buộc đủ mã.
- **G5. Thứ tự thuật ngữ.** p95 xuất hiện lần đầu ở Mục 1 (bảng mục tiêu) nhưng đứng sau Closed testing trong danh mục; mẫu yêu cầu xếp theo thứ tự xuất hiện.
- **G6. Độ sâu so với mẫu tham chiếu.** Ở cấp tính năng, SOW ATP có độ sâu tương đương (3–5 hành vi kiểm chứng mỗi dòng, bảng phụ thuộc theo giai đoạn, phân biệt ngưỡng ràng buộc với mục tiêu tham khảo). Không có khoảng trống đáng kể.

---

## 5. Cần chủ dự án quyết trước khi sửa SOW

| # | Câu hỏi | Đề xuất |
| --- | --- | --- |
| 1 | Ghi mốc 29/10 (mở closed testing), 12/11 (nộp xin production) vào SOW như C1? | Có |
| 2 | Tách SOW-03 thành hai đường xoá (ứng dụng ngay; web ≤ 7 ngày) như C2? | Có |
| 3 | Mục 9: thêm dòng "Hạ tầng máy chủ" và giữ cột "Nhà cung cấp" trung lập ("Chọn ở PRD")? | Thêm dòng hạ tầng, giữ trung lập |
| 4 | F-GD1-39, F-GD1-40 gắn vào SOW-60 và SOW-50 ngay, hay chờ BRD v0.9? | Gắn ngay bằng bullet; không thêm mã SOW mới |
| 5 | Nâng khả năng của RISK-ATP-09 lên Cao (S10), đồng bộ BRD mục 15? | Có |
| 6 | Cập nhật SOW-TEMPLATE theo G1? | Có, làm cùng đợt sửa SOW |

## 6. Việc nằm ngoài SOW, phát hiện trong lúc đối chiếu

- Feature List v2.2 và Master Plan v1.2 còn ghi "Căn cứ BRD v0.7" (BRD hiện v0.8). Master Plan mục 7 ghi "SOW v0.3" (SOW hiện v0.4).
- Feature List: FL-03 ghi "chu kỳ sao lưu chọn ở PRD (Q-25)" và mục 6 liệt kê Q-25 là còn thiếu, nhưng Q-25 đã đóng 23/10. FL-15 và mục 5 ghi "mở lại trên thiết bị đang dùng" và "không đồng bộ giữa nhiều thiết bị", trong khi BRULE-ATP-09 và 36 đã cho mở trên mọi thiết bị (OQ-05).
- BRD mục 5 và mục 14 còn câu "trên thiết bị đang dùng" và "không đồng bộ lịch trình giữa nhiều thiết bị (FL-15)", lệch BRULE-ATP-09 trong chính BRD.
- BRD RISK-ATP-01 ghi "đo từ cuối G2"; SOW và Master Plan ghi "ngay khi luồng AI tạo lịch trình chạy được". BRD RISK-ATP-03 ghi "chốt ở đầu PRD"; SOW ghi "trước khi dựng tích hợp thật"; Master Plan ghi "trước bước G3". Ba cách nói cho cùng một hạn.
- DECISIONS dòng 24/10 (bỏ lịch chi tiết) còn ghi M2 19/11 và M3 26/11; đã được dòng 25/10 thay thế. Chỉ là lịch sử, không cần sửa.
