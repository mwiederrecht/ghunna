"""
Listens to every clip the site publishes and keeps the verdict in clip-checks.json.

Each clip is cut from the recording exactly as the player plays it, and a speech recogniser that
never sees our timings writes down what it hears. The clip passes when the letters it heard are the
letters of the words on the page: nothing missing at either end, nothing added from the neighbours.
The recogniser sometimes invents words for a very short sound, so a clip that fails is tried again
with other padding; it passes only if one honest hearing matches. A clip that never matches is not
offered on the site. --control also tries every clip moved by 0.45 s, to show the check notices.

  whisper-venv/bin/python tools/learn/check-clips.py <clips-to-check.json> <clip-checks.json> [--control]
Audio is fetched one surah at a time into a temporary file and deleted.
"""
import json, os, re, subprocess, sys, tempfile, time, urllib.request, collections
import numpy as np, mlx_whisper
MODEL = "mlx-community/whisper-large-v3-turbo"; SR = 16000
CONTROL = "--control" in sys.argv
OUT = sys.argv[2]
items = json.load(open(sys.argv[1], encoding="utf8"))
done = json.load(open(OUT, encoding="utf8")) if os.path.exists(OUT) else {}

def letters(t):
    t = t.replace("\u0670", "")  # small alif is written or not by habit: ignore it, and all alifs
    t = re.sub("[\u0622\u0623\u0625\u0671\u0627\u0621\u0640]", "", t).replace("\u0649", "\u064a").replace("\u0629", "\u0647").replace("\u0624", "\u0648").replace("\u0626", "\u064a")
    return re.sub("[^\u0628-\u063a\u0641-\u064a]", "", t)
def dist(a, b):
    p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = [i]
        for j, y in enumerate(b, 1): q.append(min(p[j] + 1, q[-1] + 1, p[j - 1] + (x != y)))
        p = q
    return p[-1]
def hear(x, words=False):
    r = mlx_whisper.transcribe(x.astype(np.float32), path_or_hf_repo=MODEL, language="ar", temperature=0.0, condition_on_previous_text=False, word_timestamps=words, no_speech_threshold=None, logprob_threshold=None, compression_ratio_threshold=None)
    return r
def similar(a, b): return 1 - dist(a, b) / max(len(a), len(b), 1)

def judge(exp, got):
    """whole phrase alike, and neither edge cut nor spilling over (one letter of slack: merged letters)"""
    if similar(exp, got) >= .9: return True
    if similar(exp, got) < .72: return False
    k = min(3, len(exp))
    return dist(exp[:k], got[:k]) <= 1 and dist(exp[-k:], got[-k:]) <= 1 and abs(len(got) - len(exp)) <= 1 + len(exp) // 8
def listen(A, s, e, exp):
    c = A[int(max(0, s - .04) * SR):int((e + .06) * SR)]; z = lambda t: np.zeros(int(t * SR), np.float32); best = ("", 0.)
    c = c / max(.05, float(np.abs(c).max())) * .7
    for n, x in enumerate(([z(.5), c, z(.5)], [z(.15), c, z(1.5)], [z(1), c, z(.05)], [z(.3), c, z(.9), c, z(.9), c, z(.3)])):
        got = letters(hear(np.concatenate(x))["text"])
        if n == 3 and len(got) % 3 == 0 and got[:len(got) // 3] * 3 == got: got = got[:len(got) // 3]
        if judge(exp, got): return True, got, n + 1
        if similar(exp, got) >= best[1]: best = (got, similar(exp, got))
    return False, best[0], 4

items = [x for x in items if done.get(x["k"], {}).get("at") != f'{x["t"][0]}-{x["t"][1]}' or CONTROL]
by = collections.defaultdict(list)
for x in items: by[x["url"]].append(x)
t0 = time.time(); seen = bad = 0; caught = [0, 0]
for url, xs in by.items():
    with tempfile.TemporaryDirectory() as d:
        f = os.path.join(d, "a.mp3")
        for tr in range(4):
            try: urllib.request.urlretrieve(url, f); break
            except Exception as e:
                if tr == 3: raise
                time.sleep(5)
        end = max(x["t"][3] for x in xs) / 1000 + 3
        raw = subprocess.run(["/opt/homebrew/bin/ffmpeg", "-v", "error", "-i", f, "-t", str(end), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    A = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    for x in xs:
        s, e = x["t"][0] / 1000, x["t"][1] / 1000; exp = "".join(letters(w) for w in x["text"][x["w"][0] - 1:x["w"][1]])
        ok, got, n = listen(A, s, e, exp); seen += 1; bad += not ok
        if CONTROL:
            for sh in (-.45, .45): caught[0] += not listen(A, s + sh, e + sh, exp)[0]; caught[1] += 1
        done[x["k"]] = dict(ok=ok, at=f'{x["t"][0]}-{x["t"][1]}', heard=got, tries=n)
        if not ok: print("not matched", x["k"], exp, "| heard", got, flush=True)
    json.dump(dict(sorted(done.items())), open(OUT, "w", encoding="utf8"), ensure_ascii=False, indent=0)
    print(seen, "/", len(items), "not matched", bad, f"moved clips noticed {caught[0]}/{caught[1]}" if CONTROL else "", round(time.time() - t0), "s", flush=True)
