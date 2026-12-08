# Dựng lại Valhalla cục bộ (SPIKE-014)

Dữ liệu © OpenStreetMap contributors, giấy phép ODbL. Tệp `.osm.pbf` và thư mục tile **không commit**.

## Cần có
- Docker (đo trên Docker 29.10.1, 16 CPU, 12 GB RAM cấp cho Docker).
- Bản trích Geofabrik `vietnam-latest.osm.pbf` mốc dữ liệu **2026-12-01T20:58:13Z**, MD5 `0be38efbf098f01934dfb6894d54ac80` — cùng tệp SPIKE-013. Bản mới hơn cho kết quả khác.
- Ảnh `ghcr.io/valhalla/valhalla-scripted@sha256:dc1af2bbb61dbc9b8fda66a10cd32eaa85cbf473d19506ff73c542053c479fbc` (Valhalla `3.9.3-abbd278e7`, tạo 2026-11-29). Ghim theo digest, không theo `latest`.

## Dựng (PowerShell)
```powershell
New-Item -ItemType Directory -Force D:\osm\valhalla
# tải bản trích (hoặc chép tệp đã có, kiểm MD5)
Invoke-WebRequest https://download.geofabrik.de/asia/vietnam-latest.osm.pbf -OutFile D:\osm\valhalla\vietnam-latest.osm.pbf
docker run -d --name valhalla-spike -p 127.0.0.1:8002:8002 `
  -e serve_tiles=True -e build_admins=True -e build_time_zones=True -e build_elevation=False -e server_threads=4 `
  -v D:\osm\valhalla:/custom_files `
  ghcr.io/valhalla/valhalla-scripted@sha256:dc1af2bbb61dbc9b8fda66a10cd32eaa85cbf473d19506ff73c542053c479fbc
docker logs -f valhalla-spike   # chờ tới khi /status trả 200
```
Để đo ma trận liên tỉnh: sau lần dựng đầu, sửa `custom_files/valhalla.json` → `service_limits.auto.max_matrix_distance` = `2000000.0` (mặc định 400 km), rồi `docker restart valhalla-spike`.

Lần chạy sau dùng lại tile trong `custom_files` (không build lại nếu tệp `.pbf` không đổi). Cổng chỉ mở ở `127.0.0.1`.

## Gọi thử một cặp (kiểm §10: cùng thời gian ±5%)
```powershell
$body = '{"locations":[{"lat":21.049417,"lon":105.865499},{"lat":21.060083,"lon":105.830565}],"costing":"motor_scooter","units":"kilometers"}'
(Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8002/route -ContentType application/json -Body $body).trip.summary
```
So `time` (giây) và `length` (km) với cặp 1 trong `../results/summary.csv`.

## Đo lại toàn bộ
```powershell
cd travel-spec\afp-backend\spikes
python -X utf8 SPIKE-014/pairs.py SPIKE-013/osm-ha-noi-30.csv SPIKE-014/pairs-ha-noi.csv
python -X utf8 SPIKE-014/measure.py SPIKE-014/pairs-ha-noi.csv SPIKE-014/results
```

## Dọn
```powershell
docker rm -f valhalla-spike
```
