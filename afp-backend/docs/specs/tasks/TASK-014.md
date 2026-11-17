# TASK-014: Spike định tuyến xe máy — Valhalla tự dựng và Vietmap, so sánh nhà cung cấp tuyến
**Complexity**: S · **Nhóm việc**: Nền · **Estimate**: ~7h (Spike D Valhalla ~4h · Spike E Vietmap ~2h · SP-F + đề xuất ADR-E05 ~1h) · **Session**: 1 Claude Code session (spike — dựng thử Valhalla bằng Docker, gọi thử API, không viết code chính)
**Chain**: CH-013-place-route-spike (2/2)
**Dependencies**: TASK-013 (data) — dùng lại `pairs-ha-noi.csv` (SP-B0) và số đo Mapbox + điều khoản lưu đệm (SP-B1, SP-B3) cho bảng SP-F
**Parallel**: no — chờ dữ liệu của TASK-013 (dep `data`); §12 không đụng file của task nào trong nhóm Nền (đã kiểm bằng task-collision.sh). Spike D1 (dựng Valhalla) và SP-E1 (gửi câu hỏi Vietmap) không cần dữ liệu đó, làm trước được

> Nhãn `spike` (WORKFLOW §4 "ngoại lệ có tên"): không mang FR nghiệp vụ, không merge code thử vào mã chính.
> Ghi nhận 17/11/2026: chốt **làm song song hai hướng định tuyến** để có xe máy — (1) **Valhalla tự dựng** trên dữ liệu OSM Việt Nam, (2) **Vietmap** (xin lại key + hỏi điều khoản). Đo chung bộ 10 cặp địa điểm với Mapbox (TASK-013); số đo quyết nhà cung cấp `RouteProvider`. Mapbox giữ phần hiển thị bản đồ. Bối cảnh: CR-001 bỏ phát hành Google Play (đã merge, PR travel-spec#22).
> Tách từ TASK-013 ngày 17/11/2026 theo `/task-review` (mục L).

## 1. Mục đích & Phạm vi
Mapbox không có profile xe máy, trong khi xe máy là phương tiện nội thành chính của người dùng (BRULE-ATP-32). Spike này đo hai đường có xe máy trên cùng bộ cặp địa điểm với Mapbox, rồi đề xuất nhà cung cấp tuyến cho ADR-E05.

**In-scope:**
- Spike D (Valhalla, ~4h): dựng Valhalla bằng Docker trên máy dev với bản trích OSM Việt Nam; gọi 10 cặp × `motor_scooter`, `pedestrian`, `auto`; Matrix 5 thành phố; đo tài nguyên dựng và chạy; đọc giấy phép ODbL.
- Spike E (Vietmap, ~2h): xin lại key (key Trial cũ trả `401`, console không có consumer, Trial không tự tạo được) và hỏi điều khoản bằng văn bản; khi có key, gọi 10 cặp × `motorcycle`, `car` (Route v4) và `foot` (Route `api-version=1.1`); Matrix v4 5 thành phố.
- SP-F: bảng so sánh Mapbox · Valhalla · Vietmap. SP-C: đề xuất sửa ADR-E05.
- Báo cáo `afp-backend/spikes/SPIKE-014-routing-motorbike.md`.

**Out-of-scope:**
- Đo Mapbox, soạn bộ cặp địa điểm — TASK-013.
- Đưa Valhalla lên VPS staging/prod, `docker-compose` chính thức, lịch cập nhật dữ liệu OSM (task hạ tầng sau khi ADR-E05 sửa).
- Adapter `RouteProvider` thật, bảng `route_cache` (task sau khi ADR-E05 sửa).
- Goong: chỉ ghi nhận là ứng viên dự phòng (Direction chưa rõ giá trị xe máy, không có đi bộ, không có điều khoản API); không đo trong spike này.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature (PRD-GD1) | F-GD1-20, 31, 32, 33 · AC-F32.4 | Chặng, bản đồ, tuyến, thứ tự điểm đến; đường vẽ + thời gian + khoảng cách cùng một lần gọi |
| BRD | BRULE-ATP-32, 33 · NFR-ATP-05, 11 | Mỗi chặng một phương tiện (xe máy, đi bộ…); thiếu ⇒ "chưa xác định"; có nguồn; job < 60 giây |
| ADR | ADR-E05 (Accepted) Decision §3 (ánh xạ phương tiện, xe máy "chưa xác định"), §4 (`route_cache`), §5 (adapter `RouteProvider`, dự phòng), mục Revisit | |
| Contract | `route-api.md` v0.1 §3.1 (`polylineEncoding: polyline5`) · `itinerary-api.md` §3.6 `Leg` | Định dạng đường vẽ, trường chặng |
| Data model | `data-model.md` §4.5 `route_cache` | Thời hạn lưu theo điều khoản |
| Quyết định | CR-001 · DECISIONS 17/11/2026 | Bỏ phát hành cửa hàng — Vietmap không còn vướng câu hỏi phát hành Google Play |
| Chain | CH-013-place-route-spike: **TASK-013 (1/2)** dữ liệu địa điểm + Mapbox + bộ cặp địa điểm · **TASK-014 (2/2)** Valhalla, Vietmap, so sánh, đề xuất ADR-E05 | |

## 3. Yêu cầu (câu hỏi phải trả lời)
- **SP-D1 — Dựng Valhalla.** Ảnh Docker Valhalla (ghi tên ảnh + tag ghim), bản trích OSM Việt Nam từ Geofabrik (ghi ngày bản trích). Ghi: thời gian build tile, dung lượng tile, RAM khi chạy, lệnh dựng lại được từ đầu.
- **SP-D2 — Valhalla `route`.** 10 cặp của `pairs-ha-noi.csv` × `motor_scooter`, `pedestrian`, `auto`: tỷ lệ có kết quả, độ trễ p50/p95, thời gian và khoảng cách, đường vẽ (polyline6 của Valhalla — ghi cách đổi sang `polyline5` của contract `route-api.md` §3.1).
- **SP-D3 — Valhalla `sources_to_targets`.** 5 thành phố × `auto`: có kết quả không, độ trễ.
- **SP-D4 — Giấy phép.** ODbL: yêu cầu ghi công "© OpenStreetMap contributors"; kết quả tuyến lưu được vào `route_cache` không giới hạn thời gian (dữ liệu dẫn xuất từ OSM). Trích điều khoản ODbL + URL + ngày đọc.
- **SP-E1 — Vietmap: key + điều khoản.** Gửi Vietmap (Zalo OA hoặc `maps.info@vietmap.vn`) bộ câu hỏi: cấp lại key; thời hạn 60.000 giao dịch Trial; **được lưu kết quả Route/Matrix và toạ độ Search/Place bao lâu**; ghi công/logo; giới hạn key trên Android; `foot` ở Route v4. Ghi ngày gửi, ngày trả lời, trích nguyên văn câu trả lời. Chưa trả lời ⇒ "chưa rõ" ⇒ coi như **không cho lưu** (§6).
- **SP-E2 — Vietmap Route.** Khi có key: 10 cặp × `motorcycle`, `car` (Route v4), `foot` (Route `api-version=1.1`): tỷ lệ có kết quả, độ trễ p50/p95, số giao dịch đã tốn.
- **SP-E3 — Vietmap Matrix.** 5 thành phố × `motorcycle`, `car` (Matrix v4, `annotation=duration`): có kết quả không, số giao dịch (`n × m`).
- **SP-F — So sánh nhà cung cấp tuyến.** Bảng Mapbox (số đo từ TASK-013) · Valhalla · Vietmap theo 8 tiêu chí: có xe máy · có đi bộ · tỷ lệ có kết quả theo profile · độ trễ p95 · thời gian xe máy có hợp lý không (ghi cách đối chiếu) · được lưu kết quả bao lâu · hạn mức · công vận hành. Bên nào **có xe máy thật và cho lưu kết quả** thì đứng đầu.
- **SP-C — Đề xuất ADR-E05.** Từ SP-F và SP-B3 (TASK-013): một dòng sửa cho ADR-E05 — nhà cung cấp `RouteProvider` chính + dự phòng; thời hạn `route_cache` (hoặc "chỉ lưu đệm trong một job"); ánh xạ xe máy. Kết luận chỉ là đề xuất; Sang quyết (hard rule #6).

## 4. Giao diện & Trạng thái
n/a — spike.

## 5. Giao diện tích hợp & Dữ liệu
- Khoá Vietmap đặt trong biến môi trường `VIETMAP_KEY` (cùng `.env` cá nhân), gọi từ máy dev; **không commit**, không dán vào báo cáo, chat hay URL lưu trong báo cáo.
- Valhalla chạy cục bộ (`localhost`); không mở cổng ra Internet. File `.osm.pbf` và tile build ra **không commit** (dung lượng lớn) — chỉ commit lệnh dựng.
- Phản hồi Valhalla lưu được (dẫn xuất OSM, ghi công ODbL). Phản hồi Vietmap chỉ lưu vào `afp-backend/spikes/SPIKE-014/` **khi điều khoản cho lưu**; chưa rõ thì chỉ ghi số đếm vào báo cáo.
- Không gửi dữ liệu người dùng ra ngoài — chỉ toạ độ địa điểm công khai trong `pairs-ha-noi.csv`.

## 5b. Data model & Migration
n/a — không tạo bảng; kết quả dùng để chốt thời hạn `route_cache` ở `data-model.md` §4.5.

## 6. Quy tắc & Biên
- Điều khoản phải đọc **bản gốc hiện hành** hoặc **trả lời bằng văn bản** của nhà cung cấp; không dùng blog, bài quảng cáo hay trí nhớ. Mỗi kết luận có trích + URL/ngày.
- Không chắc một điều khoản ⇒ ghi "chưa rõ" và coi như **không cho lưu** (an toàn).
- Thời gian xe máy là ước tính theo profile, không có giao thông thời gian thực (khớp ADR-E05 §3: không dùng dữ liệu giao thông thực để kết quả tất định cho eval).
- Hạn mức Vietmap Trial có giới hạn theo ngày: gom các lần gọi, không chạy vòng lặp thử lại.

## 7. Xử lý lỗi
n/a — spike. API lỗi/không có kết quả ⇒ ghi lại tỷ lệ, không thử lại vô hạn. Vietmap trả `401`/`403` ⇒ ghi lại, chuyển sang SP-E1.

## 8. NFR liên quan
- NFR-ATP-11 (job < 60 giây): độ trễ p95 × số chặng mỗi lịch trình (~10–20 chặng/ngày) — so ba nhà cung cấp.
- NFR-ATP-05: mọi số liệu có nguồn + thời điểm.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN dựng Valhalla THE báo cáo SHALL có lệnh dựng lại được từ đầu, tag ảnh Docker ghim, ngày bản trích OSM, thời gian build, dung lượng tile và RAM khi chạy.
- [ ] WHEN đo Valhalla và Vietmap THE báo cáo SHALL có tỷ lệ có kết quả và độ trễ p50/p95 theo từng profile trên **cùng** 10 cặp của `pairs-ha-noi.csv`.
- [ ] WHEN Vietmap chưa cấp key hoặc chưa trả lời điều khoản lúc kết thúc spike THE báo cáo SHALL ghi rõ "chưa đo"/"chưa rõ" kèm ngày đã gửi, và SP-F SHALL coi Vietmap là không cho lưu.
- [ ] WHEN so sánh nhà cung cấp tuyến THE báo cáo SHALL có bảng SP-F đủ 3 nhà cung cấp × 8 tiêu chí.
- [ ] WHEN kết luận THE báo cáo SHALL đề xuất cụ thể một dòng sửa cho ADR-E05 (nhà cung cấp `RouteProvider` chính + dự phòng, thời hạn `route_cache`, ánh xạ xe máy).
- [ ] WHEN commit THE repo SHALL không chứa khoá API, file `.osm.pbf`, tile Valhalla hay dữ liệu từ nguồn không cho lưu.

## 10. Kiểm tra (thay Test Cases cho spike)
- [ ] Báo cáo có đủ mục SP-D1–D4, SP-E1–E3, SP-F, SP-C.
- [ ] Người duyệt (Bình) dựng lại Valhalla theo lệnh trong báo cáo và gọi lại 1 cặp `motor_scooter`, ra cùng thời gian ±5%.
- [ ] Bảng SP-F có số Mapbox lấy đúng từ báo cáo TASK-013 (cùng cặp, cùng profile).
- [ ] `git status` không có `.osm.pbf` hay thư mục tile Valhalla; `git grep` không thấy khoá API.

## 11. Giả định & Câu hỏi mở
- **Vietmap (đọc tài liệu tích hợp 17/11/2026):** Route v4 `vehicle` = `car`, `motorcycle`, `truck`, `container` (không có `foot`); Route `api-version=1.1` và Matrix/TSP có `car`, `bike`, `foot`, `motorcycle`. `time` tính mili giây, đường vẽ polyline5. Tính phí: Route `⌊số điểm/5⌋ + 1` giao dịch, Matrix `n × m`. Trial: 60.000 giao dịch, giới hạn theo ngày, không tự tạo consumer/chỉnh hạn mức. SDK Android khai `ACCESS_FINE_LOCATION`/`ACCESS_COARSE_LOCATION` (ADR-E05 GĐ1 không xin quyền vị trí ⇒ gỡ khỏi merged manifest nếu dùng SDK hiển thị). **Không có điều khoản API công khai** — trang "Điều khoản dịch vụ" trỏ về chính sách quyền riêng tư ⇒ SP-E1.
- **Valhalla:** có kiểu `motor_scooter`, `pedestrian`, `auto`, API `route` và `sources_to_targets` (theo tài liệu Valhalla — người làm spike xác nhận lại với tag ảnh đã ghim).
- Chất lượng tuyến Valhalla phụ thuộc dữ liệu OSM Việt Nam (đường một chiều, ngõ, biển cấm xe máy) — SP-F ghi các cặp sai lệch rõ.
- Nếu không bên nào vừa có xe máy vừa cho lưu kết quả: giữ ADR-E05 hiện tại (Mapbox `driving`, chặng xe máy "chưa xác định" hoặc ước tính — OQ chặng xe máy của ADR-E05, Sang quyết).

## 12. Files to Create/Modify
- `afp-backend/spikes/SPIKE-014-routing-motorbike.md` — tạo mới
- `afp-backend/spikes/SPIKE-014/valhalla/README.md` — tạo mới
