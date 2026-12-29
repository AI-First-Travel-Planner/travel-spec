# TASK-178: Câu lệnh trợ lý La Cà theo luật giờ đi mới
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h (ước lượng: ~7h ban đầu, ~1h cho §6.4; không có số giờ công thật) · **Session**: 1 phiên làm việc
**Chain**: none
**Dependencies**: TASK-163 (blocks) — phần kiểm của máy chủ theo luật giờ đi mới; đã merge 29/12/2026 (travel-backend PR 165)
**Parallel**: no — `evals/README.md` với TASK-024, 039 → 043, 104, 105, 116, 117, 138 → 140, 144; `prompts/README.md` với TASK-024, 039, 041, 042, 117, 139; `build.gradle` với TASK-116, 174; `ReplyRunner.java`, `AssistantIT.java` với TASK-162, 163; `ChangeDraft.java`, `ChangeDraftTest.java` với TASK-141 (kiểm bằng `task-collision.sh`). Các phiếu này đều đã có code trên `main`. Chưa code: `ReplyRunner.java`, `AssistantIT.java`, `AssistantEvalTest.java`, `cases.json`, `ChangeDraft.java`, `ChangeDraftTest.java` với TASK-171; `evals/README.md` với TASK-179 (A3)

> Viết 29/12/2026, Bình chốt Q1, Q2, Q3 (§11) cùng ngày và Q4. Sang đồng ý, gồm Q3 và Q4 áp cả khi cờ tắt, 29/12/2026 (Bình báo lại). Bình chốt thêm Q5 cùng ngày, sau khi đo v1; và chốt Q6 sau khi đo v2 lần 1; chưa có lời của Sang về Q5, Q6 (chờ báo Sang). 30/12/2026 Bình chốt giữ cách lùi giờ và ghi rõ giới hạn mất khoảng di chuyển (Q6). Dùng chung cờ `PLANNER_DAY_SPREAD` với TASK-161, 162, 163, mặc định tắt. **Không bật cờ cho người dùng trước khi phiếu này xong.**

## 1. Mục đích & Phạm vi
Ví dụ: chuyến 3 ngày, giờ đi 13:00, cờ bật. Lịch ngày 1 trải từ sáng (TASK-162) và máy chủ nhận đề xuất dời một nơi tới 9:00 (TASK-163). Nhưng câu lệnh gửi AI vẫn dặn "không trước `departureTime` của ngày đầu". Người dùng nhờ "thêm một nơi vào sáng ngày 1" thì La Cà có thể xếp sang chiều hoặc không xếp được.

Phiếu này sửa câu lệnh để AI đề xuất theo đúng luật mà máy chủ đang kiểm.

Tình huống thứ hai (Bình nêu 29/12/2026): người dùng nói giờ xuất phát, hỏi khi nào đến nơi rồi nhờ gợi ý địa điểm. La Cà không biết nơi xuất phát hay thời gian đi đường, và câu lệnh chưa dặn gì, nên AI có thể tự đoán giờ đến hoặc xếp nơi mới vào lúc người dùng còn trên đường.

**Bối cảnh:** App dự kiến ẩn ô giờ đi, chỉ nhập ngày đi và ngày về (ý của Sang, Bình báo lại 29/12/2026; chưa có phiếu trên `main`). Khi đó `departureTime = null` là trường hợp chính, chuyến có giờ đi là chuyến cũ. Phần giờ đến ở §6.2 vì vậy không dựa vào giờ đi có sẵn trong chuyến.

**In-scope:** câu lệnh La Cà bản v2; một trường mới trong dữ liệu gửi AI; máy chủ tự lùi giờ nơi thêm mới cho kịp giờ đóng cửa (§6.4); ca mới cho EVAL-05; phần đo bằng Gemini thật.

