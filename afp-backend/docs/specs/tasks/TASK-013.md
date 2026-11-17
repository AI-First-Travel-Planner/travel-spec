# TASK-013: Spike nguồn dữ liệu địa điểm và tuyến đường (Mapbox, Valhalla tự dựng, Vietmap)
**Complexity**: M · **Nhóm việc**: Nền · **Estimate**: ~14h (Spike A, B ≤4h mỗi phần, SP-A3 lấy trong A/B · Spike D Valhalla ~4h · Spike E Vietmap ~2h) · **Session**: 1–2 phiên (spike — đọc điều khoản, gọi thử API, dựng thử Valhalla bằng Docker, không viết code chính)

> Ghi nhận 17/11/2026: chốt **làm song song hai hướng định tuyến** để có xe máy — (1) **Valhalla tự dựng** trên dữ liệu OSM Việt Nam, (2) **Vietmap** (xin lại key + hỏi điều khoản). Đo chung một bộ 10 cặp địa điểm với Mapbox; số đo quyết nhà cung cấp `RouteProvider`. Bối cảnh: CR-001 bỏ phát hành Google Play (PR travel-spec#22).
**Chain**: none
**Dependencies**: none — chỉ đọc điều khoản, gọi thử API, đo; không đụng code chính
**Parallel**: yes — không có file mã nguồn (§12 chỉ có báo cáo spike); chạy song song mọi task

> Nhãn `spike` (WORKFLOW §4 "ngoại lệ có tên"): không mang FR nghiệp vụ, không merge code thử vào mã chính. Kết quả là **số đo + trích điều khoản** để Sang duyệt ADR-E04 thành `Accepted` và mở khoá ADR-E05 phần lưu đệm.

## 1. Mục đích & Phạm vi
Trả lời bằng bằng chứng hai việc đang chặn dữ liệu địa điểm thật và tuyến đường:
1. **ADR-E04 bước 2** — nguồn nào được dùng cho **đánh giá, số lượt đánh giá** (trường duy nhất OSM không có), được lưu bao lâu; độ phủ thực tế của OSM cho 1 điểm đến.
2. **ADR-E05 spike** — Mapbox Directions/Matrix có đủ tốt ở Việt Nam không; điều khoản lưu đệm kết quả tuyến và geocoding.
3. **Chặng xe máy** — Mapbox không có profile xe máy. So hai đường có xe máy: **Valhalla tự dựng** (`motor_scooter`) và **Vietmap** (`motorcycle`) trên cùng bộ cặp địa điểm, để chọn nhà cung cấp cho `RouteProvider` (Mapbox giữ phần hiển thị bản đồ).

**In-scope:**
- Spike A (dữ liệu địa điểm, ~4h): đọc điều khoản gốc 3 nguồn đánh giá; lấy thử 30 địa điểm Hà Nội từ OSM, đo độ phủ từng trường.
- Spike B (Mapbox, ~4h): gọi Directions 10 cặp địa điểm Hà Nội × các profile; gọi Matrix với 5 thành phố; đọc điều khoản lưu đệm Directions/Matrix/Geocoding, giá/quota.
- Spike D (Valhalla, ~4h): dựng Valhalla bằng Docker trên máy dev với bản trích OSM Việt Nam; gọi 10 cặp × `motor_scooter`, `pedestrian`, `auto`; Matrix 5 thành phố; đo tài nguyên dựng và chạy.
- Spike E (Vietmap, ~2h): xin lại key (key Trial cũ trả `401`, console không có consumer) và hỏi điều khoản bằng văn bản; khi có key, gọi 10 cặp × `motorcycle`, `car` (Route v4) và `foot` (Route `api-version=1.1`); Matrix v4 5 thành phố.
- Báo cáo `afp-backend/spikes/SPIKE-013-place-map.md` + đề xuất sửa ADR-E04, ADR-E05.

**Out-of-scope:**
- Tạo bảng `place*`, lệnh nạp dữ liệu, adapter thật (task sau khi ADR-E04 `Accepted`).
- Nhập tay toàn bộ dữ liệu Hà Nội (task dữ liệu mẫu riêng, ADR-E04 bước 1–8).
- Spike plugin `mapbox_maps_flutter` trên app (phần afp-app của ADR-E05).
- Đưa Valhalla lên VPS staging/prod, `docker-compose` chính thức, lịch cập nhật dữ liệu OSM (task hạ tầng sau khi ADR-E05 sửa).
- Goong: chỉ ghi nhận là ứng viên dự phòng (Direction chưa rõ giá trị xe máy, không có điều khoản API); không đo trong spike này.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-18, 19, 21, 22, 23, 24, 34 · F-GD1-20, 31, 32, 33 | Dữ liệu địa điểm · bản đồ, tuyến |
| BRD | BRULE-ATP-13, 19, 28, 29 · NFR-ATP-05 · AC-F34.3, F34.5 | Thiếu ≠ 0; xếp phổ biến theo đánh giá |
| ADR | ADR-E04 (Proposed) Decision §1, §2 · ADR-E05 (Accepted) mục Spike, Decision §4 | |
| Contract | `place-api.md` v0.1 §3.1–3.4 · `itinerary-api.md` §3.6 `Leg` | Trường cần đo độ phủ |
| Data model | `data-model.md` §4.1 `place*`, §4.5 `route_cache` | |
| Blockers | B-03 (dữ liệu mẫu 1 điểm đến) · B-05 (INT-02 chỉ mock) · Q-DB-04 | |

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
- **SP-B1 — Mapbox Directions.** 10 cặp địa điểm Hà Nội × profile `walking`, `driving`, `cycling` (thử xe máy nếu có): tỷ lệ có kết quả, độ trễ p50/p95, có đường vẽ + thời gian + khoảng cách trong **một** lần gọi (AC-F32.4). Không dùng `driving-traffic`.
- **SP-B2 — Mapbox Matrix.** 5 thành phố (trong 6 điểm đến) × profile `driving`: có kết quả không, giới hạn số điểm mỗi request.
- **SP-B3 — Điều khoản Mapbox.** Directions/Matrix: được lưu kết quả bao lâu (quyết thời hạn `route_cache`). Geocoding/Search: lưu toạ độ được không (temporary vs permanent). Quota gói miễn phí có đủ cho dev/staging không.
- **SP-D1 — Dựng Valhalla.** Ảnh Docker Valhalla (ghi tên ảnh + tag ghim), bản trích OSM Việt Nam từ Geofabrik (ghi ngày bản trích). Ghi: thời gian build tile, dung lượng tile, RAM khi chạy, lệnh dựng lại được từ đầu.
- **SP-D2 — Valhalla `route`.** Cùng 10 cặp của SP-B1 × `motor_scooter`, `pedestrian`, `auto`: tỷ lệ có kết quả, độ trễ p50/p95, thời gian và khoảng cách, đường vẽ (polyline6 của Valhalla — ghi cách đổi sang `polyline5` của contract `route-api.md` §3.1).
- **SP-D3 — Valhalla `sources_to_targets`.** 5 thành phố × `auto`: có kết quả không, độ trễ.
- **SP-D4 — Giấy phép.** ODbL: yêu cầu ghi công "© OpenStreetMap contributors"; kết quả tuyến lưu được vào `route_cache` không giới hạn thời gian (dữ liệu dẫn xuất từ OSM). Trích điều khoản ODbL + URL + ngày đọc.
- **SP-E1 — Vietmap: key + điều khoản.** Gửi Vietmap (Zalo OA hoặc `maps.info@vietmap.vn`) bộ câu hỏi: cấp lại key; thời hạn 60.000 giao dịch Trial; **được lưu kết quả Route/Matrix và toạ độ Search/Place bao lâu**; ghi công/logo; giới hạn key trên Android; `foot` ở Route v4. Ghi ngày gửi, ngày trả lời, trích nguyên văn câu trả lời. Chưa trả lời ⇒ "chưa rõ" ⇒ coi như **không cho lưu** (§6).
- **SP-E2 — Vietmap Route.** Khi có key: cùng 10 cặp × `motorcycle`, `car` (Route v4), `foot` (Route `api-version=1.1`): tỷ lệ có kết quả, độ trễ p50/p95, số giao dịch đã tốn.
- **SP-E3 — Vietmap Matrix.** 5 thành phố × `motorcycle`, `car` (Matrix v4, `annotation=duration`): có kết quả không, số giao dịch (`n × m`).
- **SP-F — So sánh nhà cung cấp tuyến.** Bảng Mapbox · Valhalla · Vietmap theo: có xe máy · có đi bộ · tỷ lệ có kết quả theo profile · độ trễ p95 · thời gian xe máy có hợp lý không (đối chiếu kinh nghiệm thực tế hoặc tra tay, ghi cách đối chiếu) · được lưu kết quả bao lâu · hạn mức · công vận hành. Bên nào **có xe máy thật và cho lưu kết quả** thì đứng đầu.
- **SP-C — Đề xuất.** Từ SP-A, SP-B, SP-F: viết đề xuất sửa ADR-E04 (chốt nguồn đánh giá, hoặc "đánh giá để `NULL` tới khi có nguồn hợp lệ") và ADR-E05 (nhà cung cấp `RouteProvider` chính + dự phòng; thời hạn `route_cache`, hoặc "chỉ lưu đệm trong một job"; ánh xạ xe máy).

## 4. Giao diện & Trạng thái
n/a — spike.

## 5. Giao diện tích hợp & Dữ liệu
- Khoá API dùng thử để trong `.env` cá nhân, **không commit**, không dán vào báo cáo hay chat.
- Không gửi dữ liệu người dùng ra ngoài — chỉ tên/toạ độ địa điểm công khai.
- Dữ liệu thô lấy về (JSON Overpass, phản hồi Mapbox, Vietmap) để ở `afp-backend/spikes/SPIKE-013/` **chỉ khi điều khoản cho lưu**; nguồn không cho lưu thì chỉ ghi số đếm vào báo cáo. Phản hồi Valhalla lưu được (dẫn xuất OSM, ghi công ODbL).
- Bộ 10 cặp địa điểm dùng chung cho SP-B1, SP-D2, SP-E2 ở `afp-backend/spikes/SPIKE-013/pairs-ha-noi.csv` (tên, lat, lng — toạ độ lấy từ OSM).
- Khoá Vietmap đặt trong biến môi trường `VIETMAP_KEY` (cùng `.env` cá nhân), gọi từ máy dev; không đặt vào URL lưu trong báo cáo.
- Valhalla chạy cục bộ (`localhost`); không mở cổng ra Internet. File `.osm.pbf` và tile build ra **không commit** (dung lượng lớn) — chỉ commit lệnh dựng.

## 5b. Data model & Migration
n/a — không tạo bảng; kết quả dùng để chốt `data-model.md` §4.1, §4.5.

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
- [ ] WHEN dựng Valhalla THE báo cáo SHALL có lệnh dựng lại được từ đầu, tag ảnh Docker ghim, ngày bản trích OSM, thời gian build, dung lượng tile và RAM khi chạy.
- [ ] WHEN đo Valhalla và Vietmap THE báo cáo SHALL có tỷ lệ có kết quả và độ trễ p50/p95 theo từng profile trên **cùng** 10 cặp của SP-B1.
- [ ] WHEN Vietmap chưa cấp key hoặc chưa trả lời điều khoản lúc kết thúc spike THE báo cáo SHALL ghi rõ "chưa đo"/"chưa rõ" kèm ngày đã gửi, và SP-F SHALL coi Vietmap là không cho lưu.
- [ ] WHEN so sánh nhà cung cấp tuyến THE báo cáo SHALL có bảng SP-F đủ 3 nhà cung cấp × 8 tiêu chí.
- [ ] WHEN kết luận THE báo cáo SHALL đề xuất cụ thể một dòng sửa cho ADR-E04 (nguồn đánh giá) và ADR-E05 (nhà cung cấp `RouteProvider` chính + dự phòng, thời hạn `route_cache`, ánh xạ xe máy).
- [ ] WHEN commit THE repo SHALL không chứa khoá API hay dữ liệu từ nguồn không cho lưu.

## 10. Kiểm tra (thay Test Cases cho spike)
- [ ] Báo cáo có đủ mục SP-A1, SP-A2, SP-A3, SP-B1, SP-B2, SP-B3, SP-D1–D4, SP-E1–E3, SP-F, SP-C.
- [ ] Người duyệt (Bình) chạy lại truy vấn Overpass trong báo cáo, ra cùng số địa điểm ±10%.
- [ ] Người duyệt dựng lại Valhalla theo lệnh trong báo cáo và gọi lại 1 cặp `motor_scooter`, ra cùng thời gian ±5%.
- [ ] `git status` không có `.osm.pbf` hay thư mục tile Valhalla.
- [ ] `git grep` không thấy khoá API trong commit.

## 11. Giả định & Câu hỏi mở
- **Đã xác minh trước spike (đọc 16/11/2026, người làm spike chép lại trích dẫn vào báo cáo):**
  - Google Maps Platform Service Specific Terms (bản sửa 28/10/2026, https://cloud.google.com/maps-platform/terms/maps-service-terms): Places API §14.2 và Routes API §19.2 cấm dùng nội dung "in conjunction with a non-Google map"; §14.3, §19.3 chỉ cho lưu đệm lat/lng ≤ 30 ngày; mục A.3 cho lưu `place_id` lâu dài. Places UI Kit §15.1 là ngoại lệ được dùng với bản đồ không phải Google. ⇒ Google Places/Routes **không dùng chung với bản đồ Mapbox**, không lưu được đánh giá/giờ/thời gian chặng vào kho.
  - Places policies (https://developers.google.com/maps/documentation/places/web-service/policies): không lưu hàng loạt thông tin địa điểm; yêu cầu ghi công Google Maps.
  - Mapbox docs: Directions có 4 profile `driving-traffic`, `driving`, `walking`, `cycling` — **không có xe máy**; ≤ 25 toạ độ/request. Matrix ≤ 25 toạ độ, 60 request/phút. Geocoding mặc định (temporary) **không được lưu**; `permanent=true` lưu được, cần thẻ thanh toán trong tài khoản. Search Box: dữ liệu chỉ dùng tạm thời, vùng hỗ trợ không gồm Việt Nam (theo trang tài liệu) ⇒ không làm nguồn địa điểm.
  - **Chưa xác minh:** điều khoản lưu đệm kết quả Mapbox Directions/Matrix — nằm trong Mapbox Product Terms (PDF, liên kết từ https://www.mapbox.com/legal/product-terms), chưa trích được văn bản; SP-B3 đọc file này.
  - **Vietmap (đọc tài liệu tích hợp 17/11/2026):** Route v4 `vehicle` = `car`, `motorcycle`, `truck`, `container` (không có `foot`); Route `api-version=1.1` và Matrix/TSP có `car`, `bike`, `foot`, `motorcycle`. `time` tính mili giây, đường vẽ polyline5. Tính phí: Route `⌊số điểm/5⌋ + 1` giao dịch, Matrix `n × m`. Trial: 60.000 giao dịch, giới hạn theo ngày, không tự tạo consumer/chỉnh hạn mức. SDK Android khai `ACCESS_FINE_LOCATION`/`ACCESS_COARSE_LOCATION` (ADR-E05 GĐ1 không xin quyền vị trí ⇒ gỡ khỏi merged manifest). **Không có điều khoản API công khai** — trang "Điều khoản dịch vụ" trỏ về chính sách quyền riêng tư ⇒ SP-E1.
  - **Valhalla:** có kiểu `motor_scooter`, `pedestrian`, `auto`, API `route` và `sources_to_targets` (theo tài liệu Valhalla — người làm spike xác nhận lại với tag ảnh đã ghim).
- Ứng viên đánh giá ngoài 3 nguồn trên (vd Goong, Here) — thêm nếu người làm spike thấy đáng thử, ghi lý do.
- Nếu không nguồn nào cho **lưu** đánh giá: hai đường đã có trong ADR-E04 — (1) gọi lúc tạo lịch trình, chỉ lưu mã địa điểm (lệch SOW §9.1, cần Sang duyệt); (2) `rating = NULL`, xếp phổ biến theo thứ tự đội dự án sắp. Spike nêu đề xuất, Sang chốt.
- Kết quả spike mở khoá: ADR-E04 `Accepted` → Q-DB-04 (`data-model.md`) → task tạo bảng `place*` + lệnh nạp + dữ liệu Hà Nội; ADR-E05 thời hạn `route_cache` → adapter Mapbox ở TASK-011 hoặc task `routing` riêng.

## 12. Files to Create/Modify
- `afp-backend/spikes/SPIKE-013-place-map.md` — tạo mới (repo `travel-spec`)
- `afp-backend/spikes/SPIKE-013/overpass-ha-noi.ql` — tạo mới (truy vấn Overpass)
- `afp-backend/spikes/SPIKE-013/pairs-ha-noi.csv` — tạo mới (10 cặp địa điểm dùng chung)
- `afp-backend/spikes/SPIKE-013/valhalla/README.md` — tạo mới (lệnh dựng Valhalla, tag ảnh, ngày bản trích OSM)
