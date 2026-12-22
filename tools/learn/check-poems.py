#!/usr/bin/env python3
"""Check site/learn/data/poems/*.json.

  python tools/learn/check-poems.py
      structure, characters, vowels, metre (rajaz, or tawil for the Shatibiyyah), the repo's own copy (docs/sources) as it is now,
      and what it was before it was corrected (read from git history)
  python tools/learn/check-poems.py --witness jazariyyah:A=FILE ...
      the same, and one edition's plain text ("number TAB half TAB half" on each line)

The printed editions reserve their rights, so their plain texts are not in the repo.
The JSON holds the sha256 of each one. What the JSON says an edition reads is rebuilt
here and must have that hash; a file given with --witness is also compared word by word.
Exit code 1 if anything is wrong.
"""
import argparse, difflib, hashlib, itertools, json, pathlib, re, subprocess, sys, unicodedata

sys.stdout.reconfigure(encoding="utf8")
ROOT = pathlib.Path(__file__).resolve().parents[2]
DATA = ROOT / "site/learn/data/poems"
NFC = lambda s: unicodedata.normalize("NFC", s)
VOWELS = "\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\u0670"
LETTERS = "\u0621-\u063a\u0641-\u064a"
# letters, vowel marks, small waw and small ya (a long vowel after a pronoun), one space
TEXT = re.compile(f"[{LETTERS}][{LETTERS}{VOWELS}\u06e5\u06e6 ]*")
ON_LETTER = re.compile(f"[{LETTERS}][{VOWELS}]{{0,3}}[\u06e5\u06e6]?")
COUNT = {"jazariyyah": 109, "tuhfah": 61, "durar": 273, "shatibiyyah-warsh": 255}
SELECTED = {"shatibiyyah-warsh": 444}  # not the whole poem: chosen lines, none after this number
HOW = {"key", "named", "code", "silent"}  # how a chosen line concerns Warsh
METRE = {"shatibiyyah-warsh": "tawil"}  # the others are rajaz
IN_DOCS = {"jazariyyah", "tuhfah"}  # these also have a plain copy in docs/sources
OLD_COPY = "9c4feaab33b8d65c5092568831c4dc738abf582f"  # last commit before docs/sources was corrected: edition R
# Lines whose main text does not fit the metre, on purpose. See NOTES.md.
OFF_METRE = {("jazariyyah", 88, "b")}

# --- metre: a half-line of rajaz, read as long and short syllables ---
# syllable weights of one half-line, rajaz check
SHORT, TANWEEN, SUKUN, SHADDAH = "\u064e\u064f\u0650", "\u064b\u064c\u064d", "\u0652", "\u0651"

def sounds(half, long_hu):
    """C = consonant, v = short vowel, L = that vowel is long, c = consonant without a vowel"""
    h = re.sub(r"[ًٌٍ]ا? الُاو", "َنِلُو", half)  # hamzah dropped after "al", and a tanween before it
    h = re.sub(r"(?:(?<=\S)[اىي])?( |^)ال([َُِ])ا(?=[ء-ي][ًٌٍَُِّْ])(?!و)", r"\1ل\2", h)
    h = re.sub(r"((?:^| )[وفبكل][َُِ])ال([َُِ])ا(?=[ء-ي][ًٌٍَُِّْ])(?!و)", r"\1ل\2", h)
    h = re.sub(r"([ًٌٍ]ّ?|ّ[ًٌٍ])[اى]", r"\1", h)
    h = h.replace("أُولَٰئِ", "أُلَٰئِ")
    for a, b in (("نٍ اخِرٍ", "نِنَاخِرٍ"), ("يَ ايَات", "يَايَات")):  # a long alif joined to the word before
        h = h.replace(a, b)
    h = re.sub(r"أُولِ?ي(?= )|أُول[ُِ]و?ا?(?= ا)|أُولُوا(?= )", lambda m: m[0].replace("أُو", "أُ", 1), h)  # written with waw, said short
    h = re.sub(r"أَنَا(?= إِ)", "أَنَ", h)
    if long_hu:  # hu and hi after a short vowel may be read long
        h = re.sub(r"(?<=[َُِّ])ه([ُِ])(?= |$)", lambda m: "ه" + m[1] + ("و" if m[1] == "ُ" else "ي"), h)
    for a, b in (("الُاولَى", "لُولَى"), ("ىٰ", "ى"), ("ۥ", "و"), ("ۦ", "ي"), ("لِلَّهِ", "لِلْلَاهِ"), ("للَّهِ", "لْلَاهِ"), ("اللَّه", "الْلَاه"),
                 ("آ", "أَا"), ("هَذ", "هَاذ"), ("هَٰ", "هَا"), ("ٰ", "ا"), ("لَكِن", "لَاكِن"), ("إِلَه", "إِلَاه")):
        h = h.replace(a, b)
    out = []
    for word in h.split():
        cl = re.findall(r"([ء-غف-ي])([ًٌٍَُِّْ]*)", word)
        for i, (c, marks) in enumerate(cl):
            after = cl[i + 1] if i + 1 < len(cl) else None
            vowelled = any(x in marks for x in SHORT)
            if c == "ا" and i == 0:
                if vowelled or not out:
                    out += ["C", "v"]
                elif out[-1] == "L":  # joining alif: silent, and it shortens the vowel before it
                    out.pop()
            elif c == "ا" and not marks:
                joining = after and (SUKUN in after[1] or SHADDAH in after[1] or (not after[1] and after[0] not in "اوي"))
                if joining and not ("َ" in cl[i - 1][1] and SHADDAH in after[1] and i > 1):
                    continue
                if out and out[-1] == "v":
                    out.append("L")
            elif c == "ا" and vowelled:
                out.append("v")
            elif c in "وىي" and not marks and out and out[-1] == "v":
                out.append("L")
            elif c == "ل" and not marks and after and SHADDAH in after[1]:
                continue
            else:
                if SHADDAH in marks and out and (out[-1] != "c" or (i and cl[i - 1] == ("ل", ""))):
                    out.append("c")
                out += ["C", "v"] if vowelled else ["C", "v", "c"] if any(x in marks for x in TANWEEN) else ["c"]
    return "".join(out)

