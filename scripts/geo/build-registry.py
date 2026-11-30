"""Build the master location registry: scripts/data/locations.json

  python3 scripts/geo/build-registry.py <VOA dir with CTSOP3.1/ and CTSOP4.1/>

Inputs (all committed except the VOA CSVs, which are large):
  scripts/data/geo/os-candidates.json   OS Open Names + OSRM drive times
  scripts/data/geo/listed-buildings.json, conservation-areas.json (Historic England)
  scripts/geo/seeds.json                the brief's seed list, by cluster
  scripts/geo/overrides.json            hand decisions (aliases, clusters, exclusions)
  VOA Council Tax stock of properties 2025, CTSOP3.1 (type) and CTSOP4.1
  (build period), LSOA level: https://www.gov.uk/government/statistics/council-tax-stock-of-properties-2025
  postcodes.io reverse geocoding (ONS Postcode Directory) for parish, ward,
  LSOA and rural-urban class; cached in scripts/data/geo/postcodes-cache.json

Nothing here is invented: every field is copied from a source or computed
from one, and fields with no source stay null.
"""
import csv, json, math, os, re, sys, time, urllib.request
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.chdir(ROOT)
G = "scripts/data/geo"
MAX_MIN = 45
SCOPE = {"East Riding of Yorkshire", "City of Kingston upon Hull", "North Lincolnshire", "North East Lincolnshire"}
LINCS_ALLOW = {"Caistor", "North Kelsey", "South Kelsey", "Keelby"}  # Lincolnshire (West Lindsey) places named in the brief

def slugify(s):
    s = s.lower().replace("&", "and").replace("'", "")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")

def norm(s):
    return re.sub(r"[^a-z]", "", s.lower().replace("-upon-", "upon").replace(" upon ", "upon").replace(" on ", "on"))

cands = json.load(open(f"{G}/os-candidates.json"))
seeds = json.load(open("scripts/geo/seeds.json"))
ov = json.load(open("scripts/geo/overrides.json"))
listed = json.load(open(f"{G}/listed-buildings.json"))
cas = json.load(open(f"{G}/conservation-areas.json"))

def county(c):
    return c["county_unitary"] or c["district"] or ""

def in_scope_area(c):
    return county(c) in SCOPE or (county(c) == "Lincolnshire" and c["name"] in LINCS_ALLOW)

# ---------------------------------------------------------------- seeds
seed_cluster = {}
for cl, names in seeds.items():
    for n in names:
        seed_cluster[n] = cl

# Resolve each seed to one OS record (nearest in-scope record of that name).
by_norm = defaultdict(list)
for c in cands:
    by_norm[norm(c["name"])].append(c)
    if c["name"] in ov.get("os_name_aliases", {}).values():
        pass
seed_match = {}
for n in seed_cluster:
    key = ov["seed_to_os"].get(n, re.sub(r" \(.*\)", "", n))
    if key is None:
        seed_match[n] = None; continue
    opts = [c for c in by_norm.get(norm(key), []) if in_scope_area(c)]
    if n in ov.get("seed_county", {}):
        opts = [c for c in opts if county(c) == ov["seed_county"][n]]
    opts.sort(key=lambda c: c["drive_min"])
    seed_match[n] = opts[0] if opts else None

# ---------------------------------------------------------------- postcodes.io
cache_path = f"{G}/postcodes-cache.json"
cache = json.load(open(cache_path)) if os.path.exists(cache_path) else {}

_tr = None
def sample_points(c):
    """Centroid, plus a 5x5 grid over the OS extent for towns and cities,
    so a town's housing profile is not taken from one statistical area."""
    global _tr
    pts = [(c["lon"], c["lat"])]
    if c["local_type"] in ("Town", "City") and c["mbr"]:
        if _tr is None:
            from pyproj import Transformer
            _tr = Transformer.from_crs("EPSG:27700", "EPSG:4326", always_xy=True)
        x0, y0, x1, y1 = c["mbr"]
        for i in range(5):
            for j in range(5):
                lon, lat = _tr.transform(x0 + (x1 - x0) * (i + 0.5) / 5, y0 + (y1 - y0) * (j + 0.5) / 5)
                pts.append((round(lon, 5), round(lat, 5)))
    return pts

