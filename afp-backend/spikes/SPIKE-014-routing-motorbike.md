# SPIKE-014: Định tuyến xe máy bằng Valhalla tự dựng

Theo `afp-backend/docs/specs/tasks/TASK-014.md`. Đo 08/12/2026 trên máy dev. Dữ liệu tuyến dẫn xuất từ © OpenStreetMap contributors, giấy phép ODbL.

| Mục | Trạng thái |
|---|---|
| SP-D1 Dựng Valhalla | xong |
| SP-D2 `route` 10 cặp × 3 profile | xong — 30/30 có tuyến |
| SP-D3 `sources_to_targets` | xong — 6 điểm đến × `auto` (phiếu ghi 5; đo đủ 6) |
| SP-D4 Giấy phép ODbL | xong |
| SP-F So sánh Mapbox · Valhalla | xong — Mapbox đo 08/12 trên cùng 10 cặp (thay TASK-013 SP-B1, SP-B3), chỉ ghi số tổng hợp |
| SP-C Đề xuất ADR-E05 | xong (đề xuất, Sang quyết) |

**Khác phiếu.**
1. `pairs-ha-noi.csv` (SP-B0 của TASK-013) chưa có ⇒ lập 10 cặp tất định từ mẫu 30 của SPIKE-013 (`SPIKE-014/pairs.py`: sắp theo SHA-256 của `loại/id`, ghép 0-1, 2-3, …). Mapbox đo trên chính tệp này (`measure-mapbox.py`), làm luôn phần SP-B1, SP-B3 của TASK-013.
2. Ma trận đo 6 điểm đến (phiếu ghi 5).
3. Giới hạn mặc định của Valhalla cho ma trận `auto` là 400 km (`service_limits.auto.max_matrix_distance`); nâng lên 2.000 km trong `valhalla.json` để đo được liên tỉnh.

## SP-D1. Dựng

- Ảnh: `ghcr.io/valhalla/valhalla-scripted@sha256:dc1af2bbb61dbc9b8fda66a10cd32eaa85cbf473d19506ff73c542053c479fbc` — Valhalla `3.9.3-abbd278e7`, tạo 2026-11-29.
- Bản trích: Geofabrik `vietnam-latest.osm.pbf`, 334.910.473 byte, MD5 `0be38efbf098f01934dfb6894d54ac80`, mốc dữ liệu 2026-12-01T20:58:13Z (cùng tệp SPIKE-013).
- Máy: Docker 29.10.1, 16 CPU, 12 GB RAM cấp cho Docker.
- Build tile (gồm admins, timezones; không elevation): **≈18 phút** (09:46:15Z → 10:04:00Z). RAM đỉnh khi build **≈3,3 GB** (lấy mẫu 10 giây/lần, `docker stats`). Tile: **734 tile, 1,1 GB** (thêm bản `.tar` 1,1 GB do ảnh tạo để nạp nhanh).
- Chạy: ≈220 MB lúc vừa nạp, ≈640 MB sau khi đo xong (bộ đệm tile).
- Lệnh dựng lại từ đầu: `SPIKE-014/valhalla/README.md`.

## SP-D2. `route` — 10 cặp Hà Nội × 3 profile

Mỗi yêu cầu gọi 11 lần, bỏ lần đầu; độ trễ đo phía client, Valhalla chạy cục bộ, 4 luồng. Chi tiết: `SPIKE-014/results/summary.csv`, phản hồi gốc `results/route-<profile>-<cặp>.json`.

| Profile | Có tuyến | p50 (trung vị các cặp) | p95 lớn nhất | Tốc độ trung bình | Hệ số vòng (đường / chim bay) |
|---|---|---|---|---|---|
| `motor_scooter` | 10/10 | 31 ms | 76 ms | 20,8–26,7 km/h | 1,16–1,67 |
| `pedestrian` | 10/10 | 14 ms | 48 ms | 5,0–5,1 km/h | 1,04–1,44 |
| `auto` | 10/10 | 18 ms | 127 ms | 19,9–26,7 km/h | 1,16–1,67 |

Xe máy, cặp 1–10 (km · phút): 6,4·14,3 · 5,5·13,8 · 3,3·8,2 · 8,0·20,7 · 8,6·22,3 · 8,1·20,6 · 2,8·7,9 · 4,6·11,3 · 2,6·7,5 · 4,7·12,4.

**Tất định:** cùng yêu cầu gọi hai lần cho cùng `summary` (kiểm trong `measure.py`).

**Đường vẽ:** Valhalla trả `shape` polyline độ chính xác 1e-6. Đổi sang `polyline5` của `route-api.md` §3.1: giải mã 1e-6 → làm tròn 1e-5 → mã hoá lại (`decode6`, `encode5` trong `measure.py`; chạy được trên cả 30 tuyến). Hoặc dùng thẳng `polyline6` nếu sửa contract — không cần.

