"""SP-A2: đo độ phủ OSM nội thành Hà Nội. Chạy: python -X utf8 osm-sp-a2.py <ha-noi-poi.geojsonseq> <osm-ha-noi-30.csv>"""
import csv
import hashlib
import json
import math
import re
import sys

BBOX = (105.78, 20.99, 105.89, 21.08)  # lng min, lat min, lng max, lat max
SIGHT = {"attraction", "museum", "gallery", "viewpoint", "zoo", "theme_park"}
FOOD = {"restaurant", "cafe", "fast_food"}
STAY = {"hotel", "hostel", "guest_house", "apartment"}
VI = re.compile("[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]", re.I)


def points(c):
    if isinstance(c[0], (int, float)):
        yield c
    else:
        for x in c:
            yield from points(x)


def load(path):
    out = {}
    for line in open(path, encoding="utf-8"):
        f = json.loads(line)
        t, p = f["id"][0], f["properties"]
        n = int(f["id"][1:])
        kind, oid = ("node", n) if t == "n" else ("way", n) if t == "w" else (
            ("way", n // 2) if n % 2 == 0 else ("relation", (n - 1) // 2))
        if not p.get("name"):
            continue
        g = None
        if p.get("tourism") in SIGHT or "historic" in p or (
                p.get("amenity") == "place_of_worship" and "wikidata" in p):
            g = "tham quan"
        elif p.get("amenity") in FOOD:
            g = "ăn uống"
        elif p.get("tourism") in STAY:
            g = "lưu trú"
        if not g:
            continue
        xs = list(points(f["geometry"]["coordinates"]))
        lng = (min(x[0] for x in xs) + max(x[0] for x in xs)) / 2
        lat = (min(x[1] for x in xs) + max(x[1] for x in xs)) / 2
        if not (BBOX[0] <= lng <= BBOX[2] and BBOX[1] <= lat <= BBOX[3]):
            continue
        out[(kind, oid)] = {"osm_type": kind, "osm_id": oid, "group": g, "lat": round(lat, 6), "lng": round(lng, 6),
                            "tags": p}
    return list(out.values())


def dedupe(rows):
    """Cùng tên trong 50 m thì giữ bản đầu theo (loại OSM, id)."""
    kept = []
    for r in sorted(rows, key=lambda r: (r["osm_type"], r["osm_id"])):
        for k in kept:
            if k["tags"]["name"] == r["tags"]["name"] and math.hypot(
                    (k["lat"] - r["lat"]) * 111320,
                    (k["lng"] - r["lng"]) * 111320 * math.cos(math.radians(r["lat"]))) <= 50:
                break
        else:
            kept.append(r)
    return kept


def website(t):
    return t.get("website") or t.get("contact:website") or ""


CHECKS = [
    ("toạ độ", lambda t: True),
    ("tên tiếng Việt", lambda t: bool(t.get("name:vi") or VI.search(t["name"]))),
    ("opening_hours", lambda t: bool(t.get("opening_hours"))),
    ("website", lambda t: bool(website(t))),
    ("wikidata", lambda t: "wikidata" in t),
]


def table(rows):
    for g in ("tham quan", "ăn uống", "lưu trú", None):
        rs = [r for r in rows if g is None or r["group"] == g]
        print(f"{g or 'tổng'}: n={len(rs)} " + " | ".join(
            f"{n} {sum(c(r['tags']) for r in rs)}/{len(rs)}" for n, c in CHECKS))


def main():
    raw = load(sys.argv[1])
    rows = dedupe(raw)
    sights = [r for r in rows if r["group"] == "tham quan" and "wikidata" in r["tags"]]
    sights.sort(key=lambda r: (r["osm_type"], r["osm_id"]))
    by_hash = lambda r: hashlib.sha256(f"{r['osm_type']}/{r['osm_id']}".encode()).hexdigest()
    food = sorted((r for r in rows if r["group"] == "ăn uống"), key=by_hash)
    stay = sorted((r for r in rows if r["group"] == "lưu trú"), key=by_hash)
    sample = sights[:12] + food[:12] + stay[:6]
    print(f"trước khử trùng {len(raw)}, sau khử trùng {len(rows)}, tham quan có wikidata {len(sights)}")
    print("TOÀN BỘ")
    table(rows)
    print("MẪU 30")
    table(sample)
    with open(sys.argv[2], "w", encoding="utf-8", newline="") as fh:
        w = csv.writer(fh, lineterminator="\n")
        w.writerow("osm_type,osm_id,group,name,name_vi,lat,lng,opening_hours,website,tags_type".split(","))
        for r in sample:
            t = r["tags"]
            kind = "; ".join(f"{k}={t[k]}" for k in ("tourism", "historic", "amenity") if k in t)
            w.writerow([r["osm_type"], r["osm_id"], r["group"], t["name"], t.get("name:vi", ""), r["lat"], r["lng"],
                        t.get("opening_hours", ""), website(t), kind])


main()