def reverse(points):
    todo = [p for p in points if f"{p[0]:.5f},{p[1]:.5f}" not in cache]
    for i in range(0, len(todo), 100):
        chunk = todo[i:i + 100]
        body = json.dumps({"geolocations": [{"longitude": x, "latitude": y, "radius": 2000, "limit": 1} for x, y in chunk]}).encode()
        for a in range(4):
            try:
                req = urllib.request.Request("https://api.postcodes.io/postcodes", data=body, headers={"Content-Type": "application/json", "User-Agent": "eyr-location-registry/1.0"})
                res = json.load(urllib.request.urlopen(req, timeout=60))["result"]; break
            except Exception as e:
                print("retry", e); time.sleep(3)
        for (x, y), r in zip(chunk, res):
            hit = (r.get("result") or [None])[0]
            cache[f"{x:.5f},{y:.5f}"] = None if not hit else {
                k: hit.get(k) for k in ("postcode", "parish", "admin_ward", "admin_district", "bua", "ruc21", "lsoa21", "msoa21")
            } | {"lsoa_code": hit.get("codes", {}).get("lsoa"), "parish_code": hit.get("codes", {}).get("parish")}
        time.sleep(0.5)
    json.dump(cache, open(cache_path, "w"), indent=0, sort_keys=True)

# ---------------------------------------------------------------- Output Areas
# Census Output Areas (about 125 households each) covering a place: every
# postcode within 250 m of nine points across its OS extent. Small villages
# that share one LSOA get their own figures this way.
oa_cache_path = f"{G}/oa-cache.json"
oa_cache = json.load(open(oa_cache_path)) if os.path.exists(oa_cache_path) else {}

def oa_points(c):
    if c["mbr"]:
        x0, y0, x1, y1 = c["mbr"]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        hw, hh = (x1 - x0) * 0.3, (y1 - y0) * 0.3
        pts = [(cx + i * hw, cy + j * hh) for i in (-1, 0, 1) for j in (-1, 0, 1)]
    else:
        e, n = c["easting"], c["northing"]
        pts = [(e, n), (e + 250, n), (e - 250, n), (e, n + 250), (e, n - 250)]
    from pyproj import Transformer
    tr = Transformer.from_crs("EPSG:27700", "EPSG:4326", always_xy=True)
    return [tuple(round(v, 5) for v in tr.transform(x, y)) for x, y in pts]

def collect_oas(places):
    todo = sorted({p for c in places for p in oa_points(c) if f"{p[0]:.5f},{p[1]:.5f}" not in oa_cache})
    for i in range(0, len(todo), 100):
        chunk = todo[i:i + 100]
        body = json.dumps({"geolocations": [{"longitude": x, "latitude": y, "radius": 250, "limit": 20} for x, y in chunk]}).encode()
        for a in range(4):
            try:
                req = urllib.request.Request("https://api.postcodes.io/postcodes", data=body, headers={"Content-Type": "application/json", "User-Agent": "eyr-location-registry/1.0"})
                res = json.load(urllib.request.urlopen(req, timeout=60))["result"]; break
            except Exception as e:
                print("retry", e); time.sleep(3)
        for (x, y), r in zip(chunk, res):
            oa_cache[f"{x:.5f},{y:.5f}"] = [[h["postcode"], h.get("oa21") or h.get("codes", {}).get("oa21"), h.get("admin_district")] for h in (r.get("result") or [])]
        time.sleep(0.4)
    json.dump(oa_cache, open(oa_cache_path, "w"), indent=0, sort_keys=True)

def place_oas(c, district):
    hits = [h for p in oa_points(c) for h in (oa_cache.get(f"{p[0]:.5f},{p[1]:.5f}") or [])]
    return sorted({h[1] for h in hits if h[1] and (not district or h[2] == district)})

# ---------------------------------------------------------------- VOA
def load_voa(voa_dir):
    bp, ty = {}, {}
    with open(os.path.join(voa_dir, "CTSOP4.1/CTSOP4_1_2025_03_31.csv"), encoding="utf-8-sig") as fh:
        for r in csv.DictReader(fh):
            if r["geography"] == "LSOA" and r["band"] == "All":
                bp[r["ecode"]] = r
    with open(os.path.join(voa_dir, "CTSOP3.1/CTSOP3_1_2025_03_31.csv"), encoding="utf-8-sig") as fh:
        for r in csv.DictReader(fh):
            if r["geography"] == "LSOA" and r["band"] == "All":
                ty[r["ecode"]] = r
    return bp, ty

