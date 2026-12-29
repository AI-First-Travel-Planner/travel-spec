# ADR-E03: Dịch vụ AI đặt sau adapter, cách sinh phương án, tiêu chí chọn nhà cung cấp và spike chọn nhà cung cấp

**Status**: Accepted (khi PR này merge — Sang duyệt) · **Scope**: afp-backend (`planner`, `integrations`, `prompts/`, `evals/`) · `itinerary-api.md` (chưa có) · Data safety · chính sách nội dung AI của Google Play
**Người quyết**: Sang (P1) + Bình (P2) · **Đối trọng**: Nhi (P3) + agent `AI Engineer` · **Chặn**: F-GD1-14, 15, 17, 21, 22, 23, 30, 40 · INT-01 · OQ-01 (phần AI)

> Soạn 24/10/2026. Chủ dự án Sang duyệt thành `Accepted`. Bản 24/10 chốt kiến trúc, tiêu chí và cách chọn; **bổ sung 02/12/2026** mục "Nhà cung cấp đã chọn" (Bình chốt 01/12/2026, chờ Sang duyệt bằng PR này). Liên quan: ADR-E02, E04, E05, E07.

## Context

- **Mục tiêu số một GĐ1: AI tạo được lịch trình** (OBJ-ATP-02). AC-F14.3 / AC-ATP-25: 100% chuyến trong bộ 20 chuyến nhận ≥1 phương án theo ngày **do AI tạo**; AC-F38.6: chạy 3 lần đều đạt.
- Chất lượng: ≥2/3 phương án hiển thị phù hợp (NFR-ATP-20, AC-F38.3); 100% phương án đúng nhịp đi và đúng thứ tự BRULE-ATP-17, 51 (AC-F38.4) ⟨Δ 27/12 CR-015, chờ Sang duyệt⟩. Tốc độ: p95 < 60 giây khi nhà cung cấp bình thường (NFR-ATP-11); cách đo và định nghĩa "bình thường" còn mở (OQ-15).
- Ranh giới AI ↔ code (rule `07-ai-project.md`; R-01, R-02, R-06): AI chỉ chọn địa điểm từ danh sách đã cấp; ràng buộc cứng (số ngày, chồng giờ, giờ mở cửa, ≥1 hoạt động có giờ mỗi ngày — AC-F14.2, AC-F14.9) kiểm bằng hàm thuần; chi phí, xếp hạng tính bằng code; đầu ra có schema.
- Khung giờ 08:00–21:00, cắt theo giờ đi/về, ngày đi hôm nay làm tròn 30 phút (AC-F14.7, OQ-07); khi bật chế độ lịch trải cả ngày, mặc định tắt, thì khung là 07:00–22:00 và AI nhận phần 08:00–21:00 ⟨Δ 29/12 CR-016⟩; hệ thống tự chia ngày giữa các điểm đến (OQ-21); không tự ước tính thời lượng (BRULE-ATP-19).
- Lỗi AI: báo người dùng, giữ lịch trình đã lưu (AC-F14.4, SOW §9.1). Ngưỡng dừng chờ và số lần thử lại **mở** (OQ-22). SOW §9.1 và §9 lưu ý 3: "lớp trung gian chung để đổi nhà cung cấp", không khoá cứng.
- Quyền riêng tư: không gửi email, họ tên vào prompt (`_conventions.md` §8, rule 07); Data safety khai việc gửi dữ liệu cho nhà cung cấp AI (OQ-17 đóng, AC-F37.5); thời gian nhà cung cấp lưu dữ liệu **mở** (OQ-27, AC-F08.2); Q-19 mở.
- Google Play: ứng dụng có nội dung do AI tạo cần cách người dùng báo nội dung — đã có F-GD1-40 (Must).
- Thứ tự: nhóm Luồng AI dựng luồng AI trên **1 điểm đến** dữ liệu mẫu (PRD-GD1 §13 G3); bộ 20 chuyến chốt trước khi chạy đánh giá lần đầu (AC-F38.6). OQ-01 đặt hạn chọn nhà cung cấp trước khi dựng tích hợp thật.

## Options

**Cách sinh phương án**

