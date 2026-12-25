# ADR-E04: Nguồn dữ liệu địa điểm 6 điểm đến và quy trình xác minh

**Status**: Accepted (khi PR này merge — Sang duyệt) · **Scope**: afp-backend (`place`, `integrations`, lệnh nạp dữ liệu) · contract `place-api.md` (chưa có) · chính sách quyền riêng tư (ghi công nguồn)
**Người quyết**: Sang (P1) + Bình (P2) · **Đối trọng**: Bichla (P4) + agent `Data Engineer` · **Chặn**: F-GD1-10 (danh mục điểm đến), 18, 19, 21, 22, 23, 24, 25, 34, 38 · INT-02 · OQ-01 (phần dữ liệu), OQ-03, OQ-04

> Soạn 24/10/2026. Chủ dự án Sang duyệt thành `Accepted`. Liên quan: ADR-E02 (lưu trữ), E03 (AI chỉ chọn từ dữ liệu này), E05 (toạ độ, tuyến).

## Context

- 6 điểm đến: Hà Nội, Đà Nẵng, Hội An, Đà Lạt, TP.HCM, Vũng Tàu; Vũng Tàu tách khỏi TP.HCM (TR-ATP-02, AC-F34.2, BRULE-ATP-08). Mỗi điểm đến tạo được ≥1 phương án hợp lệ (AC-F34.1).
- Trường cần có: loại (tham quan/lưu trú/ăn uống), nhãn sở thích, món, toạ độ, giờ mở cửa, ngày đóng cửa, thời lượng, giá, đánh giá, số lượt đánh giá, đường dẫn nhà cung cấp, **nguồn, thời điểm cập nhật** (PRD-GD1 §9; NFR-ATP-05; AC-F34.3).
- Xếp gợi ý theo mức phù hợp sở thích rồi theo đánh giá (BRULE-ATP-28); địa điểm phổ biến xếp theo điểm đánh giá rồi số lượt đánh giá **từ nguồn dữ liệu địa điểm** (BRULE-ATP-29) ⇒ cần nguồn có đánh giá.
- Không đoán: thiếu giờ mở cửa ⇒ xếp kèm cảnh báo (BRULE-ATP-13); thiếu thời lượng ⇒ "gợi ý chưa xếp giờ", **không có thời lượng mặc định do hệ thống tự gán** (BRULE-ATP-19, BRD Q-10; mức theo loại địa điểm ghi sẵn trong dữ liệu theo CR-012, 25/12/2026); thiếu giá ⇒ "chưa gồm", "ước tính chưa đủ".
- Thời lượng: lấy từ nhà cung cấp; thiếu thì nhập tay từ nguồn tham khảo, ghi nguồn "nhập tay"; ≥80% điểm tham quan mỗi điểm đến trước khi nộp xin production (OQ-08 đóng, AC-F34.5). Mỗi điểm tham quan, ăn uống có ≥1 nhãn trong 8 sở thích (OQ-24, AC-F34.6).
- Lệnh nạp thay dữ liệu từng điểm đến, tệp lỗi thì không nạp phần nào (AC-F34.7). Dữ liệu mẫu 1 điểm đến trước khi mở closed testing, đủ 6 trước khi nộp xin production (AC-F34.4, SOW §6).
- SOW §9.1: dữ liệu **chuẩn bị trước và lưu trên máy chủ**; đây là phụ thuộc nặng nhất GĐ1 (SOW §9 lưu ý 1; RISK-ATP-02). Liên kết nhà cung cấp là liên kết tĩnh, không affiliate, không theo dõi lượt bấm (FR-ATP-27).
- Ràng buộc điều khoản: nhiều API địa điểm thương mại hạn chế lưu trữ, lưu đệm nội dung ngoài mã định danh địa điểm (`.scratch/sprint-plan/02-architecture.md` §3.4, R7 — tham khảo; phải đọc điều khoản gốc).

## Options