def num(v):
    try: return int(v)
    except: return 0

def voa_profile(codes, bp, ty):
    tot = defaultdict(int); typ = defaultdict(int)
    for code in codes:
        r = bp.get(code)
        if r:
            for k, v in r.items():
                if k.startswith("bp_") or k == "all_properties": tot[k] += num(v)
        t = ty.get(code)
        if t:
            for k in ("bungalow_total", "flat_mais_total", "house_terraced_total", "house_semi_total", "house_detached_total", "all_properties"):
                typ[k] += num(t[k])
    if not tot.get("all_properties"):
        return None
    yrs = lambda ks: sum(tot.get(k, 0) for k in ks)
    after2000 = [k for k in tot if re.match(r"bp_(2000_2008|20[1-2][0-9])$", k)] + ["bp_2009"]
    bands = {
        "pre_1919": yrs(["bp_pre_1900", "bp_1900_1918"]),
        "1919_1944": yrs(["bp_1919_1929", "bp_1930_1939"]),
        "1945_1972": yrs(["bp_1945_1954", "bp_1955_1964", "bp_1965_1972"]),
        "1973_1999": yrs(["bp_1973_1982", "bp_1983_1992", "bp_1993_1999"]),
        "2000_on": yrs(sorted(set(after2000))),
        "unknown": tot.get("bp_unkw", 0),
    }
    known = sum(v for k, v in bands.items() if k != "unknown") or 1
    alltyp = typ.get("all_properties") or 1
    return {
        "lsoas": sorted(codes),
        "properties": tot["all_properties"],
        "build_period_pct": {k: round(100 * v / known) for k, v in bands.items() if k != "unknown"},
        "type_pct": {
            "bungalow": round(100 * typ["bungalow_total"] / alltyp),
            "flat": round(100 * typ["flat_mais_total"] / alltyp),
            "terraced": round(100 * typ["house_terraced_total"] / alltyp),
            "semi": round(100 * typ["house_semi_total"] / alltyp),
            "detached": round(100 * typ["house_detached_total"] / alltyp),
        },
    }

# ---------------------------------------------------------------- coast
# Approximate shorelines (lon, lat), traced at roughly 1-3 km intervals from
# OS mapping: the North Sea coast from Bridlington to Spurn and Cleethorpes to
# Tetney, and both banks of the Humber to Trent Falls. Accurate to about a
# kilometre, so the pages only ever say "about N km".
NORTH_SEA = [(-0.19, 54.083), (-0.205, 53.977), (-0.158, 53.912), (-0.135, 53.876), (-0.08, 53.83), (-0.01, 53.77), (0.035, 53.73), (0.06, 53.705), (0.12, 53.65), (0.14, 53.62), (0.11, 53.58)], [(-0.02, 53.56), (0.02, 53.52), (0.04, 53.49)]
HUMBER = [(0.11, 53.58), (0.0, 53.67), (-0.23, 53.72), (-0.33, 53.74), (-0.44, 53.715), (-0.51, 53.715), (-0.57, 53.72), (-0.67, 53.715), (-0.70, 53.70)], [(-0.70, 53.70), (-0.63, 53.71), (-0.59, 53.69), (-0.50, 53.68), (-0.43, 53.70), (-0.36, 53.70), (-0.31, 53.70), (-0.24, 53.68), (-0.21, 53.65), (-0.19, 53.62), (-0.07, 53.58), (-0.02, 53.56)]
_btr = None
def _bng(lon, lat):
    global _btr
    if _btr is None:
        from pyproj import Transformer
        _btr = Transformer.from_crs("EPSG:4326", "EPSG:27700", always_xy=True)
    return _btr.transform(lon, lat)
def line_km(c, lines):
    best = 1e9
    for line in lines:
        pts = [_bng(*p) for p in line]
        for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
            dx, dy = x2 - x1, y2 - y1
            t = max(0, min(1, ((c["easting"] - x1) * dx + (c["northing"] - y1) * dy) / ((dx * dx + dy * dy) or 1)))
            best = min(best, math.hypot(c["easting"] - (x1 + t * dx), c["northing"] - (y1 + t * dy)))
    return round(best / 1000, 1)

# ---------------------------------------------------------------- census 2021
_census = None
def census_has(codes):
    global _census
    if _census is None:
        path = f"{G}/census-lsoa.json"
        _census = json.load(open(path)) if os.path.exists(path) else {}
    return all(c in _census and "accommodation" in _census[c] for c in codes)

