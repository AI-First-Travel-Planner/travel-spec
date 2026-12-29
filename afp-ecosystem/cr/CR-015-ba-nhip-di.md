# CR-015 · Ba phương án là ba nhịp đi

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). **Bình chốt hướng 27/12/2026; Sang duyệt S1–S5 ngày 28/12/2026 (S2–S5 theo đề xuất (a)). S6, S7 thêm sau: S6 Sang duyệt, Bình báo lại; S7 (TASK-144) Sang duyệt theo đề xuất, Bình báo lại 28/12/2026.** Chưa có dòng nào của phiếu này có hiệu lực trước khi PR spec merge. Phiếu thi công: chuỗi CH-138-ba-nhip-di (TASK-138 → TASK-140).

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 27/12/2026 |
| **Người lập** (BA/PM) | Backend (chờ P5 tiếp nhận) |
| **Người yêu cầu** | Nội bộ: Bình, 27/12/2026 |
| **Sức ép thời gian** (deadline thật, vì sao) | Chưa có hạn riêng |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — đổi cách xếp phương án (BRULE-ATP-17) |
| **Hệ bị chạm** | backend · app · design |
| **Contract đổi?** | Có: `itinerary-api.md` v0.13 → v0.14. Thêm `PlanOption.pace`; **đổi nghĩa `PlanOption.rank` (breaking)** |
| **Feature / mã BRD liên quan** | FL-07, 13, 33 · F-GD1-14, 15, 16, 30, 38 · OBJ-ATP-20 · BRULE-ATP-10, 17, 37, 47 · thêm BRULE-ATP-51 |

## 1. Cần gì

Người dùng mở màn so sánh và thấy ngay ba phương án khác nhau ở đâu: **Khám phá nhiều**, **Vừa phải**, **Thong thả**. Mỗi phương án ghi rõ trong ngân sách hay vượt bao nhiêu, khoản nào chưa có giá.

## 2. Vì sao

- **Ba phương án hiện nay dày như nhau.** Đếm trên đầu ra AI thật của EVAL-06, prompt v11, 27/12/2026 (hai lượt, 80 lần gọi đầu của nhóm chuyến mẫu): phương án 1, 2, 3 có trung bình 3,97 · 3,97 · 3,96 địa điểm mỗi ngày. Khác biệt chỉ nằm ở tên địa điểm.
- **Địa điểm cũng hay trùng.** Ở lượt đo gần nhất, chỉ 27 trong 60 lần gọi đầu có ba phương án khác nhau từ 3 địa điểm trở lên.
- **Xếp theo ngân sách nói lên ít điều.** Chỉ 13 trong 105 chỗ ở của `data/places` có giá, nên tổng tiền thường thiếu khoản lớn nhất, và thứ tự theo tổng đó dễ gây hiểu nhầm.
- Không làm: người dùng tiếp tục phải tự so từng ngày để biết ba phương án khác gì.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Backend, 27/12/2026 |
| **Người đối trọng** (bắt buộc nếu TL kiêm người đề xuất) | Chờ P5 |
| **Ảnh hưởng cổng M1/M2/M3** | Đổi tiêu chí "phương án đầu đúng BRULE-ATP-17" của cổng M1 (OBJ-ATP-20, AC-F38.4). Lượt nghiệm thu EVAL-01 phải chạy lại |
| **Ảnh hưởng contract / cascade** | Breaking ⇒ App ACK **trước** khi merge PR contract (CASC-E-038) |
| **Phát hành / quyền riêng tư** | Không thêm dữ liệu cá nhân. Gửi AI thêm số nơi mục tiêu của từng ngày, tính từ khung giờ |

## 4. Phương án

| | Nội dung | Công | Rủi ro |
|---|---|---|---|
| **A** | Giữ xếp theo ngân sách, chỉ làm ba phương án khác địa điểm hơn | 1 phiếu | Người dùng vẫn không biết ba phương án khác nhau ở đâu |
| **B** (Bình chốt hướng) | Ba nhịp đi, thứ tự cố định, ngân sách là thông tin trên từng phương án | 3 phiếu backend, 1 phiếu App | Phải thay mục tiêu OBJ-ATP-20 đã ký; chuyến dài trên điểm đến ít địa điểm có thể còn 1 phương án |
| **C** | Ba mức chi tiêu: Tiết kiệm, Cân bằng, Thoải mái | 3 phiếu và nhiều dữ liệu giá | Chưa đủ giá chỗ ở để gắn nhãn đúng. Bình đã loại |

## 5. Chi tiết phương án B

### 5.1 Ba nhịp và số nơi mỗi ngày

