"""Ground conditions under each place from BGS Geology 50k.

  python3 scripts/geo/fetch-geology.py

Source: British Geological Survey, BGS Geology 1:50,000 (superficial deposits
and bedrock), via the BGS Detailed Geology WMS (GetFeatureInfo). Contains
British Geological Survey materials (c) UKRI. Nine points per place (the same
grid as the flood sample). Writes scripts/data/geo/geology.json:
{os_id: {"points": 9, "superficial": {name: n}, "bedrock": {name: n}, "bedrock_formation": {name: n}}}.
"None" in superficial means no superficial deposit is mapped at that point
(bedrock at or near the surface).
"""
import json, os, re, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pyproj import Transformer

W = ("https://map.bgs.ac.uk/arcgis/services/BGS_Detailed_Geology/MapServer/WMSServer?SERVICE=WMS&VERSION=1.3.0"
     "&REQUEST=GetFeatureInfo&LAYERS=BGS.50k.Superficial.deposits,BGS.50k.Bedrock&QUERY_LAYERS=BGS.50k.Superficial.deposits,BGS.50k.Bedrock"
     "&CRS=EPSG:4326&BBOX={},{},{},{}&WIDTH=101&HEIGHT=101&I=50&J=50&INFO_FORMAT=text/xml&STYLES=,&FORMAT=image/png")
OUT = "scripts/data/geo/geology.json"
tr = Transformer.from_crs("EPSG:27700", "EPSG:4326", always_xy=True)
SCOPE = {"East Riding of Yorkshire", "City of Kingston upon Hull", "North Lincolnshire", "North East Lincolnshire", "Lincolnshire"}

def points(c):
    if c["mbr"]:
        x0, y0, x1, y1 = c["mbr"]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        hw, hh = (x1 - x0) * 0.3, (y1 - y0) * 0.3
        return [(cx + i * hw, cy + j * hh) for i in (-1, 0, 1) for j in (-1, 0, 1)]
    e, n = c["easting"], c["northing"]
    return [(e, n)] + [(e + dx, n + dy) for dx, dy in ((300, 0), (-300, 0), (0, 300), (0, -300), (600, 0), (-600, 0), (0, 600), (0, -600))]

def probe(pt):
    lon, lat = tr.transform(*pt)
    d = 0.002
    for a in range(4):
        try:
            req = urllib.request.Request(W.format(lat - d, lon - d, lat + d, lon + d), headers={"User-Agent": "eyr-location-registry/1.0"})
            xml = urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")
            sup = bed = form = None
            for f in re.findall(r"<FIELDS ([^>]*)>", xml):
                at = dict(re.findall(r'(\w+)="([^"]*)"', f))
                if at.get("BGSTYPE") == "Superficial": sup = at.get("LEX_D") + " | " + at.get("RCS_D", "")
                elif "bedrock" in at.get("TYPE_D", ""): bed = at.get("RCS_D"); form = at.get("LEX_D")
            return (sup or "None", bed or "Unknown", form or "Unknown")
        except Exception:
            time.sleep(2 * (a + 1))
    return None

def main():
    cands = json.load(open("scripts/data/geo/os-candidates.json"))
    done = json.load(open(OUT)) if os.path.exists(OUT) else {}
    todo = [c for c in cands if c["drive_min"] <= 45 and (c["county_unitary"] or c["district"]) in SCOPE and c["os_id"] not in done]
    print(len(todo), "places")
    with ThreadPoolExecutor(8) as ex:
        for i, c in enumerate(todo):
            res = list(ex.map(probe, points(c)))
            if any(r is None for r in res):
                continue
            agg = {"points": len(res), "superficial": {}, "bedrock": {}, "bedrock_formation": {}}
            for s, b, f in res:
                agg["superficial"][s] = agg["superficial"].get(s, 0) + 1
                agg["bedrock"][b] = agg["bedrock"].get(b, 0) + 1
                agg["bedrock_formation"][f] = agg["bedrock_formation"].get(f, 0) + 1
            done[c["os_id"]] = agg
            if i % 50 == 0:
                print(i, flush=True); json.dump(done, open(OUT, "w"))
    json.dump(done, open(OUT, "w"), indent=0, sort_keys=True)
    print(len(done), "done")

if __name__ == "__main__":
    main()