def census_profile(codes, level="LSOA"):
    """ONS Census 2021 (Nomis) household tenure, central heating, age 65+
    and bedroom occupancy, summed over the place's LSOAs."""
    global _census
    if _census is None:
        path = f"{G}/census-lsoa.json"
        _census = json.load(open(path)) if os.path.exists(path) else {}
    tot = defaultdict(lambda: defaultdict(int))
    for code in codes:
        for table, cats in (_census.get(code) or {}).items():
            for k, v in cats.items():
                tot[table][k] += v
    if not tot:
        return None
    pc = lambda n, d: round(100 * n / d) if d else None
    t, h, a, o = tot["tenure"], tot["heating"], tot["age"], tot["occupancy"]
    th = t.get("Total: All households", 0)
    hh = h.get("Total: All households", 0)
    oh = o.get("Total: All households", 0)
    people = a.get("Total", 0)
    over65 = sum(v for k, v in a.items() if re.match(r"Aged (6[5-9]|[7-9]\d) ", k) or k.startswith("Aged 85"))
    acc = tot["accommodation"]
    ah = acc.get("Total", 0) or acc.get("Total: All households", 0)
    return {
        "level": level,
        "areas": len(codes),
        "households": th,
        "accommodation_pct": {"detached": pc(acc.get("Detached", 0), ah), "semi": pc(acc.get("Semi-detached", 0), ah), "terraced": pc(acc.get("Terraced", 0), ah), "flat": pc(sum(v for k, v in acc.items() if k.startswith("In a purpose-built") or k.startswith("Part of a") or k.startswith("Part of another") or k.startswith("In a commercial")), ah)} if ah else None,
        "tenure_pct": {"owned": pc(t.get("Owned", 0) + t.get("Shared ownership", 0), th), "social_rented": pc(t.get("Social rented", 0), th), "private_rented": pc(t.get("Private rented", 0) + t.get("Lives rent free", 0), th)},
        "heating_pct": {"mains_gas": pc(h.get("Mains gas only", 0), hh), "oil": pc(h.get("Oil only", 0), hh), "bottled_gas": pc(h.get("Tank or bottled gas only", 0), hh), "electric": pc(h.get("Electric only", 0), hh), "none": pc(h.get("No central heating", 0), hh), "renewable": pc(h.get("Renewable energy only", 0) + h.get("Two or more types of central heating (including renewable energy)", 0), hh), "multiple": pc(h.get("Two or more types of central heating (not including renewable energy)", 0), hh)},
        "aged_65_plus_pct": pc(over65, people),
        "occupancy_pct": {"spare_2_plus": pc(o.get("Occupancy rating of bedrooms: +2 or more", 0), oh), "short_of_bedrooms": pc(o.get("Occupancy rating of bedrooms: -1", 0) + o.get("Occupancy rating of bedrooms: -2 or less", 0), oh)},
    }

