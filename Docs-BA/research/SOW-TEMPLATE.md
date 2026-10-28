<!--
SOW-TEMPLATE — khung Phạm vi công việc (SOW) của ATP, gồm khung cố định (mục 1 → 9) và phần mở rộng (mục 10 → 13).
Cách dùng: copy thành `SOW-{slug}.md` (hiện tại `SOW-ai-travel-planner.md`); thay mọi {placeholder}; xoá các khối HƯỚNG DẪN khi đã điền.
Chỉ lấy FORMAT từ mẫu. Nội dung lấy từ Feature List · BRD · Master Plan của ATP. Thứ tự nguồn khi mâu thuẫn: DECISIONS.md > Docs-BA.
KHÔNG đưa chi phí dự án (báo giá, công tiền, lịch thanh toán, điều khoản hợp đồng) vào SOW. Chi phí chuyến đi của du khách (FL-13) thì được.
Thứ tự và tên mục 1 → 9 là khung cố định của SOW, giữ nguyên. Mục 10 → 13 là phần mở rộng thêm cho ATP.
-->

# Phạm vi công việc (SOW) — AI Travel Planner

> **Về tài liệu này**
>
> Đây là bản Phạm vi công việc (Statement of Work, viết tắt SOW) của AI Travel Planner. Tài liệu giữ phần phạm vi tính năng, phân bổ giai đoạn, cơ sở nghiệm thu, giả định tích hợp và rủi ro. Chi phí phát triển và vận hành nằm ngoài phạm vi tài liệu này.
>
> Phạm vi tính năng lấy từ [Feature List v{X.Y}](./feature-list.md). Yêu cầu chi tiết, quy tắc nghiệp vụ và tiêu chí nghiệm thu từng yêu cầu nằm ở [BRD v{X.Y}](./BRD-ai-travel-planner.md). Mốc theo tuần nằm ở [Master Plan v{X.Y}](./master-plan.md).

> **Trạng thái: {Nháp | Chờ ký | Đã ký} v{X.Y} — {dd/mm/yyyy}.** Cổng nghiệm thu: M1 {dd/mm/yyyy} · M2 {dd/mm/yyyy} · M3 {dd/mm/yyyy}. Mục tiêu số một của Giai đoạn 1: **{mục tiêu — OBJ-ATP-xx}**.

<!-- HƯỚNG DẪN: hai khối blockquote trên thay cho hai khối <aside> của mẫu Notion (khối 1 "Về tài liệu này", khối 2 "Trạng thái / điều chỉnh nghiệm thu"). Khi có điều chỉnh nghiệm thu sau ký (không đổi baseline), thêm khối thứ ba "Trạng thái điều chỉnh nghiệm thu" như mẫu: nêu rõ baseline giữ nguyên, tính năng nào dời, cổng đếm mới, văn bản/CR căn cứ. -->

# Danh mục thuật ngữ

---

Bảng giải thích các thuật ngữ và từ viết tắt được dùng trong tài liệu này.

| **Thuật ngữ** | **Diễn giải** |
| --- | --- |
| **SOW (Statement of Work)** | Phạm vi công việc — tài liệu mô tả tính năng, mốc bàn giao và cơ sở nghiệm thu. |
| **Giai đoạn 1 / 2 / 3 (GĐ1 / GĐ2 / GĐ3)** | Ba đợt triển khai nối tiếp của sản phẩm. |
| **Cổng M1 / M2 / M3** | Mốc nghiệm thu đạt hoặc không đạt ở cuối GĐ1 / GĐ2 / GĐ3. Giai đoạn sau chỉ bắt đầu khi giai đoạn trước đạt cổng. |
| **UAT** | Kiểm thử nghiệm thu do chủ dự án thực hiện trên tính năng đã hoàn thành. |
| **Chuyến đi** | {theo atp-brd-constants} |
| **Điểm đến** | {theo atp-brd-constants; 6 điểm đến lúc ra mắt} |
| **Phương án / Lịch trình** | {theo atp-brd-constants} |
| **Closed testing / Production** | Bản phát hành trên Google Play chỉ người được mời cài được / bản phát hành công khai. |
| **Change Request (CR)** | Yêu cầu thay đổi phạm vi đã ký, có lý do, ảnh hưởng và người duyệt. |
| **{Thuật ngữ}** | {Diễn giải} |