| Tiêu chí | A. AI chọn từ danh sách ứng viên (ID) theo ngày/buổi → bộ xếp giờ tất định → bộ kiểm | B. AI sinh lịch đầy đủ có giờ → bộ kiểm loại phương án sai | C. Thuật toán thuần, không AI |
|---|---|---|---|
| Đáp ứng FL/NFR | Đủ: R-01 bằng whitelist ID; giờ do code đặt nên AC-F14.2, 14.7, 14.9 kiểm chắc; AI vẫn quyết chọn gì, ngày nào, thứ tự nào ⇒ "do AI tạo" | AI dễ đặt giờ sai giờ mở cửa ⇒ tỷ lệ bị loại cao, vòng sửa dài, khó giữ p95 | Vi phạm OBJ-ATP-02 / AC-F14.3 ("do AI tạo") |
| Kịp lịch GĐ1 | Kịp: bộ xếp giờ + bộ kiểm là hàm thuần, test được trước khi có AI | Prompt dài, nhiều vòng thử | Kịp nhưng không đạt mục tiêu |
| Team đã quen | Mẫu phổ biến (structured output + kiểm bằng code) | — | — |
| Rủi ro khoá nhà cung cấp | Thấp: chỉ cần structured output | Trung bình: phụ thuộc năng lực suy luận giờ của mô hình | — |
| Quyền riêng tư / Data safety | Prompt chỉ chứa dữ liệu chuyến đi tối thiểu + ID địa điểm | Như A | Không gửi ra ngoài |
| Cách thử nhanh (spike ≤4h) | Chạy 1 chuyến mẫu trên 1 điểm đến với 1 ứng viên qua adapter | Tương tự | — |

**Đường lui khi AI lỗi**

| Phương án | Kết luận |
|---|---|
| Thuật toán heuristic trả phương án thay thế khi AI lỗi (như `.scratch/sprint-plan/02-architecture.md` §3.5 đề xuất) | **Loại ở GĐ1**: phương án không do AI tạo mà trình bày như phương án AI — lệch AC-F14.3 và AC-F14.4 (AC yêu cầu báo lỗi) |
| Thử lại có giới hạn rồi báo lỗi, giữ lịch trình đã lưu | **Chọn** (AC-F14.4) |
| Nhà cung cấp thứ hai qua cùng adapter | Tuỳ chọn — chỉ bật nếu spike có ≥2 ứng viên đạt ngưỡng; bật bằng cấu hình (ADR-E07) |

## Decision

1. **Cách sinh A.** Luồng trong job nền của backend (thread pool trong tiến trình, ADR-E02 Decision 3):
   1. Đầu vào lập lịch từ F-GD1-12 (điểm đến, số ngày lịch, ngân sách, số người hoặc tạm tính, sở thích hiệu lực, phương tiện hiệu lực).
   2. Truy xuất ứng viên từ kho địa điểm (ADR-E04) theo điểm đến, loại, nhãn sở thích; chỉ địa điểm có toạ độ. Ứng viên gửi cho AI dạng ID + thuộc tính tối thiểu (loại, nhãn, đã biết giờ mở cửa hay chưa, đã có thời lượng hay chưa, mức giá nếu có).
   3. Gọi AI qua **adapter `PlannerModel`** (một interface, nhiều bản hiện thực: nhà cung cấp thật, mock — ADR-E07) với **structured output theo JSON schema**; mỗi phương án gồm: các ngày → buổi (sáng/chiều/tối) → danh sách ID theo thứ tự; lựa chọn lưu trú, ăn uống; một câu lý do ngắn tiếng Việt, không chứa số liệu.
   4. Kiểm schema: parse vào `record` Java bằng Jackson rồi kiểm theo JSON schema (ADR-E02); ID ngoài danh sách ⇒ loại ID đó, ghi lý do (R-01, AC-F14.5).
   5. Lấy chặng qua `routing` (ADR-E05) → **bộ xếp giờ tất định** gán giờ theo giờ mở cửa, thời lượng, thời gian di chuyển, khung ngày theo AC-F14.7 (08:00–21:00; bật chế độ lịch trải cả ngày thì 07:00–22:00 ⟨Δ 29/12 CR-016⟩); địa điểm thiếu thời lượng ⇒ "gợi ý chưa xếp giờ" (BRULE-ATP-19, 39).
   6. **Bộ kiểm** quyết hợp lệ (R-02, R-06); không hợp lệ và còn lượt ⇒ một lần gọi sửa kèm danh sách vi phạm; hết lượt ⇒ giữ làm ứng viên phương án thay thế (F-GD1-17).
   7. Chi phí (`costing`), nhịp đi và thứ tự BRULE-ATP-17/51 ⟨Δ 27/12 CR-015, chờ Sang duyệt⟩, lấy tối đa 3 (AC-F14.1); không đủ thì trả số thực có, không tạo phương án giả.
