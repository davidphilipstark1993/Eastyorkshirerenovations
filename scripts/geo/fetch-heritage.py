"""Download listed buildings and conservation areas around the service area.

  python3 scripts/geo/fetch-heritage.py

Source: Historic England open data (National Heritage List for England,
listed building points; and the national Conservation Areas dataset compiled
from local planning authorities), via Historic England's public ArcGIS
feature services. Licence: Open Government Licence v3.0 (NHLE) and the
Historic England open data terms for the Conservation Areas layer.

Writes:
  scripts/data/geo/listed-buildings.json  [[easting, northing, grade, list_entry, name], ...]
  scripts/data/geo/conservation-areas.json [{name, lpa, rings:[[[e,n],...]]}]
"""
import json, time, urllib.parse, urllib.request

B = "https://services-eu1.arcgis.com/ZOdPfBS3aqqDYPUQ/ArcGIS/rest/services"
ENV = {"xmin": 440000, "ymin": 370000, "xmax": 560000, "ymax": 480000, "spatialReference": {"wkid": 27700}}

def query(url, params):
    out, offset = [], 0
    while True:
        p = dict(params, f="json", geometry=json.dumps(ENV), geometryType="esriGeometryEnvelope",
                 inSR=27700, outSR=27700, spatialRel="esriSpatialRelIntersects",
                 resultOffset=offset, resultRecordCount=2000)
        req = urllib.request.Request(url + "/query", data=urllib.parse.urlencode(p).encode(), headers={"User-Agent": "eyr-location-registry/1.0"})
        for a in range(4):
            try:
                d = json.load(urllib.request.urlopen(req, timeout=120)); break
            except Exception as e:
                print("retry", e); time.sleep(5)
        feats = d.get("features", [])
        out += feats
        if not d.get("exceededTransferLimit") and len(feats) < 2000:
            return out
        offset += len(feats)

lb = query(f"{B}/National_Heritage_List_for_England_NHLE_v02_VIEW/FeatureServer/0", {"where": "1=1", "outFields": "Grade,ListEntry,Name"})
json.dump([[round(f["geometry"]["points"][0][0]), round(f["geometry"]["points"][0][1]), f["attributes"].get("Grade"), f["attributes"].get("ListEntry"), f["attributes"].get("Name")] for f in lb if f.get("geometry", {}).get("points")],
          open("scripts/data/geo/listed-buildings.json", "w"))
ca = query(f"{B}/Conservation_Areas/FeatureServer/0", {"where": "1=1", "outFields": "NAME,LPA,DATE_OF_DE", "maxAllowableOffset": 10})
json.dump([{"name": f["attributes"]["NAME"], "lpa": f["attributes"]["LPA"], "designated": f["attributes"].get("DATE_OF_DE"),
            "rings": [[[round(x), round(y)] for x, y in r] for r in f["geometry"]["rings"]]} for f in ca if f.get("geometry")],
          open("scripts/data/geo/conservation-areas.json", "w"))
print(len(lb), "listed buildings;", len(ca), "conservation areas")