<!-- HƯỚNG DẪN: mỗi thuật ngữ xuất hiện trong SOW phải có dòng ở đây; lấy nguyên văn từ `.claude/skills/atp-brd-constants/project_constants.md` và BRD (thuật ngữ khoá). Sắp theo thứ tự xuất hiện trong tài liệu. -->

# 1. Giới thiệu và mục tiêu

---

{Chủ dự án} xây dựng AI Travel Planner, ứng dụng Android phát hành trên Google Play, giúp du khách lập lịch trình du lịch trong nước. Tài liệu này xác định các tính năng sẽ được triển khai, cách phân bổ theo giai đoạn và cơ sở nghiệm thu.

**Vấn đề:** {1 câu, trích BRD mục 2}.

**Định vị giải pháp:** {1 đoạn: người dùng nhập gì, hệ thống trả gì, ranh giới (không đặt dịch vụ, không thu tiền thay nhà cung cấp)}.

**Nguyên tắc vận hành: AI đề xuất, người dùng quyết định.** Hệ thống không tự thay đổi lịch trình. Mọi đề xuất chỉ có hiệu lực khi người dùng chọn áp dụng (BRULE-ATP-01).

**Mục tiêu đo được** (BRD mục 4). Mục tiêu số một của Giai đoạn 1 là {mục tiêu} (OBJ-ATP-02):

| Mục tiêu | Target | Mã BRD |
| --- | --- | --- |
| **{Mục tiêu số một}** | {số đo được, phạm vi đo} | OBJ-ATP-{xx} |
| {Mục tiêu khác} | {…} | OBJ-ATP-{xx} |

# 2. Tổng quan phạm vi

---

Phạm vi được tổ chức theo {bốn} trụ cột.

**{Trụ cột 1} — {mô tả ngắn}.** {Các nhóm tính năng GĐ1; GĐ2 thêm …; GĐ3 thêm …}

**{Trụ cột 2} — {mô tả ngắn}.** {…}

**Dữ liệu và tích hợp — Phần chạy bên dưới.** {Dữ liệu địa điểm 6 điểm đến, liên kết nhà cung cấp, dịch vụ bên thứ ba (xem Mục 9)}.

**Phát hành và vận hành — Điều kiện để ra mắt và giữ ổn định.** {Google Play, bảo mật, hiệu năng, đánh giá chất lượng}.

# 3. Phân bổ theo giai đoạn

---

Dự án triển khai theo ba giai đoạn nối tiếp, mỗi giai đoạn khép lại bằng một cổng nghiệm thu có ngày cố định. Một trụ cột có thể có tính năng ở nhiều giai đoạn. Các bước bên trong giai đoạn không gắn ngày; thứ tự và điều kiện chuyển nằm ở Master Plan mục {n}.

| **Giai đoạn** | **Số tính năng** | **Cổng** |
| --- | --- | --- |
| GĐ1 | {n} | M1: {dd/mm/yyyy} |
| GĐ2 | {n} | M2: {…} |
| GĐ3 | {n} | M3: {…} |

<!-- HƯỚNG DẪN: chỉ ghi ngày ba cổng M1, M2, M3 (DECISIONS 24/10/2026: bỏ lịch chi tiết theo ngày). Ngoại lệ có tên: mốc mở closed testing và nộp xin production ở SOW-50 và Mục 3 (DECISIONS 25/10 và 26/10/2026). -->


