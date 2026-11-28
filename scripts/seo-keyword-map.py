# Regenerates docs/seo/SEO-KEYWORD-MAP.csv from a Search Console Performance export.
#   unzip the GSC zip into a folder, then: python3 scripts/seo-keyword-map.py <folder>
# Builds docs/seo/SEO-KEYWORD-MAP.csv: one row per keyword cluster, with GSC
# figures summed over the queries each cluster's regex matches.
import csv, re, os, sys
GSC = sys.argv[1]
OUT = os.path.expanduser("~/site/docs/seo/SEO-KEYWORD-MAP.csv")
q = list(csv.DictReader(open(os.path.join(GSC, "Queries.csv"))))

# cluster, primary, secondary, intent, regex, target, supporting, value, priority, cannibalisation
C = [
("Homepage / renovation company","renovation company hull","property renovations hull; house renovations hull; home improvements hull; renovation contractors east yorkshire","Commercial (local)",r"^(home |house |property )?renovations?( company| companies| contractors?)?( hull| east yorkshire)?$|home improvements? hull|renovation compan",
 "/","/hull.html; /east-riding.html; /services.html","High","P1","/hull.html also targets 'house renovations hull' - homepage owns the brand+generic term, /hull.html owns 'house renovations & home improvements in Hull'. Keep."),
("House renovations Hull","house renovations hull","property refurbishment hull; house refurbishments hull","Commercial (local)",r"(house|home|property) (renovation|refurbishment)s? (in )?hull|refurbishments? hull",
 "/hull.html","/full-house-renovations.html; /guides/planning-a-full-house-renovation/","High","P1","Overlaps /full-house-renovations.html (full refurbs) - title split already in place (PR #13)."),
("Full house renovation","full house renovation hull","victorian house renovation; landlord refurbishment hull; rental property renovation","Commercial",r"full (house|home) (renovation|refurb)|victorian (house|terrace) renovation|landlord refurb|rental property (renovation|refurb)",
 "/full-house-renovations.html","/guides/planning-a-full-house-renovation/; /projects/full-house-renovations/","High","P2","Landlord refurbishment: owner to confirm service (owner item P4) before a dedicated section."),
("East Yorkshire / East Riding renovations","renovations east yorkshire","renovation company east riding; house refurbishments beverley","Commercial (regional)",r"(renovation|refurbish|builder).*(east yorkshire|east riding)|(east yorkshire|east riding).*(renovation|refurbish)",
 "/east-riding.html","/areas.html; town pages","High","P2","None."),
("North Lincolnshire renovations","renovations north lincolnshire","builders barton-upon-humber; renovations scunthorpe; renovations brigg","Commercial (regional)",r"(north )?lincoln?shire|linconshire|lincolnshre|barton|scunthorpe|brigg|grimsby|cleethorpes|immingham|winterton|barrow upon humber",
 "/areas/north-lincolnshire/","/areas/lincolnshire/; /damp-proofing/scunthorpe/ etc.","Medium","P2","Damp queries for N Lincs towns belong to /damp-proofing/<town>/, not the regional page."),
("Damp proofing Hull","damp proofing hull","damp specialist hull; damp company hull; damp treatment hull","Commercial (local)",r"damp.*(hull|kingston)|(hull|kingston).*damp",
 "/damp-proofing/hull/","/damp-proofing/; /guides/damp-proofing-cost-hull/","Very high","P1","/damp-proofing/ hub vs /damp-proofing/hull/: hub = 'Hull & East Yorkshire', town page = 'in Hull'. Keep both, hub links to town page."),
("Damp proofing East Yorkshire","damp proofing east yorkshire","damp specialist east riding; damp proofing beverley; damp proofing hessle","Commercial (regional)",r"damp.*(east yorkshire|east riding|beverley|hessle|cottingham|driffield|bridlington|goole)",
 "/damp-proofing/","/damp-proofing/beverley/; /hessle.html (damp section)","Very high","P1","Hessle damp intent served by /hessle.html damp section (no separate page - would duplicate)."),
("Damp proofing North Lincolnshire","damp proofing scunthorpe","damp proofing barton-upon-humber; damp proofing brigg; damp proofing grimsby; damp roof barton","Commercial (local)",r"damp.*(scunthorpe|barton|brigg|grimsby|lincoln|linconshire)",
 "/damp-proofing/scunthorpe/ (and town pages)","/areas/north-lincolnshire/","High","P1","None - each town page targets its own town."),
("Damp survey","damp survey hull","damp survey cost; damp survey near me; damp report","Commercial / booking",r"damp (survey|report|inspection)|survey.*damp",
 "/damp-proofing/damp-surveys/","/damp-proofing/book-a-survey/; /guides/what-does-a-damp-survey-include/; /guides/damp-survey-cost-hull/","Very high","P1","Booking page vs survey page: booking page targets 'book a damp survey' (transactional), survey page targets 'damp survey hull'. Keep."),
("Pre-purchase damp survey","pre purchase damp survey","damp survey before buying; buying a house with damp","Commercial",r"pre.?purchase|before buying|buying a house with damp",
 "/damp-proofing/pre-purchase-damp-survey/","/guides/buying-a-house-with-damp/","High","P2","Guide answers the question; service page sells the survey. Cross-linked."),
("Landlord damp reports","landlord damp report","damp and mould report landlord; awaab's law","Commercial (B2B)",r"landlord|letting|awaab|hhsrs|rental.*(damp|mould)",
 "/damp-proofing/landlord-damp-mould-reports/","/guides/awaabs-law-private-landlords/","High","P2","None."),
("Rising damp","rising damp treatment hull","damp proof course hull; dpc injection; failed damp proof course","Commercial",r"rising damp|damp proof course|\bdpc\b",
 "/damp-proofing/rising-damp-treatment/","/guides/how-to-tell-if-its-rising-damp/; /guides/does-a-new-damp-proof-course-fix-rising-damp/","High","P2","None."),
("Penetrating damp","penetrating damp repairs","damp patches on walls; damp chimney breast","Commercial / informational",r"penetrating|damp patch|chimney.*damp|damp.*chimney|wet walls?|damp(ness)? (on |in |coming through )?(the )?(inside |internal )?walls?|internal wall damp|wet patch",
 "/damp-proofing/penetrating-damp/","/guides/damp-patches-on-internal-walls/","High","P2","Guide 'damp patches on internal walls' has 169 impr at pos ~47 - informational; keep separate."),
("Condensation and PIV","condensation control","positive input ventilation; PIV installation hull; condensation on windows","Commercial",r"condensation|positive input|\bpiv\b|ventilation",
 "/damp-proofing/condensation-control/","/guides/damp-or-condensation/","High","P2","PIV covered as a section on the condensation page - no separate PIV page unless PIV queries appear in GSC."),
("Mould","mould treatment hull","black mould removal; mould specialist","Commercial",r"mou?ld",
 "/damp-proofing/mould-treatment/","/guides/is-black-mould-always-condensation/","High","P2","None."),
("Cellar tanking","cellar tanking hull","basement waterproofing; cellar damp","Commercial",r"cellar|basement|tanking",
 "/damp-proofing/cellar-tanking/","-","Medium","P3","None."),
("Damp cost","damp proofing cost","how much does damp proofing cost; damp survey cost","Commercial investigation",r"damp.*(cost|price|how much)|(cost|price|how much).*damp",
 "/guides/damp-proofing-cost-hull/","/guides/damp-survey-cost-hull/","High","P2","Two cost guides split by survey vs treatment - keep."),
("Bathroom renovations","bathroom renovations hull","bathroom fitters hull; bathroom installation hull; bathroom refurbishment hull; bathroom fitters east yorkshire; bathroom installers near me","Commercial (local)",r"bath(room)?s?\b|bath fitter",
 "/bathroom-installs.html","/guides/kitchen-and-bathroom-renovation-costs/; /projects/bathrooms/","Very high","P1","Homepage also ranks for bathroom terms; the 15 Nov audit decided NOT to create /bathrooms/hull/. Keep."),
("Wet rooms / walk-in showers","wet room installation hull","walk-in shower installation hull; shower fitters hull","Commercial",r"wet ?room|walk.?in shower|shower (fitter|install)",
 "/bathroom-installs.html (section)","/projects/bathrooms/hessle-bathroom-renovation/","High","P3","Separate page only if GSC shows demand (report 04)."),
("Kitchen renovations","kitchen fitters hull","kitchen installation hull; kitchen renovations hull; kitchen refurbishment hull; kitchen fitters east yorkshire; kitchen replacement","Commercial (local)",r"kitchen(?!.*outdoor)",
 "/kitchen-installs.html","/guides/kitchen-and-bathroom-renovation-costs/; /projects/kitchens/","Very high","P1","Outdoor kitchen queries excluded. Kitchen price still TODO (owner item P2)."),
("Garage conversions","garage conversions hull","garage conversion company hull; garage conversion cost hull; garage conversions east yorkshire; garage conversion goole","Commercial (local)",r"garage",
 "/garage-conversions/hull/ (Hull); /garage-conversions/ (hub)","/garage-conversions/garage-to-*/; /guides/garage-conversion-cost-planning-and-regulations/","Very high","P1","Hub vs /hull/: hub = 'Hull & East Yorkshire'; /hull/ = 'in Hull'. Sub-pages by use (bedroom/office/gym/playroom)."),
("Conservatory transformations","conservatory roof replacement hull","conservatory conversions hull; insulated conservatory roofs; warm conservatory roof; conservatory to living room","Commercial (local)",r"conservator",
 "/conservatory-transformations/hull/","/conservatory-transformations/; /guides/conservatory-transformation-cost-and-regulations/; /guides/make-a-conservatory-usable-all-year/","High","P1","None."),
("Orangeries","orangeries hull","orangeries beverley; orangeries east yorkshire; bespoke orangeries","Commercial (local)",r"orangery|orangeries",
 "/orangeries/hull/; /orangeries/beverley/; /orangeries/east-yorkshire/","/guides/orangery-*/","High","P1","Out-of-area orangery queries (Leeds/Sheffield/York, pos ~74) ignored - outside 30-mile area."),
("Garden rooms","garden rooms hull","garden offices hull; insulated garden rooms; garden gyms; garden bars","Commercial (local)",r"garden (room|office|gym|bar|studio|building)",
 "/garden-rooms/hull/","/garden-rooms/; /guides/garden-room-*/","High","P2","None."),
("Outdoor kitchens","outdoor kitchens hull","outdoor kitchen cost; covered outdoor kitchens; outdoor kitchen worktops","Commercial / informational",r"outdoor kitchen|outdoor kitchen|bbq|countertops? uk",
 "/outdoor-kitchens/hull/","/outdoor-kitchens/cost/; /outdoor-kitchens/design/; /guides/planning-an-outdoor-kitchen/","Medium","P3","Many informational queries (worktops, electrics) - guide owns those, service page owns 'outdoor kitchens hull'."),
("Water treatment","water softeners hull","water softener installation hull; water filtration hull; hard water hull","Commercial (local)",r"water (soft|filt|treat)|hard water|limescale",
 "/water-treatment.html","-","Medium","P3","Provisional launch prices - owner to confirm (P1)."),
("Plastering","plasterers hull","plastering hull; ceiling plaster repair","Commercial (local)",r"plaster",
 "/plastering.html","-","Medium","P3","Damp plaster repairs belong to damp pages; general plastering here."),
("Joinery","joiners hull","joinery installation; carpenters hull","Commercial (local)",r"joine?r|carpent",
 "/joinery.html","-","Low","P3","None."),
("Electrical","electricians hull","rewire hull; electrical installation east riding","Commercial (local)",r"electric|rewir|consumer unit",
 "/electrical.html","-","Medium","P3","Part P status unknown (owner item P4)."),
("Decorating","decorators hull","painters and decorators east yorkshire","Commercial (local)",r"decorat|painter",
 "/decorating.html","-","Low","P3","None."),
("Town: Hessle","renovations hessle","builders hessle; bathroom fitters hessle; damp proofing hessle","Commercial (local)",r"hessle",
 "/hessle.html","/projects/bathrooms/hessle-bathroom-renovation/","High","P1","Business base - one page covers all services."),
("Town: Beverley","renovations beverley","house refurbishments beverley; kitchen fitters beverley; bathroom fitters beverley","Commercial (local)",r"beverley(?!.*(orang|damp))",
 "/beverley.html","/orangeries/beverley/; /damp-proofing/beverley/","High","P1","Orangery and damp Beverley queries go to their own pages."),
("Town: Cottingham","renovations cottingham","kitchen fitters cottingham","Commercial (local)",r"cottingham",
 "/cottingham.html","/projects/kitchens/cottingham-kitchen-renovation/","Medium","P2","None."),
("Towns: Anlaby/Willerby/Kirk Ella/Swanland/N Ferriby/Brough/South Cave","renovations <town>","builders <town>; kitchen fitters <town>","Commercial (local)",r"anlaby|willerby|kirk ?ella|swanland|ferriby|brough|south cave|elloughton|welton",
 "/<town>.html","/east-riding.html","Medium","P2","Each town page targets only its own town."),
]
rows = []
for c in C:
    rx = re.compile(c[4], re.I)
    m = [r for r in q if rx.search(r["Top queries"])]
    impr = sum(int(r["Impressions"]) for r in m); clicks = sum(int(r["Clicks"]) for r in m)
    pos = round(sum(float(r["Position"]) * int(r["Impressions"]) for r in m) / impr, 1) if impr else ""
    s420 = sorted([r for r in m if 4 <= float(r["Position"]) <= 20], key=lambda r: -int(r["Impressions"]))
    top = "; ".join(f'{r["Top queries"]} ({r["Impressions"]}/{float(r["Position"]):.0f})' for r in sorted(m, key=lambda r: -int(r["Impressions"]))[:4])
    rows.append({"Cluster": c[0], "Primary keyword": c[1], "Secondary keywords": c[2], "Search intent": c[3],
      "GSC queries matched": len(m), "GSC impressions (25 Oct-21 Nov)": impr, "GSC clicks": clicks, "GSC weighted avg position": pos,
      "Queries in pos 4-20": len(s420), "Top GSC queries (impr/pos)": top or "none in export",
      "Existing ranking URL": "Not in export (GSC Pages and Queries are exported separately); target page assumed",
      "Recommended target URL": c[5], "Supporting content": c[6], "Commercial value": c[7], "Priority": c[8], "Cannibalisation check": c[9]})
with open(OUT, "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
print(len(rows), "clusters;", sum(r["GSC impressions (25 Oct-21 Nov)"] for r in rows), "impressions matched (clusters overlap)")
unmatched = [r for r in q if not any(re.search(c[4], r["Top queries"], re.I) for c in C)]
print("unmatched queries:", len(unmatched), sum(int(r["Impressions"]) for r in unmatched), "impr; top:", [r["Top queries"] for r in sorted(unmatched, key=lambda r: -int(r["Impressions"]))[:12]])
