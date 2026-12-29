# TASK-161: Rải đều các nơi tham quan trong ngày, chừa giờ ăn và nhận phòng
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 phiên làm việc
**Chain**: CH-161-lich-trai-ca-ngay (1/3)
**Dependencies**: TASK-140 (blocks) — ba nhịp đi; đã merge · TASK-144 (blocks) — thay địa điểm trùng, phiếu này chạy ngay sau bước đó; đã merge · TASK-160 (blocks) — bước giảm chi phí chạy sau phiếu này và giữ nguyên giờ; đã merge
**Parallel**: no — `PlanPipeline.java` với TASK-023, 024, 036, 037, 039 → 043, 080, 104, 105, 138, 139, 140, 144, 157 → 160 (đều đã merge); `application.yaml` với TASK-034, 035, 037, 044, 052, 105 (đều đã merge); `PlanPipeline.java`, `DaySpreader.java`, `DayAnchors.java`, `DaySpreaderTest.java` với TASK-162, làm sau phiếu này (kiểm bằng `task-collision.sh`)

> Bản nháp 29/12/2026, viết trên máy, **chưa có hiệu lực**. Bình chốt S1 → S4, S6 của CR-016 và Q4 ở §11 theo đề xuất 29/12/2026, Sang xác nhận 29/12/2026 (Bình báo lại); S4 thay điều Sang đã duyệt 28/12/2026. Phiếu này cần S1, S3, S4 và Q4 ở §11; không cần S2, S6. Bình chốt 29/12/2026: Sang trả lời xong mới code.

## 1. Mục đích & Phạm vi
Lịch hiện xếp các nơi sát nhau từ 08:00, nên thường hết sớm rồi bỏ trống buổi chiều. Phiếu này giữ nguyên các nơi đã chọn, chỉ dời giờ: một phần buổi sáng, một phần buổi chiều, có chỗ cho bữa trưa, bữa tối, cà phê, nhận và trả phòng.

**Tính thử 29/12/2026.** Lịch thật của 20 chuyến EVAL-01 sáng 29/12 (EV01-17 lấy bản chạy lại): 60 phương án, 198 ngày. Script chạy trên máy, không gọi dịch vụ nào.

| Chỉ số (số ngày, trừ dòng cuối) | Hiện nay | Rải đều, khung 08:00–21:00 (phiếu này) | Thêm khung 07:00–22:00 (TASK-162) |
|---|---|---|---|
| Nơi cuối xong từ 15:00 trở về trước | 117 | **6** | 6 |
| Nơi cuối xong từ 17:00 trở về trước | 151 | 64 | 63 |
| Không xếp đủ, phải giữ giờ cũ | không áp dụng | 15 | **10** |
| Thiếu 60 phút trống cho bữa trưa | 53 | 6 | **4** |
| Thiếu 60 phút trống cho bữa tối | 6 | 6 | 5 |
| Có quãng trống từ 2 giờ, tính cả bữa ăn và nghỉ | 79 (chưa có mốc nào) | 6 | 5 |
| Có hai nơi tham quan cách nhau từ 2 giờ | 104 | 159 | 167 |
| Nơi buổi tối bị xếp trước 17:00 | 0/44 | 0/44 | 0/44 |
| Vượt ngân sách · cặp phương án trùng · khớp sở thích | 8 · 4 · 430/556 | không đổi | không đổi |

