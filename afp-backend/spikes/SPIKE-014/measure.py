"""SPIKE-014 · Đo Valhalla cục bộ: SP-D2 (route, 10 cặp × 3 profile) và SP-D3 (sources_to_targets, 6 điểm đến × auto).

Cách chạy (từ afp-backend/spikes, Valhalla ở http://127.0.0.1:8002):
    python -X utf8 SPIKE-014/measure.py SPIKE-014/pairs-ha-noi.csv SPIKE-014/results

Mỗi lệnh gọi lặp RUNS lần (lần đầu bỏ, coi là làm nóng); độ trễ p50/p95 theo đồng hồ tường phía client.
Ghi: results/route-<profile>-<pair>.json (phản hồi lần cuối), results/summary.csv, results/matrix.json.
Dữ liệu dẫn xuất từ © OpenStreetMap contributors, giấy phép ODbL.
"""
import csv
import json
import math
import os
import statistics
import sys
import time
import urllib.request

BASE = "http://127.0.0.1:8002"
RUNS = 11
PROFILES = ["motor_scooter", "pedestrian", "auto"]
# Tâm 6 điểm đến (toạ độ trung tâm hành chính/du lịch, lấy tay từ OSM) — SP-D3
CITIES = [("ha_noi", 21.0285, 105.8542), ("da_nang", 16.0678, 108.2208), ("hoi_an", 15.8801, 108.3380),
          ("da_lat", 11.9404, 108.4583), ("tp_hcm", 10.7769, 106.7009), ("vung_tau", 10.3460, 107.0843)]


def post(path, body):
    req = urllib.request.Request(BASE + path, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json"})
    t0 = time.perf_counter()
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            data = json.loads(r.read())
            status = r.status
    except urllib.error.HTTPError as e:
        data = json.loads(e.read() or b"{}")
        status = e.code
    return status, data, (time.perf_counter() - t0) * 1000


def pct(values, p):
    s = sorted(values)
    k = max(0, math.ceil(p / 100 * len(s)) - 1)
    return s[k]


def haversine_km(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))


def decode6(s):
    """Giải polyline độ chính xác 1e-6 (Valhalla)."""
    out, i, lat, lng = [], 0, 0, 0
    while i < len(s):
        for which in range(2):
            shift = result = 0
            while True:
                b = ord(s[i]) - 63
                i += 1
                result |= (b & 0x1f) << shift
                shift += 5
                if b < 0x20:
                    break
            d = ~(result >> 1) if result & 1 else result >> 1
            if which == 0:
                lat += d
            else:
                lng += d
        out.append((lat / 1e6, lng / 1e6))
    return out


def encode5(points):
    """Mã hoá polyline 1e-5 (polyline5 của route-api.md §3.1)."""
    out, plat, plng = [], 0, 0
    for lat, lng in points:
        ilat, ilng = round(lat * 1e5), round(lng * 1e5)
        for d in (ilat - plat, ilng - plng):
            v = ~(d << 1) if d < 0 else d << 1
            while v >= 0x20:
                out.append(chr((0x20 | (v & 0x1f)) + 63))
                v >>= 5
            out.append(chr(v + 63))
        plat, plng = ilat, ilng
    return "".join(out)


def main(pairs_csv, outdir):
    os.makedirs(outdir, exist_ok=True)
    pairs = list(csv.DictReader(open(pairs_csv, encoding="utf-8")))
    rows = []
    for profile in PROFILES:
        for p in pairs:
            a = (float(p["from_lat"]), float(p["from_lng"]))
            b = (float(p["to_lat"]), float(p["to_lng"]))
            body = {"locations": [{"lat": a[0], "lon": a[1]}, {"lat": b[0], "lon": b[1]}],
                    "costing": profile, "units": "kilometers", "directions_type": "none"}
            lat_ms, status, data = [], None, None
            for run in range(RUNS):
                status, data, ms = post("/route", body)
                if run > 0:
                    lat_ms.append(ms)
            ok = status == 200 and "trip" in data
            row = {"profile": profile, "pair": p["pair"], "status": status, "ok": ok,
                   "straight_km": round(haversine_km(a, b), 3),
                   "p50_ms": round(statistics.median(lat_ms), 1), "p95_ms": round(pct(lat_ms, 95), 1)}
            if ok:
                s = data["trip"]["summary"]
                shape = data["trip"]["legs"][0]["shape"]
                pts = decode6(shape)
                row.update(km=round(s["length"], 3), minutes=round(s["time"] / 60, 1),
                           kmh=round(s["length"] / (s["time"] / 3600), 1) if s["time"] else None,
                           detour=round(s["length"] / row["straight_km"], 2) if row["straight_km"] else None,
                           shape6_points=len(pts), polyline5_len=len(encode5(pts)))
            else:
                row.update(error=data.get("error") or data.get("status"))
            rows.append(row)
            with open(os.path.join(outdir, f"route-{profile}-{p['pair']}.json"), "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=1)
            print(row)
    keys = ["profile", "pair", "status", "ok", "straight_km", "km", "minutes", "kmh", "detour", "p50_ms", "p95_ms",
            "shape6_points", "polyline5_len", "error"]
    with open(os.path.join(outdir, "summary.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=keys)
        w.writeheader()
        for r in rows:
            w.writerow({k: r.get(k) for k in keys})

    locs = [{"lat": la, "lon": lo} for _, la, lo in CITIES]
    body = {"sources": locs, "targets": locs, "costing": "auto", "units": "kilometers"}
    lat_ms = []
    for run in range(RUNS):
        status, data, ms = post("/sources_to_targets", body)
        if run > 0:
            lat_ms.append(ms)
    matrix = {"status": status, "p50_ms": round(statistics.median(lat_ms), 1), "p95_ms": round(pct(lat_ms, 95), 1),
              "cities": [c[0] for c in CITIES],
              "cells": [[(c.get("distance"), round(c["time"] / 3600, 2) if c.get("time") is not None else None)
                         for c in row] for row in data.get("sources_to_targets", [])]}
    with open(os.path.join(outdir, "matrix.json"), "w", encoding="utf-8") as f:
        json.dump(matrix, f, ensure_ascii=False, indent=1)
    print(json.dumps(matrix, ensure_ascii=False))

    # Hai lần chạy cùng yêu cầu cho cùng kết quả (tất định)
    p = pairs[0]
    body = {"locations": [{"lat": float(p["from_lat"]), "lon": float(p["from_lng"])},
                          {"lat": float(p["to_lat"]), "lon": float(p["to_lng"])}], "costing": "motor_scooter"}
    s1, d1, _ = post("/route", body)
    s2, d2, _ = post("/route", body)
    print("deterministic:", d1["trip"]["summary"] == d2["trip"]["summary"])


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
