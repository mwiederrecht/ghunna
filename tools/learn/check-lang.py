"""
Compares a language with the English pages, tag by tag: every Quran example, reference, source,
link, chart and number must be the same. It cannot judge the wording; a second reader does that.

  python tools/learn/check-lang.py <code> [page id]
"""
import collections, json, os, re, sys, unicodedata
sys.stdout.reconfigure(encoding="utf8")
L = sys.argv[1]; only = sys.argv[2] if len(sys.argv) > 2 else None; C = "site/learn/content"; bad = 0
def read(p): return open(p, encoding="utf8").read().replace("\r", "")
import pathlib
_p = pathlib.Path(f"site/learn/lang/{L}.json"); NOTR = L != "ar" and _p.exists() and json.loads(read(_p)).get("translit", {}) is None
OWN = json.loads(read(_p)).get("sources", {}) if L != "ar" and _p.exists() else {}
def digits(t): return "".join(str(unicodedata.digit(c)) if c.isdigit() and unicodedata.digit(c, None) is not None else c for c in t)
def split(s):
    m = re.match(r"<!--\n(.*?)\n-->\n", s, re.S); return dict(l.split(":", 1) for l in m[1].split("\n")), s[m.end():]
def shape(b):
    c = collections.Counter()
    for t in re.findall(r"<x-(?:ex|q|s|au|rd|tr|poem|dg|cards|part|l)\b[^>]*>", b): c[re.sub(r"\s*/?>$", "", t)] += 1
    for t in re.findall(r'href="([^"]*)"', b): c["address " + t] += 1
    for t in re.findall(r"<x-a>(.*?)</x-a>", b): c["letters " + t] += 1
    for t in re.findall(r'\bid="([\w-]+)"', re.sub(r"<x-[^>]*>", "", b)): c["heading #" + t] += 1
    for r in re.findall(r"<x-len>(.*?)</x-len>", b, re.S):
        for l in r.strip().split("\n"): c["bar " + "|".join(x.strip() for x in l.split("|")[:2])] += 1
    for t in ("table", "tr", "li", "h2", "h3", "figure"): c[f"<{t}>"] = len(re.findall(rf"<{t}[ >]", b))
    x = digits(re.sub(r"<[^>]+>", " ", re.sub(r"<x-len>.*?</x-len>", " ", b, flags=re.S)))
    for n in re.findall(r"\d+(?:[.,:]\d+)*", x): c["number " + n.replace(",", "")] += 1
    if OWN: # footnotes this language adds from its own sources ("sources" in its json)
        for k in [k for k in c if k.startswith("<x-s")]:
            ids = re.search(r'id="([^"]*)"', k)[1].split(";"); left = [i for i in ids if i not in OWN]
            if left != ids: n = c.pop(k); c.update({f'<x-s id="{";".join(left)}"': n} if left else {})
    if NOTR: # a language without romanised readings words those places as the Arabic page does
        for k in [k for k in c if k.startswith("<x-tr")]: del c[k]
    return +c
ids = [f[:-5] for f in sorted(os.listdir(f"{C}/en")) if f.endswith(".html")]
for i in ids:
    if only and i != only: continue
    p = f"{C}/{L}/{i}.html"
    if i in ("poems", "tuhfah", "jazariyyah") and not os.path.exists(p): continue # not in every language yet
    if not os.path.exists(p): print(f"{i}: not written"); bad += 1; continue
    (em, eb), (m, b) = split(read(f"{C}/en/{i}.html")), split(read(p)); e, t = shape(eb), shape(b); out = []
    for k in ("title", "desc", "blurb"):
        if not m.get(k, "").strip(): out.append(f"no {k}")
        elif m[k].strip() == em[k].strip(): out.append(f"{k} still in English")
    if len(m.get("title", "")) > 75: out.append(f"title has {len(m['title'])} characters (keep near 60)")
    if len(m.get("desc", "")) > 185: out.append(f"desc has {len(m['desc'])} characters (keep near 155)")
    if em.get("next", "").strip() != m.get("next", "").strip(): out.append("next differs")
    out += [f"missing {n}x {k}" for k, n in (e - t).items()] + [f"extra {n}x {k}" for k, n in (t - e).items()]
    if "\u2014" in b + str(m): out.append("em dash")
    if out: bad += 1; print(f"{i}:"); [print("   ", o) for o in out]
for n in ("count", "practice", "record", "tool"):
    if not only and not os.path.exists(f"site/learn/parts/{n}.{L}.html"): print(f"part {n}: not written"); bad += 1
print("same shape as English" if not bad else f"{bad} to look at"); sys.exit(bool(bad))