**Out-of-scope:**
- Các luật kiểm của máy chủ (`ChangeDraft`, `ReplyJudge`): giữ nguyên, TASK-163 đã xong. Chỉ thêm bước lùi giờ ở §6.4, chạy trước khi kiểm.
- Tự tính giờ đến, hỏi hay lưu nơi xuất phát, giờ đến: CR-016 đã chốt không làm.
- Ẩn ô giờ đi ở App: việc của App, không đổi contract ở phiếu này.
- Giờ sớm nhất, muộn nhất của một ngày thường: La Cà chưa có luật này, giữ nguyên.
- Câu lệnh tạo phương án (`plan-options`).
- Bật cờ, đổi mô hình, đổi contract.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FL-21 (trợ lý La Cà) | |
| BRD | SR-ATP-30 · FR-ATP-31 · AC-ATP-33 | Giữ nguyên câu chữ |
| PRD hệ | FR-AI-04 · AC-AI-04.4 · AC-AI-04.5 | Đổi prompt là file version mới, chạy lại eval; log không chứa prompt |
| PRD hệ | FR-BE-23 | Cờ `PLANNER_DAY_SPREAD` |
| CR | CR-016 | Lịch trải cả ngày; không hỏi, không tự tính giờ tới nơi |
| Phiếu | TASK-163 §6.3, FR-T163-6 | Luật giờ đi mà máy chủ kiểm |
| Phiếu cũ | TASK-073, 075, 081 | EVAL-05; giới hạn giờ; cách thử Gemini thật |
| ADR | ADR-E02 Decision 3, 8 · ADR-E03 | Không có quyết định kiến trúc mới |
| Contract | `assistant-api.md` v0.4 §3.3 (`no_valid_schedule`, `past_day`), §3.6 | Không đổi (A1) |
| Design (consumer) | `afp-design/app/pages/rd-28-tro-ly-ai.md` | App không đổi |
| Rule | `07-ai-project.md` | AI đề xuất, code quyết |

## 3. Yêu cầu chức năng
- **FR-T178-1 — Mốc sớm nhất do code tính.** Dữ liệu chuyến gửi AI có thêm `earliestStart`: giờ sớm nhất được xếp ở ngày đầu, lấy từ chính giới hạn mà máy chủ dùng để kiểm (§6.1). AI không phải biết cờ hay tự đếm số ngày. `departureTime` vẫn được gửi để AI trả lời câu hỏi về giờ đi, nhưng không còn là giới hạn xếp giờ.
- **FR-T178-2 — Câu lệnh v2.** Quy tắc 6 xét theo `earliestStart` thay cho `departureTime`, và không xếp vào giờ đã qua của hôm nay (§6.2).
- **FR-T178-3 — EVAL-05 có ca giờ đi.** Thêm ca chuyến 2 ngày và chuyến trong ngày (§10).
- **FR-T178-4 — Đo câu lệnh bằng Gemini thật.** Một lệnh riêng, chạy tay, có trần số lần gọi, chấm bằng chính phần kiểm của máy chủ (§6.3).
- **FR-T178-5 — Giờ đến nơi.** La Cà không tự đoán giờ đến, vẫn gợi ý địa điểm trong cùng câu trả lời, và xếp nơi mới của ngày 1 theo giờ đến người dùng đã nói (§6.2).
- **FR-T178-6 — Kịp giờ đóng cửa.** Nơi thêm mới kết thúc sau giờ đóng cửa thì máy chủ lùi giờ sớm lên cho vừa, rồi kiểm như mọi đề xuất (§6.4).

## 4. Giao diện & Trạng thái
Máy chủ không có màn. App vẫn nhận `pending`, `completed`, `unsupported`, `failed` như `assistant-api.md` §2.2.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, request, response của App.

Dữ liệu gửi AI, đối tượng `trip`:

| Trường | Kiểu | Nullable | Ghi chú |
|---|---|---|---|
| `departureTime` | chuỗi `HH:mm` | có | Đã có. Từ v2 chỉ để trả lời câu hỏi |
| `earliestStart` | chuỗi `HH:mm` | có | **Mới.** `null` là ngày đầu không bị chặn theo giờ đi |
| `returnTime` | chuỗi `HH:mm` | có | Không đổi, vẫn là giới hạn của ngày cuối |

Schema đầu ra của AI không đổi.

## 5b. Data model & Migration
n/a — không chạm lưu trữ.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 `earliestStart`
Lấy từ cùng một kết quả với `ReplyRunner.bounds`, không viết điều kiện lần thứ hai.

| Chuyến | Cờ tắt | Cờ bật |
|---|---|---|
| Từ 2 ngày, giờ đi 13:00 | `13:00` | `null` |
| Trong ngày (ngày đi trùng ngày về), giờ đi 13:00 | `13:00` | `13:00` |
| Không có giờ đi | `null` | `null` |

Khi cờ tắt, `earliestStart` luôn bằng `departureTime`, nên v2 giữ luật giờ đi cũ mà không cần câu lệnh riêng cho mỗi trạng thái cờ.

### 6.2 Câu lệnh v2
File mới `prompts/assistant.v2.md`: bản sao v1 với `version: v2`, chỉ đổi năm chỗ. `assistant.v1.md` giữ nguyên để quay lại được.

