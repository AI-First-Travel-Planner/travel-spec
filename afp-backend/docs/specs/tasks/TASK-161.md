# TASK-161: Rải đều các nơi tham quan trong ngày, chừa giờ ăn và nhận phòng
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 phiên làm việc
**Chain**: CH-161-lich-trai-ca-ngay (1/2)
**Dependencies**: TASK-140 (blocks) — ba nhịp đi; đã merge · TASK-144 (blocks) — thay địa điểm trùng, phiếu này chạy ngay sau bước đó; đã merge · TASK-160 (blocks) — bước giảm chi phí chạy sau phiếu này và giữ nguyên giờ; đã merge
**Parallel**: no — `PlanPipeline.java` với TASK-023, 024, 036, 037, 039 → 043, 080, 104, 105, 138, 139, 140, 144, 157 → 160 (đều đã merge); `application.yaml` với TASK-034, 035, 037, 044, 052, 105 (đều đã merge); `DaySpreader.java`, `DayAnchors.java` với TASK-162, làm sau phiếu này (kiểm bằng `task-collision.sh`)

> Bản nháp 29/12/2026, viết trên máy, **chưa có hiệu lực**. CR-016 còn chờ Sang trả lời S1 → S6. Phiếu này cần S1, S3 và S4; không cần S2, S6. Bình chốt 29/12/2026: Sang trả lời xong mới code.

## 1. Mục đích & Phạm vi
Lịch hiện xếp các nơi sát nhau từ 08:00, nên thường hết sớm rồi bỏ trống buổi chiều. Phiếu này giữ nguyên các nơi đã chọn, chỉ dời giờ: một phần buổi sáng, một phần buổi chiều, có chỗ cho bữa trưa, bữa tối, cà phê, nhận và trả phòng.

**Tính thử 29/12/2026.** Lịch thật của 20 chuyến EVAL-01 sáng 29/12 (EV01-17 lấy bản chạy lại): 60 phương án, 198 ngày. Script chạy trên máy, không gọi dịch vụ nào.

| Chỉ số | Hiện nay | Rải đều, khung 08:00–21:00 (phiếu này) | Thêm khung 07:00–22:00 (TASK-162) |
|---|---|---|---|
| Nơi cuối xong từ 15:00 trở về trước | 117 | **6** | 8 |
| Nơi cuối xong từ 17:00 trở về trước | 151 | 66 | 64 |
| Ngày không xếp đủ bữa ăn, phải giữ giờ cũ | không áp dụng | 15 | **2** |
| Ngày có quãng trống từ 2 giờ, tính cả bữa ăn và nghỉ | 79 (chưa có mốc nào) | 1 | 0 |
| Ngày có hai nơi tham quan cách nhau từ 2 giờ | 104 | 156 | 167 |
| Vượt ngân sách · cặp phương án trùng · khớp sở thích | 8 · 4 · 430/556 | không đổi | không đổi |

- Cả 6 ngày hết trước 15:00 ở cột giữa đều là ngày cuối về sớm.
- Dòng "cách nhau từ 2 giờ" **tăng**, vì giữa hai nơi nay có bữa trưa, cà phê, nhận phòng. App chưa hiện các mốc đó thì người dùng thấy lịch trống hơn. Vì vậy phiếu này mặc định **tắt** cho tới khi App hiện được mốc (Q2).
- Số khớp sở thích đếm theo nhãn trong CSDL trên máy, lệch 1 so với số 431 đã báo từ staging.

**In-scope:** dời giờ các nơi tham quan khi tạo lịch và tạo lại lịch, có cờ bật tắt.

