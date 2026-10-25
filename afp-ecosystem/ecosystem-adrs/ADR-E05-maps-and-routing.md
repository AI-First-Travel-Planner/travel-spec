# ADR-E05: Bản đồ và tuyến đường

**Status**: Proposed · **Scope**: afp-app (`map`, seam bản đồ trong `core`) · afp-backend (`routing`, `integrations`) · `itinerary-api.md` (đường vẽ tuyến, chặng) · Data safety
**Người quyết**: Nhi (P3) · **Đối trọng**: Bình (P2) + agent `Mobile App Builder` · **Chặn**: F-GD1-20, 31, 32, 33 · INT-03 · OQ-01 (phần bản đồ)

> Soạn 24/10/2026. Chủ dự án Sang duyệt thành `Accepted`. Liên quan: ADR-E01 (app), E02 (cache Postgres), E03 (bộ xếp giờ dùng thời gian chặng), E04 (toạ độ, bảng liên tỉnh), E10 (ràng buộc khoá theo chữ ký app).

## Context

- Bản đồ hiển thị địa điểm theo đúng thứ tự lịch trình; địa điểm thiếu toạ độ liệt kê riêng (AC-F31.1, 31.2); dịch vụ bản đồ lỗi thì vẫn xem lịch trình dạng danh sách (AC-F31.3).
- Tuyến giữa hai địa điểm liên tiếp; không lấy được thì báo không có dữ liệu, **không vẽ đường thẳng hay tuyến giả** (AC-F32.2, FR-ATP-41); đoạn thiếu không làm mất đoạn khác (AC-F32.3).
- **Đường vẽ tuyến và thời gian, khoảng cách chặng lấy từ cùng một lần gọi INT-03 ở Backend; App không giữ khoá dịch vụ tuyến đường** (AC-F32.4, DECISIONS v1.3).
- Mỗi chặng đúng một phương tiện theo BRULE-ATP-32 (liên tỉnh: máy bay, tàu hoả, xe khách, ô tô cá nhân; nội thành: đi bộ, xe máy, taxi/xe công nghệ, ô tô cá nhân) (AC-F20.1); thiếu thời gian/khoảng cách/chi phí ⇒ "chưa xác định", phương án vẫn hợp lệ (BRULE-ATP-33, AC-F20.2); có nhãn nguồn hoặc ước tính (NFR-ATP-05, AC-F20.4).
- Thứ tự điểm đến (F-GD1-33, Should) cần so sánh thời gian; thiếu dữ liệu liên tỉnh còn mở (OQ-12).
- Dịch vụ ngoài chỉ gọi từ Backend, trừ bản đồ hiển thị phía App (`ECOSYSTEM-PRD.md` §1). SOW §9.1: bản đồ là phụ thuộc Cao ở cả 3 giai đoạn, **đề xuất có nhà cung cấp dự phòng**; SOW §9 lưu ý 3: không khoá cứng.
- GĐ1 không dùng vị trí thiết bị (vị trí là GĐ3, NFR-ATP-02) — không được để thư viện bản đồ kéo quyền vị trí vào manifest.
- Data safety khai dữ liệu gửi cho nhà cung cấp bản đồ (OQ-17 đóng, AC-F37.5).

## Options

