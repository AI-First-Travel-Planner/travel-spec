# TASK-141: Chọn quán ăn và khách sạn: ưu tiên nơi có giá, đúng loại quán theo bữa
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: none — TASK-028, 043, 080, 081, 108 đã merge
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-141` (27/12/2026, gồm cả TASK-138 → 140 ở PR riêng): đụng `PlanOptionSnapshotFactoryTest.java` với TASK-138, 140 (chưa làm) và TASK-023, 115; `PRD.md` với TASK-138, 139, 140, 041 → 043, 104, 105, 116, 117; `itinerary-api.md` với TASK-139, 140; `registry.md` với TASK-140; `Place.java` với TASK-106, 108, 115; `DiningChoices.java`, `DiningChoicesTest.java`, `PlanPipelineDiningTest.java` với TASK-043, 080; `StayChoices.java` với TASK-043. TASK-116, 117 đang mở và chỉ chung `PRD.md`; TASK-138 → 140 làm sau phiếu này; các phiếu còn lại đã merge

> Viết 27/12/2026. Ghi nhận: Bình chọn "Sửa code chọn quán và khách sạn" ngày 27/12/2026 (ưu tiên nơi có giá, bữa chính không chọn quán trà, bánh). Ghi nhận: Bình chọn "Không lặp quán giữa các ngày" ngày 27/12/2026: không lặp quán đứng trước có giá. Ghi nhận: Bình chốt nội dung ba câu ở BRD và contract ngày 28/12/2026 (§11 Q1). **Chờ Sang duyệt** qua PR travel-spec #171.

## 1. Mục đích & Phạm vi
Quán ăn và khách sạn do code chọn. Cách xếp hiện tại không xét giá và nhận quán cà phê theo tên. Dữ liệu địa điểm hiện có nhiều nơi có đánh giá sao nhưng chưa có giá, nên các nơi này luôn đứng trên.

**Bằng chứng** (tạo thử ngày 27/12/2026 trên CSDL máy có thêm 593 nơi thử nghiệm có điểm sao, chưa có giá, không nằm trong `data/places`; Gemini thật, tuyến đường giả lập; mỗi chuyến 3 phương án, 2 người):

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
| BRD | FR-ATP-22 · FR-ATP-24 · BRULE-ATP-28 | BRULE-ATP-28 đã sửa theo §6 trong PR spec này |
| PRD hệ | FR-BE-27 · FR-BE-28 | Sửa AC-BE-27.1, 27.5, 28.7; thêm AC-BE-28.8 trong PR spec này |
| Phiếu cũ | TASK-028 §6 · TASK-043 §6 · TASK-080 §6 · TASK-081 §6 | Giữ nguyên văn; thứ tự ở §6 phiếu này thay cho phần tương ứng |
| Contract | `itinerary-api.md` §3.7 · `place-api.md` §3.1 | v0.15 · v0.5. Không đổi field; hai câu mô tả đã sửa trong PR spec này (CASC-E-039) |
| Rule | `03-structure.md` · R-BE-01 (thiếu khác 0) | |

## 3. Yêu cầu chức năng
- **FR-T141-1 — Nơi ở có giá trước.** Nơi ở có giá dùng được đứng trước nơi chưa có giá. Trong mỗi nhóm giữ thứ tự cũ: sở thích, đánh giá, `id`.
- **FR-T141-2 — Quán có giá trước.** Trong mỗi chỗ (trưa, tối, cà phê), giữa các quán ngang nhau về mở cửa, có khớp sở thích, trong 3 km và chưa gợi ý ở ngày trước, quán có giá dùng được đứng trước quán chưa có giá.
- **FR-T141-3 — Loại quán quyết định chỗ.** Trưa, tối không lấy quán loại `cafe`, `dessert_drinks`, `bar`. Chỗ cà phê lấy `cafe`, `dessert_drinks`. Quán chưa có loại thì nhận theo tên như TASK-080.
- **FR-T141-4 — Quán trong 3 km trước.** Quán cách mốc của bữa không quá 3.000 m đứng trước quán xa hơn, kể cả khi quán xa hơn có giá.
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
2. Khớp ít nhất một sở thích của chuyến.
3. Trong 3.000 m.
4. Chưa gợi ý ở ngày trước.
5. Có giá.
6. Khớp nhiều sở thích hơn.
7. Đánh giá.
8. Quán không phải chuỗi.
9. Gần hơn.
10. `id`.

Sở thích tách làm hai: "có khớp" đứng trước như TASK-028, còn "khớp nhiều hơn" đứng sau tiêu chí 4, để quán khớp nhiều sở thích không lặp lại mỗi ngày.

Khoảng cách là đường chim bay tới mốc của bữa (TASK-080 §6). Ngày không có mốc thì bỏ qua tiêu chí 3. Quán thiếu toạ độ coi như ngoài 3.000 m.

**Biên:**
- Không còn nơi nào có giá thì vẫn chọn nơi chưa có giá; giá là `null`, `status = unknown`.
- Không có quán ăn phù hợp thì bữa đó thiếu dòng như hiện nay, không lấy quán trà, tráng miệng, bar để lấp.
- Quán `bar` không được tự chọn vào chỗ nào. Người dùng vẫn tự thêm được.
- Một quán không lặp trong cùng ngày, như TASK-080.
- **Hệ quả đã chấp nhận:** "chưa gợi ý ở ngày trước" đứng trước "có giá", nên nơi ít quán có giá sẽ có nhiều bữa chưa có giá (§11 Q2). Quán vẫn lặp khi quanh mốc không còn quán mới phù hợp.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi. La Cà gặp quán sai bữa ⇒ `no_alternative` như TASK-081 |

## 8. NFR liên quan
- NFR-ATP-11: không thêm truy vấn, lần gọi AI hay lần gọi bản đồ.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T141-1** — WHEN điểm đến có nơi ở có giá dùng được, THE SYSTEM SHALL xếp các nơi đó trước nơi chưa có giá.
- [ ] **AC-T141-2** — WHEN các quán ngang nhau ở tiêu chí 1 đến 4 của §6, THE SYSTEM SHALL chọn quán có giá trước quán chưa có giá.
- [ ] **AC-T141-3** — IF mọi nơi đều chưa có giá THEN THE SYSTEM SHALL vẫn chọn theo các tiêu chí còn lại và trả giá `null`.
- [ ] **AC-T141-4** — IF biết chắc quán có giá đóng cửa ở bữa đó THEN THE SYSTEM SHALL xếp quán đó sau quán chưa có giá đang mở.
- [ ] **AC-T141-5** — WHEN chọn quán trưa, tối, THE SYSTEM SHALL không lấy quán loại `cafe`, `dessert_drinks`, `bar`; quán chưa có loại thì nhận theo tên.
- [ ] **AC-T141-6** — IF điểm đến không còn quán ăn phù hợp THEN THE SYSTEM SHALL để thiếu bữa đó.
- [ ] **AC-T141-7** — WHEN hai quán ngang nhau về mở cửa và có khớp sở thích, THE SYSTEM SHALL xếp quán trong 3.000 m trước quán xa hơn, bất kể giá và đánh giá.
- [ ] **AC-T141-8** — WHEN La Cà đổi quán, THE SYSTEM SHALL xác định chỗ của quán theo loại quán, chưa có loại thì theo tên.
- [ ] **AC-T141-9** — WHEN còn quán phù hợp trong 3.000 m chưa gợi ý ở ngày trước, THE SYSTEM SHALL chọn quán đó trước quán đã gợi ý, kể cả khi quán đã gợi ý có giá.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `DiningChoicesTest` | Quán chưa giá có 5,0 sao, khớp hai sở thích, cách 100 m; hai quán có giá khớp một sở thích, cách 1.000 m và 2.000 m | Trưa, tối đang chọn là hai quán có giá |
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
| TC-14 | Unit `DiningChoicesTest` | Quán có giá cách 3.100 m; quán chưa giá cách 100 m; quán có giá cách 2.900 m | Thứ tự 2.900 m, 100 m, 3.100 m |
| TC-15 | Unit | 3 ngày; 2 quán có giá, 4 quán chưa giá | Ngày 2 đang chọn hai quán chưa gợi ý dù chưa có giá; ngày 3 hết quán mới, chọn lại hai quán có giá |
| TC-16 | Unit | Quán khớp sở thích cách 5.000 m và quán không khớp cách 100 m; 2 ngày, quán khớp hai sở thích và khớp một | Quán khớp đứng trước; ngày 2 lấy quán chưa gợi ý dù khớp ít hơn |
| TC-18 | Pipeline `PlanPipelineDiningTest` | Hai quán cùng chưa có giá; có và không có địa điểm chèn thêm ngay trước giờ trưa | Quán trưa đổi sang quán gần địa điểm chèn thêm |
| TC-17 | Eval tất định `StayChoicesEvalTest` có sẵn | 6 điểm đến, 3 ngày | Đạt, không đổi expected |

Kiểm tay trước khi merge: tạo lại hai chuyến ở §1 rồi so bảng trước và sau.

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **Q1 — Ba câu trái luật mới: đã viết vào PR spec này, có hiệu lực khi Sang duyệt và merge PR.** Ghi nhận: Bình chốt nội dung ngày 28/12/2026. Chưa merge code trước lúc đó.

  | Chỗ | Trước | Sau |
  |---|---|---|
  | BRULE-ATP-28, F-GD1-22, SOW-23, FL-10 | Mọi gợi ý xếp theo sở thích, rồi đánh giá | Chỗ ở và quán xếp theo §6; điểm tham quan như cũ |
  | `itinerary-api.md` §3.7 | `LodgingOptions` theo sở thích rồi đánh giá; `DiningOption` theo mở cửa, sở thích, đánh giá, vị trí | Theo §6 (v0.15) |
  | `place-api.md` §3.1 | `diningCategory` "Không dùng để xếp bữa" | Backend dùng để chia quán vào bữa (v0.5) |

  SOW-23 và FL-10 (Feature List) cũng ghi thứ tự chỗ ở theo cách cũ; Bình chốt sửa cùng PR này ngày 28/12/2026, nay ghi nơi có giá xếp trước.
- **Q2 — Lặp quán hay thiếu giá.** Bình chọn 27/12/2026: không lặp quán đứng trước có giá. Mô phỏng 4 ngày ở một điểm đến, 8 bữa trưa, tối đang chọn, dữ liệu máy 27/12/2026:

  | Điểm đến | Có giá trước hết: có giá / lặp | Thứ tự ở §6: có giá / lặp |
  |---|---|---|
  | Hà Nội | 8 / 1 | 6 / 0 |
  | Đà Nẵng | 8 / 4 | 3 / 0 |
  | Hội An | 8 / 4 | 3 / 0 |
  | Đà Lạt | 8 / 5 | 2 / 0 |
  | TP.HCM | 8 / 5 | 2 / 0 |
  | Vũng Tàu | 8 / 6 | 2 / 0 |

  Muốn nhiều bữa có giá hơn thì bổ sung giá, là việc dữ liệu.
- **Q3 — Ba test cũ đổi kết quả theo luật mới.** Ghi nhận: Bình chốt 27/12/2026 ("Sửa 3 dòng test theo luật mới"), treo hard rule #3 cho đúng ba dòng này; đã sửa expected. Cả ba đổi vì "có giá" đứng trước đánh giá và khoảng cách:

  | Test | Expected cũ | Expected mới, theo §6 |
  |---|---|---|
  | `PlanPipelineDiningTest.tc12…` | Trưa `Quán Bắc 2` (50 m, chưa giá), tối `Quán Tây 1` | Trưa `Quán Tây 1` (khoảng 570 m, có giá), tối `Quán Bắc 2` |
  | `PlanPipelineDiningTest.tc10_tc11…` | Trưa dự phòng `Quán Tây 2` (chưa giá) | Trưa dự phòng `Quán Tây 1` (có giá); quán đang chọn không đổi |
  | `PlanOptionSnapshotFactoryTest.snapshot_hasPlanOptionFieldsInContractShape` | Trưa lấy quán 4,7 sao chưa giá | Trưa lấy quán 4,1 sao có giá |

  Tiêu chí 3.000 m không giữ được expected cũ của hai test đầu, vì các quán được so cùng ở trong hoặc cùng ở ngoài 3.000 m. Với expected mới, `tc12…` cho cùng kết quả dù có hay không có địa điểm chèn thêm, nên TC-18 kiểm riêng việc địa điểm chèn thêm được tính vào khoảng cách.
- **Q4 — Vị trí của "khớp sở thích".** Đặt trước 3.000 m để giữ hành vi cũ (`interestThenRatingBeforeChainAndDistance`). Đây là đề xuất kỹ thuật, chờ Sang duyệt. Dữ liệu máy hiện chỉ gắn thẻ `food` cho quán, nên chưa ảnh hưởng kết quả thật.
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
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineDiningTest.java` — sửa (2 expected, §11 Q3)
- `src/test/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactoryTest.java` — sửa (1 expected, §11 Q3)

`docs/specs/PRD.md` (AC-BE-27.1, 27.5, 28.7, 28.8), `docs/specs/TEST_PLAN.md` (SP-01), `../afp-ecosystem/api-contracts/registry.md` (ghi chú route phương án), `../afp-ecosystem/api-contracts/itinerary-api.md`, `../afp-ecosystem/api-contracts/place-api.md`, `../afp-ecosystem/progress/CASCADE-ALERTS.md`: đã sửa trong PR spec này.