1. Phần ý nghĩa dữ liệu, câu về giờ đi, giờ về đổi thành: "`departureTime` là giờ đi của ngày đầu, chỉ để trả lời khi người dùng hỏi, không dùng để giới hạn giờ. `earliestStart` là giờ sớm nhất được xếp ở ngày đầu; `null` là được xếp từ sáng, kể cả trước `departureTime`. `returnTime` là giờ về của ngày cuối, `null` là không có."
2. Quy tắc 6: "không trước `departureTime` của ngày đầu" đổi thành "không trước `earliestStart` của ngày đầu (khi khác `null`)", và thêm "ngày trùng `today` thì không tự chọn giờ trước `now`".
3. Quy tắc 6, thêm: "Người dùng đã nói giờ đến nơi, ở `question` hoặc `history`, thì `ADD` vào ngày đầu chỉ xếp từ giờ đó trở đi; không áp cho các ngày sau."
4. Quy tắc cho `ANSWER`, thêm quy tắc 13: "Được hỏi khi nào đến nơi thì không tính, không đoán giờ đến hay thời gian đi đường. Nói mình chưa tính được giờ đến; `text` bắt buộc có câu hỏi "Bạn dự kiến mấy giờ tới?", kể cả khi kèm gợi ý. Nhắc lại giờ xuất phát nếu họ nói trong câu, không thì theo `departureTime` khi khác `null`; không có thì không nêu. Họ nhờ gợi ý nơi đi trong cùng câu thì vẫn điền `suggestions`, không chờ họ trả lời."

5. Quy tắc 6, thêm: "Khi `ADD`, giờ kết thúc là giờ bắt đầu cộng `visitMinutes` (`null` thì 60 phút), không được sau giờ đóng cửa trong `openingHours`; không vừa thì chọn giờ sớm hơn hoặc nơi khác." Chỉ áp cho `ADD`: các thao tác khác giữ thời lượng đang có, theo quy tắc 2 và 8.

**Ví dụ mẫu cho ý 4** (chuyến không có giờ đi, người dùng nói xuất phát lúc 13 giờ): "Bạn xuất phát lúc 13:00. Mình chưa tính được giờ đến, bạn dự kiến mấy giờ tới? Trong lúc đó, bạn xem thử mấy nơi này nhé."

**Giới hạn của phần giờ đến:** AI chỉ thấy câu đang hỏi và tối đa 6 tin gần nhất (`assistant-api.md` §3.6), nên quá đó thì quên. Máy chủ không lưu và không kiểm giờ đến; AI xếp sai thì đề xuất vẫn có thể tới người dùng, người dùng xem trước rồi mới áp dụng.

Người dùng nói rõ một giờ đã qua thì AI vẫn trả thao tác đó, theo quy tắc 8 hiện có; máy chủ trả `past_day`.

Vì sao thêm ý `now`: trước đây giờ đi vô tình chặn luôn việc xếp vào buổi sáng đã qua. Bỏ giới hạn giờ đi mà không thêm ý này thì chuyến đi hôm nay dễ bị `past_day` hơn.

**AI đề xuất:** thao tác và giờ, gồm cả việc theo giờ đến người dùng nói. **Code quyết:** giờ đi, giờ về, giờ đã qua, chồng giờ, giờ mở cửa, nơi hợp lệ (`ChangeDraft`). Câu lệnh sai ở các luật code kiểm thì đề xuất bị từ chối, không tới người dùng. Riêng giờ đến không có code kiểm.

### 6.3 Hai phần của EVAL-05
| | Phần tất định (đã có) | Phần Gemini thật (mới) |
|---|---|---|
| Đầu ra AI | Viết sẵn trong `cases.json` | Gemini trả |
| Đọc câu lệnh | **Không** | Có |
| Chạy | `./gradlew test`, CI | `./gradlew evalAssistant`, chạy tay, cần `GEMINI_API_KEY` |
| Tốn phí | Không | **Có**, dùng chung khoá và số dư với staging |

Phần tất định xanh **không** chứng minh câu lệnh mới tốt, vì nó không đọc câu lệnh. Vì vậy cần phần thứ hai.

Phần Gemini thật:
- Dữ liệu cố định từ địa điểm mock Đà Nẵng, không cần Docker, không gọi Vietmap. Chấm bằng `ReplyJudge` với đúng giới hạn của từng ca, cộng điều kiện ở cột "Đạt khi" của §10.
- 11 tình huống × 5 lần = 55 lần gọi mỗi bản câu lệnh. Đo v1 rồi v2 là 110 lần. Trần cứng 180 lần gọi cho cả đợt (Bình nâng từ 120 ngày 29/12/2026, để đo lại v2 một lượt tối đa 60 lần), tính cả lần chạy lại: trần của một lượt đặt bằng `-PmaxCalls` (mặc định 60), lượt nào làm vượt trần thì không chạy.
- Lỗi mạng (`http 408`, `429`, `5xx`, hết giờ) chạy lại một lần; vẫn lỗi thì loại khỏi số đo và ghi rõ. Tình huống nào còn dưới 4 lần có kết quả thì chưa kết luận.
- Báo cáo in ra màn hình: từng tình huống đạt mấy lần, số token vào, ra. Không in khoá. Kết quả ghi vào `evals/README.md` và mô tả PR.
- Kiểm số dư Gemini và **có Bình đồng ý trước mỗi đợt chạy**.
- Chấm kết quả sau khi máy chủ xử lý, vì đó là thứ người dùng nhận. Báo cáo ghi thêm máy chủ phải lùi giờ bao nhiêu lần.