**Giai đoạn 1 — {tên} ({n} tính năng, cổng M1 ngày {dd/mm/yyyy}).** {Mục tiêu, thứ tự làm, mốc Google Play, vì sao là giai đoạn nặng nhất.}

**Giai đoạn 2 — {tên} ({n} tính năng, cổng M2 ngày {dd/mm/yyyy}).** {…}

**Giai đoạn 3 — {tên} ({n} tính năng, cổng M3 ngày {dd/mm/yyyy}).** {…}

{1 đoạn về nền dữ liệu dùng lại giữa các giai đoạn và hệ quả nếu không thiết kế từ GĐ1 (BRD mục {n}).}

# 4. Phạm vi chi tiết theo trụ cột

---

Mỗi tính năng dưới đây ghi rõ ba điều: ai là người dùng, người đó làm được gì, và kết quả nhận lại. Tính năng được nhóm theo giai đoạn, trong mỗi giai đoạn nhóm theo trụ cột. Mã `SOW-xx` dùng để truy vết sang Feature List và BRD (Mục 12).

> **AI đề xuất, người dùng quyết định**
>
> - Các tính năng mang nhãn **`AI đề xuất`** là nơi AI trực tiếp sinh phương án, gợi ý hoặc thay đổi đề xuất cho người dùng.
> - Không đề xuất nào tự thay đổi lịch trình. Người dùng chọn phương án, chọn áp dụng gợi ý, và luôn sửa tay được (BRULE-ATP-01).
> - Hệ thống không đoán khi thiếu dữ liệu: ghi "chưa xác định", "chưa gồm", "ước tính chưa đủ" hoặc đưa vào "gợi ý chưa xếp giờ".

## 4.1 Giai đoạn 1 — cổng M1

### 4.1.1 {Trụ cột 1} — {Tên nhóm}

{1 câu mở đầu nhóm nếu cần.}

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |
| **{Tên tính năng}** `SOW-{xx}` `AI đề xuất` | {Du khách / Người dùng đã đăng nhập / Hệ thống} | {1 câu tóm tắt.}<br>• {Hành vi cụ thể, kiểm chứng được.}<br>• {Ràng buộc, giới hạn, trường hợp thiếu dữ liệu.}<br>• {Cái hệ thống KHÔNG làm, nếu dễ bị hiểu nhầm.} | {1 câu: người dùng nhận được gì.} |

<!-- HƯỚNG DẪN: quy ước bảng của khung SOW. 4 cột đúng thứ tự. Cột 1: tên in đậm + mã `SOW-xx` + nhãn `AI đề xuất` nếu có. Cột 3: câu tóm tắt rồi gạch đầu dòng bằng `<br>• `. Một tính năng = một dòng. Mô tả hành vi người dùng thấy, không mô tả kỹ thuật (kỹ thuật ở Technical Spec). Số, ngưỡng, giới hạn chép nguyên từ BRD. Mã SOW-xx giữ ổn định, không đánh lại số khi bỏ tính năng. -->

### 4.1.2 {Trụ cột 2} — {Tên nhóm}

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |

### 4.1.3 Dữ liệu và tích hợp — Nền dữ liệu cho 6 điểm đến

Các dịch vụ bên thứ ba không phải tính năng riêng; mức phụ thuộc và phương án dự phòng ở Mục 9.

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |
| **Dữ liệu 6 điểm đến** `SOW-{xx}` | Hệ thống | Chuẩn bị dữ liệu địa điểm cho Hà Nội, Đà Nẵng, Hội An, Đà Lạt, TP.HCM, Vũng Tàu.<br>• {Trường dữ liệu.}<br>• {Nguồn dữ liệu chọn ở PRD.} | {…} |