| Tiêu chí | A. Google Maps SDK for Android (plugin `google_maps_flutter`) + Routes API gọi từ Backend | B. Mapbox Maps SDK + Mapbox Directions | C. Bản đồ OSM (MapLibre) + máy chủ định tuyến tự dựng (OSRM/Valhalla) |
|---|---|---|---|
| Đáp ứng FL/NFR | Đủ cho nội thành (đi bộ, ô tô; xe máy cần kiểm vùng hỗ trợ); một lần gọi trả đường vẽ + thời gian + khoảng cách (AC-F32.4) | Đủ; độ phủ định tuyến Việt Nam cần đo | Đủ về chức năng; chất lượng dữ liệu đường Việt Nam phụ thuộc OSM |
| Kịp lịch GĐ1 | Kịp — plugin chính thức `google_maps_flutter` cho Flutter (ADR-E01) | Kịp | Không kịp: phải dựng, nạp dữ liệu, vận hành máy chủ định tuyến |
| Team đã quen | Phổ biến nhất trên Android | Ít hơn | Ít |
| Rủi ro khoá nhà cung cấp | Trung bình — điều khoản buộc hiển thị kết quả Routes trên bản đồ Google; giảm bằng adapter | Trung bình | Thấp |
| Quyền riêng tư / Data safety | Backend gửi toạ độ địa điểm (không phải vị trí người dùng); SDK bản đồ trên app có thu dữ liệu chẩn đoán theo công bố của Google | Tương tự, theo công bố của Mapbox | Không gửi ra ngoài |
| Cách thử nhanh (spike ≤4h) | `google_maps_flutter` vẽ 5 marker + 1 polyline từ backend; gọi Routes 10 cặp ở Đà Nẵng với các phương tiện | Tương tự | — |

## Decision

Chọn **A**, với ranh giới sau:

1. **App — hiển thị:** plugin `google_maps_flutter` (Google Maps SDK for Android) đặt sau một seam duy nhất trong `core` (rule 03 app luật 4). Marker đánh số theo thứ tự lịch trình; polyline giải mã từ đường vẽ do Backend trả (encoded polyline); đoạn không có tuyến hiện nhãn "không có dữ liệu tuyến", không nối thẳng. Tab danh sách luôn có, là đường lui khi bản đồ lỗi (AC-F31.3). **Không** bật lớp "vị trí của tôi", **không** xin quyền vị trí.
2. **Khoá bản đồ trên app:** khoá riêng chỉ bật Maps SDK for Android, giới hạn theo tên gói + SHA-1 chứng chỉ (khoá upload, khoá ký của Play App Signing, khoá debug từng flavor — ADR-E10). Khoá Routes **không** có trong app.
3. **Backend — tuyến và chặng (`routing`):**
   - Gọi Routes API (Compute Routes) **một lần cho mỗi chặng** với phương tiện của chặng; lưu cùng lúc đường vẽ, thời gian, khoảng cách ⇒ một nguồn cho F-GD1-20 và F-GD1-32 (AC-F32.4).
   - Ánh xạ phương tiện: đi bộ → WALK; xe máy → TWO_WHEELER (kiểm vùng hỗ trợ ở spike; không hỗ trợ ⇒ "chưa xác định" cho chặng xe máy, không đổi sang ô tô âm thầm); taxi/xe công nghệ, ô tô cá nhân → DRIVE. Chặng liên tỉnh máy bay, tàu hoả, xe khách: không gọi Routes; lấy bảng `intercity_leg` (ADR-E04), thiếu ⇒ "chưa xác định". Ô tô cá nhân liên tỉnh → DRIVE.
   - Không dùng giao thông thời gian thực (`TRAFFIC_UNAWARE`) để kết quả ổn định, lưu đệm được và tất định cho eval.
   - Chi phí chặng: Routes không cung cấp giá taxi/xe công nghệ ⇒ "chưa xác định" trừ khi có bảng giá có nguồn (ADR-E04).
   - Thứ tự điểm đến (F-GD1-33): ≤5 điểm đến ⇒ vét cạn hoán vị trên ma trận thời gian liên tỉnh; thiếu dữ liệu ⇒ theo OQ-12.