# ---------------------------------------------------------------- heritage
def pip(x, y, ring):
    inside = False; n = len(ring)
    for i in range(n):
        x1, y1 = ring[i]; x2, y2 = ring[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / ((y2 - y1) or 1e-9) + x1:
            inside = not inside
    return inside

def box(c, pad):
    if c["mbr"]:
        x0, y0, x1, y1 = c["mbr"]
        return (x0 - pad, y0 - pad, x1 + pad, y1 + pad)
    r = 600
    return (c["easting"] - r, c["northing"] - r, c["easting"] + r, c["northing"] + r)

SMALL = {"a", "an", "and", "at", "by", "for", "in", "of", "on", "the", "to", "with", "and"}
def tidy(name):
    """Historic England names are partly upper case; make them readable."""
    if not name:
        return name
    if name.upper() != name:
        return name[0].upper() + name[1:]
    words = name.lower().split()
    out = [w if (i and w in SMALL) else (w[:1].upper() + w[1:]) for i, w in enumerate(words)]
    return re.sub(r"\bSt\b", "St", " ".join(out)).replace(" And ", " and ")

def heritage(c):
    x0, y0, x1, y1 = box(c, 150)
    grades = defaultdict(int)
    notable = []
    for e, n, g, entry, name in listed:
        if x0 <= e <= x1 and y0 <= n <= y1:
            grades[g or "?"] += 1
            notable.append({"name": tidy(name), "grade": g, "list_entry": entry})
    rank = {"I": 0, "II*": 1, "II": 2}
    notable.sort(key=lambda x: (rank.get(x["grade"], 3), x["list_entry"] or 0))
    found = []
    bx0, by0, bx1, by1 = box(c, 100)
    for ca in cas:
        hit = any(pip(c["easting"], c["northing"], r) for r in ca["rings"])
        if not hit:
            hit = any(bx0 <= x <= bx1 and by0 <= y <= by1 for r in ca["rings"] for x, y in r)
        if hit:
            found.append({"name": ca["name"], "lpa": ca["lpa"], "designated": ca.get("designated"), "contains_centre": any(pip(c["easting"], c["northing"], r) for r in ca["rings"])})
    return {"listed_total": sum(grades.values()), "listed_by_grade": dict(grades), "listed_notable": notable[:12], "conservation_areas": found}

# ---------------------------------------------------------------- clusters
CLUSTER_OF_SEED_GROUP = ov["cluster_of_seed_group"]

def main(voa_dir):
    bp, ty = load_voa(voa_dir)
    global flood
    flood = json.load(open(f"{G}/flood-samples.json")) if os.path.exists(f"{G}/flood-samples.json") else {}
    global geology
    geology = json.load(open(f"{G}/geology.json")) if os.path.exists(f"{G}/geology.json") else {}
    pool = [c for c in cands if in_scope_area(c)]
    seed_ids = {}
    for n, c in seed_match.items():
        if c: seed_ids.setdefault(c["os_id"], []).append(n)
    # Every in-scope candidate within 50 min goes in the registry (50 so the
    # report can list near-miss places "outside the boundary").
    reg = [c for c in pool if c["drive_min"] <= MAX_MIN + 5 or c["os_id"] in seed_ids]
    reverse([p for c in reg for p in sample_points(c)])
    collect_oas([c for c in reg if c["drive_min"] <= MAX_MIN])

    # seed-group cluster for seed places, then nearest seed for the rest
    seeded = []
    for c in reg:
        names = seed_ids.get(c["os_id"])
        if names:
            grp = seed_cluster[names[0]]
            c["_cluster"] = ov["cluster_by_place"].get(c["name"], CLUSTER_OF_SEED_GROUP[grp])
            seeded.append(c)
    for c in reg:
        if "_cluster" in c: continue
        if county(c) == "City of Kingston upon Hull":
            c["_cluster"] = "hull"; continue
        if county(c) in ("North East Lincolnshire", "Lincolnshire"):
            c["_cluster"] = "north-east-lincolnshire"; continue
        near = min(seeded, key=lambda s: (s["easting"] - c["easting"]) ** 2 + (s["northing"] - c["northing"]) ** 2)
        c["_cluster"] = ov["cluster_by_place"].get(c["name"], near["_cluster"])
    for c in reg:
        if county(c) in ("North East Lincolnshire", "Lincolnshire"):
            c["_cluster"] = "north-east-lincolnshire"
        elif county(c) == "North Lincolnshire":
            c["_cluster"] = "north-lincolnshire"

    # slugs: plain name, disambiguated where two registry places share it
    names = defaultdict(list)
    for c in reg: names[slugify(c["name"])].append(c)
    out = []
    for c in reg:
        s = slugify(c["name"])
        if c["name"] in ov["slug"]:
            s = ov["slug"][c["name"]] if isinstance(ov["slug"][c["name"]], str) else ov["slug"][c["name"]].get(county(c), s)
        elif len(names[s]) > 1:
            same = [o for o in names[s] if o["postcode_district"] == c["postcode_district"]]
            s = f"{s}-{(c['postcode_district'] or '').lower()}" + (f"-{same.index(c) + 1}" if len(same) > 1 else "")
        pc = cache.get(f"{c['lon']:.5f},{c['lat']:.5f}") or {}
        codes = {h["lsoa_code"] for h in (cache.get(f"{x:.5f},{y:.5f}") for x, y in sample_points(c)) if h and h.get("lsoa_code")}
        if c["local_type"] in ("Town", "City"):
            # keep only grid points inside the same authority as the centre
            codes = {h["lsoa_code"] for h in (cache.get(f"{x:.5f},{y:.5f}") for x, y in sample_points(c)) if h and h.get("lsoa_code") and h.get("admin_district") == pc.get("admin_district")}
        prof = voa_profile(sorted(codes), bp, ty)
        oas = place_oas(c, pc.get("admin_district")) if c["local_type"] in ("Village", "Suburban Area", "Hamlet", "Other Settlement") else []
        cen = census_profile(oas, "output areas") if oas and census_has(oas) else census_profile(sorted(codes), "LSOA")
        within = c["drive_min"] <= MAX_MIN
        status = "within-boundary" if within else "outside-boundary"
        excl = ov["exclude"].get(c["name"])
        rec = {
            "slug": s,
            "name": ov["display_name"].get(c["name"], c["name"]),
            "os_name": c["name"],
            "os_id": c["os_id"],
            "settlement_type": c["local_type"],
            "county": "Lincolnshire (West Lindsey)" if county(c) == "Lincolnshire" else county(c),
            "council": county(c),
            "parish": pc.get("parish"),
            "ward": pc.get("admin_ward"),
            "built_up_area": pc.get("bua"),
            "rural_urban_2021": pc.get("ruc21"),
            "postcode_district": c["postcode_district"],
            "parent_place": c["populated_place"],
            "lat": c["lat"], "lon": c["lon"], "easting": c["easting"], "northing": c["northing"],
            "mbr": c["mbr"],
            "drive_min": c["drive_min"], "drive_km": c["drive_km"],
            "routing": {"method": "osrm-free-flow", "source": "router.project-osrm.org (OpenStreetMap)", "origin": "HU13 0BG", "snap_m": c.get("snap_m")},
            "straight_line_km": c["straight_line_km"],
            "cluster": c["_cluster"],
            "seed_names": seed_ids.get(c["os_id"], []),
            "boundary_status": status,
            "exclusion": excl,
            "housing": prof,
            "output_areas": oas,
            "census": cen,
            "heritage": heritage(c),
            "flood": flood.get(c["os_id"]),
            "geology": geology.get(c["os_id"]),
            "coast_km": line_km(c, NORTH_SEA),
            "humber_km": line_km(c, HUMBER),
        }
        out.append(rec)

    # Two different places with the same name (e.g. Wressle near Brigg and
    # Wressle near Howden): show the postcode district with each.
    seen = defaultdict(list)
    for r in out:
        if r["boundary_status"] == "within-boundary" and r["settlement_type"] in ("City", "Town", "Village", "Suburban Area"):
            seen[r["name"]].append(r)
    for name, rs in seen.items():
        if len(rs) > 1:
            for r in rs:
                r["name"] = f"{name} ({r['postcode_district']})"
                r["name_note"] = "Name shared with another place in the registry; postcode district added"

    # nearby settlements (straight line, villages/towns only, within boundary)
    main_places = [r for r in out if r["boundary_status"] == "within-boundary" and r["settlement_type"] in ("City", "Town", "Village") and not r["exclusion"]]
    for r in out:
        d = sorted(((math.hypot(m["easting"] - r["easting"], m["northing"] - r["northing"]), m) for m in main_places if m["slug"] != r["slug"]), key=lambda t: t[0])
        r["nearby"] = [{"slug": m["slug"], "km": round(dist / 1000, 1)} for dist, m in d[:8]]

    unmatched = [{"seed": n, "cluster": seed_cluster[n], "reason": ov["unmatched_reason"].get(n, "No OS Open Names populated place of this name in scope")} for n, c in seed_match.items() if not c]
    slugs = [r["slug"] for r in out]
    dup = {s for s in slugs if slugs.count(s) > 1}
    assert not dup, dup
    out.sort(key=lambda r: (r["drive_min"], r["name"]))
    json.dump({
        "generated": time.strftime("%Y-%m-%d"),
        "base": {"postcode": "HU13 0BG", "lat": 53.719247, "lon": -0.439988},
        "boundary_minutes": MAX_MIN,
        "sources": ov["sources"],
        "aliases": ov["aliases"],
        "unmatched_seeds": unmatched,
        "locations": out,
    }, open("scripts/data/locations.json", "w"), indent=1)
    from collections import Counter
    print(len(out), "registry locations;", Counter(r["boundary_status"] for r in out), Counter(r["cluster"] for r in out))
    print("unmatched seeds:", [u["seed"] for u in unmatched])

if __name__ == "__main__":
    main(sys.argv[1])