2. **Ba phương án** sinh song song theo ba hướng khác nhau, hoặc một lần gọi trả ba — chọn theo kết quả spike (độ trễ, độ đa dạng).
3. **Prompt và phiên bản:** prompt nằm ở `afp-backend/prompts/` có version; mỗi lần chạy lưu bản ghi (version prompt, mã mô hình đã ghim, danh sách ID ứng viên, đầu ra thô, vi phạm, độ trễ từng bước) để chấm F-GD1-38 và sửa lỗi Type C. Bản ghi gắn chuyến đi, **xoá cùng tài khoản**, tự xoá sau ≤30 ngày (NFR-GD1-05). Không chứa email, họ tên, ID danh tính; tuổi (nếu cần cho lập lịch) gửi dạng nhóm tuổi.
4. **Thời gian chờ — quy tắc đã chốt (Sang, 27/10/2026); số giây còn là đề xuất cho OQ-22, chờ spike đo (OQ-15):** thử lại khi lỗi mạng/5xx/sai schema và vòng sửa vi phạm (mục 1.6) dùng chung đúng 1 lượt gọi phụ trong ngân sách job; nếu lượt phụ đã dùng để thử lại thì không còn lượt sửa, các vi phạm giữ làm ứng viên phương án thay thế (F-GD1-17). Số đề xuất, chưa đo: mỗi lần gọi AI tối đa 25 giây; ngân sách toàn job 55 giây; hết ngân sách mà đã có ≥1 phương án hợp lệ thì trả các phương án đó, chưa có thì báo lỗi (AC-F14.4). Chủ dự án chốt OQ-22 rồi ghi vào `itinerary-api.md`.
5. **Hỏi trạng thái:** app hỏi trạng thái job mỗi 2 giây (ADR-E01); job lưu bền trong Postgres.
6. **Nội dung AI:** bật bộ lọc an toàn của nhà cung cấp ở mức chặn nội dung có hại; câu lý do qua bộ lọc độ dài và ký tự; dữ liệu địa điểm đưa vào prompt được đóng khung là dữ liệu (chống chèn lệnh). Báo cáo F-GD1-40 lưu ở máy chủ cho đội dự án xem hằng tuần.

### Lưu trú, ăn uống do code chọn (bổ sung 08/12/2026)

Bình chốt 08/12/2026 (OQ-BE-10, PRD hệ backend §10b), thay phần "lựa chọn lưu trú, ăn uống" trong mục 1.3: AI không chọn lưu trú, ăn uống. Code chọn top 3 — lưu trú theo điểm đến, ăn uống theo ngày — xếp theo mức khớp sở thích, rồi đánh giá nếu có nguồn hợp lệ (BRULE-ATP-28); thiếu dữ liệu để phân hạng ⇒ thứ tự ổn định theo `place.id` và hiện trường thiếu; dưới 3 ứng viên ⇒ trả số thực có. Lý do: tất định, test được, không tốn lượt gọi AI. Contract không đổi.

### Nhà cung cấp đã chọn (bổ sung 02/12/2026)

Bình (P2) chốt 01/12/2026; Sang (P1) duyệt bằng PR bổ sung này. Không chạy spike so sánh nhiều ứng viên như kế hoạch dưới — lý do: chi phí và thời gian còn lại tới cổng M3 (10/12/2026); thay bằng chạy eval tất định + bộ chuyến mẫu trên nhà cung cấp đã chọn ngay sau khi có adapter thật (rule 07).

| Mục | Chốt |
|---|---|
| Nhà cung cấp chính | **Google Gemini, dòng Flash**, gọi Gemini API (Google AI Studio) bằng **gói trả phí** — gói miễn phí cho phép Google dùng dữ liệu để cải thiện sản phẩm, trái L1 |
| Cách gọi | REST `generateContent` với structured output (`responseMimeType: application/json` + `responseSchema`) bằng HTTP client của Spring — **không thêm thư viện** (như Mapbox, ADR-E05) |
| Mã mô hình | Ghim mã mô hình **stable** cụ thể (không dùng alias "latest") ở cấu hình backend và `02-tech-stack.md`, trong PR adapter; đổi mã mô hình = commit `spec(prompt)` + chạy lại eval (rule 07, Bug Type C) |
| Khoá | `GEMINI_API_KEY` qua biến môi trường / `.env` (không commit); bật billing trước khi chạy thật |
| Dự phòng | **OpenAI, mô hình rẻ nhất có structured output** — chọn làm dự phòng nhưng **chưa dựng** (chưa có key). Adapter giữ một interface `PlannerModel` nên thêm sau chỉ là một bản hiện thực + cấu hình (`INTEGRATION_AI`), tắt mặc định |
| Khi chưa có khoá / billing | Giữ `INTEGRATION_AI=mock` (ADR-E07); luồng tạo phương án chạy bằng mock như hiện tại |