| Tiêu chí | A. API địa điểm thương mại làm nguồn duy nhất (Google Places API (New) hoặc tương đương) | B. OpenStreetMap + nhập tay toàn bộ | C. Kho riêng trên máy chủ, nguồn hỗn hợp ghi theo từng trường |
|---|---|---|---|
| Đáp ứng FL/NFR | Có đánh giá, giờ mở cửa, toạ độ, đường dẫn; **nhưng** nếu điều khoản cấm lưu thì trái SOW §9.1 "lưu trên máy chủ" và phải gọi lúc dùng | Lưu được (ODbL, cần ghi công); thiếu đánh giá ⇒ không đáp ứng BRULE-ATP-29; giờ mở cửa ở Việt Nam thưa | Đáp ứng nếu có ≥1 nguồn hợp lệ cho đánh giá; mỗi trường có `source`, `updatedAt` (NFR-ATP-05) |
| Kịp lịch GĐ1 | Nhanh nhất ở bước thu thập | Chậm: nhập tay nhiều | Vừa: thu thập tự động phần cho phép + nhập tay phần thiếu |
| Team đã quen | — | — | — |
| Rủi ro khoá nhà cung cấp | Cao | Thấp | Thấp — lược đồ riêng, đổi nguồn từng trường |
| Quyền riêng tư / Data safety | Không chứa dữ liệu cá nhân | Như A | Như A |
| Cách thử nhanh (spike ≤4h) | Lấy 30 địa điểm 1 điểm đến, đo độ phủ; đọc điều khoản lưu trữ | Lấy 30 địa điểm từ OSM, đo độ phủ | Gộp hai cách trên vào lược đồ, chạy báo cáo độ phủ |

## Decision

Chọn **C — kho địa điểm riêng trên Postgres/PostGIS (ADR-E02) là nguồn chân lý cho lập lịch**; mỗi trường lưu kèm nguồn và thời điểm cập nhật; dữ liệu thiếu lưu `NULL` + trạng thái (`_conventions.md` §4).

**1. Thứ tự ưu tiên nguồn theo trường** (áp cho mọi điểm đến):

| Trường | Ưu tiên 1 | Ưu tiên 2 | Thiếu thì |
|---|---|---|---|
| Danh tính, toạ độ | Mã địa điểm + toạ độ từ API thương mại được chọn (lưu theo điều khoản) | OSM | Không đưa vào kho (AI không chọn được địa điểm không toạ độ — ADR-E03) |
| Giờ mở cửa, ngày đóng cửa | Trang chính thức của địa điểm / cơ quan du lịch (nhập tay có URL nguồn) | API thương mại (nếu điều khoản cho lưu) · OSM | `hoursStatus: unknown` ⇒ cảnh báo (BRULE-ATP-13) |
| Thời lượng tham quan | Nhà cung cấp (nếu có) | Nhập tay từ nguồn tham khảo, `source: manual` + URL (OQ-08) | `durationStatus: unknown` ⇒ "gợi ý chưa xếp giờ" |
| Giá vé, giá phòng, mức giá ăn uống | Trang chính thức (nhập tay có URL, ngày lấy) | Mức giá từ API thương mại (nhãn ước tính) | `NULL` ⇒ "chưa gồm" |
| Đánh giá, số lượt đánh giá | API thương mại được chọn | — | `NULL` ⇒ không dùng cho xếp hạng phổ biến; ghi "chưa có đánh giá" |
| Nhãn sở thích, món | Đội dự án gán theo danh mục OQ-24 | — | Không dùng để tính mức phù hợp (AC-F34.6) |
| Đường dẫn nhà cung cấp | Trang chính thức | Đường dẫn công khai của API thương mại | Ẩn nút liên kết (F-GD1-25) |
| Chặng liên tỉnh (thời gian giữa các điểm đến) | Bảng tra cứu nhập tay từ lịch công khai của hãng bay, đường sắt, nhà xe — có URL nguồn, nhãn ước tính (NFR-ATP-05) | — | "chưa xác định" (BRULE-ATP-33) |

