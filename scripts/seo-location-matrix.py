# Regenerates docs/seo/SEO-LOCATION-MATRIX.csv (page existence + GSC town mentions).
#   python3 scripts/seo-location-matrix.py <unzipped GSC folder>
# Builds docs/seo/SEO-LOCATION-MATRIX.csv from the files that actually exist.
import csv, os, re, math, sys
os.chdir(os.path.expanduser("~/site"))
GSC = sys.argv[1]
q = list(csv.DictReader(open(os.path.join(GSC, "Queries.csv"))))
HESSLE = (53.7177, -0.4386)
# name, priority, council, approx lat/lon (town centre), conservation area (ERYC list, checked 28 Nov 2026; N Lincs/NE Lincs not checked)
T = [
("Hull","P1","Hull City Council",(53.7457,-0.3367),"n/a (Hull CC, not checked)"),
("Hessle","P1","East Riding",(53.7177,-0.4386),"yes: hessle_town, hessle_southfield"),
("Beverley","P1","East Riding",(53.8423,-0.4234),"yes: beverley, beverley_grosvenor_place"),
("Cottingham","P1","East Riding",(53.7817,-0.4146),"yes: cottingham"),
("Anlaby","P1","East Riding",(53.7425,-0.4330),"not listed"),
("Willerby","P1","East Riding",(53.7629,-0.4519),"not listed"),
("Kirk Ella","P1","East Riding",(53.7510,-0.4670),"yes: kirk_ella"),
("Swanland","P1","East Riding",(53.7390,-0.4960),"yes: swanland"),
("North Ferriby","P1","East Riding",(53.7210,-0.5050),"yes: north_ferriby, north_ferriby_parkfield"),
("Brough","P1","East Riding",(53.7280,-0.5720),"yes: brough"),
("South Cave","P2","East Riding",(53.7700,-0.6000),"yes: south_cave"),
("Walkington","P2","East Riding",(53.8180,-0.4800),"yes: walkington"),
("Market Weighton","P2","East Riding",(53.8640,-0.6650),"yes: market_weighton"),
("Barton-upon-Humber","P2","North Lincolnshire",(53.6840,-0.4360),"not checked (N Lincs)"),
("Scunthorpe","P2","North Lincolnshire",(53.5880,-0.6540),"not checked (N Lincs)"),
("Brigg","P2","North Lincolnshire",(53.5520,-0.4900),"not checked (N Lincs)"),
("Barrow upon Humber","P2","North Lincolnshire",(53.6750,-0.3820),"not checked (N Lincs)"),
("Winterton","P2","North Lincolnshire",(53.6540,-0.5990),"not checked (N Lincs)"),
("Goole","P3","East Riding",(53.7030,-0.8740),"yes: goole"),
("Howden","P3","East Riding",(53.7450,-0.8680),"yes: howden"),
("Driffield","P3","East Riding",(54.0060,-0.4410),"yes: driffield_north, driffield_south"),
("Bridlington","P3","East Riding",(54.0830,-0.1920),"yes: bridlington_old_town, _quay, _hilderthorpe"),
("Hornsea","P3","East Riding",(53.9110,-0.1680),"yes: hornsea"),
("Grimsby","P3","North East Lincolnshire",(53.5650,-0.0750),"not checked (NE Lincs)"),
("Cleethorpes","P3","North East Lincolnshire",(53.5590,-0.0290),"not checked (NE Lincs)"),
("Immingham","P3","North East Lincolnshire",(53.6130,-0.2180),"not checked (NE Lincs)"),
]
def miles(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (*a, *b))
    d = 2 * math.asin(math.sqrt(math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2))
    return round(3959 * d)
ex = lambda p: os.path.exists(p.lstrip("/") + ("index.html" if p.endswith("/") else ""))
def slug(n): return n.lower().replace(" ", "-")
rows = []
for name, pr, council, ll, ca in T:
    s = slug(name)
    town = f"/{s}.html" if ex(f"/{s}.html") else ("/hull.html" if name == "Hull" else "")
    regional = "/areas/north-lincolnshire/" if council == "North Lincolnshire" else "/areas/lincolnshire/" if council.startswith("North East") else "/east-riding.html" if name != "Hull" else "/hull.html"
    damp = f"/damp-proofing/{s}/" if ex(f"/damp-proofing/{s}/") else ""
    def svc(dir_):
        return f"/{dir_}/{s}/" if ex(f"/{dir_}/{s}/") else ""
    rx = re.compile(re.escape(name.lower().replace("-", " ")).replace("\\ ", "[ -]?"), re.I)
    m = [r for r in q if rx.search(r["Top queries"].replace("-", " "))]
    impr = sum(int(r["Impressions"]) for r in m)
    proj = {"Hull": "/projects/bathrooms/hull-bathroom-renovation/", "Hessle": "/projects/bathrooms/hessle-bathroom-renovation/", "Cottingham": "/projects/kitchens/cottingham-kitchen-renovation/", "Howden": "/projects/bathrooms/howden-bathroom-renovation/"}.get(name, "")
    have = [x for x in [town, damp, svc("garage-conversions"), svc("orangeries"), svc("conservatory-transformations"), svc("garden-rooms"), svc("outdoor-kitchens")] if x]
    if town or name == "Hull":
        rec = "Keep: dedicated page exists"
    elif damp:
        rec = "Keep damp page; renovation intent served by regional page. Town renovation page only when a real local job exists (24 Nov decision)"
    elif name in ("Walkington", "Market Weighton"):
        rec = "Candidate town page: conservation area verified; build when a real local job or owner local knowledge exists. Until then /east-riding.html + /beverley.html"
    elif council.startswith("North"):
        rec = "Served by regional page; no town page (no local job, no distinct intent in GSC)"
    else:
        rec = "Served by /east-riding.html; build town page only with a real local job"
    rows.append({"Town": name, "Priority (brief)": pr, "Council": council, "Approx miles from Hessle (straight line)": miles(HESSLE, ll),
      "Within 30-mile service area": "yes" if miles(HESSLE, ll) <= 30 else "CHECK", "Conservation area (ERYC directory)": ca,
      "Town page": town or "-", "Regional page": regional, "Damp page": damp or "(hub /damp-proofing/)",
      "Garage conversions": svc("garage-conversions") or "(hub)", "Orangeries": svc("orangeries") or "(hub)", "Conservatory": svc("conservatory-transformations") or "(hub)",
      "Garden rooms": svc("garden-rooms") or "(hub)", "Outdoor kitchens": svc("outdoor-kitchens") or "(hub)", "Bathroom/kitchen": "/bathroom-installs.html, /kitchen-installs.html (Hull-first service pages cover all areas)",
      "Real case study": proj or "-", "GSC impressions mentioning town (25 Oct-21 Nov)": impr, "Recommendation": rec})
with open("docs/seo/SEO-LOCATION-MATRIX.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
for r in rows: print(r["Town"], r["Approx miles from Hessle (straight line)"], r["Town page"], r["Damp page"], r["GSC impressions mentioning town (25 Oct-21 Nov)"])