Hệ quả kiểm theo tiêu chí: L2, L3, L4 đạt theo tài liệu Gemini API; L1 đạt với gói trả phí; **L5 (thời gian lưu, vùng xử lý) còn phải đọc điều khoản gói trả phí và ghi vào OQ-27, Q-19 trước khi khai Data safety**. M1–M7 đo bằng eval sau khi có adapter; không đạt M3 ⇒ xem lại prompt trước, rồi mới tính bật dự phòng.

### Tiêu chí chọn nhà cung cấp

Ứng viên đưa vào spike (chọn 2–3, không xếp thứ tự): **Google Gemini** (qua Gemini API hoặc Vertex AI), **OpenAI GPT**, **Anthropic Claude**. Thêm ứng viên khác được nếu qua vòng loại.

| # | Tiêu chí | Loại / đo | Ngưỡng đề xuất |
|---|---|---|---|
| L1 | Điều khoản: dữ liệu gửi qua API **không** dùng để huấn luyện (mặc định hoặc tắt được) | Vòng loại — đọc điều khoản | Bắt buộc |
| L2 | Ghim được phiên bản mô hình (rule 07, Bug Type C) | Vòng loại | Bắt buộc |
| L3 | Có structured output / JSON schema | Vòng loại | Bắt buộc |
| L4 | Có SDK hoặc REST dùng được từ Java (ADR-E02) | Vòng loại | Bắt buộc |
| L5 | Nêu được thời gian lưu dữ liệu và vùng xử lý | Vòng loại — làm đầu vào OQ-27, Q-19 | Bắt buộc có thông tin |
| M1 | Tỷ lệ đầu ra đúng schema ở lần gọi đầu | Đo | ≥95% |
| M2 | Tỷ lệ ID ngoài danh sách trước khi lọc | Đo | ≤2% |
| M3 | Tỷ lệ chuyến có ≥1 phương án hợp lệ sau bộ kiểm (không tính phương án thay thế) | Đo | 100% trên bộ spike |
| M4 | Độ trễ một lần gọi p50 / p95; toàn pipeline p95 | Đo | Toàn pipeline p95 ≤45 giây (chừa đệm cho 60 giây) |
| M5 | Tỷ lệ phương án "phù hợp" sơ bộ theo định nghĩa AC-F38 (đúng số ngày, không vi phạm giờ đã biết, khớp ≥1 sở thích) | Đo — P4 chấm | ≥2/3 |
| M6 | Câu lý do tiếng Việt tự nhiên, không chứa số liệu bịa | Chấm 3 mức — P4 + Sang | Không có câu mức "kém" lặp lại |
| M7 | Hạn mức tần suất đủ cho closed testing + eval (3 lần × 20 chuyến) | Đọc tài liệu + thử | Không chạm giới hạn khi chạy eval |

Quy tắc chọn: qua cả L1–L5; trong các ứng viên đạt M1–M4, chọn ứng viên cao nhất ở M3 rồi M5 rồi M4. Ứng viên thứ hai cũng đạt ⇒ cấu hình làm dự phòng (tắt mặc định).

### Kế hoạch spike chọn nhà cung cấp

| Mục | Nội dung |
|---|---|
| Thời điểm | Ngay đầu nhóm Luồng AI; trong lúc spike, mã `planner` viết trên adapter mock (ADR-E07) nên không chặn ai |
| Người làm | Bichla (P4) chạy; Bình (P2) đối trọng; Sang chấm M5, M6 cùng P4 |
| Đầu vào | Dữ liệu mẫu 1 điểm đến (OQ-03, AC-F34.4, xong trước khi spike); 10 chuyến nháp rút từ bộ 20 chuyến (đa dạng số ngày, ngân sách, có/không sở thích); cùng một prompt v0 và cùng schema cho mọi ứng viên |
| Cách chạy | Mỗi ứng viên × 10 chuyến × 3 lần; ghi bản ghi chạy như Decision mục 3; script trong `afp-backend/spikes/` (không merge vào mã chính) |
| Đầu ra | Bảng điểm L1–L5, M1–M7; đề xuất nhà cung cấp chính (+ dự phòng nếu có); nhận xét cho OQ-15, 22, 27 |
| Ghi nhận | Một dòng `progress/DECISIONS.md` trỏ ADR-E03 + ghim tên, mô hình, SDK ở `afp-backend/.claude/rules/02-tech-stack.md`. Đây là áp dụng quy tắc chọn của ADR, không phải đảo quyết định |
| Không đạt | Không ứng viên nào đạt M3 ⇒ dừng, báo chủ dự án ngay (RISK-ATP-01); xem lại dữ liệu ứng viên (ADR-E04) trước khi xem lại mô hình |