- Cả 6 ngày hết trước 15:00 còn lại đều là ngày cuối về sớm.
- **Các số trên đã giữ mốc buổi của AC-BE-23.8.** Bản tính đầu bỏ sót luật này: 24/44 nơi buổi tối bị kéo lên trước 17:00 (27/44 ở khung 07:00–22:00), ví dụ phố đi bộ Nguyễn Huệ từ 19:30 lên 10:15. Với khung 07:00–22:00, giữ luật làm số ngày giữ giờ cũ tăng từ 2 lên 10; với khung 08:00–21:00 vẫn là 15, vì nay được bỏ bữa sáng khi thiếu chỗ.
- Mọi ngày thiếu giờ ăn sau khi rải đều nằm trong số ngày phải giữ giờ cũ (Q3).
- Dòng "cách nhau từ 2 giờ" **tăng**, vì giữa hai nơi nay có bữa trưa, cà phê, nhận phòng. App chưa hiện các mốc đó thì người dùng thấy lịch trống hơn. Vì vậy phiếu này mặc định **tắt** cho tới khi App hiện được mốc (Q2).
- Bảng này dùng vị trí quán, khách sạn đã biết của lịch thật. Khi code chưa biết quán, phải dùng luật chừa ở §6.1; số tính lại theo luật đó nằm ở cùng mục.
- Hai dòng "thiếu 60 phút trống" đếm như `GapFiller.hasBreak`: chỉ tính từ lúc đã tới nơi kế tiếp, nên chặt hơn định nghĩa "đủ chỗ" ở §6.1.
- Số khớp sở thích đếm theo nhãn trong CSDL trên máy, lệch 1 so với số 431 đã báo từ staging.

**In-scope:** dời giờ các nơi tham quan khi tạo lịch và tạo lại lịch, có cờ bật tắt.

**Out-of-scope:**
- Khung ngày 07:00–22:00 và cách dùng giờ đi: TASK-162.
- Quán ăn sáng; trả các mốc qua API (`timeline`): phiếu sau.
- Thêm hoặc bớt nơi tham quan. Tính thử chèn thêm chỉ được 2 nơi trên cả 198 ngày, vì phần lớn ngày đã đạt trần của nhịp.
- Lịch đã chọn: không tự dời giờ (AC-F28.6).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14 · FL-07 | |
| BRD | BRULE-ATP-45 · BRULE-ATP-51 | Giữ nguyên giá trị. Số nơi mỗi ngày của ba nhịp không đổi |
| CR | CR-016 §5.2, 5.3, 5.6, 5.11 | S1, S3, S4: Sang xác nhận 29/12/2026 (Bình báo lại) |
| CR | CR-015 §5.5 | S4 thay câu "Thong thả được hết lịch lúc 14:00", Sang đã duyệt câu cũ ngày 28/12/2026 |
| PRD hệ | FR-BE-23 · AC-BE-23.8 · AC-BE-23.9 | Giữ nguyên hai AC: mốc buổi chiều 12:00, tối 17:00 là cận dưới; thứ tự trong buổi do code sắp. Phải thêm AC-BE-23.16, 23.17 (chừa giờ ăn, rải giờ) ở PR sửa PRD, trước khi code |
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
- **FR-T161-6 — Giữ mốc buổi.** Nơi buổi chiều không bắt đầu trước 12:00, nơi buổi tối không trước 17:00 (AC-BE-23.8), kể cả khi đổi thứ tự và ở bước giảm chi phí chạy sau.

## 4. Giao diện & Trạng thái
Máy chủ không có màn. Các trạng thái tải, rỗng, lỗi, mất mạng của App không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, field, kiểu. Các mốc chỉ dùng trong lúc xếp giờ, **không trả về App** ở phiếu này. Quán và khách sạn vẫn ở `diningOptions`, `lodgingOptions`.

Biến mới `PLANNER_DAY_SPREAD` (`app.planner.day-spread`), mặc định `false`. TASK-162 dùng chung cờ này.

