"""Road journey times from HU13 0BG to every OS Open Names candidate.

  python3 scripts/geo/route-times.py

Uses the public OSRM demo server (router.project-osrm.org, OpenStreetMap
road data, car profile) Table service, one source (the base) and batches of
destinations. OSRM durations are free-flow estimates: no traffic, no
junction delays beyond the profile's turn penalties. They are recorded as
"osrm-free-flow" estimates, not measured journey times.

Reads and updates scripts/data/geo/os-candidates.json in place, adding
drive_min (rounded minutes), drive_km and routing_status.
"""
import json, time, urllib.request

BASE = (-0.439988, 53.719247)  # HU13 0BG centroid (postcodes.io)
URL = "https://router.project-osrm.org/table/v1/driving/{coords}?sources=0&annotations=duration,distance"
PATH = "scripts/data/geo/os-candidates.json"

def main():
    cands = json.load(open(PATH))
    todo = [c for c in cands if c.get("routing_status") != "ok"]
    for i in range(0, len(todo), 90):
        batch = todo[i:i + 90]
        coords = ";".join([f"{BASE[0]},{BASE[1]}"] + [f"{c['lon']},{c['lat']}" for c in batch])
        for attempt in range(4):
            try:
                req = urllib.request.Request(URL.format(coords=coords), headers={"User-Agent": "eyr-location-registry/1.0"})
                data = json.load(urllib.request.urlopen(req, timeout=60))
                break
            except Exception as e:
                print("retry", i, e); time.sleep(3 * (attempt + 1))
        else:
            raise SystemExit("OSRM failed")
        durs, dists = data["durations"][0][1:], data["distances"][0][1:]
        snaps = data["destinations"][1:]
        for c, du, di, sn in zip(batch, durs, dists, snaps):
            if du is None:
                c["routing_status"] = "no-route"; continue
            c["drive_min"] = round(du / 60)
            c["drive_km"] = round(di / 1000, 1)
            c["snap_m"] = round(sn.get("distance", 0))
            c["routing_status"] = "ok"
        print(f"{i + len(batch)}/{len(todo)}")
        time.sleep(1.2)
    json.dump(cands, open(PATH, "w"), indent=1)

if __name__ == "__main__":
    main()
