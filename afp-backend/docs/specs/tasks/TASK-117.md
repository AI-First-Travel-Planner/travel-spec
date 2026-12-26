# TASK-117: Gửi AI mã địa điểm ngắn khi tạo phương án
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: CH-116-kiem-dau-ra-ai (2/2)
**Dependencies**: TASK-116 (blocks) — cần số đo mốc với prompt v9 để biết mã ngắn có tốt hơn không
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-117` (26/12/2026): đụng `evals/README.md` với TASK-024, 039 → 043, 104, 105; `PRD.md` với TASK-041 → 043, 104, 105; `GeminiPlannerModel.java`, `prompts/README.md` với TASK-024, 039, 041, 042; `GeminiPlannerModelTest.java` với TASK-024, 041, 042 (đều đã merge); `PlannerModelLiveEval.java` với TASK-116 (làm trước)

> Viết 26/12/2026. Bình đồng ý hướng làm ngày 26/12/2026. **Chờ Sang duyệt.**

## 1. Mục đích & Phạm vi
Mỗi địa điểm gửi AI mang một UUID 36 ký tự, AI phải chép lại nguyên văn. Các địa điểm nạp cùng lúc có UUID gần giống nhau, nên AI chép nhầm.

**Bằng chứng** từ 102 lần gọi của ba lượt EVAL-01 (TASK-116 §1): 10 lần gọi có ID bị loại. Trong đầu ra AI có 28 ID không tồn tại, và cả 28 đều chỉ lệch 1 đến 3 ký tự so với một địa điểm có thật. Ví dụ:

| AI trả | Địa điểm có thật |
|---|---|
| `01a25761-9c57-7079-8c4a-39a484153ae6` | `01a25761-9c5f-7079-8c4a-39a484153ae6` |
| `01a25762-5674-73ab-ad04-ad7bbc4a62f2` | `01a25762-5674-73a3-ad04-ad7bbc4a62f2` |

Code loại ID đó nên người dùng không thấy lỗi, nhưng phương án mất một địa điểm AI đã chọn.

Trợ lý La Cà đã dùng mã ngắn `p1`, `a1` từ TASK-073. Phiếu này làm tương tự cho phần tạo phương án.

**In-scope:** đổi ID trong dữ liệu gửi AI và trong đầu ra AI, prompt v10.

**Out-of-scope:**
- Bỏ quán ăn, nơi ở khỏi danh sách ứng viên gửi AI (§11 Q2).
- Đổi số phương án, luật chọn, mô hình, trợ lý La Cà.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14 · FL-07 | |
| BRD | FR-ATP-20 | |
| PRD hệ | FR-AI-02 · FR-BE-22 | Thêm AC-AI-02.6 trong PR spec này; giữ AC-BE-22.2 |
| NFR | NFR-AI-03 · NFR-AI-04 | |
| ADR | ADR-E03 | Không quyết định kiến trúc mới |
| Contract | `itinerary-api.md` §3.11 | Không đổi: vẫn gửi "id" của địa điểm, chỉ khác dạng |
| Rule | `03-structure.md` luật 1 · `07-ai-project.md` | |

## 3. Yêu cầu chức năng
- **FR-T117-1 — Mã ngắn.** Trong mỗi lần gọi, địa điểm mang mã `p1`, `p2`… theo thứ tự trong `candidates`; điểm đến mang mã `d1`, `d2`… theo thứ tự trong `destinations`. Áp cho mọi chỗ có ID: `destinations`, `days.destinationId`, `candidates.id`, `candidates.destinationId`, `retained.placeId`, `previousOptions`.
- **FR-T117-2 — Dịch ngược.** Đầu ra AI được đổi lại thành UUID ngay trong `GeminiPlannerModel`. Mã không có trong bảng của lần gọi đó ⇒ `null`, pipeline loại như ID lạ và giữ phần còn lại (AC-BE-22.2). Không đoán theo tên.
- **FR-T117-3 — Chỉ nằm trong adapter.** `PlannerModel`, `PlanPipeline`, bản ghi `generation_run` và fixture vẫn dùng UUID.
- **FR-T117-4 — Prompt v10.** Bằng v9, chỉ sửa chỗ nói về ID: dạng `p12`, `d1`, chép đúng mã, không dùng tên. Schema đầu ra ghi mô tả dạng mã cho từng danh sách. Các luật khác giữ nguyên để kết quả đo chỉ phản ánh mã ngắn.
- **FR-T117-5 — Bản cũ.** Giữ tệp `plan-options.v9.md`, không dùng nữa. Muốn quay lại v9 thì hoàn tác commit code, vì v9 không hiểu mã ngắn.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App không phải sửa.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint. Dữ liệu trao đổi với AI (rút gọn):

```json
{
  "destinations": [{ "destinationId": "d1", "name": "Hà Nội", "order": 1 }],
  "days": [{ "dayIndex": 1, "destinationId": "d1" }],
  "candidates": [{ "id": "p1", "destinationId": "d1", "name": "Hồ Hoàn Kiếm" }],
  "retained": [{ "dayIndex": 1, "placeId": "p1" }],
  "previousOptions": [["p1"]]
}
```

Đầu ra: `{"options":[{"days":[{"dayIndex":1,"morning":["p1"],"afternoon":[],"evening":[],"extra":["p2","p3","p4"]}]}]}`

## 5b. Data model & Migration
n/a — không đổi dữ liệu lưu. `generation_run` cũ và mới cùng dạng.

## 6. Quy tắc nghiệp vụ & Biên
- Bảng mã chỉ sống trong một lần gọi. Lần gọi hai lập bảng mới; `previousOptions` dùng mã của bảng mới.
- Mã phân biệt đúng chữ: `P1`, `p01`, `p1 ` không phải `p1`.
- `retained.placeId` luôn có trong `candidates` (pipeline đã kiểm trước khi gọi AI).
- **Rủi ro phải chấp nhận:** UUID chép sai thì code biết. Mã ngắn chép sai (`p12` thành `p21`) có thể trúng một địa điểm có thật, và code không biết AI định chọn nơi khác. Địa điểm đó vẫn qua mọi bước kiểm (đúng điểm đến, giờ mở cửa, thời lượng), nên lịch vẫn hợp lệ, chỉ có thể kém hợp sở thích. EVAL-06 theo dõi gián tiếp qua `right_place` và `no_repeat`.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi. Mã lạ ⇒ bỏ địa điểm đó như hiện nay |

## 8. NFR liên quan
- NFR-AI-02: không gửi thêm trường nào.
- NFR-AI-03: không thêm lần gọi AI; độ trễ không tăng.
- NFR-AI-04: EVAL-02, EVAL-03 vẫn đạt 100%.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T117-1** — WHEN gọi AI tạo phương án, THE SYSTEM SHALL gửi địa điểm và điểm đến bằng mã ngắn; dữ liệu gửi đi không chứa UUID nào.
- [ ] **AC-T117-2** — WHEN AI trả mã có trong bảng, THE SYSTEM SHALL đổi về đúng UUID của địa điểm, giữ thứ tự.
- [ ] **AC-T117-3** — IF AI trả mã lạ, UUID hoặc tên địa điểm THEN THE SYSTEM SHALL loại phần tử đó và giữ phần còn lại.
- [ ] **AC-T117-4** — WHEN ghi `generation_run`, THE SYSTEM SHALL lưu UUID như trước.
- [ ] **AC-T117-5** — WHEN có `retained` hoặc `previousOptions`, THE SYSTEM SHALL dùng cùng mã với `candidates` của lần gọi đó.
- Thêm vào PRD: **AC-AI-02.6**.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Adapter `GeminiPlannerModelTest` | Yêu cầu 2 điểm đến, 3 địa điểm, có `retained`, `previousOptions` | Mã đúng ở mọi chỗ; thân yêu cầu không khớp mẫu UUID |
| TC-02 | Adapter | AI trả `p2`, `p1` | Đúng hai UUID, đúng thứ tự |
| TC-03 | Adapter | AI trả `p99`, `P1`, một UUID có thật, một tên | Cả bốn thành `null`, phần còn lại giữ nguyên |
| TC-04 | Adapter | `extra` có mã lạ, phần tử không phải chuỗi, không phải mảng | Như hành vi hiện tại của `extra` |
| TC-05 | Adapter | Hai lần gọi, thứ tự ứng viên khác nhau | Mỗi lần dịch theo bảng của mình |
| TC-06 | Pipeline `PlanPipelineTest`, `GenerationRunLogTest` có sẵn | ID lạ; bản ghi `generation_run` | Không đổi expected, bản ghi vẫn là UUID |
| TC-07 | Eval EVAL-02, EVAL-03 | Fixture dùng UUID | Đạt, không sửa fixture |
| EVAL | EVAL-06, 30 tình huống × 2 lần | v10 so với mốc v9 | Bảng dưới |

Test có sẵn trong `GeminiPlannerModelTest` đang giả lập AI trả UUID. Dạng dữ liệu đổi theo FR-T117-1 nên các dữ liệu giả và expected đó phải sửa; PR liệt kê từng test bị sửa.

**Điều kiện merge, theo EVAL-06:**

| Chỉ số | Yêu cầu với v10 |
|---|---|
| `well_formed` | ≥ 98% |
| `ids_valid` | Tối đa 1 lần gọi trượt, và ít hơn mốc v9 |
| `right_place`, `no_repeat`, `no_empty_day`, `extra_ok`, `options_differ` | Không kém mốc v9 quá 5 điểm phần trăm |
| Token vào, token ra | Thấp hơn mốc v9 |
| Độ trễ p95 | Không cao hơn mốc v9 quá 10% |

Không đạt thì không merge, ghi kết quả vào phiếu và bàn lại. Đạt thì `ids_valid` (tối đa 1 lần gọi trượt trong một lượt đủ) thành chỉ số chặn của EVAL-06.

Một lượt có khoảng 60 đến 100 lần gọi, nên lệch vài điểm phần trăm có thể do ngẫu nhiên. Nếu một chỉ số báo cáo kém quá 5 điểm, chạy thêm một lượt cho mỗi bản, gộp hai lượt rồi mới kết luận.

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **Q1 — Ngưỡng ở bảng trên.** Đề xuất, Sang chốt khi duyệt. Có thể chỉnh sau khi có mốc v9.
- **Q2 — Có nên thôi gửi quán ăn, nơi ở cho AI không?** Prompt cấm AI chọn hai loại này, nhưng chúng đang chiếm khoảng 60% số địa điểm trong `data/places` nên làm dữ liệu gửi đi dài hơn. Đề xuất làm phiếu riêng sau phiếu này, để đo tách từng thay đổi.
- **A1 —** Làm xong trước khi đo lại EVAL-01, vì đổi dữ liệu gửi AI thì số đo EVAL-01 cũ không so được.

## 12. Files to Create/Modify
- `prompts/plan-options.v10.md` — tạo mới
- `prompts/README.md` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/GeminiPlannerModel.java` — sửa
- `src/test/java/com/aitravelplanner/integrations/ai/GeminiPlannerModelTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlannerModelLiveEval.java` — sửa (chặn `ids_valid`)
- `evals/README.md` — sửa (kết quả so sánh)

`PRD.md` (AC-AI-02.6): đã sửa trong PR spec này.
