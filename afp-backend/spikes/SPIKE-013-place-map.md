# SPIKE-013: Nguồn dữ liệu địa điểm và Mapbox

Theo `afp-backend/docs/specs/tasks/TASK-013.md`. Dữ liệu © OpenStreetMap contributors, giấy phép ODbL.

| Mục | Trạng thái |
|---|---|
| SP-A2 Độ phủ OSM | xong 03/12/2026, khác phiếu ở nguồn lấy (xem dưới) |
| SP-C Đề xuất ADR-E04 | xong 03/12/2026 cho phần OSM; phần đánh giá chờ SP-A1 |
| SP-A1, SP-A3, SP-B0, SP-B1, SP-B2, SP-B3 | chưa làm |

## SP-A2. Độ phủ OSM, nội thành Hà Nội

**Khác phiếu.** Phiếu ghi lấy qua Overpass API. Ngày 02–03/12/2026 `overpass-api.de` trả 502 (đầy hàng đợi), kể cả truy vấn nhỏ; hai máy chủ khác trả 504 hoặc không phản hồi. Nên dùng bản trích Geofabrik và lọc tại máy. Truy vấn tương đương ở `SPIKE-013/overpass-ha-noi.ql`, **chưa chạy được lần nào**, nên mục kiểm "chạy lại truy vấn Overpass, ra cùng số ±10%" chưa đạt.

**Nguồn:** `vietnam-latest.osm.pbf` (Geofabrik, 334.910.473 byte, MD5 `0be38efbf098f01934dfb6894d54ac80` khớp, mốc dữ liệu 2026-12-01T20:58:13Z). Không commit.

**Cách dựng lại** (`osmium` 1.13.1 trong container tạm):

```
osmium extract -s smart -b 105.78,20.99,105.89,21.08 -o ha-noi.osm.pbf vietnam-latest.osm.pbf
osmium tags-filter -o ha-noi-poi.osm.pbf ha-noi.osm.pbf nwr/tourism=attraction,museum,gallery,viewpoint,zoo,theme_park,hotel,hostel,guest_house,apartment nwr/historic nwr/amenity=place_of_worship,restaurant,cafe,fast_food
osmium export -f geojsonseq -x print_record_separator=false -u type_id -o ha-noi-poi.geojsonseq ha-noi-poi.osm.pbf
python -X utf8 osm-sp-a2.py ha-noi-poi.geojsonseq osm-ha-noi-30.csv
```

**Chọn mẫu 30** (không ưu tiên địa điểm đủ trường): địa điểm có tên, tâm nằm trong khung; khử trùng cùng tên trong 50 m; 12 tham quan đầu có thẻ `wikidata` theo (loại OSM, id); 12 ăn uống và 6 lưu trú theo SHA-256 của `loại/id`. Danh sách: `SPIKE-013/osm-ha-noi-30.csv`.

Số địa điểm: 3.335 trước khử trùng, 3.305 sau khử trùng.

**Mẫu 30**

| Nhóm | n | Toạ độ | Tên tiếng Việt | `opening_hours` | Website | Loại đúng (xem tên) |
|---|---|---|---|---|---|---|
| Tham quan | 12 | 12 | 11 | 3 | 2 | 12 |
| Ăn uống | 12 | 12 | 5 | 4 | 2 | 11, chưa rõ 1 (KPub) |
| Lưu trú | 6 | 6 | 2 | 0 | 1 | 4, chưa rõ 2 (Nhà nghỉ Sao Mai, RedDoorz) |
| Tổng | 30 | 30 (100%) | 18 (60%) | 7 (23%) | 5 (17%) | 27, chưa rõ 3 |

**Toàn bộ kết quả lọc**

| Nhóm | n | Toạ độ | Tên tiếng Việt | `opening_hours` | Website | `wikidata` |
|---|---|---|---|---|---|---|
| Tham quan | 198 | 198 | 179 (90%) | 23 (12%) | 12 (6%) | 49 |
| Ăn uống | 2.418 | 2.418 | 1.380 (57%) | 471 (19%) | 228 (9%) | 0 |
| Lưu trú | 689 | 689 | 373 (54%) | 34 (5%) | 123 (18%) | 4 |

**Giới hạn**
- "Tên tiếng Việt" = có `name:vi` hoặc tên có dấu; tên riêng nước ngoài hoặc tên thương hiệu không dấu tính là không có.
- "Loại đúng" chỉ xem tên và thẻ, chưa đối chiếu ngoài thực địa. Giờ mở cửa trong OSM chưa đối chiếu trang chính thức.
- Mẫu tham quan chỉ lấy địa điểm có `wikidata` (nổi tiếng), nên độ phủ giờ mở cửa cao hơn toàn bộ (3/12 so với 12%).
- OSM không có đánh giá; thời lượng tham quan và giá vé chưa đo.

## SP-C. Đề xuất ADR-E04

1. Danh tính và toạ độ lấy từ OSM: 30/30 mẫu có toạ độ, số lượng vượt mục tiêu bước 1 (25 · 20 · 9).
2. Giờ mở cửa, giá, thời lượng nhập tay có URL và ngày: OSM chỉ có giờ ở 12% · 19% · 5%; giá và thời lượng chưa đo.
3. Đánh giá để `NULL` tới khi có nguồn cho lưu. Đây là đường tạm, không phải kết luận "không có nguồn": điều khoản Foursquare, Tripadvisor (SP-A1) chưa đọc. Hệ quả: BRULE-ATP-29 chưa đáp ứng.

Đã đưa vào ADR-E04, mục "Nguồn đã chọn".