**Out-of-scope:**
- Khung ngày 07:00–22:00 và cách dùng giờ đi: TASK-162.
- Quán ăn sáng; trả các mốc qua API (`timeline`): phiếu sau, khi Sang đã duyệt CR-016.
- Thêm hoặc bớt nơi tham quan. Tính thử chèn thêm chỉ được 2 nơi trên cả 198 ngày, vì phần lớn ngày đã đạt trần của nhịp.
- Lịch đã chọn: không tự dời giờ (AC-F28.6).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14 · FL-07 | |
| BRD | BRULE-ATP-45 · BRULE-ATP-51 | Giữ nguyên giá trị. Số nơi mỗi ngày của ba nhịp không đổi |
| CR | CR-016 §5.2, 5.3, 5.6, 5.11 | S1, S3, S4 chờ Sang |
| CR | CR-015 §5.5 | S4 thay câu "Thong thả được hết lịch lúc 14:00", Sang đã duyệt câu cũ ngày 28/12/2026 |
| PRD hệ | FR-BE-23 | Đề xuất thêm AC-BE-23.16, 23.17 khi Sang duyệt; chưa có trong PRD |
| ADR | n/a | Không có quyết định kiến trúc |
| Contract | `itinerary-api.md` v0.18 §3.2, §3.3 | Không đổi field; chỉ khác giá trị `startTime`, `endTime` |
| Design (consumer) | `afp-design/app/pages/rd-62-so-sanh-3-phuong-an.md` · `rd-63-lich-tung-ngay-tuy-chinh.md` | |
| Rule | `03-structure.md` · `07-ai-project.md` | Code tất định, AI không tham gia |

## 3. Yêu cầu chức năng
- **FR-T161-1 — Chừa chỗ cho mốc.** Mỗi ngày chừa các quãng ở §6.1 trước, rồi mới đặt nơi tham quan.
- **FR-T161-2 — Rải đều.** Chọn cách đặt giờ có điểm phạt thấp nhất theo §6.2.
- **FR-T161-3 — Giữ thứ tự đi.** Chỉ thử đổi thứ tự khi giữ thứ tự thì không xếp được.
- **FR-T161-4 — Không mất nơi nào.** Không xếp được dù đã bỏ bớt mốc phụ thì giữ nguyên giờ cũ của ngày đó.
- **FR-T161-5 — Cờ bật tắt.** Tắt thì lịch giống hệt hiện nay.

## 4. Giao diện & Trạng thái
Máy chủ không có màn. Các trạng thái tải, rỗng, lỗi, mất mạng của App không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, field, kiểu. Các mốc chỉ dùng trong lúc xếp giờ, **không trả về App** ở phiếu này. Quán và khách sạn vẫn ở `diningOptions`, `lodgingOptions`.

Biến mới `PLANNER_DAY_SPREAD` (`app.planner.day-spread`), mặc định `false`.

## 5b. Data model & Migration
n/a — dùng giờ mở cửa, thời lượng, toạ độ đã có.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Các quãng phải chừa
| Quãng | Dài | Nằm trong | Khi nào có |
|---|---|---|---|
| Ăn sáng | 45 phút | trước 09:30 | Khung ngày còn đủ chỗ |
| Trả phòng | 30 phút | trước 12:00 | Ngày cuối của chuyến từ 2 ngày |
| Ăn trưa | 60 phút | 11:00–14:00 | Còn đủ 60 phút trong khung |
| Cà phê | 45 phút | 12:30–17:30 | Ngày có cả bữa trưa và bữa tối |
| Nhận phòng, nghỉ | 60 phút | từ 14:00 | Ngày đầu ở mỗi điểm đến có qua đêm, khung kéo tới 15:00 trở đi |
| Ăn tối | 60 phút | 17:00–21:00 | Còn đủ 60 phút trong khung |

- Quán ăn chọn **sau** bước này, nên lúc xếp chưa biết quán ở đâu. Chừa 15 phút đi lại ở mỗi đầu của mốc (`unknown-leg-buffer-minutes`). Tính thử với cách chừa này ở khung 07:00–22:00: kết quả gần như không đổi, 8 ngày hết trước 15:00, 1 ngày không xếp được.
- Không đủ chỗ thì bỏ theo thứ tự: cà phê, rồi nhận và trả phòng. Bữa trưa và bữa tối không bỏ.

### 6.2 Chọn giờ
Lưới 15 phút. Điều kiện bắt buộc: trong khung ngày và giờ mở cửa đã biết, đủ thời gian đi giữa hai nơi, không chồng nhau. Chưa biết giờ mở cửa thì phải xong trước 18:00.

Trong các cách thoả điều kiện, chọn cách có tổng điểm phạt nhỏ nhất:

| Điểm phạt | Mức |
|---|---|
| Quãng chờ giữa hai mục | 1 điểm cho mỗi phút sau 30 phút đầu; thêm 300 điểm nếu từ 2 giờ |
| Nơi đầu tiên bắt đầu sau 09:30 | 1,5 điểm mỗi phút |
| Nơi cuối cùng xong trước 17:30 (hoặc trước giờ về 30 phút) | 1,5 điểm mỗi phút |
| Thời gian đi đường | 1,5 điểm mỗi phút |
| Nơi xong sau 19:00 mà không phải giải trí, mua sắm, ẩm thực, biển | 60 điểm |