"Nơi" là hoạt động có giờ tại điểm tham quan, tính cả hoạt động giữ lại khi tạo lại. Quán ăn, cà phê, chỗ ở không tính.

Giá trị là **trần do code áp**, không chỉ là lời dặn AI. Sang duyệt các con số ngày 28/12/2026 (S2).

| Giờ còn xếp được trong ngày | Khám phá nhiều (`packed`) | Vừa phải (`balanced`) | Thong thả (`relaxed`) |
|---|---|---|---|
| Từ 8 giờ (ngày thường) | 4 | 3 | 2 |
| Từ 5 tới dưới 8 giờ | 3 | 2 | 1 |
| Từ 2 tới dưới 5 giờ | 2 | 1 | 1 |
| Dưới 2 giờ | 1 | 1 | 1 |
| Không có khung giờ, hoặc chặng liên tỉnh dài bằng hay hơn khung giờ (Sang duyệt, Bình báo lại 28/12/2026, TASK-138 §6.1) | 0 | 0 | 0 |

- **Ngày ngắn, ngày liên tỉnh:** giờ còn xếp được = khung giờ của ngày trừ thời gian chặng liên tỉnh (chưa biết thì trừ khoảng đệm như bộ xếp giờ đang dùng), rồi tra bảng.
- **Hoạt động giữ lại:** không bao giờ bị bỏ. Ngày có số nơi giữ lại vượt trần thì trần của ngày bằng đúng số đó, và không thêm nơi nào.
- **Thiếu dữ liệu:** ngày được có ít nơi hơn trần. Code không ép thêm địa điểm không vừa giờ mở cửa, không tự gán thời lượng.
- Mọi luật cũ giữ nguyên: mỗi ngày ít nhất 1 hoạt động có giờ (kèm các ngoại lệ đã có), giờ mở cửa, giờ ăn.

### 5.2 Khi nào một phương án được mang tên một nhịp

Gọi T(nhịp) là tổng trần của nhịp trên cả chuyến. Phương án đạt nhịp khi tổng số nơi từ **trung điểm giữa T của nhịp đó và T của nhịp thưa hơn liền kề** trở lên, làm tròn lên. Thong thả không có mức tối thiểu ngoài bộ kiểm hợp lệ.

Ví dụ chuyến 3 ngày thường: T là 12, 9, 6. Khám phá nhiều cần từ 11 nơi, Vừa phải từ 8 nơi.

- Không đạt nhịp dự định ⇒ hạ xuống nhịp thưa hơn còn trống và cắt theo trần của nhịp đó. Không còn nhịp trống ⇒ bỏ phương án.
- Hai nhịp có cùng T (chuyến quá ngắn) ⇒ chỉ dùng nhịp thưa hơn.
- Mỗi nhịp tối đa một phương án. Có ít nhất một phương án hợp lệ thì luôn trả ít nhất một phương án.

### 5.3 Chỉ dựng được 1 hoặc 2 nhịp

Trả đúng số có thật, mang đúng nhịp thật (BRULE-ATP-10). Không cắt bớt một phương án để làm ra phương án thứ hai, không gắn nhãn nhịp chưa đạt.

Giới hạn theo dữ liệu, khi mọi ngày đều là ngày thường và chuyến chỉ có một điểm đến:

| Số địa điểm có thời lượng | Khám phá nhiều tối đa | Vừa phải tối đa |
|---|---|---|
| 28 (Hội An, ít nhất trong 6 điểm đến) | 8 ngày | 11 ngày |
| 55 (Vũng Tàu, nhiều nhất) | 14 ngày | 14 ngày |

Đây là mức trên lý thuyết, chưa trừ địa điểm đóng cửa hoặc không vừa giờ. Chuyến 14 ngày ở Hội An chỉ còn Thong thả, tức 1 phương án (S4).

### 5.4 Dùng lại địa điểm giữa các phương án

- **Đủ địa điểm** khi mỗi điểm đến có từ T(`packed`) + một nửa T(`balanced`) địa điểm dùng được, tính trên các ngày của điểm đến đó. Ngày thường là 5,5 địa điểm mỗi ngày, nên 28 địa điểm đủ cho 5 ngày. Khi đủ: phương án thưa hơn trong một cặp dùng lại không quá nửa số địa điểm của nó.
- **Không đủ:** được dùng lại tự do, vì ba phương án đã khác nhau ở nhịp đi.
- Luật này thay ngưỡng "khác nhau từ 3 địa điểm" của TASK-041. Ngưỡng đó mất tác dụng khi số nơi khác nhau: phương án 8 nơi và phương án 4 nơi nằm trọn bên trong vẫn "khác 4 địa điểm".