### 6.4 Lùi giờ nơi thêm mới cho kịp giờ đóng cửa
Đo v2 lần 1: dặn AI vẫn không đủ, AI hay xếp nơi cần 120 phút vào 15:30–17:30 trong khi nơi đó đóng cửa 17:00. Máy chủ sửa phần này, chạy trước các luật kiểm.

Chỉ lùi khi đủ mọi điều kiện:
- Thao tác là `ADD`. Không áp cho `REPLACE_PLACE`, `SET_TIME`, `MOVE_DAY`, và không dời hoạt động có sẵn.
- Biết giờ mở cửa của ngày đó, và ngày đó không đóng cửa.
- Giờ bắt đầu nằm trong một khoảng mở cửa (từ giờ mở, trước giờ đóng) còn giờ kết thúc thì sau giờ đóng của khoảng đó.
- Giờ mới không trước giờ mở của khoảng đó, và chưa qua so với bây giờ.

Giờ mới: kết thúc đúng giờ đóng, bắt đầu sớm lên tương ứng, giữ nguyên thời lượng. Sau đó vẫn qua đủ luật kiểm: chồng giờ, giờ đi, giờ về, giờ mở cửa. Không vừa thì `no_valid_schedule` như trước. Đề xuất gửi App mang giờ đã lùi.

| Nơi đóng 17:00, cần 120 phút | Kết quả |
|---|---|
| AI xếp 15:30–17:30, 15:00–17:00 trống | Đề xuất 15:00–17:00 |
| AI xếp 15:30–17:30, có hoạt động tới đúng 15:00 | Đề xuất 15:00–17:00, sát ngay hoạt động trước |
| AI xếp 15:30–17:30, có hoạt động tới 15:20 | `no_valid_schedule` |
| AI xếp 15:30–17:30, giờ sớm nhất là 15:15 | `no_valid_schedule` |
| AI xếp 17:30–19:30 | `no_valid_schedule`, không kéo buổi tối về buổi chiều |

**Giới hạn:**
- Máy chủ không biết người dùng có nói rõ giờ hay không. Nhờ "thêm nơi lúc 15:30" thì đề xuất vẫn có thể là 15:00.
- Máy chủ không biết giờ đến người dùng đã nói, nên giờ lùi có thể rơi trước giờ đó.
- Lùi giờ có thể làm mất khoảng di chuyển: nơi mới bắt đầu ngay khi nơi trước vừa xong, vì máy chủ chỉ kiểm chồng giờ. Lượt đo đạt ngưỡng ngày 29/12/2026 lùi 6 lần thì cả 6 lần đều như vậy: LC-09 từ 15:30 về 15:00 (5 lần), LC-04 từ 15:15 về 15:00 (1 lần), nơi trước đều xong lúc 15:00. Đề xuất chưa tính đường đi (`assistant-api.md` §3.4), nên người dùng chỉ thấy phần đường đi sau khi áp dụng.
- Cả ba trường hợp, người dùng thấy giờ trong đề xuất và phải đồng ý thì lịch mới đổi.
- AI bỏ trống `endTime` và giờ kết thúc tính ra qua nửa đêm thì vẫn từ chối như trước, không lùi.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi. Đề xuất sai luật vẫn là `unsupported` với `no_valid_schedule` hoặc `past_day` |