## 5b. Data model & Migration
n/a — dùng giờ mở cửa, thời lượng, toạ độ đã có.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Các quãng phải chừa
| Quãng | Dài | Nằm trong | Khi nào có |
|---|---|---|---|
| Ăn sáng | 45 phút | trước 09:30 | Khung ngày còn đủ chỗ |
| Trả phòng | 30 phút | trước 12:00 | Ngày cuối của chuyến từ 2 ngày (xem ghi chú về ngày chuyển điểm đến) |
| Ăn trưa | 60 phút | 11:00–14:00 | Còn đủ 60 phút trong khung |
| Cà phê | 45 phút | 12:30–17:30 | Ngày có cả bữa trưa và bữa tối |
| Nhận phòng, nghỉ | 60 phút | từ 14:00 | Ngày đầu ở mỗi điểm đến có qua đêm, khung kéo tới 15:00 trở đi |
| Ăn tối | 60 phút | 17:00–21:00 | Còn đủ 60 phút trong khung |

- **Đi lại quanh mốc.** Quán ăn và khách sạn chọn **sau** bước này, nên lúc xếp chưa biết ở đâu. Chừa 15 phút (`unknown-leg-buffer-minutes`) ở mỗi đầu của mốc giáp với một nơi hoặc một mốc khác; đầu giáp với đầu hoặc cuối khung ngày thì không cần. Tổng thời gian đi giữa hai nơi có mốc ở giữa không được ngắn hơn thời gian đi thẳng giữa hai nơi đó.
- **"Đủ chỗ cho bữa ăn"** trong phiếu này là đủ 60 phút ăn **cộng** phần đi lại ở trên. Ví dụ hoạt động giữ lại 17:00–20:00, khung tới 21:00: cần 75 phút, chỉ còn 60, nên không đủ.
- Tính thử lại theo đúng hai luật trên: vẫn 6 ngày hết từ 15:00 trở về trước, 63 ngày từ 17:00 trở về trước ở cả hai khung. Số ngày giữ giờ cũ là 14 ở khung 08:00–21:00 và 10 ở khung 07:00–22:00. Đếm theo `GapFiller.hasBreak` thì thiếu giờ trưa 9 và 5 ngày, trong đó 4 và 1 ngày không thuộc nhóm giữ giờ cũ: bữa trưa có chỗ, nhưng nằm trên đường giữa hai nơi xa nhau.
- **Ngày chuyển điểm đến** cũng có trả phòng (CR-016 §5.2), nhưng khách trả phòng trước chặng liên tỉnh, còn khung xếp của ngày đó chỉ bắt đầu sau khi tới nơi (§6.5). Vì vậy phiếu này không chừa thêm. Mốc trả phòng của ngày đó làm ở phiếu trả các mốc qua API.
- Không đủ chỗ thì bỏ theo thứ tự: cà phê, rồi nhận và trả phòng, rồi bữa sáng. Bữa trưa và bữa tối không bỏ để lấy chỗ cho nơi tham quan; vẫn không xếp được thì giữ giờ cũ của ngày đó.
- **Hoạt động giữ lại chiếm giờ ăn** (người dùng ghim hoặc đã sửa tay, khi tạo lại lịch): dời bữa ăn quanh hoạt động đó, không bỏ.

| Bữa | Bình thường | Khi hoạt động giữ lại không để đủ chỗ cho bữa ăn | Hoạt động giữ lại được tính là bữa ăn |
|---|---|---|---|
| Trưa | 11:00–14:00 | 10:30–15:30 | Là quán ăn (không phải cà phê), bắt đầu trong 10:30–14:30 |
| Tối | 17:00–21:00 | 16:30–22:00, không quá cuối khung ngày | Là quán ăn (không phải cà phê), bắt đầu trong 16:30–20:30 |

Ví dụ giữ một hoạt động 12:00–14:00: ăn trưa 10:45–11:45 hoặc 14:15–15:15. Chỉ khi khoảng dời cũng không còn đủ chỗ, như hoạt động giữ lại 10:00–16:00, mới không chừa; ngày đó được đếm trong nhật ký. Khoảng dời và cách báo cho người dùng theo Q4. EVAL-01 không có hoạt động giữ lại nên bảng ở §1 chưa đo phần này.

