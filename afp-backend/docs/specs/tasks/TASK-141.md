# TASK-141: Chọn quán ăn và khách sạn: ưu tiên nơi có giá, đúng loại quán theo bữa
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: none — TASK-028, 043, 080, 081, 108 đã merge
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-141` (27/12/2026): đụng `PRD.md` với TASK-041 → 043, 104, 105, 116, 117; `Place.java` với TASK-106, 108, 115; `DiningChoices.java`, `DiningChoicesTest.java` với TASK-043, 080; `StayChoices.java` với TASK-043 (TASK-116, 117 đang mở và chỉ chung `PRD.md`; các phiếu còn lại đã merge)

> Viết 27/12/2026. Ghi nhận: Bình chọn "Sửa code chọn quán và khách sạn" ngày 27/12/2026 (ưu tiên nơi có giá, bữa chính không chọn quán trà, bánh). **Chờ Sang duyệt**, gồm cả ba câu ở contract và BRD nêu ở §11 Q1.

## 1. Mục đích & Phạm vi
Quán ăn và khách sạn do code chọn. Cách xếp hiện tại không xét giá và nhận quán cà phê theo tên. Dữ liệu địa điểm hiện có nhiều nơi có đánh giá sao nhưng chưa có giá, nên các nơi này luôn đứng trên.

**Bằng chứng** (tạo thử ngày 27/12/2026 trên CSDL máy, Gemini thật, tuyến đường giả lập; mỗi chuyến 3 phương án, 2 người):

| | Hà Nội 3 ngày | Đà Nẵng + Hội An 4 ngày |
|---|---|---|
| Bữa trưa, tối đang chọn có giá | 0/18 | 0/24 |
| Bữa trưa, tối đang chọn là quán cà phê, trà, bánh | 7/18 | 5/24 |
| Tiền ăn, tiền phòng | `unknown` | `unknown` |
| Quán trưa, tối cách nơi tham quan hơn 3 km | 0/18 | 6/24 |

**In-scope:** thứ tự chọn chỗ ở, quán ăn khi tạo phương án; cách chia quán vào bữa trưa, tối và chỗ cà phê; La Cà dùng cùng cách chia.

**Out-of-scope:**
- Thêm hoặc sửa giá, loại quán trong dữ liệu.
- Kiểm quán rẻ hay đắt so với ngân sách khi chọn. Cách tính chi phí và cảnh báo vượt ngân sách giữ nguyên.
- Lịch và phương án đã lưu: không chọn lại.
- Dữ liệu gửi AI, cách AI chọn điểm tham quan.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-22 · F-GD1-23 · FL-10 · FL-12 | |
| BRD | FR-ATP-22 · FR-ATP-24 · BRULE-ATP-28 | BRULE-ATP-28 ghi "xếp theo mức phù hợp sở thích, rồi theo đánh giá": xem §11 Q1 |
| PRD hệ | FR-BE-27 · FR-BE-28 | Sửa AC-BE-27.1, 27.5, 28.7; thêm AC-BE-28.8 trong PR spec này |
| Phiếu cũ | TASK-028 §6 · TASK-043 §6 · TASK-080 §6 · TASK-081 §6 | Giữ nguyên văn; thứ tự ở §6 phiếu này thay cho phần tương ứng |
| Contract | `itinerary-api.md` §3.7 · `place-api.md` §3.1 | Không đổi field; hai câu mô tả cần sửa: §11 Q1 |
| Rule | `03-structure.md` · R-BE-01 (thiếu khác 0) | |

## 3. Yêu cầu chức năng
- **FR-T141-1 — Nơi ở có giá trước.** Nơi ở có giá dùng được đứng trước nơi chưa có giá. Trong mỗi nhóm giữ thứ tự cũ: sở thích, đánh giá, `id`.
- **FR-T141-2 — Quán có giá trước.** Trong mỗi chỗ (trưa, tối, cà phê), sau tiêu chí mở cửa, quán có giá dùng được đứng trước quán chưa có giá, rồi tới các tiêu chí còn lại theo §6.
- **FR-T141-3 — Loại quán quyết định chỗ.** Trưa, tối không lấy quán loại `cafe`, `dessert_drinks`, `bar`. Chỗ cà phê lấy `cafe`, `dessert_drinks`. Quán chưa có loại thì nhận theo tên như TASK-080.
- **FR-T141-4 — Quán trong 3 km trước.** Quán cách mốc của bữa không quá 3.000 m đứng trước quán xa hơn, rồi mới so đánh giá.
- **FR-T141-5 — La Cà cùng cách chia.** Khi đổi quán, La Cà nhận quán cà phê hay quán ăn theo FR-T141-3.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App không phải sửa: số dòng, field và cách hiện thiếu giá giữ nguyên.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, field. `lodgingOptions` và `diningOptions` chỉ khác nơi được chọn và thứ tự.

## 5b. Data model & Migration
n/a — đọc `price`, `dining_category` đã có.

## 6. Quy tắc nghiệp vụ & Biên
**Giá dùng được** (như FR-T028-4): `status = known`, có `amountVnd`, đúng đơn vị (`per_room_night` cho nơi ở, `per_person` cho quán). Giá sai đơn vị coi như thiếu. `0` là đã biết giá.

**Thứ tự nơi ở:** có giá → mức khớp sở thích → đánh giá (thiếu xếp sau) → `id`.

**Thứ tự trong một chỗ ăn uống:**
1. Biết chắc đóng cửa ở bữa đó thì xếp cuối.
2. Có giá trước.
3. Quán phù hợp chưa gợi ý ở ngày trước.
4. Mức khớp sở thích.
5. Trong 3.000 m trước.
6. Đánh giá.
7. Quán không phải chuỗi.
8. Gần hơn.
9. `id`.

Khoảng cách là đường chim bay tới mốc của bữa (TASK-080 §6). Ngày không có mốc thì bỏ qua tiêu chí 5. Quán thiếu toạ độ coi như ngoài 3.000 m.

**Biên:**
- Không còn nơi nào có giá thì vẫn chọn nơi chưa có giá; giá là `null`, `status = unknown`.
- Không có quán ăn phù hợp thì bữa đó thiếu dòng như hiện nay, không lấy quán trà, tráng miệng, bar để lấp.
- Quán `bar` không được tự chọn vào chỗ nào. Người dùng vẫn tự thêm được.
- Một quán không lặp trong cùng ngày, như TASK-080.
- **Hệ quả phải chấp nhận nếu duyệt thứ tự này:** "có giá" đứng trước "chưa gợi ý ở ngày trước", nên nơi có ít quán có giá sẽ lặp quán giữa các ngày. Số đo và phương án thay thế ở §11 Q2.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi. La Cà gặp quán sai bữa ⇒ `no_alternative` như TASK-081 |

## 8. NFR liên quan
- NFR-ATP-11: không thêm truy vấn, lần gọi AI hay lần gọi bản đồ.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T141-1** — WHEN điểm đến có nơi ở có giá dùng được, THE SYSTEM SHALL xếp các nơi đó trước nơi chưa có giá.
- [ ] **AC-T141-2** — WHEN còn quán có giá đang mở, đúng loại, chưa dùng trong ngày, THE SYSTEM SHALL chọn quán đó trước quán chưa có giá.
- [ ] **AC-T141-3** — IF mọi nơi đều chưa có giá THEN THE SYSTEM SHALL vẫn chọn theo các tiêu chí còn lại và trả giá `null`.
- [ ] **AC-T141-4** — IF biết chắc quán có giá đóng cửa ở bữa đó THEN THE SYSTEM SHALL xếp quán đó sau quán chưa có giá đang mở.
- [ ] **AC-T141-5** — WHEN chọn quán trưa, tối, THE SYSTEM SHALL không lấy quán loại `cafe`, `dessert_drinks`, `bar`; quán chưa có loại thì nhận theo tên.
- [ ] **AC-T141-6** — IF điểm đến không còn quán ăn phù hợp THEN THE SYSTEM SHALL để thiếu bữa đó.
- [ ] **AC-T141-7** — WHEN hai quán ngang nhau tới mức khớp sở thích, THE SYSTEM SHALL xếp quán trong 3.000 m trước quán xa hơn, bất kể đánh giá.
- [ ] **AC-T141-8** — WHEN La Cà đổi quán, THE SYSTEM SHALL xác định chỗ của quán theo loại quán, chưa có loại thì theo tên.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `DiningChoicesTest` | Quán chưa giá có 5,0 sao, khớp sở thích, gần 100 m; hai quán có giá xa hơn | Trưa, tối đang chọn là hai quán có giá |
| TC-02 | Unit | Không quán nào có giá; một quán giá 0 đồng | Vẫn chọn, theo đánh giá; quán 0 đồng đứng trước |
| TC-03 | Unit | Giá sai đơn vị; giá `unknown` | Như thiếu giá |
| TC-04 | Unit | Quán có giá đóng ngày đó | Đứng sau quán chưa giá đang mở |
| TC-05 | Unit | Đủ sáu loại quán; nhà hàng tên có chữ "Cafe" | Trưa, tối chỉ có `restaurant`, `seafood`, `street_food`; cà phê có `cafe`, `dessert_drinks`; `bar` không ở đâu |
| TC-06 | Unit | Quán chưa có loại | Chia theo tên như cũ |
| TC-07 | Unit | Chỉ có cà phê, tráng miệng, bar | Không có dòng trưa, tối |
| TC-08 | Unit | 3.100 m 5,0 sao; 2.900 m 4,5 sao; 100 m 4,0 sao | Thứ tự 2.900 m, 100 m, 3.100 m |
| TC-09 | Unit | Ngày không có hoạt động; quán thiếu toạ độ | Bỏ qua 3 km; quán thiếu toạ độ xếp sau |
| TC-10 | Unit | Hai quán cà phê, một quán có giá | Quán có giá trước |
| TC-11 | Unit `StayChoicesTest` | Bốn nơi ở, ba nơi có giá | Có giá trước, trong nhóm theo sở thích, đánh giá, `id` |
| TC-12 | Unit | Không nơi ở nào có giá dùng được | Thứ tự như cũ |
| TC-13 | Unit `ChangeDraftTest` | Đổi sang quán trà loại `dessert_drinks`; nhà hàng tên có chữ "Cafe" | Đúng chỗ theo loại; sai chỗ ⇒ `no_alternative` |
| TC-14 | Eval tất định `StayChoicesEvalTest` có sẵn | 6 điểm đến, 3 ngày | Đạt, không đổi expected |

Kiểm tay trước khi merge: tạo lại hai chuyến ở §1 rồi so bảng trước và sau.

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **Q1 — Ba câu cần Sang duyệt sửa trước khi merge code.** Phiếu này không tự sửa ba chỗ dưới, vì thuộc BRD và contract:
  - BRULE-ATP-28: "Mọi gợi ý xếp theo mức phù hợp sở thích, rồi theo đánh giá". Đề xuất thêm: nơi ở và quán có giá đứng trước. F-GD1-22 của PRD-GD1 ghi cùng ý.
  - `itinerary-api.md` §3.7: `LodgingOptions` "xếp theo mức phù hợp sở thích rồi đánh giá", `DiningOption` "xếp theo mở cửa đúng bữa, sở thích, đánh giá, vị trí". Đề xuất ghi theo §6.
  - `place-api.md` §3.1: `diningCategory` "Không dùng để xếp bữa". Đề xuất bỏ câu này. TASK-108 đặt việc xếp bữa ngoài phạm vi, nên phiếu này là bước tiếp theo.
- **Q2 — Lặp quán giữa các ngày.** Số quán ăn có giá còn ít. Mô phỏng 4 ngày ở một điểm đến, 8 bữa trưa, tối đang chọn, dữ liệu máy 27/12/2026:

  | Điểm đến | Giá trước (phiếu này): có giá / lặp | Chưa gợi ý trước, rồi giá: có giá / lặp |
  |---|---|---|
  | Hà Nội | 8 / 1 | 6 / 0 |
  | Đà Nẵng | 8 / 4 | 3 / 0 |
  | Hội An | 8 / 4 | 3 / 0 |
  | Đà Lạt | 8 / 5 | 2 / 0 |
  | TP.HCM | 8 / 5 | 2 / 0 |
  | Vũng Tàu | 8 / 6 | 2 / 0 |

  Cột trái biết giá đủ mọi bữa nhưng ở Vũng Tàu cả 4 ngày cùng một cặp quán. Cột phải không lặp nhưng nhiều bữa thiếu giá. Đổi sang cột phải là đổi chỗ tiêu chí 2 và 3 ở §6. Bình, Sang chọn khi duyệt; bổ sung giá thì hai cách dần giống nhau.
- **Q3 — Ba test cũ đổi kết quả theo luật mới.** Chưa sửa expected (hard rule #3), nên ba test này đang đỏ, chờ Bình chốt:

  | Test | Expected cũ | Kết quả theo §6 |
  |---|---|---|
  | `PlanPipelineDiningTest.tc10_tc11…` | Tối lấy quán chưa giá cách 300 m | Tối lấy quán có giá cách khoảng 11 km |
  | `PlanPipelineDiningTest.tc12…` | Trưa lấy quán chưa giá cách 50 m | Trưa lấy quán có giá ở khu khác, cách khoảng 11 km |
  | `PlanOptionSnapshotFactoryTest.snapshot_hasPlanOptionFieldsInContractShape` | Trưa lấy quán 4,7 sao chưa giá | Trưa lấy quán 4,1 sao có giá |

  Hai test đầu cho thấy quán có giá ở xa vẫn thắng quán gần chưa giá. Nếu đưa "trong 3.000 m" lên trước "có giá" thì theo suy luận hai test đó giữ được expected cũ, chỉ test thứ ba phải đổi (chưa chạy thử). Bữa nào quanh mốc không có quán có giá thì sẽ thiếu giá.
- **A1 — 3.000 m** là đề xuất, chưa đo ngoài hai chuyến thử.
- **A2 — Quán chưa có loại** vẫn nhận theo tên, nên quán trà không có từ khoá trong tên và chưa có loại vẫn có thể vào bữa chính. Điền `diningCategory` là việc dữ liệu.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/DiningChoices.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/StayChoices.java` — sửa
- `src/main/java/com/aitravelplanner/place/domain/Place.java` — sửa (`hasPrice`)
- `src/main/java/com/aitravelplanner/assistant/domain/ChangeDraft.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/DiningChoicesTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/StayChoicesTest.java` — sửa
- `src/test/java/com/aitravelplanner/assistant/domain/ChangeDraftTest.java` — sửa

`PRD.md` (AC-BE-27.1, 27.5, 28.7, 28.8), `TEST_PLAN.md` (SP-01), `registry.md` (ghi chú route phương án): đã sửa trong PR spec này.
