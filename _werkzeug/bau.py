#!/usr/bin/env python3
"""Baut eine Variante des Meme-Persönlichkeitstests (bigfive, mbti, enneagramm).
Aufruf: python3 bau.py <system> [<zielordner>] [--ohne-bilder]
Liegt das Skript in <repo>/_werkzeug/, ist der Zielordner das Repo selbst."""
import html, json, os, shutil, sys

HIER = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
SYS = args[0]
ZIEL = os.path.abspath(args[1]) if len(args) > 1 else os.path.dirname(HIER)
SY = json.load(open(os.path.join(HIER, "systeme", SYS + ".json"), encoding="utf-8"))
MD = json.load(open(os.path.join(HIER, "memes.json"), encoding="utf-8"))
KOPF = open(os.path.join(HIER, "kopf.html"), encoding="utf-8").read()
LOGIK = open(os.path.join(HIER, "logik.js"), encoding="utf-8").read().split("if(typeof module")[0]
SEITE = open(os.path.join(HIER, "seite.js"), encoding="utf-8").read()
BASIS = "https://schrauberbits.github.io/%s/" % SY["repo"]
STAND = "2026-11-26"
INDEXNOW = "04fadd290f4b124950e8f09ef381b6ff"
e = html.escape
MEMES = MD["memes"]
MEME = {m["id"]: m for m in MEMES}
UI = SY["ui"]
LOGO = SY["logo"]
FAVICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23111318'/%3E"
           "%3Ctext x='32' y='43' font-family='Arial,Helvetica,sans-serif' font-size='" + ("30" if len(LOGO) < 2 else "26") + "' font-weight='700' fill='%23fff' text-anchor='middle'%3E" + LOGO + "%3C/text%3E%3C/svg%3E")
ANDERE = [("meme-bigfive", "Big Five"), ("meme-mbti", "16 Typen"), ("meme-enneagramm", "Enneagramm"), ("meme-typ", "Humor-Typ")]


def fuss(lang):
    andere = " · ".join('<a href="https://schrauberbits.github.io/%s/">%s</a>' % (r, n) for r, n in ANDERE if r != SY["repo"])
    if lang == "de":
        return ("Ein Spaßtest mit Memes, kein wissenschaftlich geprüfter Persönlichkeitstest. " + e(UI["de"]["modell"]) + "<br>"
                "Meme-Vorlagen © ihre jeweiligen Urheber und Rechteinhaber; Vorlagen über <a href=\"https://imgflip.com/memetemplates\">imgflip.com</a>. "
                "Kostenlos, ohne Anmeldung, ohne Werbung; deine Reihenfolge bleibt auf deinem Gerät (nur im Link, wenn du teilst). "
                "Aufrufe werden anonym und ohne Cookies gezählt (GoatCounter). Ein Hobbyprojekt, mit KI-Hilfe erstellt; der Test selbst nutzt keine KI.<br>"
                "Auch als: " + andere)
    return ("A fun test with memes, not a scientifically validated personality test. " + e(UI["en"]["modell"]) + "<br>"
            "Meme templates © their respective creators and rights holders; templates via <a href=\"https://imgflip.com/memetemplates\">imgflip.com</a>. "
            "Free, no sign-up, no ads; your ranking stays on your device (only in the link if you share). "
            "Visits are counted anonymously without cookies (GoatCounter). A hobby project made with AI help; the test itself uses no AI.<br>"
            "Also available as: " + andere)


def titel(ty, lang):
    return ty["id"] + " · " + ty[lang]["name"] if SYS == "mbti" else ty[lang]["name"]


def typ_url(ty, lang):
    return BASIS + ("typ/%s/" % ty["slug_de"] if lang == "de" else "en/type/%s/" % ty["slug_en"])