### 6.2 Chọn giờ
Lưới 15 phút. Điều kiện bắt buộc:
- Trong khung ngày và giờ mở cửa đã biết, đủ thời gian đi giữa hai nơi, không chồng nhau.
- Không trước mốc buổi (AC-BE-23.8). Nơi AI chọn theo buổi AI đặt. Nơi thay địa điểm trùng theo buổi của nơi bị thay. Nơi do máy chèn thêm không có buổi của AI: đang bắt đầu từ 17:00 thì coi là buổi tối, từ 12:00 thì coi là buổi chiều. Nơi buổi sáng được dời sang chiều, như AC-BE-23.8 cho phép.
- Chưa biết giờ mở cửa thì phải xong trước 18:00. Nơi buổi tối chưa biết giờ mở cửa được xong muộn hơn, nhưng không muộn hơn giờ kết thúc cũ của nó; nếu không thì nơi dài trên 60 phút không bao giờ xếp được từ 17:00.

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
- Thử giữ thứ tự trước, qua cả bốn mức bỏ mốc ở §6.1 (đủ mốc; bỏ cà phê; bỏ thêm nhận, trả phòng; bỏ thêm bữa sáng). Không được mới thử các thứ tự khác, tối đa 24 thứ tự cho 4 nơi.
- Thứ tự mới vẫn phải giữ mốc buổi ở §6.2.
- Tính thử ở khung 07:00–22:00: đổi thứ tự tự do làm 56 ngày bị đổi và thêm 86 lượt hỏi tuyến giữa các nơi, nhưng chỉ bớt được 6 ngày hết trước 17:00. Chỉ đổi khi kẹt thì 3 ngày bị đổi, thêm 4 lượt hỏi tuyến.
- Khi thử, dùng thời gian đi ước lượng. Thứ tự được chọn phải kiểm lại bằng tuyến thật; không vừa thì giữ giờ cũ.

### 6.4 Vị trí trong pipeline
Chạy sau bước thay địa điểm trùng (TASK-144), trước bộ kiểm hợp lệ và trước bước giảm chi phí (TASK-160). Bước giảm chi phí thay nơi tại chỗ nên giữ giờ của các nơi khác. Khi cờ bật, bước đó phải bỏ một cách thay, rồi thử cách kế tiếp, nếu:
- Bữa trưa hoặc bữa tối đã chừa ở §6.1 không còn đủ chỗ, kể cả bữa đã dời. Hiện bước này chỉ bảo vệ bữa ăn trong 11:00–14:00 và 17:00–21:00, và đếm theo `GapFiller.hasBreak`.
- Nơi thay bắt đầu trước mốc của buổi mà nó nhận từ nơi bị thay: buổi chiều trước 12:00, buổi tối trước 17:00. Hiện khi giờ cũ không vừa, `GapFiller.replace` thử lại từ đầu ngày và không xét mốc buổi.

Hai điều kiện này đặt trong hàm `accept` mà `PlanPipeline` truyền vào, nên không phải sửa `GapFiller`. Cờ tắt thì bước giảm chi phí chạy như hiện nay.

