"""Compares one language's poem lines with English: every line and heading there, same tags, same numbers.
python tools/learn/check-poem-lang.py xx"""
import collections, json, re, sys
sys.stdout.reconfigure(encoding="utf8"); L = sys.argv[1]; bad = 0
rd = lambda p: json.load(open(p, encoding="utf8"))
DIG = {ord(c): str(i % 10) for i, c in enumerate("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹০১২৩৪৫৬৭৮৯०१२३४५६७८९")}
def shape(t):
    c = collections.Counter(re.findall(r"<x-(?:q|l|s|ex|len)\b[^>]*>", t)); c.update("letters " + x.strip() for x in re.findall(r"<x-a>(.*?)</x-a>", t))
    c.update("number " + n for n in re.findall(r"\d+", re.sub(r"<[^>]+>", " ", t).translate(DIG))); return c
def say(*a):
    global bad; bad += 1; print(*a)
lang = rd(f"site/learn/lang/{L}.json")
for k in ("poemFrom", "poemLesson", "poemSep", "poemAlso", "poemFor", "poemSend"):
    if not any(isinstance(v, dict) and v.get(k) for v in lang.values()): say(f"{L}.json: no {k}")
for k in ("poems", "tuhfah", "jazariyyah"):
    for part in ("pages", "slugs"):
        if not lang.get(part, {}).get(k): say(f"{L}.json: {part} has no {k}")
for p in ("tuhfah", "jazariyyah"):
    try: e, t = rd(f"site/learn/poems/{p}.en.json"), rd(f"site/learn/poems/{p}.{L}.json")
    except FileNotFoundError: say(f"{p}: not written"); continue
    for part in ("sections", "lines"):
        for k in set(e[part]) ^ set(t[part]): say(f"{p} {part} {k}: only in one of the two")
    for k in e["sections"]:
        if t["sections"].get(k, "").strip() in ("", e["sections"][k]): say(f"{p} heading {k}: empty or still English")
    for n, w in e["lines"].items():
        g = t["lines"].get(n, {})
        for f in ("tr", "ex"):
            a, b = w[f], g.get(f, "")
            if not b.strip() or a == b: say(f"{p} {n} {f}: empty or still English"); continue
            x, y = shape(a), shape(b)
            for what, d in (("missing", x - y), ("extra", y - x)):
                if d: say(f"{p} {n} {f}: {what}", dict(d))
            if "\u2014" in b: say(f"{p} {n} {f}: em dash")
for f in ("content/%s/tuhfah.html", "content/%s/jazariyyah.html", "content/%s/poems.html", "content/%s/rules.html", "content/%s/teachers.html", "poems/tuhfah.%s.json", "poems/jazariyyah.%s.json"):
    try: b = open("site/learn/" + f % L, encoding="utf8").read()
    except FileNotFoundError: say(f % L + ": not written"); continue
    for t in ("x-l", "x-a", "a", "li", "p", "ul", "ol"): # every tag that is opened is closed by its own name
        o, c = len(re.findall(rf"<{t}(?=[ >])[^>]*(?<!/)>", b)), b.count(f"</{t}>")
        if o != c: say(f % L + f": {o} <{t}> but {c} </{t}>")
print("same shape as English" if not bad else f"{bad} to look at"); sys.exit(bool(bad))