## Consequences

- Tốt: ảo giác về địa điểm, giờ, giá bị chặn bằng kiến trúc (AI không sở hữu sự thật); bộ xếp giờ + bộ kiểm viết và test trước khi có nhà cung cấp; đổi nhà cung cấp chỉ chạm một adapter.
- Tốt: bản ghi mỗi lần chạy phục vụ trực tiếp bộ 20 chuyến (F-GD1-38) và Bug Type C.
- Phải chấp nhận: tên nhà cung cấp về muộn hơn hạn OQ-01 ban đầu (sau spike); luồng AI thật chỉ chạy sau spike, nên thời gian đạt walking skeleton của nhóm Luồng AI bị rút ngắn.
- Phải chấp nhận: không có đường lui không-AI ⇒ khi nhà cung cấp sập, người dùng thấy lỗi (đúng AC-F14.4).

| Hệ / mục | Hệ quả |
|---|---|
| Backend | Module `planner` (orchestrator, bộ xếp giờ, bộ kiểm), `integrations/ai` (adapter + mock); `prompts/`, `evals/EVAL-01`; rule 02 bảng "AI và dịch vụ ngoài"; PRD hệ có FR-AI-xx, NFR-AI-quality/latency/privacy (rule 07) |
| App | Màn chờ có trạng thái; hiển thị "do AI đề xuất" và nút báo phương án (F-GD1-40); xử lý trạng thái lỗi và hết thời gian |
| Contract | `itinerary-api.md` (chưa có): `POST` tạo job `202` + `jobId`, `GET` trạng thái, mã lỗi AI/timeout, ghi rõ endpoint nào gửi dữ liệu tới AI (`_conventions.md` §8) |
| Data safety | Khai chia sẻ với nhà cung cấp AI: thông tin chuyến đi (điểm đến, ngày, ngân sách, số người, sở thích, phương tiện) và trường hồ sơ du lịch dùng cho lập lịch; mục đích: chức năng ứng dụng; chính sách quyền riêng tư nêu tên nhà cung cấp và thời gian lưu (OQ-27) |

- Việc phát sinh: TASK `spike` chọn nhà cung cấp; TASK bộ xếp giờ + bộ kiểm (viết trước, TDD); `itinerary-api.md` v0.1; cập nhật rule 02 backend sau spike.

## Câu hỏi mở

- OQ-22 (mở phần số): quy tắc "thử lại và sửa dùng chung 1 lượt phụ" đã chốt 27/10/2026; ngưỡng giây và ngân sách job chờ spike (Decision mục 4).
- OQ-15 (mở): bộ đo p95, cỡ chuyến đi, định nghĩa "nhà cung cấp AI bình thường".
- OQ-27 (mở): thời gian nhà cung cấp AI lưu dữ liệu đã gửi — trả lời từ điều khoản gói trả phí Gemini API (L5), trước khi khai Data safety.
- Q-19 (mở) + **cần OQ mới** về chuyển dữ liệu ra nước ngoài (nêu ở ADR-E02) — mọi ứng viên đều xử lý ngoài Việt Nam.
- OQ-01: đề nghị chủ dự án chấp nhận hạn chọn nhà cung cấp AI là sau spike thay vì trước khi dựng tích hợp thật.

## Revisit khi

- Eval cuối nhóm Luồng AI hoặc Hoàn thiện không đạt NFR-ATP-20 sau 2 vòng sửa prompt ⇒ xem lại cách sinh (vd tăng vai trò bộ kiểm) hoặc nhà cung cấp.
- p95 đo ở nhóm Hoàn thiện vượt 60 giây (NFR-ATP-11).
- Nhà cung cấp đổi điều khoản dữ liệu, ngừng phiên bản đã ghim, hoặc kết luận pháp lý cấm chuyển dữ liệu ra nước ngoài.
- GĐ2 thêm chatbot (FL-21) — cần đánh giá lại adapter cho hội thoại.