**Thời gian xe máy có hợp lý không.** Cách đối chiếu: tốc độ trung bình so với tốc độ xe máy nội thành Hà Nội thường gặp 20–30 km/h (suy luận, chưa đo thực địa); hệ số vòng so với ngưỡng 2,0. Kết quả: 20,8–26,7 km/h, hệ số vòng ≤1,67 ⇒ **hợp lý ở mức ước tính**. Lưu ý quan trọng: **6/10 cặp xe máy cho đúng cùng tuyến và thời gian với ô tô** (cặp 1, 2, 3, 4, 6, 8); 4 cặp còn lại xe máy đi đường ngắn hơn (ngõ, đường cấm ô tô). Valhalla không mô phỏng lợi thế xe máy khi tắc đường (không có dữ liệu giao thông) — đúng ADR-E05 §3 (tất định), nhưng nghĩa là thời gian xe máy giờ cao điểm có thể bị đánh giá cao hơn thực tế.

**Cặp sai lệch rõ:** không có cặp nào hệ số vòng > 2 hay đi ngược chiều thấy được qua số liệu. Cặp 1 (1,67) và cặp 3 (1,65) cao nhất — cặp 1 có điểm đầu phía Long Biên nên phải qua cầu; cặp 3 chưa soát trên bản đồ. Kiểm bằng mắt trên bản đồ: **chưa làm**.

## SP-D3. `sources_to_targets` — 6 điểm đến × `auto`

Ma trận 6×6 (36 ô) một lần gọi: **p50 658 ms, p95 1.039 ms**, 36/36 ô có kết quả. Ví dụ: Hà Nội → TP.HCM 1.630 km, 17,2 giờ; Đà Nẵng → Hội An 30,6 km, 0,85 giờ; TP.HCM → Vũng Tàu 97,7 km, 1,72 giờ. Đầy đủ: `results/matrix.json`. Toạ độ tâm điểm đến lấy tay, ghi trong `measure.py` (suy luận, không phải tâm hành chính chính thức).

## SP-D4. Giấy phép (đọc 08/12/2026)