def weights(half, long_hu=False):
    s = re.sub("Lc", "c", sounds(half, long_hu))
    s = re.sub(r"(?<=v)cc(?=.)", "Cvc", s)  # helping vowel between two consonants
    return "".join("-" if m[1] or m[2] else "u" for m in re.finditer(r"Cv?([Lc]*)|v([Lc]*)", s))

FEET = {"--u-", "u-u-", "-uu-", "uuu-"}
LAST = FEET | {"---", "u--", "--u--", "u-u--", "-uu--"}

TAWIL = ({"u--", "u-u"}, {"u---", "u-u-"}, {"u--", "u-u"}, {"u-u-", "u---"})
LETTER_NAMES = {"وَيس": "وَيَاسِينَ", "وَن": "وَنُونَ", "ص": "صَادَ", "وَطس": "وَطَاسِينَ"}  # said as names

def tawil(half):
    half = " ".join(LETTER_NAMES.get(w, w) for w in half.split())
    parts = re.split(r"(?<=[َُِّ]ه[ُِ])(?= |$)", half)  # after each hu and hi, which may be read long
    for longs in itertools.product((False, True), repeat=len(parts) - 1):
        said = parts[0]
        for part, is_long in zip(parts[1:], longs):
            said += ("ۥ" if said[-1] == "ُ" else "ۦ") * is_long + part
        w = weights(said)
        feet = w[:3], w[3:7], w[7:10], w[10:-1] + "-"
        if len(w) == 14 and all(f in allowed for f, allowed in zip(feet, TAWIL)):
            return True
    return False

def rajaz(w):
    return w[:4] in FEET and w[4:8] in FEET and w[8:-1] + "-" in LAST

def fits(half):
    return rajaz(weights(half)) or rajaz(weights(half, True))

# --- comparison: letters first, then vowels ---
MARKS = "ًٌٍَُِّْ"

def fix(s):
    """vowel marks typed after a carrier alif go back to their own letter"""
    s = re.sub("ل([ًَّ]*)ا([ًَّ]+)", r"ل\1\2ا", s)
    s = re.sub("َ?([اى])ً", r"ً\1", s)
    s = re.sub("([^ا ])ا(َ)(?= |$)", r"\1َا", s)
    return NFC(re.sub("َ+", "َ", s))

def letters(w):
    w = re.sub(f"[{MARKS}ٰۥۦ]", "", w).replace("ى", "ي").replace("ٱ", "ا")
    return re.sub("ة$", "ه", w)

def vowels(w):
    w = re.sub("[ٰۥۦْ]", "", NFC(w)).replace("ى", "ي").replace("آ", "ا")
    return [(c, set(m)) for c, m in re.findall(r"([ء-غف-ي])([ًٌٍَُِّ]*)", w)]

def rows(main, other):
    """(kind, words of the main text, words of the other text) wherever they differ"""
    a, b, out = main.split(), fix(other).split(), []
    no_vowels = not re.search(f"[{MARKS}]", other)
    for t, i, j, k, l in difflib.SequenceMatcher(None, [letters(x) for x in a], [letters(x) for x in b], autojunk=False).get_opcodes():
        if t != "equal":
            out.append(("letters", " ".join(a[i:j]), " ".join(b[k:l])))
        elif not no_vowels:
            for x, y in zip(a[i:j], b[k:l]):
                pairs = [(p, q) for (_, p), (_, q) in zip(vowels(x), vowels(y)) if p != q]
                if pairs:
                    out.append(("vowels" if any(not q <= p for p, q in pairs) else "mark missing", x, y))
    return out

