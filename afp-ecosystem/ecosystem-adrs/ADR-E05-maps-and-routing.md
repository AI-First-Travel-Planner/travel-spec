# ADR-E05: Bản đồ và tuyến đường

**Status**: Accepted (Sang duyệt 26/10/2026) · sửa 08/12/2026 theo SPIKE-014, chờ Sang duyệt (PR này) · **Scope**: afp-app (`map`, seam bản đồ trong `core`) · afp-backend (`routing`, `integrations`) · `itinerary-api.md` (đường vẽ tuyến, chặng) · Data safety
**Người quyết**: Nhi (P3) · **Đối trọng**: Bình (P2) + agent `Mobile App Builder` · **Chặn**: F-GD1-20, 31, 32, 33 · INT-03 · OQ-01 (phần bản đồ)

> Soạn 24/10/2026 · sửa 26/10/2026: đổi từ Google Maps/Routes sang **Mapbox** theo `AI_Travel_Planner_TechStack_v1.1.docx` (Sang chốt, DECISIONS 26/10). Sửa tại chỗ vì ADR còn `Proposed`. Chủ dự án Sang duyệt thành `Accepted`. Liên quan: ADR-E01 (app), E02 (cache Postgres), E03 (bộ xếp giờ dùng thời gian chặng), E04 (toạ độ, bảng liên tỉnh), E10 (token theo môi trường).

> Sửa 08/12/2026 (Bình đề xuất theo SPIKE-014, Sang duyệt ở PR này): tuyến và chặng chuyển sang **Valhalla tự dựng** trên dữ liệu OSM; Mapbox chỉ còn hiển thị bản đồ trên App. ADR đã `Accepted` nên giữ nguyên văn cũ, phần thay thế ở mục "Sửa 08/12/2026".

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

1. **App — hiển thị:** plugin `mapbox_maps_flutter` (Mapbox Maps SDK) đặt sau một seam duy nhất trong `core` (rule 03 app luật 4). Marker đánh số theo thứ tự lịch trình; polyline giải mã từ đường vẽ do Backend trả (encoded polyline); đoạn không có tuyến hiện nhãn "không có dữ liệu tuyến", không nối thẳng. Tab danh sách luôn có, là đường lui khi bản đồ lỗi (AC-F31.3). **Không** bật lớp vị trí người dùng, **không** xin quyền vị trí.
2. **Token trên app:** chỉ token công khai (public token), giới hạn theo ứng dụng/URL khi nhà cung cấp hỗ trợ; **không** có token bí mật trong app. Nếu plugin cần token bí mật để tải SDK lúc build thì token đó nằm ở CI, không đóng vào gói. *(Cách giới hạn token và yêu cầu tải SDK: kiểm tra tài liệu Mapbox hiện hành ở spike. Khác Google, Mapbox không dùng SHA-1 chứng chỉ để giới hạn khoá — ADR-E10 bỏ bước đăng ký SHA-1 cho bản đồ.)*
3. **Backend — tuyến và chặng (`routing`):** *(thay bởi "Sửa 08/12/2026" S1–S3, S5, S6)*
   - Gọi Mapbox Directions **một lần cho mỗi chặng** với profile của chặng; lưu cùng lúc đường vẽ, thời gian, khoảng cách ⇒ một nguồn cho F-GD1-20 và F-GD1-32 (AC-F32.4).
   - Ánh xạ phương tiện: đi bộ → `walking`; taxi/xe công nghệ, ô tô cá nhân → `driving`; xe máy: Mapbox không có profile xe máy (theo hiểu biết, cần kiểm tra tài liệu hiện hành) ⇒ "chưa xác định" cho chặng xe máy, không đổi sang ô tô âm thầm (xem OQ mới). Chặng liên tỉnh máy bay, tàu hoả, xe khách: không gọi Mapbox; lấy bảng `intercity_leg` (ADR-E04), thiếu ⇒ "chưa xác định". Ô tô cá nhân liên tỉnh → `driving`.
   - Không dùng giao thông thời gian thực (không dùng `driving-traffic`) để kết quả ổn định, lưu đệm được và tất định cho eval.
   - Chi phí chặng: Mapbox không cung cấp giá taxi/xe công nghệ ⇒ "chưa xác định" trừ khi có bảng giá có nguồn (ADR-E04).
   - Thứ tự điểm đến (F-GD1-33): dùng Matrix API lấy ma trận thời gian giữa các thành phố rồi vét cạn hoán vị khi ≤5 điểm đến; Matrix có giới hạn số điểm mỗi request (kiểm tra ở spike); thiếu dữ liệu ⇒ theo OQ-12.
   - Geocoding/Search: xác minh địa điểm và bổ sung toạ độ; **không** coi mọi địa điểm do AI đề xuất là có thật (doc v1.1 mục 6.5, ADR-E04).
   - Gọi REST Mapbox bằng HTTP client của Spring; không thêm thư viện (ADR-E02 Decision 8).
