"""
Listens to every clip the site publishes and keeps the verdict in clip-checks.json.

Each clip is cut from the recording exactly as the player plays it. A speech recogniser that never
sees our timings then weighs, for that sound, how likely the words on the page are against the ways
a cut can be wrong: the first or last word or letters missing, or the word before or after coming
in. The clip passes only if the words on the page win. (Asking the recogniser to write freely what
it hears does not work here: on half a second of sound it adds words of its own.)
A clip that does not pass is not offered on the site. --fix goes back to those of the reciter heard first, and
to examples with fewer than two reciters left: it moves the start
and end by up to 0.16 s, nearest first, and keeps the first cut that passes clearly (by 1 or more,
in both a short and a full hearing); the site then plays that cut. --control also moves every clip by 0.4 s
both ways, to show how many wrong cuts the check notices.

  whisper-venv/bin/python tools/learn/check-clips.py <clips-to-check.json> <clip-checks.json> [--fix | --control]
Audio is fetched one surah at a time into a temporary file and deleted.
"""
import shutil, json, os, re, subprocess, sys, tempfile, time, urllib.request, collections
import numpy as np, mlx.core as mx
from mlx_whisper.load_models import load_model
from mlx_whisper.audio import log_mel_spectrogram, pad_or_trim
from mlx_whisper.tokenizer import get_tokenizer
# the 4-bit copy of the model: the Mac is short of memory
MODEL = "mlx-community/whisper-large-v3-turbo-q4"; SR = 16000
CONTROL = "--control" in sys.argv; FIX = "--fix" in sys.argv; OUT = sys.argv[2]
items = json.load(open(sys.argv[1], encoding="utf8"))
done = json.load(open(OUT, encoding="utf8")) if os.path.exists(OUT) else {}
model = load_model(MODEL, dtype=mx.float16)
tok = get_tokenizer(model.is_multilingual, num_languages=model.num_languages, language="ar", task="transcribe")
POS = model.encoder._positional_embedding
SOT = list(tok.sot_sequence_including_notimestamps)

def plain(w):
    """everyday spelling, which is what the recogniser writes"""
    w = w.replace("\u06d2", "\u064a").replace("\u0671", "\u0627").replace("\u0670", "\u0627").replace("\u0649\u0627", "\u0649").replace("\u0648\u0627\u0629", "\u0627\u0629")
    return re.sub("[^\u0621-\u063a\u0641-\u064a]", "", w.replace("\u0640", ""))
def heard(x):
    """the words as they sound where one word's last letter merges fully into the next (hammat ta'ifatan): that
    letter is not said, so a correct clip does not match the full spelling. None where nothing merges this way."""
    a, b = x["w"][0] - 1, x["w"][1]; T = x["text"]; out = []; any_ = False
    for i in range(a, b):
        w = plain(T[i])
        if i + 1 < b and re.search("[\u0628-\u064a]$", T[i]) and re.match("[\u0628-\u064a]\u0651", T[i + 1]): w = w[:-1]; any_ = True
        out.append(w)
    return " ".join(out) if any_ else None
def ver(x): return 3 if heard(x) else 2
def readings(x):
    """the words on the page, and the wrong cuts to weigh them against"""
    a, b = x["w"][0] - 1, x["w"][1]; W = [plain(w) for w in x["text"]]; e = " ".join(W[a:b]); out = [("exact", e)]
    if b - a > 1: out += [("first word missing", " ".join(W[a + 1:b])), ("last word missing", " ".join(W[a:b - 1]))]
    if len(e) > 3: out += [("start cut", e[1:].strip()), ("start cut", e[2:].strip()), ("end cut", e[:-1].strip()), ("end cut", e[:-2].strip())]
    if a: out += [("word before", W[a - 1] + " " + e), ("word before", W[a - 1][-2:] + " " + e), ("word before", W[a - 1])]
    if b < len(W): out += [("word after", e + " " + W[b]), ("word after", e + " " + W[b][:2]), ("word after", W[b])]
    return out