Bằng điểm thì chọn cách bắt đầu sớm hơn, rồi `id` nhỏ hơn. Các mức này là hằng số ở một chỗ, sửa được sau khi đo.

### 6.3 Đổi thứ tự
- Thử giữ thứ tự trước, qua cả ba mức mốc ở §6.1. Không được mới thử các thứ tự khác, tối đa 24 thứ tự cho 4 nơi.
- Tính thử ở khung 07:00–22:00: đổi thứ tự tự do làm 113 ngày bị đổi và thêm 162 lượt hỏi tuyến giữa các nơi, nhưng chỉ bớt được 10 ngày hết trước 17:00. Chỉ đổi khi kẹt thì 5 ngày bị đổi, thêm 7 lượt hỏi tuyến.
- Khi thử, dùng thời gian đi ước lượng. Thứ tự được chọn phải kiểm lại bằng tuyến thật; không vừa thì giữ giờ cũ.

### 6.4 Vị trí trong pipeline
Chạy sau bước thay địa điểm trùng (TASK-144), trước bộ kiểm hợp lệ và trước bước giảm chi phí (TASK-160). Bước giảm chi phí thay nơi tại chỗ nên giữ giờ đã rải.

### 6.5 Biên
| Trường hợp | Kết quả |
|---|---|
| Ngày không có nơi nào | Không đổi |
| Hoạt động giữ lại khi tạo lại lịch | Giữ nguyên giờ; các nơi khác rải quanh nó |
| Mốc bị hoạt động giữ lại chiếm chỗ | Bỏ mốc đó, kể cả bữa ăn |
| Ngày có chặng liên tỉnh | Khung bắt đầu sau khi tới nơi |
| Ngày 1 là hôm nay | Khung bắt đầu từ giờ tạo làm tròn, như hiện nay |
| Thong thả | Không xếp nơi nào trước 08:00 hoặc sau 21:00 |
| Nguồn tuyến lỗi | Dùng khoảng đệm 15 phút như hiện nay |
| Bản đã rải không qua bộ kiểm | Giữ bản trước khi rải |

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi |

## 8. NFR liên quan
- NFR-ATP-11: không thêm lần gọi AI. Tính trong bộ nhớ; script xếp 198 ngày với cả năm cách mất dưới 2 giây.
- Không hỏi tuyến tới quán và khách sạn. Nếu hỏi hết thì thêm khoảng 590 lượt cho 20 chuyến, tức gần 30 lượt mỗi chuyến, trong khi trần mặc định của máy chủ là 450 lượt mỗi ngày.
- Nhật ký ghi số ngày đã rải, số ngày đổi thứ tự, số ngày giữ giờ cũ. Không ghi thông tin cá nhân.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T161-1** — WHILE cờ tắt, THE SYSTEM SHALL trả lịch giống hệt trước phiếu này.
- [ ] **AC-T161-2** — WHEN cờ bật và ngày có bữa trưa theo khung, THE SYSTEM SHALL để trống ít nhất 60 phút liền nhau trong 11:00–14:00, trừ khi giữ giờ cũ theo AC-T161-5.
- [ ] **AC-T161-3** — WHEN cờ bật và ngày có bữa tối theo khung, THE SYSTEM SHALL để trống ít nhất 60 phút liền nhau trong 17:00–21:00, trừ khi giữ giờ cũ theo AC-T161-5.
- [ ] **AC-T161-4** — WHEN "Thong thả" có 2 nơi trong ngày thường và cả hai mở cửa cả ngày, THE SYSTEM SHALL đặt một nơi buổi sáng và một nơi xong từ 17:00 trở đi.
- [ ] **AC-T161-5** — IF không xếp được mọi nơi cùng bữa trưa và bữa tối THEN THE SYSTEM SHALL giữ nguyên giờ cũ của ngày đó, không bỏ nơi nào.
- [ ] **AC-T161-6** — WHEN thứ tự hiện có xếp được, THE SYSTEM SHALL không đổi thứ tự các nơi.
- [ ] **AC-T161-7** — THE SYSTEM SHALL giữ nguyên số nơi, `pace`, `rank`, và giờ của hoạt động giữ lại.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `DaySpreaderTest` | Thong thả, 2 nơi 90 phút, mở cả ngày | Một nơi bắt đầu trước 11:00; nơi kia xong từ 17:00 |
| TC-02 | Unit | Khám phá nhiều, 4 nơi 60 phút | Đủ 4 nơi, trống 60 phút trưa và tối |
| TC-03 | Unit | 4 nơi dài 90, 90, 150, 90 phút, mở từ 09:30, ngày cuối về 18:00 (như EV01-12 ngày 4) | Giữ giờ cũ, đủ 4 nơi |
| TC-04 | Unit | Nơi mở 08:00–11:00 đứng cuối | Giữ thứ tự không được ⇒ nơi đó lên trước |
| TC-05 | Unit | Nơi chưa biết giờ mở cửa | Xong trước 18:00 |
| TC-06 | Unit | Ngày cuối về 15:00 | Không chừa bữa tối; mọi nơi xong trước 15:00 |
| TC-07 | Unit | Hoạt động giữ lại 12:00–14:00 | Giờ không đổi; bỏ mốc bữa trưa |
| TC-08 | Unit | Đủ chỗ cho bữa ăn nhưng không đủ cho cà phê | Bỏ cà phê, vẫn có trưa và tối |
| TC-09 | Pipeline `PlanPipelineSpreadTest` | Cờ tắt | Bằng kết quả cũ |
| TC-10 | Pipeline | Cờ bật, 3 phương án | `pace`, `rank`, số nơi không đổi; qua bộ kiểm |
| TC-11 | Pipeline | Cờ bật, đổi thứ tự nhưng tuyến thật dài hơn ước lượng | Giữ giờ cũ |
| TC-12 | Pipeline | Chạy hai lần cùng đầu vào | Giống hệt |