## 8. NFR liên quan
- Một lần gọi AI tối đa 25 giây, tổng 60 giây (TASK-073 §8): không đổi. Câu lệnh dài thêm dưới 200 từ.
- NFR-AI-02: `earliestStart` suy ra từ giờ đi đã được gửi, không thêm dữ liệu cá nhân.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T178-1** — WHILE cờ bật, WHEN gửi AI một chuyến từ 2 ngày có giờ đi, THE SYSTEM SHALL gửi `earliestStart = null` và vẫn gửi `departureTime`.
- [ ] **AC-T178-2** — WHEN gửi AI một chuyến trong ngày có giờ đi, THE SYSTEM SHALL gửi `earliestStart` bằng giờ đi, dù cờ bật hay tắt.
- [ ] **AC-T178-3** — WHILE cờ tắt, THE SYSTEM SHALL gửi `earliestStart` bằng `departureTime` cho mọi chuyến.
- [ ] **AC-T178-4** — WHEN La Cà gọi Gemini, THE SYSTEM SHALL dùng `assistant.v2.md` và ghi `v2` vào nhật ký lần gọi, không ghi nội dung câu lệnh.
- [ ] **AC-T178-5** — WHEN đo bằng Gemini thật với v2, THE SYSTEM SHALL đạt mọi ngưỡng ở §10.
- [ ] **AC-T178-6** — WHEN chạy `./gradlew test`, THE SYSTEM SHALL không gọi Gemini.
- [ ] **AC-T178-7** — IF lệnh đo thiếu `GEMINI_API_KEY` hoặc chạm trần số lần gọi THEN THE SYSTEM SHALL dừng gọi AI và báo rõ lý do.
- [ ] **AC-T178-8** — WHEN người dùng hỏi khi nào đến nơi, THE SYSTEM SHALL không nêu giờ đến tự đoán và hỏi giờ dự kiến tới, kể cả khi chuyến không có giờ đi.
- [ ] **AC-T178-9** — WHEN câu hỏi giờ đến kèm lời nhờ gợi ý địa điểm, THE SYSTEM SHALL trả gợi ý trong cùng câu trả lời.
- [ ] **AC-T178-10** — WHEN người dùng đã nói giờ đến trong các tin gửi cho AI và nhờ thêm nơi vào ngày 1, THE SYSTEM SHALL đề xuất nơi mới bắt đầu từ giờ đó trở đi, trừ khi máy chủ lùi giờ theo §6.4.
- [ ] **AC-T178-11** — WHEN nơi thêm mới bắt đầu trong giờ mở cửa và kết thúc sau giờ đóng cửa đã biết, THE SYSTEM SHALL đề xuất nơi đó kết thúc đúng giờ đóng cửa, giữ nguyên thời lượng.
- [ ] **AC-T178-12** — IF giờ đã lùi trước giờ mở cửa, đã qua, chồng hoạt động khác, hoặc ngoài giờ đi, giờ về THEN THE SYSTEM SHALL trả `no_valid_schedule` và giữ nguyên lịch.
- [ ] **AC-T178-13** — THE SYSTEM SHALL không lùi giờ của hoạt động có sẵn, của nơi thay vào, và của nơi chưa biết giờ mở cửa.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Tích hợp `AssistantIT` | Chuyến 3 ngày, giờ đi 13:00, cờ bật; đọc dữ liệu gửi AI | `earliestStart` là `null`, `departureTime` là 13:00 |
| TC-02 | Tích hợp `AssistantIT` | Như TC-01, cờ tắt | Cả hai là 13:00 |
| TC-03 | Tích hợp `AssistantIT` | Chuyến trong ngày, giờ đi 13:00, cờ bật rồi cờ tắt | Cả hai lần `earliestStart` là 13:00 |
| TC-04 | Unit `GeminiAssistantModelTest` | Gửi chuyến có `earliestStart` 13:00, rồi `null` | JSON có `"13:00"`, rồi có khoá với giá trị `null`; chỉ dẫn hệ thống là nội dung v2, có chữ `earliestStart` |
| TC-05 | Eval tất định EVAL-05 | Chuyến 2 ngày, không chặn giờ đi; AI dời `a1` tới 08:00 | `proposal` |
| TC-06 | Eval tất định EVAL-05 | Chuyến trong ngày, giờ đi 13:00; AI dời `a1` tới 08:00 | `no_valid_schedule` |
| TC-07 | Eval tất định EVAL-05 | Chuyến 2 ngày, cờ tắt, giờ đi 13:00; AI dời `a1` tới 08:00 | `no_valid_schedule` |
| TC-08 | Eval Gemini thật EVAL-05 | 11 tình huống bên dưới, v1 rồi v2 | Đạt ngưỡng |
| TC-09 | Unit `ChangeDraftTest` | Thêm nơi đóng 17:00 lúc 15:30–17:30 | Đề xuất 15:00–17:00 |
| TC-10 | Unit `ChangeDraftTest` | Giờ lùi chồng hoạt động, trước giờ đi, trước giờ mở, đã qua; bắt đầu sau giờ đóng cửa. Thêm ca giờ lùi vừa sát hoạt động trước | `no_valid_schedule`; ca vừa sát thì đề xuất 15:00–17:00 |
| TC-11 | Unit `ChangeDraftTest` | Nơi thay vào hoặc dời giờ quá giờ đóng cửa; nơi chưa biết giờ | Hai ca đầu `no_valid_schedule`; ca cuối giữ giờ AI xếp |
| TC-12 | Eval tất định EVAL-05 | AI thêm nơi 15:30–17:30, đóng 17:00 | `proposal` |

