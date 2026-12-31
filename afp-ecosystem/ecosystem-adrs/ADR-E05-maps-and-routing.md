# ADR-E05: Bản đồ và tuyến đường

**Status**: Accepted (Sang duyệt 26/10/2026) · sửa 08/12/2026 theo SPIKE-014 (Sang duyệt, PR #48) · sửa 09/12/2026: Vietmap cho tuyến xe · sửa 09/12/2026 (lần 2): chặng liên tỉnh và thứ tự điểm đến theo phương tiện, chờ Sang duyệt (PR này) · **Scope**: afp-app (`map`, seam bản đồ trong `core`) · afp-backend (`routing`, `integrations`) · `itinerary-api.md` (đường vẽ tuyến, chặng) · Data safety · sửa 26/12/2026 (lần 3): App hiển thị bản đồ bằng Vietmap thay Mapbox, chờ Sang duyệt ở PR này · sửa 31/12/2026 (lần 4): App được tải bản đồ quanh vị trí người dùng, Sang duyệt 31/12/2026
**Người quyết**: Nhi (P3) · **Đối trọng**: Bình (P2) + agent `Mobile App Builder` · **Chặn**: F-GD1-20, 31, 32, 33 · INT-03 · OQ-01 (phần bản đồ)

> Soạn 24/10/2026 · sửa 26/10/2026: đổi từ Google Maps/Routes sang **Mapbox** theo `AI_Travel_Planner_TechStack_v1.1.docx` (Sang chốt, DECISIONS 26/10). Sửa tại chỗ vì ADR còn `Proposed`. Chủ dự án Sang duyệt thành `Accepted`. Liên quan: ADR-E01 (app), E02 (cache Postgres), E03 (bộ xếp giờ dùng thời gian chặng), E04 (toạ độ, bảng liên tỉnh), E10 (token theo môi trường).

> Sửa 08/12/2026 (Bình đề xuất theo SPIKE-014, Sang duyệt ở PR này): tuyến và chặng chuyển sang **Valhalla tự dựng** trên dữ liệu OSM; Mapbox chỉ còn hiển thị bản đồ trên App. ADR đã `Accepted` nên giữ nguyên văn cũ, phần thay thế ở mục "Sửa 08/12/2026".

> Sửa 09/12/2026 (Bình chốt theo đề nghị của nhóm trưởng, Sang duyệt ở PR này): tuyến **xe máy, taxi/xe công nghệ, ô tô** gọi **Vietmap Route v4**; chặng đi bộ dùng Valhalla khi có, không có thì ước lượng. Phần thay thế ở mục "Sửa 09/12/2026".

> Sửa 09/12/2026 lần 2 (Bình chốt, Sang duyệt ở PR này): thời gian liên tỉnh lấy theo **phương tiện liên tỉnh người dùng chọn**, một nguồn cho cả gợi ý thứ tự điểm đến và chặng trong lịch trình; thay S6. Phần thay thế ở mục "Sửa 09/12/2026 lần 2".

> Sửa 26/12/2026 lần 3 (Sang chốt tại chỗ "dùng vietmap" sau bản thử 26/12, Sang duyệt ở PR này): phần **App hiển thị** chuyển từ Mapbox sang **Vietmap Tilemap**; tuyến và chặng ở Backend giữ nguyên. Phần thay thế ở mục "Sửa 26/12/2026".

> Sửa 31/12/2026 lần 4 (Sang chốt hướng tại chỗ "duyệt mockup, soạn sửa ADR-E05 và viết phiếu đi"; Sang duyệt S26 đến S29 cùng ngày): App được tải **ô bản đồ quanh vị trí người dùng** ở RD-02 và RD-50. Bổ sung S21, S23, S25; nhà cung cấp và phần Backend giữ nguyên. Ở mục "Sửa 31/12/2026 lần 4".

## Context

- Bản đồ hiển thị địa điểm theo đúng thứ tự lịch trình; địa điểm thiếu toạ độ liệt kê riêng (AC-F31.1, 31.2); dịch vụ bản đồ lỗi thì vẫn xem lịch trình dạng danh sách (AC-F31.3).
- Tuyến giữa hai địa điểm liên tiếp; không lấy được thì báo không có dữ liệu, **không vẽ đường thẳng hay tuyến giả** (AC-F32.2, FR-ATP-41); đoạn thiếu không làm mất đoạn khác (AC-F32.3).
- **Đường vẽ tuyến và thời gian, khoảng cách chặng lấy từ cùng một lần gọi INT-03 ở Backend; App không giữ token bí mật của dịch vụ tuyến đường** (AC-F32.4, DECISIONS v1.3).
- Mỗi chặng đúng một phương tiện theo BRULE-ATP-32 (liên tỉnh: máy bay, tàu hoả, xe khách, ô tô cá nhân; nội thành: đi bộ, xe máy, taxi/xe công nghệ, ô tô cá nhân) (AC-F20.1); thiếu thời gian/khoảng cách/chi phí ⇒ "chưa xác định", phương án vẫn hợp lệ (BRULE-ATP-33, AC-F20.2); có nhãn nguồn hoặc ước tính (NFR-ATP-05, AC-F20.4).
- Thứ tự điểm đến (F-GD1-33, Should) cần so sánh thời gian; thiếu dữ liệu liên tỉnh còn mở (OQ-12).
- Dịch vụ ngoài chỉ gọi từ Backend, trừ bản đồ hiển thị phía App (`ECOSYSTEM-PRD.md` §1). SOW §9.1: bản đồ là phụ thuộc Cao ở cả 3 giai đoạn, **đề xuất có nhà cung cấp dự phòng**; SOW §9 lưu ý 3: không khoá cứng.
- GĐ1 không dùng vị trí thiết bị (vị trí là GĐ3, NFR-ATP-02) — không được để thư viện bản đồ kéo quyền vị trí vào manifest.
- Data safety khai dữ liệu gửi cho nhà cung cấp bản đồ (OQ-17 đóng, AC-F37.5).
- Doc v1.1 (mục 6.5): Mapbox không phủ máy bay/tàu/xe khách; giờ mở cửa và giá cần nguồn riêng; cần kiểm tra giá, quota, giới hạn Matrix và điều khoản lưu đệm trước khi triển khai thật.

## Options

| Tiêu chí | A. Google Maps SDK for Android (plugin `google_maps_flutter`) + Routes API gọi từ Backend | B. Mapbox Maps SDK (plugin `mapbox_maps_flutter`) + Directions/Matrix/Geocoding gọi từ Backend | C. Bản đồ OSM (MapLibre) + máy chủ định tuyến tự dựng (OSRM/Valhalla) |
|---|---|---|---|
| Đáp ứng FL/NFR | Đủ cho nội thành (đi bộ, ô tô; xe máy cần kiểm vùng hỗ trợ); một lần gọi trả đường vẽ + thời gian + khoảng cách (AC-F32.4) | Đủ; Directions trả hình học tuyến + thời gian + khoảng cách trong một lần gọi; có Matrix cho thứ tự thành phố; độ phủ định tuyến Việt Nam cần đo | Đủ về chức năng; chất lượng dữ liệu đường Việt Nam phụ thuộc OSM |
| Kịp lịch GĐ1 | Kịp | Kịp — doc v1.1 đã chốt; cần xác nhận plugin Flutter chính thức đáp ứng đủ (marker đánh số, polyline) | Không kịp: phải dựng, nạp dữ liệu, vận hành máy chủ định tuyến |
| Team đã quen | Phổ biến nhất trên Android | Ít hơn | Ít |
| Rủi ro khoá nhà cung cấp | Trung bình — điều khoản buộc hiển thị kết quả Routes trên bản đồ Google; giảm bằng adapter | Trung bình — giảm bằng adapter `RouteProvider` | Thấp |
| Quyền riêng tư / Data safety | Backend gửi toạ độ địa điểm (không phải vị trí người dùng); SDK trên app thu dữ liệu chẩn đoán theo công bố của Google | Tương tự, theo công bố của Mapbox | Không gửi ra ngoài |
| Cách thử nhanh (spike ≤4h) | `google_maps_flutter` vẽ 5 marker + 1 polyline từ backend; gọi Routes 10 cặp ở Đà Nẵng | `mapbox_maps_flutter` vẽ 5 marker + 1 polyline từ backend; gọi Directions 10 cặp ở Đà Nẵng với các profile | — |

## Decision

Chọn **B — Mapbox** (Sang chốt 26/10/2026, theo doc v1.1), với ranh giới sau:

1. **App — hiển thị:** *(thay bởi "Sửa 26/12/2026" S19, S21)* plugin `mapbox_maps_flutter` (Mapbox Maps SDK) đặt sau một seam duy nhất trong `core` (rule 03 app luật 4). Marker đánh số theo thứ tự lịch trình; polyline giải mã từ đường vẽ do Backend trả (encoded polyline); đoạn không có tuyến hiện nhãn "không có dữ liệu tuyến", không nối thẳng. Tab danh sách luôn có, là đường lui khi bản đồ lỗi (AC-F31.3). **Không** bật lớp vị trí người dùng, **không** xin quyền vị trí.
2. **Token trên app:** *(thay bởi "Sửa 26/12/2026" S20)* chỉ token công khai (public token), giới hạn theo ứng dụng/URL khi nhà cung cấp hỗ trợ; **không** có token bí mật trong app. Nếu plugin cần token bí mật để tải SDK lúc build thì token đó nằm ở CI, không đóng vào gói. *(Cách giới hạn token và yêu cầu tải SDK: kiểm tra tài liệu Mapbox hiện hành ở spike. Khác Google, Mapbox không dùng SHA-1 chứng chỉ để giới hạn khoá — ADR-E10 bỏ bước đăng ký SHA-1 cho bản đồ.)*
3. **Backend — tuyến và chặng (`routing`):** *(thay bởi "Sửa 08/12/2026" S1–S3, S5, S6)*
   - Gọi Mapbox Directions **một lần cho mỗi chặng** với profile của chặng; lưu cùng lúc đường vẽ, thời gian, khoảng cách ⇒ một nguồn cho F-GD1-20 và F-GD1-32 (AC-F32.4).
   - Ánh xạ phương tiện: đi bộ → `walking`; taxi/xe công nghệ, ô tô cá nhân → `driving`; xe máy: Mapbox không có profile xe máy (theo hiểu biết, cần kiểm tra tài liệu hiện hành) ⇒ "chưa xác định" cho chặng xe máy, không đổi sang ô tô âm thầm (xem OQ mới). Chặng liên tỉnh máy bay, tàu hoả, xe khách: không gọi Mapbox; lấy bảng `intercity_leg` (ADR-E04), thiếu ⇒ "chưa xác định". Ô tô cá nhân liên tỉnh → `driving`.
   - Không dùng giao thông thời gian thực (không dùng `driving-traffic`) để kết quả ổn định, lưu đệm được và tất định cho eval.
   - Chi phí chặng: Mapbox không cung cấp giá taxi/xe công nghệ ⇒ "chưa xác định" trừ khi có bảng giá có nguồn (ADR-E04).
   - *(thay bởi "Sửa 09/12/2026 lần 2" S15–S18)* Thứ tự điểm đến (F-GD1-33): dùng Matrix API lấy ma trận thời gian giữa các thành phố rồi vét cạn hoán vị khi ≤5 điểm đến; Matrix có giới hạn số điểm mỗi request (kiểm tra ở spike); thiếu dữ liệu ⇒ theo OQ-12.
   - Geocoding/Search: xác minh địa điểm và bổ sung toạ độ; **không** coi mọi địa điểm do AI đề xuất là có thật (doc v1.1 mục 6.5, ADR-E04).
   - Gọi REST Mapbox bằng HTTP client của Spring; không thêm thư viện (ADR-E02 Decision 8).
4. **Lưu đệm:** *(thay bởi "Sửa 08/12/2026" S4)* bảng `route_cache` trong Postgres theo (địa điểm đi, địa điểm đến, profile); thời hạn đặt **trong giới hạn điều khoản Mapbox về lưu kết quả** — spike đọc điều khoản và ghi thời hạn vào rule 02 backend; không đọc được điều khoản rõ ⇒ chỉ lưu đệm trong phạm vi một job và không bật `route_cache` (doc v1.1 mục 5.7, 17-12).
5. **Adapter và dự phòng:** *(nguồn thật đổi sang Valhalla — "Sửa 08/12/2026" S1, S7)* interface `RouteProvider` (thật + mock — ADR-E07). GĐ1 **chưa** tích hợp nhà cung cấp dự phòng thật; adapter giữ chỗ để thêm Google Routes hoặc máy chủ OSM ở GĐ2 (FL-37 dùng định tuyến nhiều hơn). Khi Mapbox lỗi: chặng "chưa xác định", đoạn bản đồ "không có dữ liệu tuyến" — đúng AC-F20.2, F32.2.
6. **Ghi công:** *(thay bởi "Sửa 26/12/2026" S24)* hiển thị logo/ghi công Mapbox và OpenStreetMap theo yêu cầu SDK. *(bổ sung ở "Sửa 08/12/2026" S8)*

Spike ≤4h (nhóm Nền hoặc Luồng AI, P3 + P2): `mapbox_maps_flutter` với polyline từ backend trên máy thật bản release (kiểm manifest không có quyền vị trí); Directions cho 10 cặp địa điểm Hà Nội hoặc Đà Nẵng × các profile, ghi độ trễ và tỷ lệ có kết quả; Matrix với số điểm thực tế; đọc điều khoản lưu đệm và giá/quota.

## Sửa 08/12/2026 — tuyến bằng Valhalla tự dựng (SPIKE-014)

Bình đề xuất, Sang duyệt ở PR này (hard rule #6). Thay phần tuyến của Decision mục 3, 4, 5; mục 1, 2 (App hiển thị bằng Mapbox, token công khai) giữ nguyên, mục 6 bổ sung ở S8. Số đo: `afp-backend/spikes/SPIKE-014-routing-motorbike.md`.

**Vì sao đổi.**
- Mapbox Directions không có profile xe máy (chỉ `driving-traffic`, `driving`, `walking`, `cycling`; https://docs.mapbox.com/api/navigation/directions/, đọc 08/12/2026), trong khi xe máy là phương tiện nội thành chính (BRULE-ATP-32). Giữ Mapbox thì mọi chặng xe máy là "chưa xác định".
- Mapbox Product Terms bản 20/10/2026 §2.10.1 cấm xuất, tải, cache hay lưu kết quả của Navigation API (Directions, Matrix) ⇒ không dùng được `route_cache`, mỗi lần mở lịch trình phải gọi lại.
- Valhalla dựng tile cả Việt Nam trong ≈18 phút; 30/30 tuyến Hà Nội (10 cặp × 3 profile) có kết quả, p95 ≤ 127 ms chạy cục bộ, cùng yêu cầu cho cùng kết quả. Lý do "không kịp" của phương án C trong bảng Options không còn đúng.

**S1. Nguồn tuyến.** `RouteProvider` thật gọi Valhalla tự dựng (`/route`, `/sources_to_targets`) bằng HTTP client của Spring, không thêm thư viện. Ghim ảnh theo digest (`ghcr.io/valhalla/valhalla-scripted@sha256:dc1af2bbb61dbc9b8fda66a10cd32eaa85cbf473d19506ff73c542053c479fbc`, Valhalla 3.9.3) và bản trích Geofabrik `vietnam-latest.osm.pbf` có ghi mốc dữ liệu. Bản mock giữ nguyên (ADR-E07). Backend không còn gọi Mapbox Directions, Matrix, Geocoding; địa điểm và toạ độ theo ADR-E04 (OSM nạp từ tệp).

**S2. Ánh xạ phương tiện.** Xe máy → `motor_scooter`; đi bộ → `pedestrian`; taxi/xe công nghệ, ô tô cá nhân → `auto`. Liên tỉnh máy bay, tàu hoả, xe khách vẫn theo bảng `intercity_leg` (ADR-E04), thiếu ⇒ "chưa xác định". Không có giao thông thời gian thực; thời gian là ước tính theo profile (`isEstimate = true`). Chi phí taxi vẫn "chưa xác định" trừ khi có bảng giá có nguồn.

**S3. Hệ số hiệu chỉnh thời gian.** Valhalla dùng tốc độ mặc định theo loại đường nên nhanh hơn thực tế ở nội thành: cùng 10 cặp Hà Nội, khoảng cách khớp Mapbox `driving` (trung vị 1,00×) nhưng thời gian Mapbox dài hơn **1,50×** (1,26–1,87). Adapter nhân thời gian chặng `auto`, `motor_scooter` trong cùng một điểm đến với một hệ số đặt trong cấu hình, mặc định **1,5**. Đi bộ không nhân (Mapbox `walking` / Valhalla `pedestrian` = 1,03×). Khoảng cách không nhân. Chặng liên tỉnh `auto` chưa đo, chưa nhân.
⏳ quyết-định-tạm: chốt con số sau khi đo thêm (nhiều giờ trong ngày, nhiều thành phố). Đường khác: chỉnh tham số tốc độ của profile Valhalla thay cho hệ số — chính xác hơn theo loại đường nhưng phải dựng lại cấu hình và khó giải thích hơn.

**S4. Lưu đệm.** `route_cache` theo (địa điểm đi, địa điểm đến, profile), **không giới hạn thời gian**: kết quả là Produced Work theo ODbL 1.0, giấy phép không đặt hạn lưu. Mỗi dòng kèm phiên bản Valhalla và mốc bản trích OSM; đổi một trong hai ⇒ bỏ cache cũ. Cache giữ thời gian thô từ Valhalla, hệ số S3 áp khi đọc, để đổi hệ số không phải xoá cache. (Cách đọc giấy phép ở SPIKE-014 SP-D4, không phải ý kiến pháp lý.)

**S5. Đường vẽ.** Valhalla trả polyline độ chính xác 1e-6; adapter đổi sang `polyline5` của `route-api.md` §3.1. Contract không đổi.

**S6. Thứ tự điểm đến (F-GD1-33).** *(thay bởi "Sửa 09/12/2026 lần 2" S15–S18: giờ ô tô không phản ánh chặng thường đi máy bay hay tàu)* Ma trận thời gian bằng `sources_to_targets` profile `auto` (6×6: p50 658 ms, 36/36 ô). Cấu hình `service_limits.auto.max_matrix_distance` nâng lên 2.000 km (mặc định 400 km không đủ cho liên tỉnh).

**S7. Vận hành và lỗi.** Dựng tile cần RAM ≈3,3 GB, ổ ≈1,1 GB tile; chạy ≈0,2–0,7 GB RAM. Staging: dựng sẵn tile rồi chép lên, hoặc dựng trên máy có ≥4 GB RAM (phiếu hạ tầng riêng). Cập nhật OSM = dựng lại tile + bỏ cache (S4). Valhalla lỗi hoặc không có tuyến ⇒ chặng "chưa xác định", đoạn bản đồ "không có dữ liệu tuyến" như mục 5 cũ; GĐ1 vẫn chưa có nhà cung cấp dự phòng thật.

**S8. Ghi công.** App giữ ghi công Mapbox + OpenStreetMap của SDK bản đồ. Thời gian, khoảng cách, đường vẽ dẫn xuất từ OSM ⇒ kèm thông báo ODbL §4.3 ("© OpenStreetMap contributors") nơi App hiển thị chặng, tuyến (soát ở task App).

## Sửa 09/12/2026 — Vietmap cho tuyến xe (TASK-031)

Bình chốt 09/12/2026, Sang duyệt ở PR này (hard rule #6). Thay S1, S2 cho chặng xe; S3–S5, S8 giữ, kèm chú thích dưới đây. Mục 1, 2 (App hiển thị bằng Mapbox) **chưa đổi**.

**Vì sao đổi.**
- Nhóm trưởng đề nghị dùng Vietmap. Route v4 có profile `motorcycle` riêng: cặp Hồ Gươm → Lăng Bác (09/12/2026) xe máy 2.864 m / 6,2 phút, ô tô 3.128 m / 6,4 phút — tuyến xe máy khác tuyến ô tô; Valhalla `motor_scooter` ở SPIKE-014 trùng `auto` 6/10 cặp. Mới đo một cặp, chưa so có hệ thống với Valhalla.
- Không phải dựng, vận hành máy chủ Valhalla trên staging (RAM ≥ 4 GB lúc dựng tile, S7) — đồ án không phục vụ người dùng thật, chi phí ưu tiên.
- Tài khoản Trial không gắn phương thức thanh toán ⇒ không phát sinh phí; hết hạn mức thì dịch vụ tạm dừng (https://maps.vietmap.vn/docs/map-api/console/usage-limitation/, đọc 09/12/2026).

**S9. Nguồn tuyến xe.** `GET https://maps.vietmap.vn/api/route/v4?point=lat,lng&point=lat,lng&vehicle=…&points_encoded=true` từ backend bằng HTTP client của Spring, không thêm thư viện. Xe máy → `motorcycle`; taxi/xe công nghệ, ô tô cá nhân → `car`. Đọc `paths[0].distance` (m), `paths[0].time` (ms), `paths[0].points` (đã là `polyline5`, S5 không phải đổi). `code = ZERO_RESULTS` ⇒ không có tuyến; mã khác `OK` (`OVER_DAILY_LIMIT`, `INVALID_REQUEST`, `ERROR_UNKNOWN`, …), HTTP 4xx/5xx, quá thời gian ⇒ dịch vụ lỗi. Khoá `default` (gọi API) chỉ ở backend, qua biến bí mật; không log URL có khoá.

**S10. Chặng đi bộ.** Route v4 không có đi bộ (`vehicle` ∈ `car`, `motorcycle`, `truck`, `container`). Có `VALHALLA_URL` ⇒ Valhalla `pedestrian` như S1. Không có (staging) ⇒ **ước lượng**: đường chim bay × 1,3, 5 km/h; có thời gian, khoảng cách, `isEstimate = true`, nguồn "Ước lượng theo đường chim bay", **không có đường vẽ** (`routeStatus = unavailable`, không vẽ đường thẳng — AC-F32.2); không lưu `route_cache`. Bình chốt 09/12/2026: chặng đi bộ < 1.000 m nên sai số nhỏ, ghi rõ là ước lượng.

**S11. Hạn mức.** Trial: Route 500 request/ngày, 200/phút. Backend tự ngừng gọi Vietmap khi đã gọi **450** lần trong ngày (theo giờ Việt Nam, cấu hình được), coi như dịch vụ lỗi. Bộ đếm trong bộ nhớ, khởi động lại thì đếm lại — chấp nhận cho đồ án; vượt thật thì Vietmap trả `OVER_DAILY_LIMIT`, vẫn không mất phí. Dịch vụ lỗi ⇒ như S7: chặng "chưa xác định", lần lỗi đầu trong job thì không gọi tiếp.

**S12. Lưu đệm.** `route_cache` giữ kết quả Vietmap không hạn, `data_version` riêng (mặc định `vietmap-route-v4`). Vietmap chưa công bố điều khoản lưu kết quả; chấp nhận vì đồ án không phục vụ người dùng thật (Bình 09/12/2026). Hệ số S3 giữ 1,5 cho xe (Vietmap cũng nhanh hơn thực tế: 2,9 km / 6,2 phút ≈ 28 km/h ở phố cổ) — ⏳ như S3.

**S13. Chế độ.** `INTEGRATION_ROUTES`: `mock` (local, CI, test) · `real` (Valhalla mọi profile, như 08/12) · `vietmap` (S9–S12). Test và CI không gọi Vietmap.

**S14. Data safety.** Backend gửi **toạ độ địa điểm** (không phải vị trí người dùng) tới Vietmap. Nguồn chặng ghi "Vietmap".

## Sửa 09/12/2026 lần 2 — chặng liên tỉnh và thứ tự điểm đến theo phương tiện (FR-BE-43)

Bình chốt, Sang duyệt ở PR này. Thay S6; bổ sung Decision mục 3 cho chặng `intercity`. Các mục S1–S5, S7–S14 giữ nguyên.

**Vì sao đổi.** S6 so các thứ tự bằng giờ ô tô (Valhalla `auto`). Hà Nội → TP.HCM bằng ô tô khoảng 30 giờ, trong khi người đi thường bay; thứ tự "tốt nhất" theo ô tô có thể khác thứ tự tốt nhất theo máy bay hay tàu. Bảng `intercity_leg` của ADR-E04 đã định nghĩa từ đầu nhưng chưa dựng, nên mọi chặng liên tỉnh trong lịch trình đang "chưa xác định".

**S15. Một nguồn thời gian liên tỉnh.** Gợi ý thứ tự (FR-BE-43) và chặng `intercity` trong lịch trình (FR-BE-29) cùng đọc bảng `intercity_leg` (ADR-E04 mục 3), khoá **(điểm đến đi, điểm đến tới, phương tiện)**, có chiều.
- `plane`, `train`, `coach`: nhập tay từ lịch công khai của hãng bay, đường sắt, nhà xe, có URL nguồn, nhãn ước tính (NFR-ATP-05).
- Điểm đến không có sân bay (Hội An, Vũng Tàu): được ghi dòng `plane` gộp chặng bay tới sân bay gần nhất và đoạn đường bộ, ghi chú rõ tuyến gộp trong cột nguồn. Hai điểm đến dùng chung sân bay (Đà Nẵng ↔ Hội An, TP.HCM ↔ Vũng Tàu): dòng `plane` lấy số phút đoạn đường bộ, ghi chú "không bay, đi đường bộ" — để chuyến chọn máy bay vẫn có gợi ý (Bình chốt 09/12/2026).
- `private_car`: lệnh nạp bảng gọi Vietmap (`car`, S9) giữa điểm đại diện của hai điểm đến **một lần lúc nạp**, lưu vào bảng với nguồn "Vietmap". Lúc người dùng gọi API, Backend không gọi Vietmap cho chặng liên tỉnh (không tốn hạn mức S11). Matrix v4 hay Route v4 từng cặp do TASK chọn: chưa kiểm Matrix v4 có tham số phương tiện và có trong gói Trial không (https://maps.vietmap.vn/docs/map-api/matrix-version/matrix-v4/, đọc 09/12/2026).

**S16. Phương tiện liên tỉnh chọn riêng.** Người dùng chọn phương tiện giữa các thành phố (`plane` · `train` · `coach` · `private_car`, BRULE-ATP-32) riêng với phương tiện đi trong thành phố; ví dụ bay giữa các thành phố và thuê xe máy khi đến nơi. Chuyến đi lưu ở `intercityTransport` (`trip-api.md` v0.2); gợi ý thứ tự nhận qua tham số cùng tên (`route-api.md` v0.2) vì dùng được trước khi lưu chuyến đi.

**S17. Thiếu dữ liệu.** Không có dòng cho (đi, tới, phương tiện đã chọn) ⇒ gợi ý thứ tự trả `insufficient_data`, chặng trong lịch trình ghi "chưa xác định" (BRULE-ATP-33). Backend **không** lấy giờ ô tô hay phương tiện khác để thay. Người dùng vẫn giữ thứ tự đã nhập. Đóng OQ-12.

**S18. Cách chọn thứ tự.** Tất định, không gọi AI. Vét cạn mọi hoán vị (≤ 120 với 5 điểm đến), không cố định điểm đầu. Tổng = cộng thời gian các cặp liên tiếp theo chiều đi, không tính chặng quay về. Thứ tự nhập thiếu bất kỳ cặp nào ⇒ `insufficient_data`; hoán vị có cặp thiếu bị bỏ qua. Chỉ đề xuất thứ tự khác khi tổng ngắn hơn hẳn thứ tự nhập; nhiều thứ tự cùng tổng nhỏ nhất ⇒ lấy thứ tự gặp trước khi liệt kê hoán vị theo thứ tự nhập.

## Sửa 26/12/2026 lần 3 — App hiển thị bằng Vietmap (thay Mapbox)

Sang chốt tại chỗ 26/12/2026 ("dùng vietmap") sau bản thử `spikes/vietmap` của travel-connect (số đo ở `docs/progress/journal/2026-12-26-thu-ban-do-vietmap.md`, nhánh `app/spike/vietmap`). Sang duyệt ở PR này (hard rule #6). Thay Decision mục 1, 2, 6; mục 3 đến 5 (Backend) và S1 đến S18 giữ nguyên. Đóng việc "App thử bản đồ Vietmap rồi quyết có đổi mục 1, 2" ở mục "Sửa 09/12/2026".

**Vì sao đổi.**
- Bản thử, app rỗng, Flutter 3.47.9, arm64 release: Vietmap thêm 10.660.143 byte, Mapbox (đo ở TASK-031 bước K1, trong app thật) thêm 22.701.520 byte. Hai con số khác điều kiện đo, chưa so cùng app.
- Một nhà cung cấp cho cả ô bản đồ và tuyến xe (S9): cùng tài khoản, cùng điều khoản.
- Không phải tắt telemetry bằng API nội bộ của SDK như phương án Mapbox (TASK-031 FR-T031-3). SDK Vietmap không có lớp telemetry theo tên, hàm bật tắt của plugin là hàm rỗng. Chưa bắt gói tin để xác nhận (S25).
- Hiện đúng ô bản đồ, ghim, tuyến, logo trên giả lập Android 16 với khoá `public tile` thật (12 ô trả 200). Chưa chạy trên máy thật.

**Cái giá, đã thấy ở bản thử.**
- Plugin không có callback lỗi tải. Khoá sai: `style.json` vẫn trả 200, ô bản đồ trả 401, SDK vẫn báo "nạp xong" và ghim, tuyến vẫn vẽ trên nền trống.
- SDK ghi URL kèm khoá ra logcat, cả bản release.
- Flutter cảnh báo plugin còn áp Kotlin Gradle Plugin; bản Flutter sau này có thể không build được nếu plugin chưa chuyển.
- Hai gói phụ thuộc là bản `pre` (`vietmap_gl_platform_interface` 1.1.0-pre.2, `vietmap_flutter_gl_web` 0.0.2-pre.2).

**S19. Nhà cung cấp hiển thị.** Plugin `vietmap_flutter_gl` 4.1.3 (BSD-3-Clause, nhà phát hành `maps.vietmap.vn`, phát hành 04/12/2026), SDK Android `com.github.vietmap-company:maps-sdk-android` 4.1.1 tải từ JitPack. Kiểu bản đồ `https://maps.vietmap.vn/maps/styles/tm/style.json`. Đặt sau một seam duy nhất trong `core` (rule 03 app luật 4); không còn `mapbox_maps_flutter`. Đổi phiên bản plugin phải kiểm lại quyền ở S21 và manifest gộp (ADR-E10).

**S20. Khoá.** App dùng khoá loại **`public tile`** của Vietmap, riêng cho từng môi trường (ADR-E10), qua `--dart-define`; secret CD tên `VIETMAP_TILE_KEY`. **Không** dùng khoá `default` của Backend trên app (tài liệu Vietmap: khoá `default` chỉ cho gọi máy chủ, không đưa lên máy khách). Khoá nằm trong URL của kiểu bản đồ và ô bản đồ, SDK ghi ra logcat ⇒ coi là công khai: chỉ cấp quyền tile, không dùng chung với khoá khác, đổi được ở Console mà không phải sửa Backend. Vietmap nêu hạn chế khoá bằng danh sách HTTP referer và giới hạn theo IP; chưa rõ có hạn chế được theo ứng dụng Android (OQ-VM2).

**S21. Quyền và vị trí.** SDK Android khai `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `ACCESS_WIFI_STATE` trong manifest. App gỡ cả ba bằng `tools:node="remove"`, không bật lớp vị trí (`myLocationEnabled = false`), không xin quyền vị trí; danh sách cho phép trong `scripts/ci/check-android.sh` không đổi. SDK khai OpenGL ES 2.0 bắt buộc (Mapbox là 3.0): Play lọc máy ít hơn. Thư viện native `libmapbox-gl.so` của SDK Vietmap căn trang 16 KB (đo ở bản thử, arm64 và x86_64). Quy tắc "không thêm quyền vào manifest gộp" của Decision mục 1 giữ nguyên.

**S22. Báo lỗi tải.** Vì SDK không báo lỗi (xem "Cái giá"), App phải tự phát hiện khoá sai, hết hạn mức và mất mạng, rồi hiện lỗi và cho thử lại (AC-F31.3, tab danh sách vẫn xem được). Cách phát hiện (kiểm một ô bản đồ cố định trước khi dựng, hay đặt giờ chờ nạp kiểu bản đồ, hay cả hai) do phiếu TASK của App chọn và đo; lưu ý mỗi lần kiểm tốn một yêu cầu của hạn mức ở S23. Bản thử dùng giờ chờ 12 giây, chưa đủ để phân biệt khoá sai với mạng chậm.

**S23. Hạn mức.** Tài liệu Vietmap (đọc 26/12/2026): tài khoản Trial giới hạn 500 yêu cầu mỗi ngày và 100 đến 200 mỗi phút **cho mỗi API**; hết hạn mức thì dịch vụ tạm dừng. Chưa đọc được hạn mức riêng của Tilemap. Một lần mở bản đồ ở bản thử tải khoảng 12 ô; nếu mỗi ô tính một yêu cầu thì 500 yêu cầu mỗi ngày chỉ đủ cho vài chục lần mở trên toàn hệ (suy luận, chưa đo), không đủ cho closed testing với từ 12 người thử (ADR-E08). Cần Sang xem bảng "Per-API Limits" trong Console trước khi thi công (OQ-VM1). Nếu Tilemap bị tính: nâng cấp tài khoản trả phí, hoặc quay lại Mapbox qua seam (chỉ sửa một chỗ, rule 03 luật 4).

**S24. Ghi công.** Kiểu `tm` không khai trường `attribution` ở nguồn dữ liệu; SDK hiện logo Vietmap. Chưa xác nhận Vietmap có yêu cầu thêm ghi công (dữ liệu nền, OpenStreetMap) hay không (OQ-VM3); S8 (ODbL cho thời gian, khoảng cách, đường vẽ dẫn xuất từ OSM) giữ nguyên. Logo Vietmap không được ẩn hay che, vùng bản đồ chừa chỗ cho logo và nút ghi công.

**S25. Data safety.** App gửi cho Vietmap yêu cầu ô bản đồ của vùng đang xem và địa chỉ IP của máy; không gửi tài khoản, `tripId`, tên nơi. Telemetry của SDK: chưa bắt gói tin, chưa xác nhận (OQ-VM4); chưa xác nhận thì ghi "chưa xác nhận", không khai theo suy đoán. Khai báo trên Play Console: phiếu phát hành.

**Việc phát sinh sau sửa 26/12/2026.**
- Viết lại TASK-031 (seam `lib/core/map/`, nhà cung cấp Vietmap, bỏ phần Mapbox, telemetry, `common-ndk27`, token Mapbox). Sửa TASK-033, 043, 086, 087 (nhắc Mapbox, `appMapBuilderProvider`) và các design page nhắc Mapbox.
- Rule 02 app, bảng "Dịch vụ phía app" dòng bản đồ; `docs/tech-stack-deps.md`; ADR-E10 (khoá bản đồ theo môi trường); `docs/rd-spec` nếu nhắc Mapbox.
- Thêm dòng DECISIONS 26/12/2026.

## Sửa 31/12/2026 lần 4 — Bản đồ quanh vị trí người dùng

Sang chốt tại chỗ 31/12/2026 sau khi xem mockup `spikes/design/rd-50-ban-do-vi-tri.html` của travel-connect (TASK-225). Trước đó Sang đã chốt 29/12/2026 "giữ nút vị trí" ở RD-02 (TASK-165 §11 Q1), ghi ở ADR-AP-04 nhưng chưa ghi vào ADR này. Bổ sung S21, S23, S25; S19, S20, S22, S24 và phần Backend (mục 3 đến 5, S1 đến S18) giữ nguyên.

**Vì sao đổi.** ADR này viết khi app chưa dùng vị trí máy: S14 và S25 chỉ tính tới toạ độ địa điểm và vùng người dùng tự kéo tới. Từ TASK-160 app có quyền vị trí. Người dùng không thấy chỗ mình đứng trên bản đồ thì không biết app đọc GPS đúng hay sai (BUG-059 của travel-connect).

**S26. Nơi được dùng và điều kiện.** App được đặt bản đồ vào vị trí người dùng ở hai chỗ: RD-02 khi bấm "Về vị trí của tôi" hoặc "Gần bạn" (TASK-165), RD-50 bước 2 (TASK-225). Thêm chỗ thứ ba thì sửa mục này. Điều kiện chung:
- Chỉ khi người dùng đã cho vị trí và chưa bấm "Ngừng dùng vị trí". Chưa cho thì không dựng bản đồ quanh vị trí.
- Chấm vị trí và vòng sai số do App tự vẽ. Lớp vị trí của SDK vẫn tắt (`myLocationEnabled = false`), nên SDK không tự đọc vị trí.
- Không gửi cho Vietmap toạ độ, sai số, tài khoản, `tripId`, tên nơi. Vietmap chỉ nhận yêu cầu ô bản đồ và địa chỉ IP như S25.

**S27. Quyền trong manifest (thay phần quyền của S21).** S21 yêu cầu gỡ cả ba quyền SDK kéo vào. Nay `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION` do chính App khai cho phần vị trí máy (ADR-AP-04, TASK-160, TASK-191), nên không gỡ. Vẫn gỡ `ACCESS_WIFI_STATE` và `ACCESS_BACKGROUND_LOCATION`. Bản đồ không phải lý do để thêm quyền.

**S28. Hạn mức (bổ sung S23).** Bản đồ ở RD-50 mở ra mỗi lần check-in, không đợi người dùng bấm xem, nên tốn hạn mức hơn các bản đồ khác. App chỉ dựng khi đã có toạ độ, tối đa một lần cho mỗi lần mở bước 2 (trừ khi người dùng bấm "Thử lại" hoặc vị trí mất rồi có lại), không tự thử lại khi lỗi. Khoá đã kiểm trong phiên thì SDK không báo khi hết hạn mức (S22), người dùng có thể thấy chấm trên nền trống. Hết hạn mức thì mọi bản đồ trong App cùng lỗi, vì vậy OQ-VM1 phải có câu trả lời trước khi bản có TASK-225 gửi nhóm thử.

**S29. Data safety (bổ sung S25).** Vietmap không nhận toạ độ nhưng suy ra được khu vực từ ô bản đồ. Google Play tính vùng dưới 3 km² là vị trí chính xác, và tính cả vị trí suy ra được ([Play Console Help](https://support.google.com/googleplay/android-developer/answer/10787469)).

| Màn | Vùng Vietmap thấy | Loại theo Play |
|---|---|---|
| RD-50, quyền chính xác | Khung khoảng 270 × 120 m, ô bản đồ rộng khoảng 600 m (tính theo mức phóng 16,5, vĩ độ 16) | Vị trí chính xác |
| RD-50, quyền gần đúng | Khung rộng khoảng 11 km khi sai số 2 km | Vị trí gần đúng |
| RD-02 | Theo mức phóng đang xem; phóng to thì dưới 3 km² | Vị trí gần đúng khi chỉ có quyền gần đúng; có quyền chính xác thì khai như RD-50, soát lại khi làm TASK-165 |

Khai trên Play Console trước khi bản có TASK-225 hoặc TASK-165 lên track production, cùng lúc soát xem Vietmap là bên xử lý thay hay bên được chia sẻ theo định nghĩa của Play. Chính sách quyền riêng tư nêu tên Vietmap và việc này.

SDK có bộ nhớ đệm ô bản đồ, nên ô quanh chỗ đứng có thể còn trên máy sau khi đóng màn hoặc bấm "Ngừng dùng vị trí". Chưa xác nhận SDK có ghi đĩa không; kiểm ở SP-70, có thì ghi vào chính sách quyền riêng tư.

**Phương án bỏ.**
- Thu nhỏ bản đồ tới khi khung rộng từ 3 km² (khoảng 2,6 km bề ngang) để chỉ phải khai vị trí gần đúng: chấm không còn cho biết đang ở đường nào, mất mục đích của bản đồ.
- Backend tải ảnh bản đồ rồi đưa cho App, để Vietmap không thấy IP của máy: thêm route và tốn hạn mức của khoá `default`. Vietmap vẫn thấy khu vực.
- Không có bản đồ, chỉ ghi bằng chữ "Đã lấy được vị trí": người dùng không kiểm được vị trí đúng hay sai.

**Việc phát sinh.** TASK-225; ADR-AP-04 (`architecture.md` §6) thêm RD-50; `RELEASE-GOOGLE-PLAY.md` dòng chia sẻ với bên thứ ba; design RD-50; SP-70; dòng DECISIONS 31/12/2026.

## Sửa 31/12/2026 lần 5 — Tên khu vực và nơi gần đó khi check-in

Bình đồng ý 31/12/2026, **chờ Sang duyệt ở PR này**. Bổ sung S14; S26 "không gửi cho Vietmap toạ độ" vẫn đúng với App, phần này chỉ nói về Backend.

**Vì sao đổi.** Ngoài vùng có dữ liệu (thử ở Dĩ An, 31/12/2026) màn chọn nơi trống. Người dùng muốn app tự ghi khu vực đang đứng. Dữ liệu địa điểm của dự án không trả lời được câu đó.

**S30. Nguồn.** Backend gọi `GET https://maps.vietmap.vn/api/reverse/v4?lat=…&lng=…&display_type=1` bằng khoá `default` (S9). Chỉ đọc `boundaries[].full_name` của phường, xã (`type = 2`) và tỉnh, thành phố (`type = 0`); bỏ `name`, `display`, `address` vì có số nhà, tên đường. Danh sách rỗng ⇒ không có khu vực. Đã gọi thử sáu điểm ngày 31/12/2026: bốn điểm ở TP.HCM, Hà Nội ra đúng dạng phường, thành phố; ngoài biển và Phnom Penh trả rỗng.

**S31. Dữ liệu gửi đi.** Vị trí người dùng, đã làm tròn 3 chữ số thập phân (khoảng 110 m). Không gửi tài khoản, chuyến, bài, địa chỉ IP của người dùng. Khi người dùng gõ tìm thì gửi thêm chữ đang gõ (S34). Backend không lưu, không lưu đệm, không ghi log toạ độ, chữ đang gõ và câu trả lời; chỉ tên nơi người dùng chọn được lưu ở bài. Chỉ gọi khi App gửi `location` ở bước chọn nơi check-in. Thêm chỗ thứ hai thì sửa mục này.

**S32. Hạn mức, lỗi.** Mỗi API (Reverse, Search, Autocomplete) một bộ đếm, riêng với tuyến đường, tự ngừng ở 450 lượt mỗi ngày (S23: Trial 500 mỗi ngày cho mỗi API, chưa xem lại hạn mức riêng của ba API này trong Console). Quá 2 giây cho cả lời gọi, lỗi, hết hạn mức ⇒ không có tên khu vực hoặc nơi gần đó, màn vẫn dùng được. Chế độ `INTEGRATION_AREA`: `mock` (mặc định, local, CI, test) · `vietmap`.

**S33. Data safety.** Vùng khoảng 110 m vẫn là vị trí chính xác theo cách tính ở S29, và ở đây là toạ độ gửi thẳng, không phải suy ra. Trước khi bật `vietmap` ở môi trường có người dùng: trang chính sách quyền riêng tư (đang ghi không thu thập vị trí GPS) và câu xin quyền của App phải nói rõ việc này.

**S34. Nơi gần đó.** Vietmap không có API liệt kê nơi quanh một điểm: `text` rỗng trả 0 kết quả (thử 31/12/2026). Cách dùng:
- Chưa gõ: `GET /api/search/v4` với `text` là tên phường ở S30, `cats=1001,1005`, `focus`, `circle_center` là vị trí đã làm tròn, `circle_radius=500`. Thử ở Dĩ An, Đông Hòa, Bến Thành, Hoàn Kiếm, Hội An: mỗi nơi có 8–10 quán. Nghĩa của mã nhóm suy từ kết quả thử, chưa đối chiếu bảng mã của Vietmap. Không có tên phường thì không gọi.
- Đang gõ, từ 2 ký tự: `GET /api/autocomplete/v4` với `text` là chữ đang gõ, `layers=POI`, bán kính 2 km. Thử "chợ bến thành", "đền ngọc sơn", "đại học quốc tế" đều ra đúng nơi ở đầu danh sách.
- Vietmap có lúc trả nơi ngoài bán kính (thử "chùa" ra nơi cách 2–24 km), nên Backend tự lọc theo `distance`.
- Danh sách khi chưa gõ là gợi ý, không đủ mọi nơi, chỉ có quán ăn, cà phê; điểm tham quan phải gõ tên.
- ⏳ OQ-VM4: có được lưu tên nơi lấy từ Vietmap vào bài không. Trang tài liệu và trang chính sách của Vietmap đọc ngày 31/12/2026 không có điều khoản nào về việc này. Chủ: Sang quyết khi duyệt; có thể hỏi Vietmap.

## Consequences

- Tốt: token bí mật không lộ trên app; một lần gọi cho cả chặng và tuyến nên hai màn không lệch số; lưu đệm (nếu điều khoản cho phép) giảm độ trễ cho bộ xếp giờ (NFR-ATP-11).
- Tốt: không quyền vị trí ở GĐ1 ⇒ Data safety và xét duyệt Play đơn giản.
- Phải chấp nhận: SOW đề xuất có nhà cung cấp dự phòng — GĐ1 chỉ có adapter, chưa có dự phòng chạy thật; khi Mapbox lỗi, người dùng thấy "chưa xác định"/"không có dữ liệu tuyến".
- Phải chấp nhận: nhiều chặng (xe máy, liên tỉnh, chi phí taxi) sẽ là "chưa xác định".
- Phải chấp nhận: team chưa quen Mapbox bằng Google Maps; plugin Flutter của Mapbox cần kiểm ở spike.

| Hệ / mục | Hệ quả |
|---|---|
| App | Feature `map`; seam bản đồ trong `core`; rule 02 app bảng "Dịch vụ phía app" dòng bản đồ (`mapbox_maps_flutter`); kiểm merged manifest không có quyền vị trí (ADR-E10) |
| Backend | Module `routing`, `route_cache`, adapter Valhalla + mock; dịch vụ Valhalla tự dựng chạy cạnh backend, không token (sửa 08/12/2026 — trước: adapter Mapbox + token bí mật) |
| Contract | `itinerary-api.md`: mỗi chặng có `mode`, `durationMin`/`distanceM` (null + trạng thái khi thiếu), `polyline` (null khi không có tuyến), `source`, `isEstimate` — không đổi |
| Data safety | App: dữ liệu SDK bản đồ thu theo công bố của Mapbox (đối chiếu khi khai). Backend: chế độ `vietmap` gửi toạ độ địa điểm tới Vietmap (sửa 09/12/2026 S14); chế độ `real` tính bằng Valhalla tự dựng, không gửi ra ngoài |

- Việc phát sinh sau sửa 08/12/2026: dựng Valhalla trên staging; adapter `RouteProvider` + `route_cache` (FR-BE-29); FR-BE-42 (bản đồ), FR-BE-43 (thứ tự điểm đến); sửa dòng "Bản đồ / tuyến" ở rule 02 backend; đo thêm để chốt hệ số S3.
- Việc phát sinh sau sửa 09/12/2026 lần 2: TASK-035 (bảng `intercity_leg`, lệnh nạp, `GET /routing/destination-order`, `trip.intercity_transport`); phiếu sau: chặng `intercity` trong lịch trình đọc bảng (FR-BE-29); App thêm chọn phương tiện liên tỉnh ở màn tạo, sửa chuyến đi.
- Việc phát sinh sau sửa 09/12/2026: TASK-031 (adapter Vietmap, đi bộ ước lượng, ngưỡng 450 lượt/ngày); App thử bản đồ Vietmap (khoá `public tile`) rồi quyết có đổi mục 1, 2; so Vietmap với Valhalla trên các cặp có ngõ, đường một chiều.
- Việc phát sinh: TASK `spike` bản đồ/tuyến; mục token trong ADR-E10 (bỏ SHA-1 cho bản đồ); rule 02 app + backend; cập nhật `architecture.md`, PRD INT-03, ADR-E01 dòng plugin.

## Câu hỏi mở

- ~~OQ-12: thứ tự điểm đến khi thiếu thời gian liên tỉnh~~ — đóng 09/12/2026: `insufficient_data`, không thay bằng phương tiện khác (Sửa 09/12/2026 lần 2 S17).
- **Cần OQ mới** (đã nêu ở ADR-E04): khoảng đệm xếp giờ khi chặng thiếu thời gian di chuyển.
- ~~**Cần OQ mới:** chặng xe máy khi Mapbox không có profile xe máy~~ — đóng 08/12/2026: Valhalla `motor_scooter` (Sửa 08/12/2026 S2).
- ~~**Cần OQ mới:** giá, quota, giới hạn Matrix và điều khoản lưu đệm của Mapbox~~ — đóng 08/12/2026: §2.10.1 cấm lưu ⇒ tuyến chuyển sang Valhalla, `route_cache` không hạn (S4). Hạn mức Mapbox còn áp cho phần hiển thị trên App.
- ⏳ Hệ số hiệu chỉnh thời gian `auto`, `motor_scooter` nội thành (S3): tạm 1,5, chốt sau khi đo thêm. Chủ: Bình.
- ⏳ OQ-VM1: hạn mức Tilemap của tài khoản Trial, có tính từng ô bản đồ không (S23). Chủ: Sang, xem Console. Phải có trước khi bản có TASK-225 gửi nhóm thử (S28).
- ⏳ OQ-VM2: khoá `public tile` có hạn chế được theo ứng dụng Android không, hay chỉ theo referer và IP (S20). Chủ: Sang hoặc hỏi Vietmap.
- ⏳ OQ-VM3: yêu cầu ghi công ngoài logo Vietmap, kể cả OpenStreetMap (S24). Chủ: đọc điều khoản Vietmap.
- ⏳ OQ-VM4: SDK Vietmap còn gửi gì ngoài yêu cầu ô bản đồ (S25). Chủ: App, bắt gói tin trên máy thật.

## Revisit khi

- *(08/12/2026: đã đánh giá lại, chuyển tuyến sang Valhalla — hai mục dưới giữ để truy vết)* Spike cho thấy Mapbox Directions kém ở Việt Nam hoặc tỷ lệ chặng "chưa xác định" làm eval F-GD1-38 không đạt ⇒ đánh giá lại Google Routes (phương án A).
- Điều khoản Mapbox không cho lưu đệm đủ lâu để giữ p95 < 60 giây.
- Đo thêm cho hệ số S3 lệch nhiều giữa giờ trong ngày hoặc giữa thành phố ⇒ chuyển sang chỉnh tốc độ profile Valhalla thay cho một hệ số.
- Hạ tầng staging không chạy nổi Valhalla (RAM, ổ) ⇒ cân nhắc tuyến `auto`, `pedestrian` bằng Mapbox gọi mỗi lần không lưu đệm, xe máy "chưa xác định".
- Vietmap đổi hạn mức Trial, đòi trả phí, hoặc cấm lưu kết quả ⇒ quay lại `INTEGRATION_ROUTES=real` (Valhalla), không phải sửa code.
- GĐ2 (FL-37 tối ưu mọi điểm dừng) hoặc GĐ3 (FL-23 giờ đến dự kiến) ⇒ đánh giá nhà cung cấp dự phòng thật.
- (26/12/2026) Hạn mức Tilemap không đủ cho closed testing và Sang không muốn trả phí ⇒ quay lại Mapbox qua seam (S23).
- Plugin `vietmap_flutter_gl` chưa chuyển khỏi Kotlin Gradle Plugin khi Flutter chặn plugin loại này, hoặc không cập nhật hơn 6 tháng ⇒ đánh giá lại Mapbox hoặc MapLibre.
- Vietmap đổi điều khoản, giá, hoặc đòi trả phí cho Tilemap ⇒ như trên.