- OSM yêu cầu ghi công: "Provide credit to OpenStreetMap by displaying our attribution notice." — https://www.openstreetmap.org/copyright. Cách hiển thị theo loại sản phẩm ở Attribution Guidelines của OSMF (**chưa đọc**; App đã hiển thị bản đồ Mapbox có dòng ghi công OSM — cần soát ở task App).
- ODbL 1.0 (https://opendatacommons.org/licenses/odbl/1-0/): thời gian, khoảng cách, đường vẽ tính từ OSM là **Produced Work**; giấy phép **không đặt giới hạn thời gian lưu** dữ liệu dẫn xuất (chỉ chấm dứt khi vi phạm, §9.1). Dùng Produced Work công khai phải kèm thông báo §4.3.
- Share-alike (§4.4) áp cho **Derivative Database** được dùng công khai. Bảng `route_cache` riêng của máy chủ: nếu bị coi là Derivative Database (trích "phần đáng kể" OSM) thì phục vụ công khai có thể kéo theo nghĩa vụ chia sẻ cách tạo (§4.6). Với vài nghìn tuyến của 6 điểm đến, khả năng là Produced Work — đây là cách đọc văn bản, **không phải ý kiến pháp lý**.

## SP-F. So sánh nhà cung cấp tuyến

| Tiêu chí | Mapbox | Valhalla tự dựng |
|---|---|---|
| Có xe máy | **Không** — chỉ `driving-traffic`, `driving`, `walking`, `cycling` (https://docs.mapbox.com/api/navigation/directions/, đọc 08/12) | Có — `motor_scooter` |
| Có đi bộ | Có (`walking`) | Có (`pedestrian`) |
| Tỷ lệ có tuyến theo profile (10 cặp) | `driving` 10/10 · `walking` 10/10 | 10/10 cả 3 profile |
| Độ trễ (qua Internet từ máy dev) | `driving` p50 103 ms, p95 1.324 ms · `walking` p50 93 ms, p95 115 ms · Matrix 6×6 p50 93 ms, 36/36 ô | p95 ≤127 ms cục bộ; ma trận 6×6 p50 658 ms |
| Thời gian xe máy hợp lý | không có profile ⇒ "chưa xác định" (ADR-E05 §3) | 20,8–26,7 km/h; 6/10 cặp trùng ô tô; **có thể lạc quan** — xem dưới |
| Được lưu kết quả bao lâu | **Không được lưu** — Mapbox Product Terms (20/10/2026) §2.10.1: Navigation API cấm "export, download, cache or store results" | Không giới hạn (ODbL, SP-D4) |
| Hạn mức | Directions 300 yêu cầu/phút, 100.000 yêu cầu/tháng miễn phí; Matrix tối đa 25 toạ độ, 60 yêu cầu/phút (https://docs.mapbox.com/api/navigation/matrix/, https://www.mapbox.com/pricing) | Không — giới hạn bởi máy |
| Công vận hành | Không (dịch vụ ngoài, cần token) | Dựng tile ≈18 phút, ổ ≈2,2 GB (tile + `.tar`), RAM build ≈3,3 GB, chạy ≈0,2–0,7 GB; cập nhật OSM = build lại |

**Đối chiếu Mapbox (số tổng hợp, `results/mapbox-aggregate.json`).** Cùng 10 cặp, cùng chiều:
- Đi bộ: Mapbox `walking` / Valhalla `pedestrian` — thời gian trung vị **1,03×** (1,01–1,07), khoảng cách 1,02× ⇒ hai bên gần như trùng.
- Ô tô: Mapbox `driving` / Valhalla `auto` — khoảng cách trung vị **1,00×** (0,88–1,05) nhưng thời gian **1,50×** (1,26–1,87). Cùng tuyến, nhưng Mapbox tính chậm hơn rõ: `driving` của Mapbox dùng tốc độ điển hình từ dữ liệu thật, Valhalla dùng tốc độ mặc định theo loại đường. Tương đương ô tô nội thành ≈16 km/h theo Mapbox so với ≈24 km/h theo Valhalla.
- Hệ quả: thời gian xe máy, ô tô của Valhalla **có thể ngắn hơn thực tế khoảng một phần ba** ở nội thành. Với lịch trình, chặng ngắn quá làm lịch dày hơn mức đi được. Cách giảm: hệ số hiệu chỉnh ở adapter (ví dụ ×1,5 cho `auto`, `motor_scooter` nội thành) hoặc chỉnh tham số tốc độ của profile; cần đo thêm trước khi chốt con số (suy luận, mới có 10 cặp).

NFR-ATP-11: một lịch trình ~10–20 chặng/ngày × p95 ≤ 127 ms ⇒ < 3 giây mỗi ngày nếu gọi tuần tự; cộng bộ đệm `route_cache` thì không đáng kể so với 60 giây.

**Điều khoản Mapbox (thay TASK-013 SP-B3).** Mapbox Product Terms bản 20/10/2026, liên kết từ https://www.mapbox.com/legal/product-terms (PDF), đọc 08/12/2026: §2.10.1 cấm xuất, tải, cache hay lưu kết quả của mọi Navigation API (Directions, Matrix). Như vậy bảng `route_cache` (ADR-E05 §4, `data-model.md` §4.5) **không dùng được với Mapbox** — mỗi lần mở lịch trình phải gọi lại, tốn hạn mức và không tất định theo thời gian. Đây là lý do thứ hai, độc lập với xe máy, để chuyển tuyến sang Valhalla.

## SP-C. Đề xuất sửa ADR-E05 (Sang quyết — hard rule #6)

> `RouteProvider` thật dùng **Valhalla tự dựng** (ảnh ghim theo digest + bản trích OSM ghi ngày); Mapbox chỉ còn hiển thị bản đồ. Ánh xạ: xe máy → `motor_scooter`, đi bộ → `pedestrian`, ô tô/taxi → `auto`; thời gian là ước tính theo profile, không giao thông thời gian thực. `route_cache` lưu không giới hạn thời gian, khoá gồm phiên bản Valhalla + mốc bản trích; đổi bản trích ⇒ bỏ cache. Đường vẽ đổi polyline6 → `polyline5` ở adapter. Ghi công OSM theo ODbL §4.3. Thời gian `auto`, `motor_scooter` nội thành nhân hệ số hiệu chỉnh (mặc định đề xuất 1,5 theo đối chiếu Mapbox `driving`; chốt sau khi đo thêm).

Việc kéo theo (phiếu riêng sau khi ADR sửa): dựng Valhalla trên hạ tầng staging (RAM ≥4 GB lúc build hoặc build sẵn tile rồi chép lên), adapter `RouteProvider` + `route_cache`, FR-BE-29 (chặng), FR-BE-42 (bản đồ), FR-BE-43 (thứ tự điểm đến).

## Việc còn lại

- Đo thêm cặp (nhiều giờ trong ngày, nhiều thành phố) để chốt hệ số hiệu chỉnh thời gian `auto`, `motor_scooter`. Đo Mapbox lại bằng `SPIKE-014/measure-mapbox.ps1` (token nhập ẩn; chỉ ghi số tổng hợp theo §2.10.1).
- Soát bằng mắt đường vẽ cặp 1, 3 trên bản đồ.
- §10 mục "người duyệt dựng lại và gọi lại 1 cặp": Bình chạy theo `SPIKE-014/valhalla/README.md`.