def words(old):
    return r"(?<!\S)" + re.escape(old) + r"(?!\S)"

def reading(line, ed):
    """the line as edition ed prints it, rebuilt from the main text and "v" """
    half = {"a": line["a"], "b": line["b"]}
    for v in line["v"]:
        if v["ed"] == ed and not v.get("also"):
            half[v["half"]] = re.sub(words(v["for"]), lambda _: v["reads"], half[v["half"]], count=1)
    return half["a"], half["b"]

def plain(path):
    out = {}
    for row in pathlib.Path(path).read_text("utf8").splitlines():
        n, a, b = row.split("\t")
        out[int(n)] = (a, b)
    return out

def repo_copy(poem, commit=None):
    """docs/sources/<poem>.md as it is now, or as it was at a commit (None if git does not have it)"""
    name, out = f"docs/sources/{poem}.md", {}
    if commit:
        got = subprocess.run(["git", "-C", str(ROOT), "show", f"{commit}:{name}"], capture_output=True)
        if got.returncode:
            return None
        text = got.stdout.decode("utf8")
    else:
        text = (ROOT / name).read_text("utf8")
    for row in text.splitlines():
        m = re.match(r"(\d+)\. (.*?)\s+\*\*\*\s+(.*?)\s*$", row)
        if m:
            out[int(m[1])] = tuple(NFC(x.replace("\u0640", "")).replace(" \u064b\u0627", "\u064b\u0627") for x in (m[2], m[3]))
    return out

