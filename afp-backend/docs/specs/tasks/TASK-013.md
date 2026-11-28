# TASK-013: Spike nguồn dữ liệu địa điểm và Mapbox (điều khoản, độ phủ, tuyến)
**Complexity**: S · **Nhóm việc**: Nền · **Estimate**: ~8h (Spike A ≤4h, Spike B ≤4h, SP-A3 lấy trong A/B) · **Session**: 1 Claude Code session (spike — đọc điều khoản, gọi thử API, không viết code chính)
**Chain**: CH-013-place-route-spike (1/2)
**Dependencies**: none — chỉ đọc điều khoản, gọi thử API, đo; không đụng code chính
**Parallel**: yes — §12 rời hoàn toàn mọi task nhóm Nền (đã kiểm bằng task-collision.sh); TASK-014 chờ file `pairs-ha-noi.csv` và số đo Mapbox của task này, không ngược lại

> Nhãn `spike` (WORKFLOW §4 "ngoại lệ có tên"): không mang FR nghiệp vụ, không merge code thử vào mã chính. Kết quả là **số đo + trích điều khoản** để Sang duyệt ADR-E04 thành `Accepted` và cấp số đo Mapbox cho TASK-014.
> Tách 17/11/2026 theo `/task-review` (mục L, ước tính gộp ~14h > 8h): phần định tuyến xe máy (Valhalla tự dựng, so sánh với Mapbox, đề xuất ADR-E05) chuyển sang **TASK-014**. Không dùng Vietmap (quyết định 17/11/2026, ghi ở TASK-014).

## 1. Mục đích & Phạm vi
Trả lời bằng bằng chứng hai việc đang chặn dữ liệu địa điểm thật và tuyến đường:
1. **ADR-E04 bước 2** — nguồn nào được dùng cho **đánh giá, số lượt đánh giá** (trường duy nhất OSM không có), được lưu bao lâu; độ phủ thực tế của OSM cho 1 điểm đến.
2. **ADR-E05 spike** — Mapbox Directions/Matrix có đủ tốt ở Việt Nam không; điều khoản lưu đệm kết quả tuyến và geocoding. Số đo này là đầu vào cho bảng so sánh nhà cung cấp ở TASK-014.

**In-scope:**
- Spike A (dữ liệu địa điểm, ~4h): đọc điều khoản gốc 3 nguồn đánh giá; lấy thử 30 địa điểm Hà Nội từ OSM, đo độ phủ từng trường.
- Spike B (Mapbox, ~4h): soạn bộ 10 cặp địa điểm Hà Nội dùng chung; gọi Directions 10 cặp × các profile; gọi Matrix với 5 thành phố; đọc điều khoản lưu đệm Directions/Matrix/Geocoding, giá/quota.
- Báo cáo `afp-backend/spikes/SPIKE-013-place-map.md` + đề xuất sửa ADR-E04.

**Out-of-scope:**
- Valhalla, bảng so sánh nhà cung cấp tuyến, đề xuất sửa ADR-E05 (`RouteProvider`, thời hạn `route_cache`, ánh xạ xe máy) — **TASK-014**.
- Tạo bảng `place*`, lệnh nạp dữ liệu, adapter thật (task sau khi ADR-E04 `Accepted`).
- Nhập tay toàn bộ dữ liệu Hà Nội (task dữ liệu mẫu riêng, ADR-E04 bước 1–8).
- Spike plugin `mapbox_maps_flutter` trên app (phần afp-app của ADR-E05).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature (PRD-GD1) | F-GD1-18, 19, 21, 22, 23, 24, 34 · F-GD1-20, 31, 32, 33 · AC-F34.3, F34.5 | Dữ liệu địa điểm · bản đồ, tuyến |
| BRD | BRULE-ATP-13, 19, 28, 29 · NFR-ATP-05 | Thiếu ≠ 0; xếp phổ biến theo đánh giá |
| ADR | ADR-E04 (Proposed) Decision §1, §2 · ADR-E05 (Accepted) mục Spike, Decision §4 | |
| Contract | `place-api.md` v0.1 §3.1–3.4 · `itinerary-api.md` §3.6 `Leg` | Trường cần đo độ phủ |
| Data model | `data-model.md` §4.1 `place*`, §4.5 `route_cache` · Q-DB-04 | |
| Blockers | B-02 (nhà cung cấp dữ liệu địa điểm chưa chốt) · B-03 (dữ liệu mẫu 1 điểm đến) | |
| Chain | CH-013-place-route-spike: **TASK-013 (1/2)** dữ liệu địa điểm + Mapbox · **TASK-014 (2/2)** định tuyến xe máy (Valhalla tự dựng), so sánh với Mapbox, đề xuất ADR-E05 | |