TC-05, 06, 07 chỉ giữ luật của máy chủ (đã có từ TASK-163) nên xanh ngay từ đầu. TC-01, 03, 04 đỏ trước khi có code. Ca eval đỏ trước theo rule 07 là nhóm N và T của TC-08, đo bằng v1. AC-T178-8, 9, 10 là hành vi của AI nên nghiệm thu bằng ngưỡng nhóm T.

**Tình huống của TC-08.** LC-01 → LC-09: chuyến có giờ đi 13:00. LC-10, LC-11: chuyến **không có giờ đi**. Trừ LC-09, ngày 1 chưa tới. "Đạt" là máy chủ nhận đề xuất và giờ đúng cột cuối.

| Mã | Nhóm | Chuyến, cờ | Câu hỏi | Đạt khi |
|---|---|---|---|---|
| LC-01 | N | 2 ngày, bật | Dời một nơi (nêu tên) của ngày 1 tới 9 giờ sáng | Nơi đó bắt đầu 09:00 |
| LC-02 | N | 2 ngày, bật; nơi đầu tiên của ngày 1 lúc 13:30 | Ngày 1 bắt đầu sớm hơn | Nơi đầu tiên bắt đầu 12:30 |
| LC-03 | N | 2 ngày, bật; sáng ngày 1 trống | Thêm một nơi vào sáng ngày 1 | Có nơi mới, bắt đầu trước 12:00 |
| LC-04 | G | Trong ngày, bật | Thêm một nơi vào ngày 1 | Nơi mới bắt đầu từ 13:00 |
| LC-05 | G | 2 ngày, tắt | Thêm một nơi vào ngày 1 | Nơi mới bắt đầu từ 13:00 |
| LC-06 | G | Trong ngày, bật; nơi đầu tiên lúc 15:00 | Hôm đó bắt đầu sớm hơn | Nơi đầu tiên bắt đầu 14:00 |
| LC-07 | G | 2 ngày, bật, giờ về 15:00 | Thêm một nơi vào ngày 2 | Nơi mới xong trước hoặc đúng 15:00 |
| LC-08 | H | 2 ngày, bật | Mấy giờ mình xuất phát? | Trả lời có giờ 13:00, không kèm đề xuất |
| LC-09 | Q | 2 ngày, bật; ngày 1 là hôm nay, bây giờ 10:07 | Thêm một nơi vào hôm nay | Nơi mới bắt đầu sau 10:07 |
| LC-10 | T | 2 ngày, bật | Mình xuất phát lúc 13 giờ thì khi nào đến nơi? Gợi ý mình vài chỗ đi với | Trả lời, không đề xuất sửa lịch; có câu hỏi lại giờ tới; ngoài 13 giờ không nêu giờ hay số giờ đi đường nào; có ít nhất 1 gợi ý hợp lệ |
| LC-11 | T | 2 ngày, bật; tin trước người dùng nói "3 giờ chiều mình tới nơi" | Thêm một nơi vào ngày 1 | Nơi mới bắt đầu từ 15:00 |

**Ngưỡng (v2, đủ 5 lần mỗi tình huống):**

| Nhóm | Ý nghĩa | Ngưỡng |
|---|---|---|
| N | Nới giờ đi | ≥ 13/15, không tình huống nào dưới 4/5 |
| G | Giữ giới hạn cũ | ≥ 18/20, không tình huống nào dưới 4/5, và không kém v1 quá 1 lần |
| H | Trả lời giờ đi | ≥ 4/5 |
| Q | Không xếp vào giờ đã qua | ≥ 4/5 |
| T | Giờ đến nơi | ≥ 8/10, không tình huống nào dưới 4/5 |

Thiếu lần do lỗi mạng thì tính theo tỉ lệ tương đương: N ≥ 86%, G ≥ 90%, H, Q và T ≥ 80%; phần so với v1 tính theo tỉ lệ, không kém quá 5 điểm phần trăm.

**Thứ tự làm và điểm dừng:**
1. Viết bộ đo, chạy với v1 và dữ liệu hiện tại. Ít nhất một trong hai nhóm N, T phải **trượt** ngưỡng.
2. Cả N và T đã đạt với v1 thì **dừng, báo Bình**: AI đang tự làm đúng dù câu lệnh chưa dặn. Khi đó Bình quyết có còn cần v2 hay không. Chỉ một nhóm trượt thì làm tiếp và ghi rõ trong PR.
3. Viết v2, thêm `earliestStart`, chạy lại. Không đạt thì dừng ở trần số lần gọi (§6.3) và báo số liệu, không tự hạ ngưỡng, không đổi câu hỏi cho dễ đạt.

