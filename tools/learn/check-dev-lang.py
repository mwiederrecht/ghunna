"""
Compares a language's developer pages with the English ones: code, links and tag counts must be the same.
  python tools/learn/check-dev-lang.py <code>
"""
import collections, json, os, re, sys
sys.stdout.reconfigure(encoding="utf8")
L = sys.argv[1]; P = "site/pages"; bad = 0
IDS = ["index", "start", "architecture", "waqf", "verification", "residue", "assumptions"]
def shape(s):
    c = collections.Counter()
    for t in re.findall(r"<(?:code|pre)[^>]*>.*?</(?:code|pre)>", s, re.S): c["code " + re.sub(r"\s+", " ", t)[:90]] += 1
    for t in re.findall(r'(?:href|id|src)="([^"]*)"', s): c["link " + re.sub(rf"^/{L}(?=/)", "", t)] += 1
    for t in re.findall(r"<([a-z][a-z0-9]*)\b", s): c[f"<{t}>"] += 1
    return c
def say(name, a, b):
    global bad
    out = [f"missing {n}x {k}" for k, n in (a - b).items()] + [f"extra {n}x {k}" for k, n in (b - a).items()]
    if out: bad += 1; print(name + ":"); [print("   ", o) for o in out]
for i in IDS:
    p = f"{P}/{L}/{i}.html"
    if not os.path.exists(p): print(i + ": not written"); bad += 1; continue
    a, b = (open(x, encoding="utf8").read() for x in (f"{P}/en/{i}.html", p))
    if "<!-- title:" not in b: print(i + ": no title line"); bad += 1
    say(i, shape(a), shape(b))
p = f"{P}/lang/{L}.json"
if not os.path.exists(p): print("frame texts: not written"); bad += 1
else:
    t, en = json.load(open(p, encoding="utf8"))["text"], json.load(open(f"{P}/lang/_template.json", encoding="utf8"))["text"]
    for k in en:
        if not t.get(k, "").strip(): print("no text for:", k[:90]); bad += 1
        else: say(k[:60], shape(k), shape(t[k]))
    for k in t:
        if k not in en: print("unknown text:", k[:90]); bad += 1
print("same shape as English" if not bad else f"{bad} to look at"); sys.exit(bool(bad))