4. **Lưu đệm:** *(thay bởi "Sửa 08/12/2026" S4)* bảng `route_cache` trong Postgres theo (địa điểm đi, địa điểm đến, profile); thời hạn đặt **trong giới hạn điều khoản Mapbox về lưu kết quả** — spike đọc điều khoản và ghi thời hạn vào rule 02 backend; không đọc được điều khoản rõ ⇒ chỉ lưu đệm trong phạm vi một job và không bật `route_cache` (doc v1.1 mục 5.7, 17-12).
5. **Adapter và dự phòng:** *(nguồn thật đổi sang Valhalla — "Sửa 08/12/2026" S1, S7)* interface `RouteProvider` (thật + mock — ADR-E07). GĐ1 **chưa** tích hợp nhà cung cấp dự phòng thật; adapter giữ chỗ để thêm Google Routes hoặc máy chủ OSM ở GĐ2 (FL-37 dùng định tuyến nhiều hơn). Khi Mapbox lỗi: chặng "chưa xác định", đoạn bản đồ "không có dữ liệu tuyến" — đúng AC-F20.2, F32.2.
6. **Ghi công:** hiển thị logo/ghi công Mapbox và OpenStreetMap theo yêu cầu SDK. *(bổ sung ở "Sửa 08/12/2026" S8)*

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

**S6. Thứ tự điểm đến (F-GD1-33).** Ma trận thời gian bằng `sources_to_targets` profile `auto` (6×6: p50 658 ms, 36/36 ô). Cấu hình `service_limits.auto.max_matrix_distance` nâng lên 2.000 km (mặc định 400 km không đủ cho liên tỉnh).

**S7. Vận hành và lỗi.** Dựng tile cần RAM ≈3,3 GB, ổ ≈1,1 GB tile; chạy ≈0,2–0,7 GB RAM. Staging: dựng sẵn tile rồi chép lên, hoặc dựng trên máy có ≥4 GB RAM (phiếu hạ tầng riêng). Cập nhật OSM = dựng lại tile + bỏ cache (S4). Valhalla lỗi hoặc không có tuyến ⇒ chặng "chưa xác định", đoạn bản đồ "không có dữ liệu tuyến" như mục 5 cũ; GĐ1 vẫn chưa có nhà cung cấp dự phòng thật.

**S8. Ghi công.** App giữ ghi công Mapbox + OpenStreetMap của SDK bản đồ. Thời gian, khoảng cách, đường vẽ dẫn xuất từ OSM ⇒ kèm thông báo ODbL §4.3 ("© OpenStreetMap contributors") nơi App hiển thị chặng, tuyến (soát ở task App).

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
| Data safety | App: dữ liệu SDK bản đồ thu theo công bố của Mapbox (đối chiếu khi khai). Backend: tính tuyến bằng Valhalla tự dựng, không gửi toạ độ ra ngoài (sửa 08/12/2026 — trước: gửi toạ độ tới Mapbox) |

- Việc phát sinh sau sửa 08/12/2026: dựng Valhalla trên staging; adapter `RouteProvider` + `route_cache` (FR-BE-29); FR-BE-42 (bản đồ), FR-BE-43 (thứ tự điểm đến); sửa dòng "Bản đồ / tuyến" ở rule 02 backend; đo thêm để chốt hệ số S3.
- Việc phát sinh: TASK `spike` bản đồ/tuyến; mục token trong ADR-E10 (bỏ SHA-1 cho bản đồ); rule 02 app + backend; cập nhật `architecture.md`, PRD INT-03, ADR-E01 dòng plugin.

## Câu hỏi mở

- OQ-12 (mở): thứ tự điểm đến khi thiếu thời gian liên tỉnh.
- **Cần OQ mới** (đã nêu ở ADR-E04): khoảng đệm xếp giờ khi chặng thiếu thời gian di chuyển.
- ~~**Cần OQ mới:** chặng xe máy khi Mapbox không có profile xe máy~~ — đóng 08/12/2026: Valhalla `motor_scooter` (Sửa 08/12/2026 S2).
- ~~**Cần OQ mới:** giá, quota, giới hạn Matrix và điều khoản lưu đệm của Mapbox~~ — đóng 08/12/2026: §2.10.1 cấm lưu ⇒ tuyến chuyển sang Valhalla, `route_cache` không hạn (S4). Hạn mức Mapbox còn áp cho phần hiển thị trên App.
- ⏳ Hệ số hiệu chỉnh thời gian `auto`, `motor_scooter` nội thành (S3): tạm 1,5, chốt sau khi đo thêm. Chủ: Bình.

## Revisit khi

- *(08/12/2026: đã đánh giá lại, chuyển tuyến sang Valhalla — hai mục dưới giữ để truy vết)* Spike cho thấy Mapbox Directions kém ở Việt Nam hoặc tỷ lệ chặng "chưa xác định" làm eval F-GD1-38 không đạt ⇒ đánh giá lại Google Routes (phương án A).
- Điều khoản Mapbox không cho lưu đệm đủ lâu để giữ p95 < 60 giây.
- Đo thêm cho hệ số S3 lệch nhiều giữa giờ trong ngày hoặc giữa thành phố ⇒ chuyển sang chỉnh tốc độ profile Valhalla thay cho một hệ số.
- Hạ tầng staging không chạy nổi Valhalla (RAM, ổ) ⇒ cân nhắc tuyến `auto`, `pedestrian` bằng Mapbox gọi mỗi lần không lưu đệm, xe máy "chưa xác định".
- GĐ2 (FL-37 tối ưu mọi điểm dừng) hoặc GĐ3 (FL-23 giờ đến dự kiến) ⇒ đánh giá nhà cung cấp dự phòng thật.