### 6.5 Biên
| Trường hợp | Kết quả |
|---|---|
| Ngày không có nơi nào | Không đổi |
| Hoạt động giữ lại khi tạo lại lịch | Giữ nguyên giờ; các nơi khác rải quanh nó |
| Bữa trưa, bữa tối bị hoạt động giữ lại chiếm chỗ | Dời theo bảng ở §6.1; chỉ không chừa khi khoảng dời cũng hết chỗ |
| Mốc khác bị hoạt động giữ lại chiếm chỗ | Bỏ mốc đó |
| Ngày quá dày | Giữ giờ cũ, không bỏ nơi nào (Q3); ngày đó có thể thiếu giờ ăn |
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
- Không hỏi tuyến tới quán và khách sạn. Nếu hỏi hết thì thêm khoảng 580 lượt cho 20 chuyến, tức gần 30 lượt mỗi chuyến, trong khi trần mặc định của máy chủ là 450 lượt mỗi ngày.
- Nhật ký ghi số ngày đã rải, số ngày đổi thứ tự, số ngày giữ giờ cũ, số bữa trưa và bữa tối không chừa được. Không ghi thông tin cá nhân.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T161-1** — WHILE cờ tắt, THE SYSTEM SHALL trả lịch giống hệt trước phiếu này.
- [ ] **AC-T161-2** — WHEN cờ bật và ngày có bữa trưa theo khung, THE SYSTEM SHALL để đủ chỗ cho bữa trưa theo §6.1, tức ít nhất 60 phút liền nhau trong 11:00–14:00 chưa kể đi lại, trừ khi giữ giờ cũ theo AC-T161-5 hoặc hoạt động giữ lại chiếm chỗ theo AC-T161-8.
- [ ] **AC-T161-3** — WHEN cờ bật và ngày có bữa tối theo khung, THE SYSTEM SHALL để đủ chỗ cho bữa tối theo §6.1, tức ít nhất 60 phút liền nhau trong 17:00–21:00 chưa kể đi lại, trừ khi giữ giờ cũ theo AC-T161-5 hoặc hoạt động giữ lại chiếm chỗ theo AC-T161-8.
- [ ] **AC-T161-4** — WHEN "Thong thả" có 2 nơi trong ngày trọn khung, AI đặt nơi đầu vào buổi sáng và nơi sau vào buổi chiều, mỗi nơi không quá 180 phút, cả hai biết chắc mở tới 21:00 và cách nhau không quá 15 phút đi, THE SYSTEM SHALL cho nơi đầu bắt đầu trước 11:00 và nơi sau xong từ 17:00 trở đi. Ngoài điều kiện này, xong từ 17:00 chỉ là ưu tiên theo điểm phạt ở §6.2.
- [ ] **AC-T161-5** — IF không xếp được mọi nơi cùng bữa trưa và bữa tối THEN THE SYSTEM SHALL giữ nguyên giờ cũ của ngày đó, không bỏ nơi nào.
- [ ] **AC-T161-6** — WHEN thứ tự hiện có xếp được, THE SYSTEM SHALL không đổi thứ tự các nơi.
- [ ] **AC-T161-7** — THE SYSTEM SHALL giữ nguyên số nơi, `pace`, `rank`, và giờ của hoạt động giữ lại.
- [ ] **AC-T161-8** — IF hoạt động giữ lại không để đủ chỗ cho bữa trưa hoặc bữa tối theo §6.1 THEN THE SYSTEM SHALL dời bữa đó trong khoảng ở §6.1, và chỉ không chừa khi hoạt động giữ lại đã là bữa ăn đó hoặc khoảng dời cũng không còn đủ chỗ.
- [ ] **AC-T161-9** — WHEN cờ bật, THE SYSTEM SHALL không xếp nơi buổi chiều bắt đầu trước 12:00, nơi buổi tối bắt đầu trước 17:00 (AC-BE-23.8), kể cả khi đổi thứ tự và khi bước giảm chi phí thay nơi.
- [ ] **AC-T161-10** — IF thứ tự mới không vừa với thời gian đi theo tuyến thật THEN THE SYSTEM SHALL giữ giờ và thứ tự cũ của ngày đó.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `DaySpreaderTest` | Thong thả, 2 nơi 90 phút (một sáng, một chiều), mở 08:00–21:00, cách nhau 15 phút | Một nơi bắt đầu trước 11:00; nơi kia xong từ 17:00 |
| TC-02 | Unit | Khám phá nhiều, 4 nơi 60 phút | Đủ 4 nơi, trống 60 phút trưa và tối |
| TC-03 | Unit | 4 nơi dài 90, 90, 150, 90 phút, mở từ 09:30, ngày cuối về 18:00 (như EV01-12 ngày 4) | Giữ giờ cũ, đủ 4 nơi |
| TC-04 | Unit | Nơi mở 08:00–11:00 đứng cuối | Giữ thứ tự không được ⇒ nơi đó lên trước |
| TC-05 | Unit | Nơi chưa biết giờ mở cửa | Xong trước 18:00 |
| TC-06 | Unit | Ngày cuối về 15:00 | Không chừa bữa tối; mọi nơi xong trước 15:00 |
| TC-07 | Unit | Hoạt động tham quan giữ lại 12:00–14:00 | Giờ không đổi; trống ít nhất 60 phút trong 10:30–15:30 |
| TC-08 | Unit | Đủ chỗ cho bữa ăn nhưng không đủ cho cà phê | Bỏ cà phê, vẫn có trưa và tối |
| TC-09 | Pipeline `PlanPipelineSpreadTest` | Cờ tắt | Bằng kết quả cũ |
| TC-10 | Pipeline | Cờ bật, 3 phương án | `pace`, `rank`, số nơi không đổi; qua bộ kiểm |
| TC-11 | Pipeline | Cờ bật, đổi thứ tự nhưng tuyến thật dài hơn ước lượng | Giữ giờ cũ |
| TC-12 | Pipeline | Chạy hai lần cùng đầu vào | Giống hệt |
| TC-13 | Unit | Nơi buổi tối đang ở 19:30, ngày chỉ có nơi đó; nơi buổi chiều đang ở 12:00 | Không trước 17:00; không trước 12:00 |
| TC-14 | Unit | Phải đổi thứ tự, trong ngày có nơi buổi tối | Nơi buổi tối vẫn từ 17:00 |
| TC-15 | Unit | Nơi buổi tối 17:00–18:30, chưa biết giờ mở cửa | Không bắt đầu trước 17:00, không xong sau 18:30 |
| TC-16 | Unit `DayAnchorsTest` | Quán ăn giữ lại 12:00–13:00 | Tính là bữa trưa, không chừa thêm |
| TC-17 | Unit `DayAnchorsTest` | Hoạt động giữ lại 10:00–16:00; giữ lại 17:00–20:00, khung tới 21:00 | Không chừa bữa trưa; không chừa bữa tối vì chỉ còn 60 phút, cần 75; các nơi khác vẫn được xếp |
| TC-18 | Unit | Đủ chỗ cho trưa và tối nhưng không đủ cho bữa sáng | Bỏ bữa sáng, đủ mọi nơi |
| TC-19 | Pipeline | Bữa trưa đã dời ra 14:15–15:15, bước giảm chi phí thử thay một nơi lấn vào đó | Bỏ lần thay đó |
| TC-20 | Pipeline | Bước giảm chi phí thay nơi buổi tối 19:30–20:30 bằng nơi chỉ vừa khi bắt đầu trước 17:00; tương tự nơi buổi chiều chỉ vừa trước 12:00 | Bỏ cách thay đó, thử nơi kế tiếp; không còn nơi nào thì giữ nơi cũ |
| TC-21 | Unit | Hai nơi cách nhau 100 phút đi thẳng, bữa trưa ở giữa | Từ lúc xong nơi đầu tới lúc bắt đầu nơi sau ít nhất 160 phút |
| TC-22 | Unit | 3 nơi, giữ thứ tự hiện có thì xếp được; đổi thứ tự thì điểm phạt thấp hơn | Thứ tự không đổi |
| TC-23 | Unit `DayAnchorsTest` | Chuyến 2 ngày: ngày 1 trọn khung; ngày cuối trọn khung. Chuyến 1 ngày | Ngày 1 có nhận phòng từ 14:00; ngày cuối có trả phòng xong trước 12:00; chuyến 1 ngày không có cả hai |