4. **Lưu đệm:** bảng `route_cache` trong Postgres theo (địa điểm đi, địa điểm đến, phương tiện); thời hạn đặt **trong giới hạn điều khoản Google Maps Platform cho Routes** — spike đọc điều khoản và ghi thời hạn vào rule 02 backend; không đọc được điều khoản rõ ⇒ chỉ lưu đệm trong phạm vi một job.
5. **Adapter và dự phòng:** interface `RouteProvider` (thật + mock — ADR-E07). GĐ1 **chưa** tích hợp nhà cung cấp dự phòng thật; adapter giữ chỗ để thêm Mapbox hoặc máy chủ OSM ở GĐ2 (FL-37 dùng định tuyến nhiều hơn). Khi Routes lỗi: chặng "chưa xác định", đoạn bản đồ "không có dữ liệu tuyến" — đúng AC-F20.2, F32.2.
6. **Ghi công:** hiển thị logo/ghi công Google theo yêu cầu SDK; kết quả Routes chỉ hiển thị trên bản đồ Google.

Spike ≤4h (nhóm Nền hoặc Luồng AI, P3 + P2): `google_maps_flutter` với polyline từ backend trên máy thật bản release; Routes cho 10 cặp địa điểm Hà Nội hoặc Đà Nẵng × 4 phương tiện, ghi độ trễ, tỷ lệ có kết quả, xe máy có được hỗ trợ không; đọc điều khoản lưu đệm.

## Consequences

- Tốt: khoá tuyến đường không lộ trên app; một lần gọi cho cả chặng và tuyến nên hai màn không lệch số; lưu đệm giảm độ trễ cho bộ xếp giờ (NFR-ATP-11).
- Tốt: không quyền vị trí ở GĐ1 ⇒ Data safety và xét duyệt Play đơn giản.
- Phải chấp nhận: SOW đề xuất có nhà cung cấp dự phòng — GĐ1 chỉ có adapter, chưa có dự phòng chạy thật; khi Google lỗi, người dùng thấy "chưa xác định"/"không có dữ liệu tuyến".
- Phải chấp nhận: nhiều chặng (xe máy nếu không hỗ trợ, liên tỉnh, chi phí taxi) sẽ là "chưa xác định".

| Hệ / mục | Hệ quả |
|---|---|
| App | Feature `map`; seam bản đồ trong `core`; rule 02 bảng "Dịch vụ phía app" dòng bản đồ; kiểm merged manifest không có quyền vị trí (ADR-E10) |
| Backend | Module `routing`, `route_cache`, adapter Routes + mock; khoá trong Secret Manager (ADR-E02) |
| Contract | `itinerary-api.md`: mỗi chặng có `mode`, `durationMin`/`distanceM` (null + trạng thái khi thiếu), `polyline` (null khi không có tuyến), `source`, `isEstimate` |
| Data safety | App: dữ liệu SDK bản đồ thu theo công bố của Google (đối chiếu khi khai). Backend: gửi toạ độ địa điểm của lịch trình tới Google để tính tuyến — khai trong nhóm chia sẻ với nhà cung cấp bản đồ |

- Việc phát sinh: TASK `spike` bản đồ/tuyến; mục khoá API trong ADR-E10; rule 02 app + backend.

## Câu hỏi mở

- OQ-12 (mở): thứ tự điểm đến khi thiếu thời gian liên tỉnh.
- **Cần OQ mới** (đã nêu ở ADR-E04): khoảng đệm xếp giờ khi chặng thiếu thời gian di chuyển.
- **Cần OQ mới:** chặng xe máy khi Routes không hỗ trợ xe máy ở Việt Nam — giữ "chưa xác định" (đề xuất) hay cho dùng thời gian ô tô kèm nhãn ước tính? Chủ: P1.

## Revisit khi

- Spike cho thấy Routes không hỗ trợ xe máy và tỷ lệ chặng "chưa xác định" làm eval F-GD1-38 không đạt.
- Điều khoản Google không cho lưu đệm đủ lâu để giữ p95 < 60 giây.
- GĐ2 (FL-37 tối ưu mọi điểm dừng) hoặc GĐ3 (FL-23 giờ đến dự kiến) ⇒ đánh giá nhà cung cấp dự phòng thật.
