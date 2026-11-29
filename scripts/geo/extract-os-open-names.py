"""Extract populated places near the EYR base from OS Open Names.

  python3 scripts/geo/extract-os-open-names.py <path-to-unzipped-OpenNames-Data-dir>

Source: OS Open Names (Ordnance Survey, Open Government Licence v3.0),
https://www.ordnancesurvey.co.uk/products/os-open-names . Download the CSV
zip from https://api.os.uk/downloads/v1/products/OpenNames/downloads and
unzip it; pass the Data/ folder. Only the SE, TA, SK and TF tiles are read.

Writes scripts/data/geo/os-candidates.json: every populatedPlace (City, Town,
Village, Hamlet, Suburban Area, Other Settlement) within 70 km straight
line of HU13 0BG. Straight-line distance is only a pre-filter; eligibility
is decided later on road journey time (route-times.py).
"""
import csv, glob, json, math, os, sys
from pyproj import Transformer

BASE_E, BASE_N = 503042, 425887  # HU13 0BG (postcodes.io, ONS Postcode Directory)
RADIUS_M = 70000
KEEP = {"City", "Town", "Village", "Hamlet", "Suburban Area", "Other Settlement"}
HEADER = ["ID","NAMES_URI","NAME1","NAME1_LANG","NAME2","NAME2_LANG","TYPE","LOCAL_TYPE","GEOMETRY_X","GEOMETRY_Y","MOST_DETAIL_VIEW_RES","LEAST_DETAIL_VIEW_RES","MBR_XMIN","MBR_YMIN","MBR_XMAX","MBR_YMAX","POSTCODE_DISTRICT","POSTCODE_DISTRICT_URI","POPULATED_PLACE","POPULATED_PLACE_URI","POPULATED_PLACE_TYPE","DISTRICT_BOROUGH","DISTRICT_BOROUGH_URI","DISTRICT_BOROUGH_TYPE","COUNTY_UNITARY","COUNTY_UNITARY_URI","COUNTY_UNITARY_TYPE","REGION","REGION_URI","COUNTRY","COUNTRY_URI","RELATED_SPATIAL_OBJECT","SAME_AS_DBPEDIA","SAME_AS_GEONAMES"]

def main(data_dir):
    tr = Transformer.from_crs("EPSG:27700", "EPSG:4326", always_xy=True)
    out = []
    files = sorted(glob.glob(os.path.join(data_dir, "S[EK]*.csv")) + glob.glob(os.path.join(data_dir, "T[AF]*.csv")))
    for f in files:
        with open(f, encoding="utf-8-sig") as fh:
            for row in csv.reader(fh):
                r = dict(zip(HEADER, row))
                if r["TYPE"] != "populatedPlace" or r["LOCAL_TYPE"] not in KEEP:
                    continue
                e, n = float(r["GEOMETRY_X"]), float(r["GEOMETRY_Y"])
                d = math.hypot(e - BASE_E, n - BASE_N)
                if d > RADIUS_M:
                    continue
                lon, lat = tr.transform(e, n)
                out.append({
                    "os_id": r["ID"],
                    "name": r["NAME1"],
                    "local_type": r["LOCAL_TYPE"],
                    "easting": int(e), "northing": int(n),
                    "lat": round(lat, 5), "lon": round(lon, 5),
                    "mbr": [int(float(r[k])) for k in ("MBR_XMIN","MBR_YMIN","MBR_XMAX","MBR_YMAX")] if r["MBR_XMIN"] else None,
                    "postcode_district": r["POSTCODE_DISTRICT"] or None,
                    "populated_place": r["POPULATED_PLACE"] or None,
                    "district": r["DISTRICT_BOROUGH"] or None,
                    "county_unitary": r["COUNTY_UNITARY"] or None,
                    "straight_line_km": round(d / 1000, 1),
                })
    out.sort(key=lambda x: x["straight_line_km"])
    os.makedirs("scripts/data/geo", exist_ok=True)
    with open("scripts/data/geo/os-candidates.json", "w") as fh:
        json.dump(out, fh, indent=1)
    from collections import Counter
    print(len(out), Counter(x["local_type"] for x in out))

if __name__ == "__main__":
    main(sys.argv[1])