### 4.1.4 Phát hành và vận hành — Điều kiện ra mắt

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |
| **Phát hành trên Google Play** `SOW-{xx}` | Chủ dự án | Đưa ứng dụng lên Google Play kênh production.<br>• Closed testing {≥12 người thử, 14 ngày liên tục}.<br>• Chính sách quyền riêng tư công khai, mở được từ Google Play và trong ứng dụng.<br>• Khai báo an toàn dữ liệu đúng với dữ liệu thu thập.<br>• {Mốc: mở closed testing dd/mm; nộp xin production dd/mm; công khai trước cổng M2.} | Ứng dụng công khai, ai cũng tìm và cài được. |

## 4.2 Giai đoạn 2 — cổng M2

### 4.2.1 {Trụ cột} — {Tên nhóm}

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |

## 4.3 Giai đoạn 3 — cổng M3

### 4.3.1 {Trụ cột} — {Tên nhóm}

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |

# 5. Mốc bàn giao, sản phẩm bàn giao và nghiệm thu

---

Mỗi giai đoạn kết thúc bằng một cổng nghiệm thu (Go/No-Go). Sản phẩm bàn giao:

| **Mã** | **Sản phẩm** | **Giai đoạn** | **Điều kiện bàn giao** |
| --- | --- | --- | --- |
| BG-01 | Ứng dụng AI Travel Planner trên Google Play production | {…} | Công khai, tìm và cài được trên Google Play |
| BG-02 | Mã nguồn ứng dụng Android và máy chủ | Mỗi giai đoạn | Build lại được từ mã nguồn theo tài liệu vận hành |
| BG-03 | Tài liệu đặc tả: BRD, PRD, Design Spec, Technical Spec | Đầu mỗi giai đoạn | Chủ dự án duyệt |
| BG-04 | Biên bản kiểm thử và UAT cho từng tính năng; kết quả đo hiệu năng và bộ kiểm thử chất lượng | Mỗi giai đoạn | Có kết quả cho mọi tính năng của giai đoạn |
| BG-05 | Tài liệu vận hành | Mỗi giai đoạn | Chủ dự án duyệt |
| BG-06 | Chính sách quyền riêng tư và trang web xoá tài khoản | {…} | Mở được công khai, liên kết từ trang Google Play |

**Tiêu chí hoàn thành một tính năng:** tính năng đáp ứng PRD đã duyệt, qua UAT do chủ dự án thực hiện và có biên bản kiểm thử. {Phản hồi từ người thử closed testing là đầu vào để sửa lỗi, không phải điều kiện nghiệm thu.}

## 5.1 Ba cổng nghiệm thu

| **Cổng** | **Giai đoạn** | **Thời điểm** | **Tiêu chí đạt** |
| --- | --- | --- | --- |
| **M1** | Cuối GĐ1 | {dd/mm/yyyy} | **{Tiêu chí số một (OBJ-ATP-xx).}** {n}/{n} tính năng GĐ1 qua UAT; {OBJ/NFR đạt}; {điều kiện Google Play}. |
| **M2** | Cuối GĐ2 | {dd/mm/yyyy} | {n}/{n} tính năng GĐ2 qua UAT; {điều kiện}. |
| **M3** | Cuối GĐ3 | {dd/mm/yyyy} | {n}/{n} tính năng GĐ3 qua UAT; {điều kiện}; {tổng}/{tổng} tính năng hoàn tất. |

## 5.2 Tiêu chí nghiệm thu chi tiết theo giai đoạn

**Giai đoạn 1 (đạt cùng cổng M1).** {Tiêu chí số một trước. Số tính năng qua UAT, phân loại MoSCoW. Danh sách AC-ATP-xx của BRD mục 16b phải đạt. Ngưỡng chất lượng. Điều kiện Google Play.}

**Giai đoạn 2 (đạt cùng cổng M2).** {…}

**Giai đoạn 3 (đạt cùng cổng M3).** {…}

> **Về ngưỡng hiệu năng và chất lượng**
>
> {Nêu rõ ngưỡng nào là điều kiện nghiệm thu của cổng nào, ngưỡng nào chỉ là mục tiêu tham khảo; cách đo (số lần đo, môi trường, loại trừ). Chỉ số không phải tiêu chí của cổng nào thì ghi rõ.}

