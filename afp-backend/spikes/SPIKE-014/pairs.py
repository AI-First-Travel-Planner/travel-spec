"""SPIKE-014 · Lập 10 cặp địa điểm Hà Nội từ mẫu 30 của SPIKE-013 (thay SP-B0 của TASK-013, chưa làm).

Cách chạy (từ afp-backend/spikes):
    python -X utf8 SPIKE-014/pairs.py SPIKE-013/osm-ha-noi-30.csv SPIKE-014/pairs-ha-noi.csv

Chọn tất định: sắp 30 địa điểm theo SHA-256 của "<osm_type>/<osm_id>", ghép 0-1, 2-3, …, 18-19.
Dữ liệu © OpenStreetMap contributors, giấy phép ODbL.
"""
import csv
import hashlib
import sys

rows = list(csv.DictReader(open(sys.argv[1], encoding="utf-8")))
rows.sort(key=lambda r: hashlib.sha256(f"{r['osm_type']}/{r['osm_id']}".encode()).hexdigest())
with open(sys.argv[2], "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["pair", "from_ref", "from_name", "from_lat", "from_lng", "to_ref", "to_name", "to_lat", "to_lng"])
    for i in range(10):
        a, b = rows[2 * i], rows[2 * i + 1]
        w.writerow([i + 1, f"osm:{a['osm_type']}/{a['osm_id']}", a["name_vi"] or a["name"], a["lat"], a["lng"],
                    f"osm:{b['osm_type']}/{b['osm_id']}", b["name_vi"] or b["name"], b["lat"], b["lng"]])
