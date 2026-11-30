"""Sample the Environment Agency Flood Map for Planning across each place.

  python3 scripts/geo/fetch-flood.py

For every in-scope city, town, village and Hull suburb in
scripts/data/geo/os-candidates.json (45 minutes or less from HU13 0BG), nine
points are tested: a 3x3 grid over the central 60% of the OS settlement
extent (or a 600 m cross around the centre where OS gives no extent). Each
point is checked against "Flood Zones 2 3 Rivers and Sea" (Environment
Agency, Open Government Licence v3.0) via the Defra OGC API Features service.

Writes scripts/data/geo/flood-samples.json: {os_id: {"points": 9, "fz3": n, "fz2": n}}.
This is a sample, not a property-level assessment: the pages say so.
"""
import json, os, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pyproj import Transformer

URL = "https://environment.data.gov.uk/geoservices/datasets/04532375-a198-476e-985e-0579a0a11b47/ogc/features/v1/collections/Flood_Zones_2_3_Rivers_and_Sea/items?f=application/json&limit=100&bbox={},{},{},{}"
SCOPE = {"East Riding of Yorkshire", "City of Kingston upon Hull", "North Lincolnshire", "North East Lincolnshire", "Lincolnshire"}
tr = Transformer.from_crs("EPSG:27700", "EPSG:4326", always_xy=True)
OUT = "scripts/data/geo/flood-samples.json"

def points(c):
    if c["mbr"]:
        x0, y0, x1, y1 = c["mbr"]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        hw, hh = (x1 - x0) * 0.3, (y1 - y0) * 0.3
        return [(cx + i * hw, cy + j * hh) for i in (-1, 0, 1) for j in (-1, 0, 1)]
    e, n = c["easting"], c["northing"]
    return [(e, n)] + [(e + dx, n + dy) for dx, dy in ((300, 0), (-300, 0), (0, 300), (0, -300), (600, 0), (-600, 0), (0, 600), (0, -600))]

def pip(x, y, ring):
    ins = False; n = len(ring)
    for i in range(n):
        x1, y1 = ring[i][:2]; x2, y2 = ring[(i + 1) % n][:2]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / ((y2 - y1) or 1e-12) + x1:
            ins = not ins
    return ins

def inside(x, y, g):
    polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]] if g["type"] == "Polygon" else []
    return any(pip(x, y, p[0]) and not any(pip(x, y, h) for h in p[1:]) for p in polys)

def zone(pt):
    lon, lat = tr.transform(*pt)
    d = 0.00005
    for a in range(4):
        try:
            req = urllib.request.Request(URL.format(lon - d, lat - d, lon + d, lat + d), headers={"User-Agent": "eyr-location-registry/1.0"})
            feats = json.load(urllib.request.urlopen(req, timeout=60))["features"]
            # The service filters on each feature's bounding box, not its
            # shape, so test the point against the geometry here.
            zs = {f["properties"].get("flood_zone") for f in feats if inside(lon, lat, f["geometry"])}
            return "FZ3" if "FZ3" in zs else "FZ2" if "FZ2" in zs else None
        except Exception as e:
            time.sleep(2 * (a + 1))
    return "error"

def main():
    cands = json.load(open("scripts/data/geo/os-candidates.json"))
    done = json.load(open(OUT)) if os.path.exists(OUT) else {}
    todo = [c for c in cands if c["drive_min"] <= 45 and (c["county_unitary"] or c["district"]) in SCOPE
            and c["local_type"] in ("City", "Town", "Village", "Suburban Area", "Hamlet", "Other Settlement") and c["os_id"] not in done]
    print(len(todo), "places to sample")
    with ThreadPoolExecutor(9) as ex:
        for i, c in enumerate(todo):
            zs = list(ex.map(zone, points(c)))
            if "error" in zs:
                continue
            done[c["os_id"]] = {"points": len(zs), "fz3": zs.count("FZ3"), "fz2": zs.count("FZ2")}
            if i % 50 == 0:
                print(i); json.dump(done, open(OUT, "w"))
    json.dump(done, open(OUT, "w"), indent=0, sort_keys=True)
    print(len(done), "sampled")

if __name__ == "__main__":
    main()