### 5.5 Lấp chỗ trống

- Lấp giữa ngày, cuối ngày, lấy từ danh mục (TASK-042, 104, 105) **dừng khi ngày đạt trần của nhịp**. Giới hạn 2 nơi chèn mỗi ngày vẫn giữ.
- Thong thả đủ 2 nơi thì không chèn thêm, kể cả khi hết lịch lúc 14:00.
- Hệ quả: mục tiêu giảm ngày hết lịch sớm (≤ 15:00) của TASK-104, 105 chỉ còn đo trên Khám phá nhiều và Vừa phải. Thong thả ghi số riêng (S5).
- Bù từ danh mục đang mặc định tắt. Tắt vẫn chạy đúng, nhưng Khám phá nhiều sẽ hiếm hơn.

### 5.6 Thứ tự và ngân sách

- Thứ tự cố định: Khám phá nhiều, Vừa phải, Thong thả. Thiếu nhịp nào thì các nhịp còn lại dồn lên, `rank` vẫn liên tục từ 1.
- Phương án đầu có thể vượt ngân sách dù phương án sau không vượt. Đây là thay đổi có chủ ý.
- Mỗi phương án hiện: trong ngân sách hoặc vượt bao nhiêu, và khoản nào chưa có giá. Dữ liệu này đã có trong `CostEstimate` (`isOverBudget`, `overBudgetVnd`, `isIncomplete`, `notIncluded`, `excludesIntercityTransport`), không thêm field.
- Còn khoản chưa có giá mà chưa vượt ⇒ App ghi "Phần đã tính nằm trong ngân sách", không ghi trống không "Trong ngân sách".
- Không dùng nhãn Tiết kiệm, Thoải mái.

### 5.7 Contract

| Thay đổi | Loại |
|---|---|
| Thêm `PlanOption.pace`: `packed` · `balanced` · `relaxed` · `null` | Additive |
| `PlanOption.rank` đổi nghĩa từ thứ hạng ngân sách sang thứ tự theo nhịp; kiểu và khoảng 1–3 giữ nguyên | **Breaking** (`_conventions.md` §7: đổi nghĩa) |

- `pace = null` khi: phương án tạo trước bản này; phương án thay thế (`kind = alternative`). App gặp `null` hoặc giá trị lạ thì hiện "Phương án {rank}" như nay.
- Phương án cũ còn chờ chọn giữ nguyên `rank` đã lưu, không tính lại.
- `Itinerary` (lịch đã chọn) chưa có nhịp ở v0.14. Người dùng sửa tay thì nhịp không còn đúng, và chưa màn nào cần.
- App hiện tại vẫn chạy được: chỉ đọc theo `rank`, bỏ qua field lạ. Nhưng câu "xếp theo ngân sách của bạn" sẽ sai, nên cần phiếu App đi cùng.

### 5.8 Ước lượng trên đầu ra AI thật

Áp luật §5.1, 5.2 lên 80 lần gọi ở §2, **chưa đổi prompt**. Phép tính thô: coi mọi ngày là ngày thường, chưa xét giờ mở cửa và chặng, coi mọi địa điểm dự phòng đều chèn được khi có lấp.

| Số nhịp dựng được | Không lấp | Có lấp |
|---|---|---|
| 3 | 46 (58%) | 59 (74%) |
| 2 | 28 (35%) | 15 (19%) |
| 1 | 6 (8%) | 6 (8%) |

Vì vậy cần sửa prompt (TASK-139), không chỉ thêm phần kiểm.

**Đo lại 28/12/2026** bằng pipeline của TASK-138, 139, cùng đầu ra AI đã lưu, tính cả giờ mở cửa và lần gọi AI thứ hai, chưa có tuyến thật. Số lượt ra đủ ba nhịp trên các lượt đủ dữ liệu: prompt v11 là 87% (bù danh mục tắt) và 99% (bật); v12 là 88% và 98%. Ước lượng trên thấp hơn vì chưa tính lần gọi thứ hai và phần code cắt, chia nhịp. Lợi ích chính của prompt mới vì vậy là **các phương án ít giống nhau hơn**: cặp dùng lại quá nửa địa điểm giảm từ 65% xuống 24% khi bù tắt.

### 5.9 Ngoài phạm vi

- Bổ sung giá chỗ ở: việc dữ liệu riêng. Không chặn CR này.
- Cho người dùng chọn trước nhịp đi khi tạo chuyến; field nhịp trên lịch đã chọn.
- Phiếu App và export thiết kế mới: App lập khi nhận cascade.

## 6. Câu hỏi cho Sang