**2. Điều kiện chốt nguồn đánh giá — spike điều khoản (≤4h, trước khi dựng nguồn dữ liệu, P2 + P4):** đọc điều khoản gốc của Google Places API (New) và ít nhất một ứng viên khác (Foursquare Places, Tripadvisor Content API) cho từng trường: được lưu lâu dài / lưu đệm bao lâu / chỉ dùng lúc gọi; yêu cầu ghi công và hiển thị. Quy tắc:
   - Có nguồn cho **lưu** đánh giá ⇒ nạp vào kho như các trường khác.
   - Chỉ cho **dùng lúc gọi** ⇒ kho lưu mã địa điểm; `place` lấy đánh giá lúc tạo lịch trình qua adapter có giới hạn thời gian, lưu đệm trong phạm vi điều khoản. Đây là lệch một phần với SOW §9.1 ⇒ **chủ dự án phải duyệt** (xem Câu hỏi mở).
   - Không nguồn nào hợp lệ ⇒ dừng, báo chủ dự án: BRULE-ATP-29 cần CR ở nấc L1.

**3. Lược đồ tối thiểu** (chi tiết ở ADR-BE / PRD hệ): `destination` (6 bản ghi, ranh giới), `place` (loại, tên, toạ độ `geography`, nhãn, món, mức giá, đánh giá, số lượt, đường dẫn, trạng thái), `place_opening_hours` (thứ trong tuần, nhiều ca, cờ đã biết), `place_closure` (ngày đóng cửa), `place_field_source` (trường, nguồn, URL, thời điểm cập nhật, người nhập, người xác minh), `intercity_leg` (cặp điểm đến, phương tiện, thời gian, nguồn). Giờ lưu theo giờ địa phương `Asia/Ho_Chi_Minh`.

**4. Quy trình xác minh (mỗi điểm đến):**

| Bước | Việc | Ai | Đầu ra / cổng |
|---|---|---|---|
| 1 | Lập danh sách hạt giống. Mục tiêu đề xuất: ≥25 điểm tham quan, ≥20 nơi ăn uống, ≥9 nơi lưu trú (đủ 3 lựa chọn cho mỗi phong cách tiết kiệm/cân bằng/thoải mái — OQ-24, BRULE-ATP-28) | P4 | Danh sách có mã địa điểm |
| 2 | Thu thập tự động phần nguồn cho phép (script trong `afp-backend/scripts/`) | P4 | Tệp thô |
| 3 | Chuẩn hoá: toạ độ nằm trong ranh giới điểm đến; khử trùng (cùng tên trong 50 m); gán loại, nhãn sở thích, món; giờ theo ca | P4 | Tệp chuẩn |
| 4 | Nhập tay thời lượng, giờ mở cửa, giá còn thiếu — mỗi giá trị có URL nguồn + ngày | P4 (Sang hỗ trợ) | Tệp đủ trường |
| 5 | Kiểm tự động bằng lệnh `validate`: schema, miền giá trị, giờ mở < giờ đóng hoặc qua đêm hợp lệ, thiếu nguồn ⇒ lỗi. Báo cáo độ phủ: % giờ mở cửa, % thời lượng (điểm tham quan ≥80%), % giá, % đánh giá, % nhãn | Tự động | Báo cáo độ phủ; lỗi ⇒ không nạp |
| 6 | Xác minh chéo: người **khác người nhập** kiểm toàn bộ 10 điểm tham quan hàng đầu + mẫu ngẫu nhiên ≥10% còn lại; sai >5% mẫu ⇒ kiểm lại toàn bộ điểm đến | Sang (CDA — PRD-GD1 §6) | Ghi `verifiedBy`, `verifiedAt` |
| 7 | Nạp bằng lệnh `load` — thay toàn bộ điểm đến trong một giao dịch, giữ nguồn và thời điểm (AC-F34.7) | P4 | Dữ liệu trên staging |
| 8 | Kiểm nghiệm thu: AC-F34.1 (≥1 phương án hợp lệ mỗi điểm đến) chạy trong eval tất định; ghi vào báo cáo | Tự động + P4 | Pass/fail theo điểm đến |
| 9 | Làm mới trước nộp production: kiểm lại giờ mở cửa 10 điểm hàng đầu mỗi điểm đến (trước khi nộp production) | P4 | `verifiedAt` mới |

