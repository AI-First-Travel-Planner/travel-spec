"""SPIKE-014 · Đo Mapbox trên cùng 10 cặp (thay TASK-013 SP-B1) để so với Valhalla.

Token đọc từ biến môi trường MAPBOX_TOKEN (chạy qua measure-mapbox.ps1, token nhập ẩn, không ghi ra đĩa).
Mapbox Product Terms (20/10/2026) §2.10.1 cấm lưu/cache kết quả Navigation API ⇒ script KHÔNG ghi phản hồi,
không ghi thời gian/khoảng cách từng cặp; chỉ in và ghi số tổng hợp: tỷ lệ có tuyến, độ trễ, tỷ số so với Valhalla.

    python -X utf8 SPIKE-014/measure-mapbox.py SPIKE-014/pairs-ha-noi.csv SPIKE-014/results/summary.csv SPIKE-014/results/mapbox-aggregate.json
"""
import csv
import json
import math
import os
import statistics
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

RUNS = 11
# profile Mapbox → profile Valhalla để so
PROFILES = {"driving": "auto", "walking": "pedestrian"}
CITIES = [(21.0285, 105.8542), (16.0678, 108.2208), (15.8801, 108.3380),
          (11.9404, 108.4583), (10.7769, 106.7009), (10.3460, 107.0843)]


def get(url):
    t0 = time.perf_counter()
    try:
        with urllib.request.urlopen(url, timeout=30) as r:
            body, status = json.loads(r.read()), r.status
    except urllib.error.HTTPError as e:
        body, status = {"code": f"http {e.code}"}, e.code
    return status, body, (time.perf_counter() - t0) * 1000


def pct(v, p):
    s = sorted(v)
    return s[max(0, math.ceil(p / 100 * len(s)) - 1)]


def main(pairs_csv, valhalla_csv, out_json):
    token = os.environ.get("MAPBOX_TOKEN")
    if not token:
        sys.exit("Thiếu MAPBOX_TOKEN — chạy qua measure-mapbox.ps1")
    pairs = list(csv.DictReader(open(pairs_csv, encoding="utf-8")))
    val = {(r["profile"], r["pair"]): r for r in csv.DictReader(open(valhalla_csv, encoding="utf-8"))}
    out = {"measuredAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "runsPerRequest": RUNS - 1,
           "note": "Chỉ số tổng hợp; không lưu kết quả từng tuyến (Mapbox Product Terms §2.10.1)", "profiles": {}}
    for mb, vh in PROFILES.items():
        ok, lat_ms, time_ratio, dist_ratio, errors = 0, [], [], [], []
        for p in pairs:
            coords = f"{p['from_lng']},{p['from_lat']};{p['to_lng']},{p['to_lat']}"
            url = (f"https://api.mapbox.com/directions/v5/mapbox/{mb}/{coords}?"
                   + urllib.parse.urlencode({"overview": "full", "geometries": "polyline", "access_token": token}))
            body = None
            for run in range(RUNS):
                status, body, ms = get(url)
                if run > 0:
                    lat_ms.append(ms)
            if status == 200 and body.get("code") == "Ok" and body.get("routes"):
                ok += 1
                r = body["routes"][0]
                v = val.get((vh, p["pair"]))
                if v and v["ok"] == "True":
                    time_ratio.append((r["duration"] / 60) / float(v["minutes"]))
                    dist_ratio.append((r["distance"] / 1000) / float(v["km"]))
            else:
                errors.append(f"cặp {p['pair']}: {body.get('code') if body else status}")
        out["profiles"][mb] = {
            "comparedWithValhalla": vh, "routed": f"{ok}/{len(pairs)}",
            "latencyP50Ms": round(statistics.median(lat_ms), 1), "latencyP95Ms": round(pct(lat_ms, 95), 1),
            "timeRatioMapboxOverValhalla": {"median": round(statistics.median(time_ratio), 2),
                                            "min": round(min(time_ratio), 2), "max": round(max(time_ratio), 2)}
            if time_ratio else None,
            "distanceRatioMapboxOverValhalla": {"median": round(statistics.median(dist_ratio), 2),
                                                "min": round(min(dist_ratio), 2), "max": round(max(dist_ratio), 2)}
            if dist_ratio else None,
            "errors": errors}
        print(mb, out["profiles"][mb])

    coords = ";".join(f"{lng},{lat}" for lat, lng in CITIES)
    url = (f"https://api.mapbox.com/directions-matrix/v1/mapbox/driving/{coords}?"
           + urllib.parse.urlencode({"annotations": "duration,distance", "access_token": token}))
    lat_ms, cells, status = [], 0, None
    for run in range(RUNS):
        status, body, ms = get(url)
        if run > 0:
            lat_ms.append(ms)
    if status == 200 and body.get("code") == "Ok":
        cells = sum(1 for row in body["durations"] for c in row if c is not None)
    out["matrix6x6Driving"] = {"status": status, "cellsWithResult": f"{cells}/36",
                               "latencyP50Ms": round(statistics.median(lat_ms), 1),
                               "latencyP95Ms": round(pct(lat_ms, 95), 1)}
    print("matrix", out["matrix6x6Driving"])
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main(*sys.argv[1:4])
