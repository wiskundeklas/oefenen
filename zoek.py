# Zoekt vrij te gebruiken foto's op Wikimedia Commons (tijdelijk hulpscript).
import json, os, re, time, html, urllib.parse, urllib.request

UA = "WiskundeklasFotoZoeker/1.0 (https://wiskundeklas.github.io/oefenen/; school website, GitHub Actions)"
API = "https://commons.wikimedia.org/w/api.php"
OK_LIC = re.compile(r"^(CC0( 1\.0)?|Public domain|CC BY(-SA)? [0-9.]+( [a-z-]+)?)$", re.I)
VELDEN = "LicenseShortName|LicenseUrl|Artist|Credit|ImageDescription|AttributionRequired|Restrictions|ObjectName"

def get(url, binary=False, pogingen=5):
    for i in range(pogingen):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
            return data if binary else json.loads(data.decode("utf-8"))
        except Exception as e:
            print("  opnieuw", i + 1, url[:120], e, flush=True)
            time.sleep(4 * (i + 1))
    raise RuntimeError("mislukt: " + url)

def schoon(s, n=300):
    s = html.unescape(re.sub(r"<[^>]+>", " ", s or ""))
    return re.sub(r"\s+", " ", s).strip()[:n]

def api(params):
    params = dict(params, format="json", formatversion="2")
    return get(API + "?" + urllib.parse.urlencode(params))

def info(p):
    ii = (p.get("imageinfo") or [{}])[0]
    em = ii.get("extmetadata") or {}
    g = lambda k: (em.get(k) or {}).get("value", "")
    return {"titel": p["title"], "pagina": ii.get("descriptionurl"), "thumb": ii.get("thumburl"),
            "breedte": ii.get("width"), "hoogte": ii.get("height"), "mime": ii.get("mime"),
            "licentie": schoon(g("LicenseShortName"), 60), "licentie_url": schoon(g("LicenseUrl"), 200),
            "auteur": schoon(g("Artist"), 120), "credit": schoon(g("Credit"), 160),
            "beschrijving": schoon(g("ImageDescription"), 300), "beperkingen": schoon(g("Restrictions"), 100)}

def zoek(bron="zoek.json", map_="uit"):
    onderwerpen = json.load(open(bron, encoding="utf-8"))
    alles = {}
    for ond, termen in onderwerpen.items():
        print("==", ond, flush=True)
        gezien, lijst = set(), []
        for t in termen:
            try:
                d = api({"action": "query", "generator": "search", "gsrsearch": t + " filetype:bitmap filew:>1100",
                         "gsrnamespace": 6, "gsrlimit": 25, "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata",
                         "iiurlwidth": 330, "iiextmetadatafilter": VELDEN})
            except Exception as e:
                print("  zoekfout", e); continue
            for p in sorted((d.get("query") or {}).get("pages", []), key=lambda p: p.get("index", 999)):
                if p["title"] in gezien: continue
                gezien.add(p["title"])
                inf = info(p)
                if inf["mime"] != "image/jpeg" or (inf["breedte"] or 0) < 1100: continue
                if not OK_LIC.match(inf["licentie"]): continue
                if re.search(r"personality|trademark|insignia", inf["beperkingen"], re.I): continue
                inf["zoekterm"] = t
                lijst.append(inf)
            time.sleep(0.5)
        # om en om uit de zoektermen kiezen, zodat elke term kans krijgt
        per = {}
        for inf in lijst: per.setdefault(inf["zoekterm"], []).append(inf)
        gekozen, rij = [], [per[t] for t in termen if t in per]
        while len(gekozen) < 9 and any(rij):
            for r in rij:
                if r and len(gekozen) < 9: gekozen.append(r.pop(0))
        os.makedirs(map_ + "/" + ond, exist_ok=True)
        for i, inf in enumerate(gekozen, 1):
            try:
                open(map_ + "/%s/%d.jpg" % (ond, i), "wb").write(get(inf["thumb"], binary=True))
                inf["bestand"] = "%d.jpg" % i
            except Exception as e:
                print("  downloadfout", e)
            time.sleep(0.4)
        alles[ond] = gekozen
        print("  ", len(gekozen), "kandidaten", flush=True)
    json.dump(alles, open(map_ + "/kandidaten.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

def definitief():
    keuze = json.load(open("kies.json", encoding="utf-8"))
    os.makedirs("final", exist_ok=True)
    uit = {}
    if os.path.exists("final/credits.json"):
        uit = json.load(open("final/credits.json", encoding="utf-8"))
    for naam, titel in keuze.items():
        if naam in uit and uit[naam]["titel"] == titel and os.path.exists("final/%s.jpg" % naam):
            continue
        d = api({"action": "query", "titles": titel, "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata",
                 "iiurlwidth": 1280, "iiextmetadatafilter": VELDEN})
        inf = info(d["query"]["pages"][0])
        open("final/%s.jpg" % naam, "wb").write(get(inf["thumb"], binary=True))
        uit[naam] = inf
        print("ok", naam, inf["licentie"], flush=True)
        time.sleep(0.5)
    json.dump(uit, open("final/credits.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

for n in (2, 3, 4, 5, 6):
    if os.path.exists("zoek%d.json" % n) and not os.path.exists("uit%d/kandidaten.json" % n):
        zoek("zoek%d.json" % n, "uit%d" % n)
if os.path.exists("kies.json"):
    definitief()
if not os.path.exists("uit/kandidaten.json"):
    zoek()