**5. Thứ tự:** điểm đến mẫu đầu tiên xong bước 1–8 trước khi mở closed testing (AC-F34.4) — đề xuất **Hà Nội** (khớp kịch bản tài khoản người duyệt Google ở `.scratch/sprint-plan/04-release-plan.md` §9.1), P4 đề xuất, Sang chốt. 5 điểm đến còn lại xong trước khi nộp xin production; độ phủ báo cáo đều đặn trong nhóm Must còn lại và Hoàn thiện.

**6. Tệp dữ liệu** để ở `afp-backend/data/places/<điểm-đến>.json` (do Backend TL chốt đường dẫn). Chỉ commit trường đội dự án sở hữu hoặc nguồn cho phép lưu; trường bị hạn chế (nếu có) không vào repo.

## Nguồn đã chọn (bổ sung 03/12/2026, chờ Sang duyệt bằng PR này)

Giữ Decision C. Hướng OSM chốt 17/11/2026 (ghi ở TASK-014 dòng 8, PR travel-spec#23); số đo ở `afp-backend/spikes/SPIKE-013-place-map.md` SP-A2. Mục này thắng bảng Decision 1 ở các dòng dưới:

| Trường | Nguồn dùng | Thiếu thì |
|---|---|---|
| Danh tính, toạ độ | **OSM** (ODbL, có ghi công); không dùng API địa điểm thương mại | Vẫn lưu, `coordinates = null` (PRD backend M-03) |
| Giờ mở cửa, ngày đóng cửa | Trang chính thức (nhập tay, có URL và ngày), rồi OSM | `unknown` |
| Thời lượng | Nhập tay từ nguồn tham khảo, `nhập tay` | `unknown` |
| Giá | Trang chính thức (nhập tay, có URL và ngày) | `NULL` |
| Đánh giá, số lượt | **Để `NULL`** tới khi có nguồn cho lưu | `NULL` |
| Đường dẫn nhà cung cấp | Trang chính thức; thẻ `website` của OSM | Ẩn nút |

- **Số đo Hà Nội:** 3.305 địa điểm sau khử trùng (198 tham quan, 2.418 ăn uống, 689 lưu trú), đủ số lượng bước 1; giờ mở cửa 12% · 19% · 5% ⇒ phần lớn nhập tay.
- **Hệ quả phải chấp nhận khi duyệt:** chưa có nguồn đánh giá thì BRULE-ATP-28 (vế đánh giá) và BRULE-ATP-29 chưa đáp ứng được; các địa điểm cùng mức phù hợp xếp theo thứ tự ổn định, không phản ánh độ phổ biến. Decision 2 chưa hoàn tất: điều khoản Google đã đọc (không lưu được đánh giá, TASK-013 §11), Foursquare và Tripadvisor chưa đọc (SP-A1). Nếu SP-A1 không ra nguồn hợp lệ thì vẫn phải mở CR cho BRULE-ATP-29.
- **Điểm đến đầu tiên:** Hà Nội (OQ-03).

## Bổ sung 09/12/2026 — bảng chặng liên tỉnh (chờ Sang duyệt bằng PR này)

Bảng `intercity_leg` (mục 3) dùng chung cho gợi ý thứ tự điểm đến và chặng liên tỉnh trong lịch trình, khoá (điểm đến đi, điểm đến tới, phương tiện), có chiều. Cách lấy từng phương tiện, dòng gộp cho Hội An, Vũng Tàu và quy tắc khi thiếu: ADR-E05 "Sửa 09/12/2026 lần 2" S15–S17.

## Consequences

- Tốt: lập lịch không phụ thuộc thời gian thực vào nhà cung cấp (trừ đánh giá nếu điều khoản buộc); mỗi số liệu truy được nguồn (NFR-ATP-05); đổi nguồn từng trường không đổi kiến trúc.
- Tốt: "không đoán" được bảo đảm bằng lệnh `validate` (thiếu nguồn = lỗi), không bằng kỷ luật cá nhân.
- Phải chấp nhận: khối lượng nhập tay lớn (thời lượng, giờ, giá) dồn vào P4 — RISK-ATP-02 vẫn Cao; cần Sang tham gia bước 4 và 6.
- Phải chấp nhận: chặng liên tỉnh và giá taxi/xe công nghệ phần lớn là "chưa xác định" ở GĐ1.

| Hệ / mục | Hệ quả |
|---|---|
| Backend | Module `place`, lệnh `validate` + `load`, báo cáo độ phủ; adapter nguồn thương mại (+ mock, ADR-E07); eval AC-F34.1 |
| App | Hiển thị nhãn nguồn/ước tính, thời điểm cập nhật (NFR-ATP-05); màn "Giới thiệu" ghi công nguồn dữ liệu (OSM, nhà cung cấp) nếu điều khoản yêu cầu |
| Contract | `place-api.md`: danh mục điểm đến (F-GD1-10), trường `source`, `updatedAt`, `isEstimate`, trạng thái thiếu dữ liệu |
| Data safety | Dữ liệu địa điểm không phải dữ liệu người dùng; nếu lấy đánh giá lúc tạo lịch trình, máy chủ gọi nhà cung cấp bằng mã địa điểm — không gửi dữ liệu người dùng |

- Việc phát sinh: TASK `spike` điều khoản (nhóm Nền); TASK `spike` dữ liệu mẫu Hà Nội (nhóm Nền, ngoại lệ có tên WORKFLOW §4); `place-api.md` v0.1; rule 02 backend dòng "Dữ liệu địa điểm".

## Câu hỏi mở

- OQ-03 (mở trong tracker): dữ liệu mẫu 1 điểm đến — ADR đề xuất Hà Nội.
- OQ-04 (mở): nguồn đủ giờ mở cửa, thời lượng, giá cho 6 điểm đến — ADR trả lời bằng cách nguồn hỗn hợp; độ phủ thực tế xác nhận ở bước 5.
- **Cần OQ mới:** nếu điều khoản chỉ cho dùng đánh giá lúc gọi (không lưu), chủ dự án có chấp nhận lệch một phần SOW §9.1 "chuẩn bị trước, lưu trên máy chủ" cho riêng trường đánh giá không? Hạn trước khi dựng nguồn dữ liệu, chủ: P1.
- **Cần OQ mới:** khi chặng thiếu thời gian di chuyển, bộ xếp giờ chừa khoảng đệm bao nhiêu giữa hai hoạt động (khoảng đệm nội bộ, chặng vẫn hiển thị "chưa xác định")? Liên quan BRULE-ATP-33; ảnh hưởng ADR-E03, E05.
- ~~OQ-12: thứ tự điểm đến khi thiếu thời gian liên tỉnh~~ — đóng 09/12/2026 (ADR-E05 sửa 09/12/2026 lần 2 S17); bảng `intercity_leg` là đầu vào.

## Revisit khi

- Spike điều khoản không tìm được nguồn đánh giá hợp lệ.
- Báo cáo độ phủ trước nhóm Hoàn thiện cho thấy một điểm đến không đạt AC-F34.1 hoặc thời lượng <80%.
- GĐ2/GĐ3 thêm điểm đến hoặc cần dữ liệu thời gian thực (FL-24 thời tiết, FL-26 cộng đồng).