Cờ mặc định tắt nên dự kiến không test cũ nào phải đổi. Có test cũ đỏ thì dừng và hỏi (hard rule #3).

Sau khi merge: bật cờ trên staging, chạy EVAL-01 rồi so với bảng ở §1. Cần báo riêng từng nhịp.

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **Q1 — ⏳ Thong thả có kéo tới tối không? (Sang, trùng S4 của CR-016.)** Ngày 28/12 Sang duyệt CR-015 S5: Thong thả được hết lịch lúc 14:00. CR-016 S4 đề nghị ngược lại. Hiện 59/66 ngày Thong thả hết từ 15:00 trở về trước; rải ra còn 2 mà không thêm nơi nào. **Đề xuất: theo S4.** Nếu Sang giữ S5 thì bỏ điểm phạt "xong trước 17:30" cho Thong thả.
- **Q2 — ✅ Bật khi nào? Bình chốt theo đề xuất 29/12/2026.** Chỉ bật khi App hiện được các mốc ăn, nghỉ. Bật sớm thì hai nơi tham quan cách nhau xa hơn mà không thấy lý do.
- **Q3 — ✅ Ngày quá dày thì giữ giờ cũ hay bỏ một nơi? Bình chốt theo đề xuất 29/12/2026.** Giữ giờ cũ, không bỏ nơi nào. Với TASK-162 chỉ còn 2 ngày như vậy trong 198 ngày.
- **A1 — Số liệu là tính thử.** Thời gian đi là ước lượng theo đường chim bay; thời gian ăn, nghỉ là mức mặc định. 97/556 nơi chưa biết giờ mở cửa. Số thật phải đo lại bằng EVAL-01.
- **A2 — Lịch đem tính tạo ở commit `6b07bdf`**, trước TASK-159 và TASK-160. Hai phiếu đó đổi quán, phòng và vài điểm có vé, ít ảnh hưởng tới giờ. Chạy lại cùng dữ liệu qua code mới ở commit `bd9ec40` (56 phương án, 176 ngày) cho cùng xu hướng: 110 ngày hết từ 15:00 trở về trước còn 9 (khung 07:00–22:00).

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/DaySpreader.java` — tạo mới (hàm thuần)
- `src/main/java/com/aitravelplanner/planner/domain/DayAnchors.java` — tạo mới (hàm thuần: các quãng phải chừa của một ngày)
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/main/resources/application.yaml` — sửa (thêm `day-spread`)
- `.env.example` — sửa (thêm `PLANNER_DAY_SPREAD`)
- `src/test/java/com/aitravelplanner/planner/domain/DaySpreaderTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/domain/DayAnchorsTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineSpreadTest.java` — tạo mới
