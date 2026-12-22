/** Plays the exact words of an example from a public recording. One sound at a time; nothing is sent anywhere else. */
type Clip = [number, number, number, number];
interface Data { r: [string, string, string, string][]; c: Record<string, [number, Record<string, Clip>]>; t: Record<string, string> }
const el = document.getElementById("clips");
const D: Data = el ? JSON.parse(el.textContent!) : { r: [], c: {}, t: {} };
const audio = new Audio(); audio.preload = "none";
let stopAt = 0, startAt = 0, run = 0, active: HTMLElement | null = null, done: ((end: boolean) => void) | null = null;
const KEY = "ghunna-reciter";
let clicks = 0;
let pref = D.r[0]?.[0] ?? "6";
try { pref = localStorage.getItem(KEY) || pref; } catch {}

export function urlFor(rec: string, surah: number): string {
  return D.r.find((r) => r[0] === rec)![3].replace("{nnn}", String(surah).padStart(3, "0")).replace("{n}", String(surah));
}
export function stop(end = false) {
  run++; audio.pause();
  if (active) { active.classList.remove("playing"); active.style.removeProperty("--p"); const l = active.querySelector(".lbl"); if (l) l.textContent = active.dataset.lbl || D.t.play!; }
  active = null; const d = done; done = null; d?.(end === true);
}
/** ms times; resolves true when the piece was heard to its end, false when it was stopped */
export function play(url: string, from: number, to: number, btn: HTMLElement | null, rate = 1): Promise<boolean> {
  stop(); const me = ++run;
  startAt = Math.max(0, from - 40) / 1000; stopAt = (to + 60) / 1000;
  if (btn) { active = btn; btn.classList.add("playing"); const l = btn.querySelector(".lbl"); if (l) { btn.dataset.lbl ||= l.textContent!; l.textContent = D.t.stop!; } }
  return new Promise((ok, no) => {
    done = ok;
    const fail = () => { if (me === run) { stop(); no(new Error("audio")); } };
    const go = () => {
      if (me !== run) return;
      audio.playbackRate = rate; (audio as any).preservesPitch = true;
      const begin = () => { if (me === run) audio.play().then(tick, fail); };
      if (Math.abs(audio.currentTime - startAt) < .005) begin(); else { audio.addEventListener("seeked", begin, { once: true }); audio.currentTime = startAt; }
    };
    const tick = () => {
      if (me !== run) return;
      const t = audio.currentTime;
      btn?.style.setProperty("--p", String(Math.min(1, Math.max(0, (t - startAt) / (stopAt - startAt)))));
      if (t >= stopAt || audio.ended) return stop(true);
      requestAnimationFrame(tick);
    };
    audio.onerror = fail;
    if (audio.dataset.u !== url) { audio.dataset.u = url; audio.src = url; audio.load(); }
    if (audio.readyState >= 1) go(); else audio.addEventListener("loadedmetadata", go, { once: true });
  });
}
document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });

function choose(ex: HTMLElement): string {
  const c = D.c[ex.dataset.ex!]![1];
  return c[pref] ? pref : D.r.find((r) => c[r[0]])![0];
}
function names() {
  document.querySelectorAll<HTMLElement>("[data-ex]").forEach((ex) => { const r = D.r.find((x) => x[0] === choose(ex))!; const n = ex.querySelector(".rname"); if (n) n.textContent = r[1]; });
}
document.querySelectorAll<HTMLElement>("[data-ex]").forEach((ex) => ex.addEventListener("click", async (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-act]"); if (!b) return;
  const act = b.dataset.act, msg = ex.querySelector(".msg")!, main = ex.querySelector<HTMLElement>("[data-act=play]")!;
  msg.textContent = "";
  if (act === "play" && b.classList.contains("playing")) { clicks++; return stop(); }
  if (act === "slow" || act === "loop") b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
  if (act === "loop" && b.getAttribute("aria-pressed") !== "true") return stop();
  if (act === "rec") {
    const have = D.r.filter((r) => D.c[ex.dataset.ex!]![1][r[0]]), i = have.findIndex((r) => r[0] === choose(ex));
    pref = have[(i + 1) % have.length]![0]; try { localStorage.setItem(KEY, pref); } catch {} names();
  }
  const rec = choose(ex), [s, c] = D.c[ex.dataset.ex!]!, k = c[rec]!, whole = act === "ayah";
  const on = (a: string) => ex.querySelector(`[data-act=${a}]`)?.getAttribute("aria-pressed") === "true", turn = ++clicks;
  const others = document.querySelectorAll<HTMLElement>("[data-act=loop][aria-pressed=true]"); others.forEach((o) => { if (!ex.contains(o)) o.setAttribute("aria-pressed", "false"); });
  try {
    do {
      const finished = await play(urlFor(rec, s), whole ? k[2] : k[0], whole ? k[3] : k[1], main, on("slow") ? .65 : 1);
      if (!finished || turn !== clicks || !on("loop")) break;
      await new Promise((o) => setTimeout(o, 700)); // a gap to say it back
    } while (turn === clicks && on("loop") && !active);
  }
  catch { msg.textContent = D.t.fail!; }
}));
names();
(window as any).__ghunna = { audio, D, play, urlFor };