def schreibe(rel, text):
    p = os.path.join(ZIEL, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(text)


def bild(m, cover=True):
    q = [MD["bilder_basis"] + m["datei"]] + ([m["img"]] if m["img"] else [])
    ersatz = "&lt;div class=ersatz&gt;&lt;b&gt;%s&lt;/b&gt;&lt;/div&gt;" % e(e(m["name"]))
    return ('<img src="%s" data-q="%s" alt="%s" referrerpolicy="no-referrer" loading="lazy" decoding="async"%s '
            'onerror="var q=(this.dataset.q||\'\').split(\'|\').filter(Boolean);if(q.length){this.dataset.q=q.slice(1).join(\'|\');this.src=q[0];}else{this.outerHTML=\'%s\';}">') % (
        e(q[0]), e("|".join(q[1:])), e(m["name"]), ' style="object-fit:cover"' if cover else "", ersatz)


def typkarten(lang, ohne=None):
    return "".join('<a class="tcard" href="%s"><div class="th">%s</div><div class="t">%s<small>%s</small></div></a>' % (
        e(typ_url(ty, lang)), bild(MEME[ty["meme"]]), e(titel(ty, lang)), e(MEME[ty["meme"]]["name"])) for ty in SY["typen"] if ty is not ohne)


TXT = {
    "de": dict(runde1="Runde 1 von 10", pool="Memes", ziel="Beschreibt mich", hint="Antippen oder nach rechts ziehen", weiter="Weiter",
               facts=["Ohne Anmeldung", "Kostenlos", "Etwa 4 Minuten", "Deine Auswahl bleibt auf deinem Gerät"], howE="Ablauf", howT="So funktioniert der Test",
               how=["In jeder der 10 Runden siehst du links 4 bekannte Memes.", "Ordne sie rechts danach, wie gut sie dich beschreiben – Platz 1 passt am besten."],
               typenE="Ergebnisse", sw="English", noscript="Der Test braucht JavaScript. Die Typen findest du weiter unten als einzelne Seiten."),
    "en": dict(runde1="Round 1 of 10", pool="Memes", ziel="Describes me", hint="Tap or drag to the right", weiter="Next",
               facts=["No sign-up", "Free", "About 4 minutes", "Your choices stay on your device"], howE="How it works", howT="How the test works",
               how=["In each of the 10 rounds you see 4 well-known memes on the left.", "Rank them on the right by how well they describe you – spot 1 fits best."],
               typenE="Results", sw="Deutsch", noscript="The test needs JavaScript. You can browse the types as separate pages below."),
}


def daten():
    return {"system": SYS, "basis": BASIS, "bilder_basis": MD["bilder_basis"], "memes": MEMES, "typen": SY["typen"], "achsen": SY.get("achsen", []),
            "faktor": SY.get("faktor", {}), "nurHaupt": SY.get("nurHaupt", False), "ui": UI}


def startseite(lang):
    x, u = TXT[lang], UI[lang]
    r = {
        "LANG": lang, "TITLE": e(u["title"]), "DESC": e(u["desc"]), "FAVICON": FAVICON, "LOGO": e(LOGO), "MARKE": e(u["marke"]),
        "CANON": BASIS if lang == "de" else BASIS + "en/", "ALT_DE": BASIS, "ALT_EN": BASIS + "en/",
        "OG": BASIS + "og/start-%s.png" % lang, "HOME": "./", "LANG_SWITCH": x["sw"],
        "EYEBROW": e(u["eyebrow"]), "H1": e(u["h1"]), "SUB": e(u["sub"]), "RUNDE1": e(x["runde1"]), "POOL": e(x["pool"]), "ZIEL": e(x["ziel"]),
        "HINT": e(x["hint"]), "WEITER": e(x["weiter"]), "FACTS": "".join("<span>%s</span>" % e(s) for s in x["facts"]),
        "NOSCRIPT": e(x["noscript"]), "HOW_E": e(x["howE"]), "HOW_T": e(x["howT"]),
        "HOW": "".join('<div class="step"><b>%d</b><p>%s</p></div>' % (k + 1, e(s)) for k, s in enumerate(x["how"] + [u["how3"]])),
        "TYPEN_E": e(x["typenE"]), "TYPEN_T": e(u["typenT"]), "TYPEN_KARTEN": typkarten(lang), "FUSS": fuss(lang),
    }
    s = KOPF
    for k, v in r.items():
        s = s.replace("{{%s}}" % k, v)
    assert "{{" not in s, s[s.index("{{"):s.index("{{") + 40]
    skript = ("const D=" + json.dumps(daten(), ensure_ascii=False) + ";\nconst START_LANG=" + json.dumps(lang) + ";\n"
              "const FUSS_DE=" + json.dumps(fuss("de"), ensure_ascii=False) + ";\nconst FUSS_EN=" + json.dumps(fuss("en"), ensure_ascii=False) + ";\n"
              + LOGIK + "\n" + SEITE)
    assert "</script" not in skript
    return s + "<script>\n" + skript + "</script>\n</body>\n</html>\n"


TYP_CSS = """:root{--bg:#f6f6f4;--surface:#fff;--ink:#111318;--ink2:#3b3f47;--muted:#6b7079;--line:#e4e4e0;--accent:#e4472b;--shadow:0 1px 2px rgba(16,18,24,.06),0 4px 16px rgba(16,18,24,.06)}
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:var(--bg);color:var(--ink);line-height:1.55;-webkit-font-smoothing:antialiased}
a{color:inherit}.bar{background:var(--surface);border-bottom:1px solid var(--line)}.bar .in{max-width:1080px;margin:0 auto;padding:12px 20px;display:flex;justify-content:space-between;align-items:center}
.logo{display:flex;align-items:center;gap:10px;font-weight:700;text-decoration:none}.logo i{min-width:28px;padding:0 5px;height:28px;border-radius:8px;background:var(--ink);color:#fff;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:.9rem;font-weight:800}
.sw{font-size:.85rem;color:var(--ink2);border:1px solid var(--line);border-radius:8px;padding:6px 12px;text-decoration:none;background:var(--surface)}
.main{max-width:1080px;margin:0 auto;padding:32px 20px 56px}.eyebrow{font-size:.78rem;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}
.kopf{display:grid;grid-template-columns:300px 1fr;gap:32px;background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:26px;box-shadow:var(--shadow)}
.mask{border-radius:12px;overflow:hidden;background:#f3f3f0;aspect-ratio:1/1;display:flex;align-items:center;justify-content:center}.mask img{width:100%;height:100%;object-fit:contain}
h1{font-size:clamp(1.8rem,4vw,2.6rem);letter-spacing:-.022em;line-height:1.1;margin:6px 0 12px}.kopf p{color:var(--ink2);margin:0 0 16px}
dl{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:0 0 20px;font-size:.95rem}dt{color:var(--muted)}dd{margin:0}
.btn{display:inline-flex;align-items:center;justify-content:center;background:var(--accent);color:#fff;font-weight:600;padding:13px 22px;border-radius:10px;text-decoration:none}.btn:hover{background:#c93a20}
.section{margin-top:44px;padding-top:32px;border-top:1px solid var(--line)}.section h2{font-size:1.4rem;letter-spacing:-.015em;margin:6px 0 18px}
.types{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.tcard{background:var(--surface);border:1px solid var(--line);border-radius:14px;overflow:hidden;text-decoration:none;transition:box-shadow .15s,transform .15s}
.tcard:hover{box-shadow:var(--shadow);transform:translateY(-2px)}.tcard .th{aspect-ratio:4/3;background:#f1f1ee;overflow:hidden}.tcard .th img{width:100%;height:100%;display:block}
.tcard .t{padding:12px 14px;font-weight:600;font-size:.95rem}.tcard .t small{display:block;font-weight:400;color:var(--muted);font-size:.8rem}
.ersatz{width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:10px;text-align:center;background:linear-gradient(135deg,#f3f3f0,#ebebe6);font-size:.9rem}
footer{border-top:1px solid var(--line);background:var(--surface);margin-top:40px}footer .in{max-width:1080px;margin:0 auto;padding:24px 20px;font-size:.8rem;color:var(--muted);line-height:1.6}footer a{color:var(--ink2)}
@media(max-width:820px){.kopf{grid-template-columns:1fr}.mask{max-width:320px;width:100%;margin:0 auto}.types{grid-template-columns:repeat(2,1fr)}}"""

TYP_TXT = {
    "de": dict(meta="%s – einer der Typen im Meme-Persönlichkeitstest. %s", plus="Stärke", acht="Vorsicht", mask="Typisches Meme",
               cta="Test machen", ctaVs="Test machen und vergleichen", alle="Die anderen Typen", lang="English"),
    "en": dict(meta="%s – one of the types in the meme personality test. %s", plus="Strength", acht="Careful", mask="Typical meme",
               cta="Take the test", ctaVs="Take the test and compare", alle="The other types", lang="Deutsch"),
}


def typseite(ty, lang):
    x, t, u = TYP_TXT[lang], ty[lang], UI[lang]
    m = MEME[ty["meme"]]
    test = "../../" if lang == "de" else "../../../en/"
    ref = "seite-" + ty["slug_en"]
    tt = titel(ty, lang)
    return """<!doctype html><html lang="%(lang)s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(seitentitel)s</title><meta name="description" content="%(meta)s">
<link rel="canonical" href="%(url)s"><link rel="alternate" hreflang="de" href="%(url_de)s"><link rel="alternate" hreflang="en" href="%(url_en)s">
<meta property="og:type" content="website"><meta property="og:title" content="%(seitentitel)s"><meta property="og:description" content="%(meta)s">
<meta property="og:url" content="%(url)s"><meta property="og:image" content="%(og)s"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#ffffff"><link rel="icon" href="%(fav)s">
<style>%(css)s</style>
<script data-goatcounter="https://schrauberbits.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script></head>
<body><header class="bar"><div class="in"><a class="logo" href="%(test)s"><i>%(logo)s</i><span>%(marke)s</span></a><a class="sw" href="%(other)s">%(lang_sw)s</a></div></header>
<main class="main"><div class="kopf"><div class="mask">%(bild)s</div>
<div><div class="eyebrow">%(kopf)s</div><h1>%(name)s</h1><p>%(text)s</p>
<dl><dt>%(mask)s</dt><dd>%(mname)s – %(mdesc)s</dd><dt>%(plus)s</dt><dd>%(tplus)s</dd><dt>%(acht)s</dt><dd>%(tacht)s</dd></dl>
<a class="btn" id="cta" href="%(test)s?ref=%(ref)s">%(cta)s</a></div></div>
<div class="section"><div class="eyebrow">%(kopf)s</div><h2>%(alle)s</h2><div class="types">%(andere)s</div></div></main>
<footer><div class="in">%(fuss)s</div></footer>
<script>(function(){try{var q=new URLSearchParams(location.search),r=(q.get('ref')||'%(ref)s').replace(/[^a-zA-Z0-9-]/g,'').slice(0,40)||'%(ref)s',h=new URLSearchParams(location.hash.slice(1)).get('vs'),ok=h&&/^[0-6x]{10,120}$/.test(h),a=document.getElementById('cta');
a.href='%(test)s?ref='+encodeURIComponent(r)+(ok?'#vs='+h:'');if(ok)a.textContent=%(ctavs)s;}catch(e){}})();</script>
</body></html>""" % dict(lang=lang, seitentitel=e(u["seitenKopf"] + ": " + tt), meta=e(x["meta"] % (tt, t["text"])), url=typ_url(ty, lang), url_de=typ_url(ty, "de"), url_en=typ_url(ty, "en"),
                        og=BASIS + "og/%s-%s.png" % (ty["slug_en"], lang), fav=FAVICON, css=TYP_CSS, test=test, other=typ_url(ty, "en" if lang == "de" else "de"), lang_sw=x["lang"],
                        logo=e(LOGO), marke=e(u["marke"]), kopf=e(u["seitenKopf"]), name=e(tt), text=e(t["text"]), bild=bild(m, False), mname=e(m["name"]), ref=ref, cta=e(x["cta"]),
                        mask=e(x["mask"]), mdesc=e(m[lang]), plus=e(x["plus"]), tplus=e(t["plus"]), acht=e(x["acht"]), tacht=e(t["achtung"]),
                        alle=e(x["alle"]), andere=typkarten(lang, ty), fuss=fuss(lang), ctavs=json.dumps(x["ctaVs"], ensure_ascii=False))


OG_HTML = """<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;width:1200px;height:630px;font-family:Inter,"DejaVu Sans",sans-serif;background:#111318;color:#fff;position:relative;overflow:hidden}
.k{position:absolute;left:90px;top:110px;right:90px}.bar{width:80px;height:8px;background:#e4472b;margin-bottom:30px}
small{display:block;font-size:30px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#c8cbd1}
b{display:block;font-size:%dpx;line-height:1.05;letter-spacing:-.02em;margin:14px 0 22px}span{font-size:32px;color:#e9eaec}
.u{position:absolute;left:90px;bottom:56px;font-size:26px;font-weight:600;color:#9ea2a9}.m{position:absolute;right:90px;bottom:44px;min-width:52px;padding:0 10px;height:52px;border-radius:12px;background:#fff;color:#111318;font-weight:800;font-size:26px;display:flex;align-items:center;justify-content:center}</style></head>
<body><div class="k"><div class="bar"></div><small>%s</small><b>%s</b><span>%s</span></div><div class="u">%s</div><div class="m">%s</div></body></html>"""


def bilder():
    from playwright.sync_api import sync_playwright
    os.makedirs(os.path.join(ZIEL, "og"), exist_ok=True)
    jobs = [("start-" + l, UI[l]["eyebrow"], UI[l]["h1"], UI[l]["ogUnter"]) for l in ("de", "en")]
    for ty in SY["typen"]:
        for l in ("de", "en"):
            jobs.append(("%s-%s" % (ty["slug_en"], l), UI[l]["storyKopf"], titel(ty, l), "Welcher Typ bist du?" if l == "de" else "Which type are you?"))
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = b.new_page(viewport={"width": 1200, "height": 630})
        for name, klein, gross, unter in jobs:
            pg.set_content(OG_HTML % (82 if len(gross) < 24 else 66, e(klein), e(gross), e(unter), BASIS.replace("https://", "").rstrip("/"), e(LOGO)))
            pg.wait_for_timeout(100)
            pg.screenshot(path=os.path.join(ZIEL, "og", name + ".png"))
        b.close()


def werkzeug_kopieren():
    w = os.path.join(ZIEL, "_werkzeug")
    if os.path.abspath(w) == HIER:
        return
    os.makedirs(os.path.join(w, "systeme"), exist_ok=True)
    for f in ("bau.py", "memes.json", "logik.js", "seite.js", "kopf.html", "sim.js", "tune.js"):
        if os.path.exists(os.path.join(HIER, f)):
            shutil.copy(os.path.join(HIER, f), os.path.join(w, f))
    shutil.copy(os.path.join(HIER, "systeme", SYS + ".json"), os.path.join(w, "systeme", SYS + ".json"))


def main():
    schreibe("index.html", startseite("de"))
    schreibe("en/index.html", startseite("en"))
    urls = [BASIS, BASIS + "en/"]
    for ty in SY["typen"]:
        schreibe("typ/%s/index.html" % ty["slug_de"], typseite(ty, "de"))
        schreibe("en/type/%s/index.html" % ty["slug_en"], typseite(ty, "en"))
        urls += [typ_url(ty, "de"), typ_url(ty, "en")]
    schreibe("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
             "".join("  <url><loc>%s</loc><lastmod>%s</lastmod></url>\n" % (u, STAND) for u in urls) + "</urlset>\n")
    schreibe("robots.txt", "User-agent: *\nAllow: /\nSitemap: %ssitemap.xml\n" % BASIS)
    schreibe("urls.txt", "\n".join(urls) + "\n")
    schreibe(INDEXNOW + ".txt", INDEXNOW)
    schreibe(".nojekyll", "")
    werkzeug_kopieren()
    if "--ohne-bilder" not in sys.argv:
        bilder()
    print("OK", SYS, len(urls), "Seiten ->", ZIEL)


if __name__ == "__main__":
    main()