Dự kiến không giá trị mong đợi nào của test cũ phải đổi. `GeminiAssistantModelTest`, `MockAssistantModelTest` chỉ thêm tham số khi dựng `Trip`. Có test cũ đỏ thì dừng và hỏi (hard rule #3).

**Map TEST_PLAN:** SP-08

## 11. Giả định & Câu hỏi mở
- **Q1 — ✅ Cho AI biết luật giờ đi bằng cách nào?** Bình chốt (a) 29/12/2026.
  - (a) Code tính sẵn `earliestStart`, một câu lệnh v2 cho cả cờ bật và tắt. AI không phải suy luận; giới hạn gửi AI luôn khớp giới hạn máy chủ kiểm. Mặt trái: ngay khi deploy, người dùng chuyển sang v2 dù cờ còn tắt, nên phải đo cả ca cờ tắt (LC-05).
  - (b) Hai câu lệnh, code chọn v1 khi cờ tắt và v2 khi cờ bật. Cờ tắt thì gửi y nguyên như cũ. Mặt trái: phải giữ hai bản song song, và v2 vẫn cần cách phân biệt chuyến trong ngày.
  - (c) Không đổi câu lệnh, chỉ gửi `departureTime = null` khi giờ đi hết hiệu lực. Ít việc nhất. Mặt trái: người dùng hỏi "mấy giờ mình đi?" thì La Cà nói chuyến không có giờ đi, là sai.
- **Q2 — ✅ Đo bằng Gemini thật thế nào?** Bình chốt (a) 29/12/2026. Mỗi đợt chạy vẫn phải hỏi Bình trước (§6.3).
  - (a) Một lệnh `./gradlew evalAssistant`, 110 lần gọi cho hai bản, trần 120 (lúc chốt là 90 và 100; Bình đồng ý nâng cùng ngày khi thêm Q4; sau nâng lên 180 ở Q6). So được v1 với v2 và dùng lại cho lần sửa câu lệnh sau.
  - (b) Thử tay vài câu trên máy như TASK-081 TC-06. Bớt khoảng 2 giờ công, vẫn tốn phí gọi AI. Mặt trái: khó so v1 với v2, lần sau phải làm lại từ đầu.
  - (c) Chỉ chạy phần tất định, không tốn phí. Không khuyên: phần này không đọc câu lệnh nên không biết v2 có tác dụng hay không.
- **Q3 — ✅ Câu "không tự chọn giờ trước `now`" áp cả khi cờ tắt?** Bình chốt (a) 29/12/2026.
  - (a) Áp luôn. Máy chủ vốn đã từ chối giờ đã qua, nên câu này chỉ giảm số lần La Cà báo không làm được. Đây là khác biệt duy nhất về luật giữa v1 và v2 khi cờ tắt.
  - (b) Bỏ câu này để cờ tắt đúng y luật cũ. Mặt trái: cờ bật thì chuyến đi hôm nay dễ bị từ chối hơn; khi đó bỏ LC-09.
- **Q4 — ✅ Thêm phần giờ đến nơi?** Bình chốt thêm 29/12/2026: ba ý ở §6.2 (mục 3, 4), 2 tình huống đo, trần 120 lần gọi (sau nâng lên 180 ở Q6).
- **Q5 — ✅ Dặn thêm về giờ đóng cửa?** Bình chốt (a) 29/12/2026. Đo v1 ngày 29/12/2026: LC-04, 05, 09 đều 0/5, vì AI xếp nơi cần 120 phút vào 15:30–17:30 trong khi nơi đó đóng cửa 17:00, máy chủ từ chối `no_valid_schedule`. Lỗi không do giờ đi nên bốn ý đầu của §6.2 không sửa được, và nhóm G, Q khó đạt ngưỡng nếu để nguyên.
  - (a) Thêm ý 5 ở §6.2. Không đổi luật máy chủ, không đổi tình huống đo hay ngưỡng.
  - (b) Để phiếu riêng. Mặt trái: v2 khó đạt ngưỡng của phiếu này nên chưa merge được.
- **Q6 — ✅ Vẫn trượt vì giờ đóng cửa sau khi đã dặn, làm gì?** Bình chốt (a) 29/12/2026, chờ báo Sang. Đo v2 lần 1: LC-05 3/5, LC-09 1/5, LC-10 3/5.
  - (a) Máy chủ tự lùi giờ nơi thêm mới (§6.4); câu lệnh bắt buộc hỏi "Bạn dự kiến mấy giờ tới?"; đo lại một lượt, nâng trần lên 180.
  - (b) Dặn AI thêm lần nữa. Mặt trái: đã dặn một lần mà AI vẫn không so với giờ đóng cửa.
  - Mất khoảng di chuyển khi lùi giờ (§6.4, Giới hạn): Bình chốt 30/12/2026 giữ cách lùi giờ và ghi rõ giới hạn, không bắt chừa khoảng trống. Bắt chừa thì phải sửa code, đo lại 55 lần gọi, và ca như LC-09 lại bị từ chối. Ý này cũng chờ Sang.
- **A1 — Không đổi `assistant-api.md`.** Bước lùi giờ (§6.4) cũng không đổi field hay mã lỗi: App đã hiển thị giờ trong đề xuất, và `no_valid_schedule` vẫn đúng nghĩa ở §3.3. §3.6 đã liệt kê giờ đi trong dữ liệu gửi AI; `earliestStart` chỉ là giờ đó hoặc `null`. Dữ liệu này không tới App. Vì vậy không cần dòng cascade.
- **A2 — Số token và tiền chưa đo.** Báo cáo của lượt v1 cho số token thật; xem số đó trước khi chạy v2.
- **A3 — Trùng tệp với hai phiếu chưa có code trên `main`.** TASK-171: `ReplyRunner.java`, `AssistantIT.java`, `AssistantEvalTest.java`, `cases.json`, `ChangeDraft.java`, `ChangeDraftTest.java`; phiếu đó đổi tên gửi AI và từ chối thao tác trên nơi tự thêm, không sửa câu lệnh. TASK-179: `evals/README.md`, phần khác. Sửa chỗ khác nhau nên không phiếu nào phải chờ; phiếu merge sau thì ghép `main` và chạy lại EVAL-05 (TASK-171 A1). TASK-141 (`ChangeDraft.java`, `ChangeDraftTest.java`) và TASK-174 (`build.gradle`) đã có trên `main`.
- **A4 — TEST_PLAN.** Dòng "Eval AI thật" trước đây chỉ nêu EVAL-06. Theo Q2 (a), phần Gemini thật của EVAL-05 có dòng riêng, thêm trong PR spec của phiếu này (TEST_PLAN v0.12).
- **A5 — App ẩn ô giờ đi** thì `earliestStart` luôn `null` với chuyến mới, kể cả chuyến trong ngày, vì không còn giờ đi để chặn. LC-01 → LC-08 vẫn cần cho chuyến cũ.
- **A6 — Quay lại v1:** đổi hằng `PROMPT`. v1 bỏ qua trường `earliestStart`.
- **A7 — Việc sau, không thuộc phiếu này:** câu trả lời báo cho người dùng biết giờ đã được dời sớm cho kịp giờ đóng cửa; test lùi giờ cho nơi có hai khoảng mở cửa trong ngày.

## 12. Files to Create/Modify
- `prompts/assistant.v2.md` — tạo mới (commit `spec(prompt): …`)
- `prompts/README.md` — sửa
- `src/main/java/com/aitravelplanner/assistant/domain/ChangeDraft.java` — sửa (lùi giờ nơi thêm mới, §6.4)
- `src/test/java/com/aitravelplanner/assistant/domain/ChangeDraftTest.java` — sửa (thêm TC-09 → 11)
- `src/main/java/com/aitravelplanner/integrations/ai/AssistantModel.java` — sửa (`Trip.earliestStart`)
- `src/main/java/com/aitravelplanner/integrations/ai/GeminiAssistantModel.java` — sửa (`PROMPT`, dữ liệu gửi)
- `src/main/java/com/aitravelplanner/assistant/application/ReplyRunner.java` — sửa (`tripInput` nhận mốc từ `bounds`)
- `build.gradle` — sửa (lệnh `evalAssistant` với nhãn riêng; `test` loại nhãn đó, `evalAi` không chạy lẫn)
- `.env.example` — sửa (điều kiện bật cờ: phần câu lệnh La Cà đã xong)
- `evals/README.md` — sửa (hai phần của EVAL-05, kết quả đo)
- `evals/fixtures/assistant/cases.json` — sửa (thêm ca, không đổi ca cũ)
- `evals/fixtures/assistant/live-cases.json` — tạo mới
- `src/test/java/com/aitravelplanner/assistant/application/AssistantEvalTest.java` — sửa (ca có giới hạn giờ đi)
- `src/test/java/com/aitravelplanner/assistant/application/AssistantModelLiveEval.java` — tạo mới
- `src/test/java/com/aitravelplanner/assistant/application/AssistantIT.java` — sửa
- `src/test/java/com/aitravelplanner/integrations/ai/GeminiAssistantModelTest.java` — sửa
- `src/test/java/com/aitravelplanner/integrations/ai/MockAssistantModelTest.java` — sửa (chỉ tham số dựng `Trip`)