Cờ mặc định tắt nên dự kiến không test cũ nào phải đổi. Có test cũ đỏ thì dừng và hỏi (hard rule #3).

Sau khi merge: bật cờ trên staging, chạy EVAL-01 rồi so với bảng ở §1. Cần báo riêng từng nhịp. TASK-162 dùng chung cờ, nên nếu hai phiếu merge gần nhau thì đo một lần sau TASK-162.

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **Q1 — ✅ Thong thả có kéo tới tối không? (Sang, trùng S4 của CR-016.)** Ngày 28/12 Sang duyệt CR-015 S5: Thong thả được hết lịch lúc 14:00. CR-016 S4 đề nghị ngược lại. Hiện 59/66 ngày Thong thả hết từ 15:00 trở về trước; rải ra còn 2 mà không thêm nơi nào. **Đề xuất: theo S4.** **Bình chốt theo đề xuất 29/12/2026, Sang xác nhận 29/12/2026 (Bình báo lại).**
- **Q2 — ✅ Bật khi nào? Bình chốt theo đề xuất 29/12/2026.** Chỉ bật khi App hiện được các mốc ăn, nghỉ. Bật sớm thì hai nơi tham quan cách nhau xa hơn mà không thấy lý do.
- **Q3 — ✅ Ngày quá dày thì giữ giờ cũ hay bỏ một nơi? Bình chốt theo đề xuất 29/12/2026.** Giữ giờ cũ, không bỏ nơi nào. Tính lại sau khi giữ mốc buổi: 15 trong 198 ngày phải giữ giờ cũ, trong đó 6 ngày thiếu giờ trưa; thêm TASK-162 thì còn 10 ngày, 4 ngày thiếu giờ trưa.
- **Q4 — ✅ Bữa ăn bị hoạt động giữ lại chiếm chỗ (Sang).** (a) Khoảng dời: trưa 10:30–15:30, tối 16:30–22:00. (b) Báo cho người dùng khi hết chỗ: contract chưa có chỗ để báo ngày thiếu giờ ăn, muốn báo thì phải thêm vào `itinerary-api.md` và App ACK. (c) Bước chọn quán vẫn tính giờ mở cửa theo 11:00–14:00 và 17:00–21:00, nên quán được gợi ý có thể đóng vào giờ đã dời. **Đề xuất:** duyệt (a); ở phiếu này chỉ ghi nhật ký; (b) và (c) làm cùng phiếu trả các mốc qua API. **Bình chốt theo đề xuất 29/12/2026, Sang xác nhận 29/12/2026 (Bình báo lại).**
- **A1 — Số liệu là tính thử.** Thời gian đi là ước lượng theo đường chim bay; thời gian ăn, nghỉ là mức mặc định. 97/556 nơi chưa biết giờ mở cửa. Số thật phải đo lại bằng EVAL-01.
- **A2 — Lịch đem tính tạo ở commit `6b07bdf`**, trước TASK-159 và TASK-160. Hai phiếu đó đổi quán, phòng và vài điểm có vé, ít ảnh hưởng tới giờ. Chạy lại cùng dữ liệu qua code mới ở commit `bd9ec40` (56 phương án, 176 ngày) cho cùng xu hướng: 110 ngày hết từ 15:00 trở về trước còn 7, ở cả hai khung.
- **A3 — Buổi trong bản tính thử là suy ra.** Lần chạy EVAL-01 không lưu buổi AI đặt, nên nơi đang bắt đầu từ 17:00 được coi là buổi tối, từ 12:00 là buổi chiều. Một số nơi thật ra là buổi trước tràn sang, nên cách này chặt hơn luật thật.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/DaySpreader.java` — tạo mới (hàm thuần)
- `src/main/java/com/aitravelplanner/planner/domain/DayAnchors.java` — tạo mới (hàm thuần: các quãng phải chừa của một ngày)
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/main/resources/application.yaml` — sửa (thêm `day-spread`)
- `.env.example` — sửa (thêm `PLANNER_DAY_SPREAD`)
- `src/test/java/com/aitravelplanner/planner/domain/DaySpreaderTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/domain/DayAnchorsTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineSpreadTest.java` — tạo mới