## 3. Yêu cầu (câu hỏi phải trả lời)
- **SP-A1 — Điều khoản nguồn đánh giá.** Với **Google Places API (New)**, **Tripadvisor Content API**, **Foursquare Places API**, trả lời từng ý, kèm **trích nguyên văn + URL + ngày đọc**:
  - (a) `rating`, `ratingCount` được **lưu lâu dài** / **lưu đệm tối đa bao lâu** / **chỉ dùng lúc gọi**?
  - (b) Toạ độ, mã địa điểm, giờ mở cửa, đường dẫn: lưu được không, bao lâu?
  - (c) Có được **hiển thị trên bản đồ Mapbox** (không phải bản đồ của nhà cung cấp) không?
  - (d) Yêu cầu ghi công / hiển thị logo; quota, giá gói thấp nhất đủ cho ~330 địa điểm (không ghi số tiền vào tài liệu dự án — chỉ "đủ / không đủ gói miễn phí").
  - (e) Độ phủ Hà Nội: tra 10 địa điểm trong danh sách hạt giống, bao nhiêu có đánh giá.
- **SP-A2 — Độ phủ OSM.** Lấy 30 địa điểm Hà Nội (≈12 tham quan, 12 ăn uống, 6 lưu trú) qua Overpass API; đếm tỷ lệ có: toạ độ, tên tiếng Việt, `opening_hours`, `website`, loại đúng. Ghi truy vấn Overpass đã dùng.
- **SP-A3 — Nhánh so sánh "Google trọn gói" (Google Maps + Routes + Places thay Mapbox).** Chỉ đo để có số liệu, **không** đổi ADR-E05 trong spike này. Trả lời, kèm trích điều khoản + URL + ngày đọc:
  - (a) Places (New): trường nào được **lưu lâu dài**, trường nào chỉ **lưu đệm có hạn** (bao lâu), trường nào chỉ **dùng lúc gọi** — riêng cho `rating`, `userRatingCount`, giờ mở cửa, toạ độ, `priceLevel`, `websiteUri`.
  - (b) Nếu phải gọi Places lúc tạo lịch trình: đo độ trễ p50/p95 cho một lô ~30 địa điểm (Place Details hoặc Text Search), số lượt gọi mỗi lịch trình; gói miễn phí đủ cho dev/staging không (không ghi số tiền vào tài liệu).
  - (c) Routes API: 10 cặp địa điểm như SP-B1 — tỷ lệ có kết quả, độ trễ, điều khoản lưu kết quả.
  - (d) So sánh với hướng hiện tại (OSM + nhập tay + một nguồn đánh giá + Mapbox) theo: trường còn phải nhập tay, lưu được trên máy chủ (SOW §9.1), độ trễ job (NFR-ATP-11), tính tất định cho eval, công sửa app + backend.
  - Kết luận chỉ là **đề xuất**; đổi nhà cung cấp bản đồ = sửa ADR-E05 (đã `Accepted`), Sang quyết (hard rule #6).
- **SP-B0 — Bộ cặp địa điểm dùng chung.** Chọn 10 cặp địa điểm Hà Nội (nội thành, có cặp qua ngõ/phố cổ, có cặp > 5 km), toạ độ lấy từ OSM, ghi vào `pairs-ha-noi.csv`. TASK-014 dùng lại đúng file này.
- **SP-B1 — Mapbox Directions.** 10 cặp của SP-B0 × profile `walking`, `driving`, `cycling` (thử xe máy nếu có): tỷ lệ có kết quả, độ trễ p50/p95, có đường vẽ + thời gian + khoảng cách trong **một** lần gọi (AC-F32.4). Không dùng `driving-traffic`.
- **SP-B2 — Mapbox Matrix.** 5 thành phố (trong 6 điểm đến) × profile `driving`: có kết quả không, giới hạn số điểm mỗi request.
- **SP-B3 — Điều khoản Mapbox.** Directions/Matrix: được lưu kết quả bao lâu (đầu vào cho thời hạn `route_cache` ở TASK-014). Geocoding/Search: lưu toạ độ được không (temporary vs permanent). Quota gói miễn phí có đủ cho dev/staging không.
- **SP-C — Đề xuất ADR-E04.** Từ SP-A: viết đề xuất sửa ADR-E04 (chốt nguồn đánh giá, hoặc "đánh giá để `NULL` tới khi có nguồn hợp lệ"). Phần ADR-E05 làm ở TASK-014.

## 4. Giao diện & Trạng thái
n/a — spike.

## 5. Giao diện tích hợp & Dữ liệu
- Khoá API dùng thử để trong `.env` cá nhân, **không commit**, không dán vào báo cáo hay chat.
- Không gửi dữ liệu người dùng ra ngoài — chỉ tên/toạ độ địa điểm công khai.
- Dữ liệu thô lấy về (JSON Overpass, phản hồi Mapbox) để ở `afp-backend/spikes/SPIKE-013/` **chỉ khi điều khoản cho lưu**; nguồn không cho lưu thì chỉ ghi số đếm vào báo cáo.
- `pairs-ha-noi.csv`: cột `pair_id, from_name, from_lat, from_lng, to_name, to_lat, to_lng` — toạ độ từ OSM (ODbL, ghi công trong báo cáo).

## 5b. Data model & Migration
n/a — không tạo bảng; kết quả dùng để chốt `data-model.md` §4.1 và làm đầu vào §4.5 (qua TASK-014).

## 6. Quy tắc & Biên
- Điều khoản phải đọc **bản gốc hiện hành** của nhà cung cấp; không dùng blog, câu trả lời diễn đàn hay trí nhớ. Mỗi kết luận có trích + URL + ngày đọc.
- Không chắc một điều khoản ⇒ ghi "chưa rõ" và coi như **không cho lưu** (an toàn).
- Tên địa điểm thật chỉ dùng trong báo cáo spike, không đưa vào dữ liệu mock (TASK-008 dùng tên chung chung).

## 7. Xử lý lỗi
n/a — spike. API lỗi/không có kết quả ⇒ ghi lại tỷ lệ, không thử lại vô hạn.

## 8. NFR liên quan
- NFR-ATP-11 (job < 60 giây): độ trễ Directions p95 × số chặng mỗi lịch trình (ước ~10–20 chặng/ngày) có vừa ngân sách thời gian không, có cần `route_cache` không.
- NFR-ATP-05: mọi số liệu có nguồn + thời điểm.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN spike kết thúc THE báo cáo SHALL có bảng SP-A1 cho đủ 3 nguồn × 5 ý (a)–(e), mỗi kết luận điều khoản có trích nguyên văn + URL + ngày đọc.
- [ ] WHEN đo OSM THE báo cáo SHALL có tỷ lệ phủ từng trường trên 30 địa điểm Hà Nội và truy vấn Overpass dùng lại được.
- [ ] WHEN đo Mapbox THE báo cáo SHALL có tỷ lệ có kết quả và độ trễ p50/p95 của Directions theo từng profile, kết quả Matrix 5 thành phố và giới hạn số điểm.
- [ ] WHEN so sánh Google trọn gói THE báo cáo SHALL có bảng SP-A3 (d) so hai hướng theo 5 tiêu chí, kèm số đo độ trễ Places/Routes.
- [ ] WHEN kết luận THE báo cáo SHALL đề xuất cụ thể một dòng sửa cho ADR-E04 (nguồn đánh giá) và ghi kết luận điều khoản lưu đệm Mapbox (SP-B3) làm đầu vào thời hạn `route_cache` cho TASK-014.
- [ ] WHEN soạn bộ cặp địa điểm THE repo SHALL có `pairs-ha-noi.csv` đủ 10 cặp, toạ độ từ OSM, trước khi TASK-014 bắt đầu đo.
- [ ] WHEN commit THE repo SHALL không chứa khoá API hay dữ liệu từ nguồn không cho lưu.

## 10. Kiểm tra (thay Test Cases cho spike)
- [ ] Báo cáo có đủ mục SP-A1, SP-A2, SP-A3, SP-B0, SP-B1, SP-B2, SP-B3, SP-C.
- [ ] Người duyệt (Bình) chạy lại truy vấn Overpass trong báo cáo, ra cùng số địa điểm ±10%.
- [ ] Người duyệt gọi lại 1 cặp trong `pairs-ha-noi.csv` với Mapbox `walking`, ra cùng thời gian ±10%.
- [ ] `git grep` không thấy khoá API trong commit.

## 11. Giả định & Câu hỏi mở
- **Đã xác minh trước spike (đọc 16/11/2026, người làm spike chép lại trích dẫn vào báo cáo):**
  - Google Maps Platform Service Specific Terms (bản sửa 28/10/2026, https://cloud.google.com/maps-platform/terms/maps-service-terms): Places API §14.2 và Routes API §19.2 cấm dùng nội dung "in conjunction with a non-Google map"; §14.3, §19.3 chỉ cho lưu đệm lat/lng ≤ 30 ngày; mục A.3 cho lưu `place_id` lâu dài. Places UI Kit §15.1 là ngoại lệ được dùng với bản đồ không phải Google. ⇒ Google Places/Routes **không dùng chung với bản đồ Mapbox**, không lưu được đánh giá/giờ/thời gian chặng vào kho.
  - Places policies (https://developers.google.com/maps/documentation/places/web-service/policies): không lưu hàng loạt thông tin địa điểm; yêu cầu ghi công Google Maps.
  - Mapbox docs: Directions có 4 profile `driving-traffic`, `driving`, `walking`, `cycling` — **không có xe máy**; ≤ 25 toạ độ/request. Matrix ≤ 25 toạ độ, 60 request/phút. Geocoding mặc định (temporary) **không được lưu**; `permanent=true` lưu được, cần thẻ thanh toán trong tài khoản. Search Box: dữ liệu chỉ dùng tạm thời, vùng hỗ trợ không gồm Việt Nam (theo trang tài liệu) ⇒ không làm nguồn địa điểm.
  - **Chưa xác minh:** điều khoản lưu đệm kết quả Mapbox Directions/Matrix — nằm trong Mapbox Product Terms (PDF, liên kết từ https://www.mapbox.com/legal/product-terms), chưa trích được văn bản; SP-B3 đọc file này.
- Ứng viên đánh giá ngoài 3 nguồn trên (vd Goong, Here) — thêm nếu người làm spike thấy đáng thử, ghi lý do.
- Nếu không nguồn nào cho **lưu** đánh giá: hai đường đã có trong ADR-E04 — (1) gọi lúc tạo lịch trình, chỉ lưu mã địa điểm (lệch SOW §9.1, cần Sang duyệt); (2) `rating = NULL`, xếp phổ biến theo thứ tự đội dự án sắp. Spike nêu đề xuất, Sang chốt.
- Kết quả spike mở khoá: ADR-E04 `Accepted` → Q-DB-04 (`data-model.md`) → task tạo bảng `place*` + lệnh nạp + dữ liệu Hà Nội. Số đo Mapbox + SP-B3 → TASK-014 (so sánh nhà cung cấp, đề xuất ADR-E05).

## 12. Files to Create/Modify
- `afp-backend/spikes/SPIKE-013-place-map.md` — tạo mới
- `afp-backend/spikes/SPIKE-013/overpass-ha-noi.ql` — tạo mới
- `afp-backend/spikes/SPIKE-013/pairs-ha-noi.csv` — tạo mới