def weigh(c, texts, full=False):
    c = c / max(.05, float(np.abs(c).max())) * .7; z = np.zeros(int(.4 * SR), np.float32)
    x = np.concatenate([z, c.astype(np.float32), z]); n = 3000 if full else min(3000, max(800, (int(len(x) / SR + 3) // 2 + 1) * 200))  # a short window is enough for a short sound
    mel = pad_or_trim(log_mel_spectrogram(x, n_mels=model.dims.n_mels, padding=480000), n, axis=-2).astype(mx.float16)
    model.encoder._positional_embedding = POS[:n // 2]; xa = model.encoder(mel[None]); T = [SOT + tok.encode(" " + t) + [tok.eot] for t in texts]; n = max(map(len, T))
    ids = mx.array([t + [tok.eot] * (n - len(t)) for t in T]); lg = model.decoder(ids[:, :-1], mx.repeat(xa, len(T), axis=0))[0]
    lp = np.array((lg.astype(mx.float32) - mx.logsumexp(lg.astype(mx.float32), axis=-1, keepdims=True)))
    return [float(sum(lp[i, j - 1, t[j]] for j in range(len(SOT), len(t)))) for i, t in enumerate(T)]
def listen(A, s, e, x, full=False):
    r = readings(x); h = heard(x); v = weigh(A[int(max(0, s - .04) * SR):int((e + .06) * SR)], [t for _, t in r] + ([h] if h else []), full); v[0] = max(v[0], v.pop()) if h else v[0]; k = int(np.argmax(v[1:])) + 1 if len(v) > 1 else 0
    return (v[0] - v[k] if k else 9.), r[k][0]

if FIX: items = [x for x in items if (d := done.get(x["k"])) and not d["ok"] and d["at"] == f'{x["t"][0]}-{x["t"][1]}' and "tried" not in d]
if FIX: # worth re-cutting: the reciter heard first, and examples left with fewer than two reciters; the rest are simply left out
    left = collections.Counter(k.split("/", 1)[1] for k, d in done.items() if d["ok"])
    items = [x for x in items if x["k"].startswith("6/") or left[x["k"].split("/", 1)[1]] < 2]
if not FIX: items = [x for x in items if CONTROL or (d := done.get(x["k"], {})).get("at") != f'{x["t"][0]}-{x["t"][1]}' or not d["ok"] and d.get("v") != ver(x)]
by = collections.defaultdict(list)
for x in items: by[x["url"]].append(x)
t0 = time.time(); seen = bad = 0; caught = [0, 0]
for url, xs in by.items():
    if shutil.disk_usage(os.path.expanduser("~")).free < 5e9: print("stopped: less than 5 GB free on this disk", flush=True); sys.exit(3)
    with tempfile.TemporaryDirectory() as d:
        f = os.path.join(d, "a.mp3")
        for tr in range(4):
            try: urllib.request.urlretrieve(url, f); break
            except Exception as e:
                gone = getattr(e, "code", 0) == 404
                if tr == 3 and not gone: raise
                if gone: break
                time.sleep(5)
        if not os.path.exists(f):  # the host no longer has this recording: its clips are not offered
            for x in xs: done[x["k"]] = dict(ok=False, at=f'{x["t"][0]}-{x["t"][1]}', margin=0, other="recording missing", v=ver(x), tried=True); seen += 1; bad += 1; print("recording missing", x["k"], url, flush=True)
            json.dump(dict(sorted(done.items())), open(OUT, "w", encoding="utf8"), ensure_ascii=False, indent=0); continue
        end = max(x["t"][3] for x in xs) / 1000 + 3
        raw = subprocess.run(["/opt/homebrew/bin/ffmpeg", "-v", "error", "-i", f, "-t", str(end), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    A = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    for x in xs if FIX else []:
        s, e = x["t"][0] / 1000, x["t"][1] / 1000; d = done[x["k"]]; d["tried"] = True; seen += 1; bad += 1
        for a, b in sorted(((a, b) for a in (0, .08, .16, -.08) for b in (0, -.08, -.16, .08, .16)), key=lambda m: abs(m[0]) + abs(m[1]))[1:]:
            if e + b - s - a < .25 or listen(A, s + a, e + b, x)[0] < 1: continue
            m, other = listen(A, s + a, e + b, x, True)
            if m < 1: continue
            d.update(ok=True, use=[round((s + a) * 1000), round((e + b) * 1000)], margin=round(m, 1), other=other); bad -= 1; break
        print("fixed" if d["ok"] else "left out", x["k"], d.get("use", ""), d["margin"], flush=True)
    for x in xs if not FIX else []:
        s, e = x["t"][0] / 1000, x["t"][1] / 1000; margin, other = listen(A, s, e, x)
        if margin <= 0: margin, other = listen(A, s, e, x, True)  # a second hearing with the full window
        ok = margin > 0; seen += 1; bad += not ok
        if CONTROL:
            for sh in (-.4, .4): m = listen(A, s + sh, e + sh, x); caught[0] += m[0] <= 0; caught[1] += 1; print("  moved", sh, x["k"], round(margin, 1), "->", round(m[0], 1), m[1])
        done[x["k"]] = dict(ok=ok, at=f'{x["t"][0]}-{x["t"][1]}', margin=round(margin, 1), other=other, v=ver(x))
        if not ok: print("not matched", x["k"], " ".join(x["text"][x["w"][0] - 1:x["w"][1]]), round(margin, 1), other, flush=True)
    json.dump(dict(sorted(done.items())), open(OUT, "w", encoding="utf8"), ensure_ascii=False, indent=0)
    print(seen, "/", len(items), "not matched", bad, f"moved clips noticed {caught[0]}/{caught[1]}" if CONTROL else "", round(time.time() - t0), "s", flush=True)