## 5.3 Cơ chế cổng không đạt

Khi một cổng không đạt, {chủ dự án} khắc phục trong vòng {n} ngày làm việc tiếp theo và nghiệm thu lại theo cùng tiêu chí ban đầu. Giai đoạn liền sau dời tương ứng. Giai đoạn 2 chỉ khởi động sau khi Giai đoạn 1 đạt M1; Giai đoạn 3 chỉ khởi động sau khi Giai đoạn 2 đạt M2.

# 6. Giả định và điều kiện tiên quyết

---

Phạm vi trong tài liệu này dựa trên các giả định và điều kiện dưới đây. Khi một điều kiện không đáp ứng đúng hạn, lịch của phần liên quan được điều chỉnh qua Change Request (Mục 10).

- Có tài khoản nhà phát triển Google Play trước ngày mở closed testing ({dd/mm/yyyy}).
- Nhà cung cấp {AI, bản đồ và tuyến đường, dữ liệu địa điểm, gửi email} được chọn trước {dd/mm/yyyy}.
- Có nguồn dữ liệu đủ giờ mở cửa, thời lượng, giá cho 6 điểm đến; {mốc dữ liệu mẫu và đủ 6 điểm đến}.
- Mời đủ ít nhất {n} người thử closed testing trước {dd/mm/yyyy}.
- Chính sách Google Play đối chiếu ngày {dd/mm/yyyy} không đổi tới lúc nộp; xem lại trước mỗi lần phát hành.
- Giai đoạn 2 chỉ khởi động sau khi Giai đoạn 1 đạt M1; Giai đoạn 3 chỉ khởi động sau khi Giai đoạn 2 đạt M2.
- {Q-xx chốt trước dd/mm/yyyy.}

# 7. Rủi ro và biện pháp giảm thiểu

---

Khả năng và tác động là đánh giá sơ bộ; chi tiết ở BRD mục 15.

| **Mã** | **Rủi ro** | **Khả năng** | **Tác động** | **Biện pháp giảm thiểu** |
| --- | --- | --- | --- | --- |
| **RISK-ATP-{xx}** | {Rủi ro} | {Cao / Trung / Thấp} | {Cao / Trung / Thấp} | {Biện pháp cụ thể, có mốc ngày nếu có.} |

<!-- HƯỚNG DẪN: giữ mã RISK-ATP-xx của BRD (không đánh số R1…Rn). Sắp theo mức ưu tiên, không theo số mã. -->

# 8. Ngoài phạm vi

---

Các phần sau đây nằm ngoài phạm vi của tài liệu này, trừ khi được bổ sung qua Change Request.

- Đặt dịch vụ, thanh toán, affiliate, theo dõi lượt bấm trong ứng dụng.
- Ứng dụng iOS.
- Điểm đến ngoài Việt Nam, và điểm đến ngoài 6 điểm đến lúc ra mắt.
- Tiền tệ khác VND.
- Chi phí phát triển và vận hành.
- {Mục khác từ BRD mục 5.}

# 9. Phụ lục — Dịch vụ bên thứ ba, mức phụ thuộc và phương án dự phòng

---

> **Cách đọc bảng**
>
> Bảng liệt kê các dịch vụ bên thứ ba mà sản phẩm phụ thuộc, mức phụ thuộc ở từng giai đoạn và phương án dự phòng khi dịch vụ gặp sự cố. Nhà cung cấp cụ thể chọn ở PRD. Phương án dự phòng ghi "đề xuất" là đề xuất kỹ thuật, chốt ở Technical Spec.
>
> Mức phụ thuộc: **Cao** (tính năng chính của giai đoạn không chạy nếu thiếu), **Trung bình** (ảnh hưởng một phần, có đường vòng), **Thấp** (ảnh hưởng nhỏ), **—** (không dùng ở giai đoạn đó).

