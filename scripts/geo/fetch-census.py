"""Census 2021 household data for every statistical area (LSOA) in the registry.

  python3 scripts/geo/fetch-census.py

Source: ONS Census 2021 via Nomis (Open Government Licence v3.0):
  TS054 Tenure (NM_2072_1), TS046 Central heating (NM_2064_1),
  TS007A Age by five-year bands (NM_2020_1), TS052 Occupancy rating for
  bedrooms (NM_2070_1), TS044 Accommodation type (NM_2062_1).

Reads the LSOA and Output Area codes from scripts/data/locations.json and writes
scripts/data/geo/census-lsoa.json: {lsoa: {table: {category: count}}}.
build-registry.py then aggregates these per place.
"""
import csv, io, json, os, time, urllib.request

TABLES = {"accommodation": "NM_2062_1", "tenure": "NM_2072_1", "heating": "NM_2064_1", "age": "NM_2020_1", "occupancy": "NM_2070_1"}
OUT = "scripts/data/geo/census-lsoa.json"

def fetch(dataset, codes):
    url = f"https://www.nomisweb.co.uk/api/v01/dataset/{dataset}.data.csv?date=latest&measures=20100&geography={','.join(codes)}"
    for a in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "eyr-location-registry/1.0"})
            return list(csv.DictReader(io.StringIO(urllib.request.urlopen(req, timeout=120).read().decode("utf-8-sig"))))
        except Exception as e:
            print("retry", e); time.sleep(5 * (a + 1))
    raise SystemExit("Nomis failed")

def main():
    reg = json.load(open("scripts/data/locations.json"))
    codes = sorted({c for l in reg["locations"] if l.get("housing") for c in l["housing"]["lsoas"]} | {c for l in reg["locations"] for c in l.get("output_areas") or []})
    out = json.load(open(OUT)) if os.path.exists(OUT) else {}
    for name, ds in TABLES.items():
        todo = [c for c in codes if name not in out.get(c, {})]
        for i in range(0, len(todo), 80):
            for r in fetch(ds, todo[i:i + 80]):
                cat = next(v for k, v in r.items() if k.startswith("C2021") and k.endswith("_NAME"))
                out.setdefault(r["GEOGRAPHY_CODE"], {}).setdefault(name, {})[cat] = int(float(r["OBS_VALUE"] or 0))
            time.sleep(0.5)
        print(name, "done")
    json.dump(out, open(OUT, "w"), indent=0, sort_keys=True)
    print(len(out), "LSOAs")

if __name__ == "__main__":
    main()