def check(poem, witnesses):
    bad = []
    raw = (DATA / f"{poem}.json").read_text("utf8")
    d = json.loads(raw)
    if raw != NFC(raw):
        bad.append("file is not NFC")
    for c in set(raw):
        o = ord(c)
        if 0xFB50 <= o <= 0xFDFF or 0xFE70 <= o <= 0xFEFF or unicodedata.category(c) in ("Cf", "Co", "Cn") or (o < 32 and c != "\n") or o in (0x0640, 0xA0):
            bad.append(f"character U+{o:04X} is not allowed")
    eds = [e["id"] for e in d["editions"]]
    ids = set(re.findall(r'\{ id: "([^"]+)"', (ROOT / "tools/learn/pages.mts").read_text("utf8")))
    lines = d["lines"]
    num = lambda l: l.get("ed_n", l["n"])
    if poem in SELECTED:
        got = [l["n"] for l in lines]
        if len(got) != COUNT[poem] or got != sorted(set(got)) or got[0] < 1 or got[-1] > SELECTED[poem]:
            bad.append("the chosen lines are not %d different numbers in order, up to %d" % (COUNT[poem], SELECTED[poem]))
        for l in lines:
            if l.get("how") not in HOW or not l.get("why") or l["lessons"]:
                bad.append(f"line {l['n']}: 'how' or 'why' is missing, or 'lessons' is not empty")
    elif [num(l) for l in lines] != list(range(1, COUNT[poem] + 1)):
        bad.append("edition numbers do not run 1 to %d" % COUNT[poem])
    for e in d["editions"]:
        if not (e["what"] and e["url"] and e["terms"]):
            bad.append(f"edition {e['id']}: what, url or terms is empty")
    ns = [l["n"] for l in lines if l["n"] is not None]
    if poem in IN_DOCS:
        now = repo_copy(poem)
        if sorted(ns) != sorted(now):
            bad.append("n does not match the numbering of docs/sources")
        for l in lines:
            if l["n"] in now and now[l["n"]] != (l["a"], l["b"]):
                bad.append(f"line {num(l)}: docs/sources has another text: {now[l['n']]}")
    if bad:  # the rest cannot be read safely
        return [f"{poem}: {b}" for b in bad]
    for s in d["sections"]:
        if s["from"] not in ns:
            bad.append(f"section starts at {s['from']}, which is not a line")
    kinds = {}
    extra = d.get("extra", [])  # lines some editions add; not counted, and not in the main text
    for x in extra:
        if x["after"] not in ns or not x["note"] or not x["in"] or not set(x["in"]) <= set(eds):
            bad.append(f"extra line after {x['after']}: faulty entry")
    for l in lines + [{"n": f"extra after {x['after']}", "v": [], "lessons": [], **{k: x[k] for k in ("a", "b", "in")}} for x in extra]:
        for h in "ab":
            t, at = l[h], f"line {num(l)}{h}"
            if not t or "  " in t or t != t.strip() or not TEXT.fullmatch(t):
                bad.append(f"{at}: empty, bad spacing, or a character that is not allowed")
            for w in t.split():
                if not re.fullmatch(f"(?:{ON_LETTER.pattern})+", w):
                    bad.append(f"{at}: a vowel mark is not on a letter in {w}")
                for i, c in enumerate(re.findall(f"[{LETTERS}][{VOWELS}]*", w)):
                    marks = c[1:]
                    if len(marks) != len(set(marks)) or len(set(marks) - {"\u0651", "\u0670"}) > 1:
                        bad.append(f"{at}: two vowels on one letter in {w}")
                if not re.search(f"[{VOWELS}]", w):
                    if w not in ("\u0645\u0627", "\u0644\u0627", "\u0635"):  # ma, la, and the letter sad
                        bad.append(f"{at}: no vowels on {w}")
            if (tawil(t) if METRE.get(poem) == "tawil" else fits(t)) == ((poem, num(l), h) in OFF_METRE):
                bad.append(f"{at}: metre is not as expected: {t}")
        if not set(l["in"]) <= set(eds) or not l["in"]:
            bad.append(f"line {num(l)}: unknown edition in 'in'")
        if not set(l["lessons"]) <= ids:
            bad.append(f"line {num(l)}: unknown lesson {set(l['lessons']) - ids}")
        for v in l["v"]:
            if v["ed"] not in l["in"] or v["half"] not in ("a", "b") or not v["note"] or v["kind"] not in ("letters", "vowels", "spelling"):
                bad.append(f"line {num(l)}: faulty entry {v}")
            elif v["for"] and not re.search(words(v["for"]), l[v["half"]]):
                bad.append(f"line {num(l)}: '{v['for']}' is not in the main text")
            who = "repo copy" if v["ed"] == "R" else "editions"
            kinds[(who, v["kind"])] = kinds.get((who, v["kind"]), 0) + 1
    for e in d["editions"]:
        i = e["id"]
        mine = {num(l): reading(l, i) for l in lines if i in l["in"]}
        if len(mine) != e["lines"]:
            bad.append(f"edition {i}: {len(mine)} lines, not {e['lines']}")
        path = witnesses.get(f"{poem}:{i}")
        if i == "R":  # docs/sources before it was corrected
            back = {l["n"]: num(l) for l in lines}
            old = repo_copy(poem, OLD_COPY)
            if old is None:
                print(f"{poem} R: skipped, commit {OLD_COPY[:7]} is not in this clone")
                continue
            theirs = {back[n]: t for n, t in old.items()}
            for l in lines:
                if num(l) not in theirs:
                    continue
                for h, t in zip("ab", theirs[num(l)]):
                    found = sorted((o, fix(w)) for k, o, w in rows(l[h], t) if k != "mark missing")
                    told = sorted((v["for"], v["reads"]) for v in l["v"] if v["ed"] == "R" and v["half"] == h)
                    if found != told:
                        bad.append(f"line {num(l)}{h}: the old docs/sources differs in a way the JSON does not record: {found} / {told}")
            continue
        if e["collation_sha256"] and e["compared"] != "by script":  # there, missing marks are not listed
            text = "".join(f"{n}\t{a}\t{b}\n" for n, (a, b) in sorted(mine.items()))
            if hashlib.sha256(text.encode()).hexdigest() != e["collation_sha256"]:
                bad.append(f"edition {i}: the readings in the JSON no longer give the recorded text")
        if path:
            theirs = plain(path)
            if hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest() != e["collation_sha256"]:
                bad.append(f"edition {i}: {path} is not the file that was compared")
            if set(theirs) != set(mine):
                bad.append(f"edition {i}: different lines")
            for n in sorted(set(theirs) & set(mine)):
                for h, x, y in zip("ab", mine[n], theirs[n]):
                    for k, o, w in rows(x, y):
                        if k != "mark missing" and o != fix(w):
                            bad.append(f"edition {i} line {n}{h}: {k}: JSON {o} / file {w}")
            print(f"{poem} {i}: compared with {path}")
    print(poem, len(lines), "lines;", ", ".join(f"{a} {k}: {c}" for (a, k), c in sorted(kinds.items())))
    return [f"{poem}: {b}" for b in bad]

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--witness", action="append", default=[], metavar="POEM:EDITION=FILE")
    wit = dict(w.split("=", 1) for w in ap.parse_args().witness)
    faults = [b for p in COUNT for b in check(p, wit)]
    for b in faults:
        print("FAULT", b)
    print("faults:", len(faults))
    sys.exit(1 if faults else 0)