- **S1 — ✅ Duyệt hướng (Sang 28/12/2026: duyệt B).** Thay mục tiêu "phương án đầu gần ngân sách nhất" (OBJ-ATP-20, BRULE-ATP-17, 47, SOW-20) bằng "ba nhịp đi, thứ tự cố định". Không duyệt thì đóng CR, giữ nguyên hiện trạng.
- **S2 — ✅ Số nơi mỗi ngày (Sang 28/12/2026: (a)).** (a) 4 / 3 / 2 và bảng ngày ngắn ở §5.1. (b) 5 / 3 / 2: ba nhịp cách nhau rõ hơn, nhưng cần nhiều địa điểm hơn và tăng lượt gọi tuyến. **Đề xuất (a)**: AI đang cho trung bình khoảng 4 nơi mỗi ngày, và dữ liệu đủ cho chuyến dài hơn.
- **S3 — ✅ `rank` (Sang 28/12/2026: (a); afp-app ACK CASC-E-038).** (a) Đổi nghĩa `rank` thành thứ tự theo nhịp: breaking, App phải ACK trước merge. (b) Giữ `rank` theo ngân sách, thêm `displayOrder`: không breaking, nhưng bản App cũ vẫn hiện theo ngân sách và máy chủ phải nuôi hai cách xếp. **Đề xuất (a)**: App đang sắp đúng theo `rank`, không phải sửa mã để đúng thứ tự mới.
- **S4 — ✅ Khi chỉ dựng được 1–2 nhịp (Sang 28/12/2026: (a)).** (a) Trả 1–2 phương án. (b) Trả đủ 3, cho phép hai phương án cùng nhịp nhưng khác địa điểm. **Đề xuất (a)**: đúng ý "mỗi phương án một nhịp". Cái giá là chuyến dài ở điểm đến ít địa điểm, hoặc chuyến chỉ còn vài giờ, sẽ ít lựa chọn hơn nay.
- **S5 — ✅ Ngày hết lịch sớm (Sang 28/12/2026: (a)).** (a) Mục tiêu chỉ áp cho Khám phá nhiều và Vừa phải; Thong thả chỉ ghi số. (b) Áp cho cả ba. **CR-016 S4 thay câu này** (Thong thả vẫn 2 nơi mỗi ngày, trải tới chiều tối): Sang xác nhận 29/12/2026, Bình báo lại; có hiệu lực khi bật cờ `PLANNER_DAY_SPREAD`. **Đề xuất (a)**: áp cho Thong thả thì phải chèn thêm nơi, tức mất nhịp.
- **S6 — ✅ (a). Điều kiện merge của prompt mới (28/12/2026).** Bình chọn (a), **Sang duyệt, Bình báo lại 28/12/2026**. (a) Chấm lịch cuối cùng người dùng nhận, ngưỡng ở TASK-139 §10. (b) Giữ mức AI trả đúng số nơi ≥ 80% và làm thêm một vòng prompt. (c) Dừng phần prompt, giữ v11. **Đề xuất (a)**; ưu, nhược điểm ở TASK-139 §10 và Q1, Q2.
- **S7 — ✅ Code thay địa điểm trùng (28/12/2026).** Bình chọn, **Sang duyệt theo đề xuất, Bình báo lại 28/12/2026**. Thay cho lần gọi AI thứ hai vì trùng; lần gọi hai vì thiếu nhịp cũng bỏ. Luật, số đo và bốn câu hỏi ở TASK-144.

## 7. Kết cục

| | |
|---|---|
| **Phương án chọn** | B — Bình chốt hướng 27/12/2026, Sang duyệt 28/12/2026 |
| **Người quyết · ngày** | Sang · 28/12/2026 |
| **Delta hồ sơ** | BRD, Feature List, SOW, Master Plan (hiệu chỉnh) · PRD-GD1 v2.2 (hiệu chỉnh) · PRD backend v2.10 · `itinerary-api.md` v0.14 · `registry.md` · CASC-E-038 · TEST_PLAN backend, app · ADR-E03 (hai câu dẫn mã) · trang thiết kế so sánh phương án · con trỏ trên TASK-010, 012, 041, 042, 104, 105 và app TASK-022 · TASK-138, 139, 140 · sau đó: TASK-144, PRD backend v2.11 (S6, S7) |
| **Branch / PR** | `ecosystem/spec/cr-015-ba-nhip-di`, PR #168 (đã merge) · duyệt: `ecosystem/spec/cr-015-duyet` |
| **Đã ghi DECISIONS** | Có: dòng 27/12 (chờ duyệt) và dòng 28/12 (Sang duyệt) |