## 9.1 Nhóm trọng yếu — quyết định tính năng lõi chạy hay không

| **Dịch vụ** | **Nhà cung cấp** | **Phụ thuộc gì** | **GĐ1** | **GĐ2** | **GĐ3** | **Phương án dự phòng** |
| --- | --- | --- | --- | --- | --- | --- |
| **{Dịch vụ AI}** | {Chọn ở PRD} | {…} | {Cao} | {…} | {…} | {…} |

## 9.2 Nhóm hỗ trợ — ảnh hưởng một phần, có phương án dự phòng

| **Dịch vụ** | **Nhà cung cấp** | **Phụ thuộc gì** | **GĐ1** | **GĐ2** | **GĐ3** | **Phương án dự phòng** |
| --- | --- | --- | --- | --- | --- | --- |
| **{Gửi email}** | {Chọn ở PRD} | {…} | {…} | {…} | {…} | {…} |

> **Ba điểm cần lưu ý**
>
> Thứ nhất, {phụ thuộc nặng nhất ở Giai đoạn 1 và việc phải chốt trước ngày nào}.
>
> Thứ hai, {ràng buộc cố định về thời gian, vd closed testing 14 ngày của Google Play}.
>
> Thứ ba, {dịch vụ dùng ở cả ba giai đoạn và nguyên tắc không khoá cứng một nhà cung cấp}.

# 10. Quản lý thay đổi phạm vi

---

- Mọi thay đổi phạm vi sau khi ký được ghi thành Change Request CR-xx (`afp-ecosystem/cr/CR-TEMPLATE.md`), gồm lý do, ảnh hưởng tới phạm vi và lịch, người duyệt ({chủ dự án}). Ký lại SOW nếu đổi phạm vi.
- **Khi bị trễ:** chuyển tính năng Could, rồi Should, sang giai đoạn liền sau bằng Change Request; không chuyển Must. Tiêu chí cổng của cả hai giai đoạn được cập nhật theo số tính năng mới. Ví dụ: {chuyển SOW-xx sang GĐ2 thì cổng M1 thành n-1/n-1 và cổng M2 thành n+1/n+1}.
- Tính năng bị bỏ chuyển trạng thái Withdrawn, giữ mã, ghi lý do. Không đánh lại số.

# 11. Thông tin cần bổ sung

---

| **Mã** | **Nội dung** | **Hạn** |
| --- | --- | --- |
| Q-{xx} | {Câu hỏi còn mở của BRD mục 17} | {Trước dd/mm/yyyy} |

# 12. Phụ lục — Truy vết

---

| **Mã SOW** | **Tính năng** | **GĐ** | **Trụ cột** | **MoSCoW** | **Feature** | **Mã BRD-ATP** |
| --- | --- | --- | --- | --- | --- | --- |
| SOW-{xx} | {Tên} | GĐ{n} | {Trụ cột} | {Must / Should / Could} | FL-{xx} | {FR-ATP-xx; BR-ATP-xx; NFR-ATP-xx} |

Tổng: {n} tính năng — GĐ1: {n} · GĐ2: {n} · GĐ3: {n}. {Ghi chú về cách cấp mã SOW.}

# 13. Phê duyệt

---

| **Vai** | **Họ tên** | **Ngày** | **Chữ ký** |
| --- | --- | --- | --- |
| Chủ dự án | {tên} | | |

**Change log**

| **Ngày** | **Version** | **Thay đổi** |
| --- | --- | --- |
| {dd/mm/yyyy} | v{X.Y} | {Thay đổi, nêu rõ có đổi phạm vi hay chỉ làm rõ câu chữ; căn cứ OQ/CR/checkpoint} |

<!-- HƯỚNG DẪN: change log sắp MỚI NHẤT Ở TRÊN CÙNG, đúng thứ tự version. -->
