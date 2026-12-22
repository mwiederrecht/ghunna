/** Listen and choose; find it in the ayah. Eight questions per set, scored on this device only. */
import { play, stop, urlFor } from "./player.ts";
const root = document.querySelector<HTMLElement>("[data-practice]")!, lang = document.documentElement.lang as "en" | "ar";
const T = JSON.parse(root.querySelector("[data-t]")!.textContent!);
type Item = [number, number, string, Record<string, [number, number]>, string];
type Find = [number, number, string[], [number, number][], string];
const $ = <E extends HTMLElement>(s: string) => root.querySelector<E>(s)!;
const stage = $("[data-stage]"), tabs = [...root.querySelectorAll<HTMLButtonElement>("[data-set]")], share = $<HTMLButtonElement>("[data-share]"), said = $("[data-said]");
const num = (n: number) => (lang === "ar" ? String(n).replace(/\d/g, (d) => String.fromCharCode(0x660 + +d)) : String(n));
const mix = <X,>(a: X[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j]!, b[i]!]; } return b; };
const h = (html: string) => { const d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild as HTMLElement; };
let data: any = null, set = "ghunnah", turn = 0;
const TOTAL = 8;

async function start(id: string, push = true) {
  set = T.sets[id] ? id : "ghunnah"; const me = ++turn; stop(); said.textContent = "";
  tabs.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.set === set)));
  if (push) history.replaceState(null, "", `?set=${set}`);
  try { data ||= await fetch("/data/practice.json").then((r) => { if (!r.ok) throw 0; return r.json(); }); } catch { stage.textContent = T.fail; return; }
  if (me !== turn) return;
  const d = data[set], yes = mix(d.yes as Item[]), no = mix(d.no as Item[]), find = mix(d.find as Find[]);
  let q = 0, right = 0;
  const next = () => {
    if (me !== turn) return; stop();
    if (q >= TOTAL) return end();
    const i = q++; i % 4 === 3 ? findIt(find[(i - 3) / 4]!) : hear(yes[i]!, no[i]!);
  };
  const head = (t: string) => `<p class="step">${T.q.replace("{a}", num(q)).replace("{b}", num(TOTAL))}</p><h2 tabindex="-1">${t}</h2>`;
  const after = (ok: boolean, why: string) => { if (ok) right++; const f = stage.querySelector<HTMLElement>(".fb")!; f.innerHTML = `<p><b>${ok ? T.yes : T.no}</b> ${why}</p>`; const b = h(`<button class="btn main" type="button">${q >= TOTAL ? T.see : T.next}</button>`); b.addEventListener("click", next); f.append(b); b.focus({ preventScroll: true }); };
  const put = (html: string) => { stage.innerHTML = html + '<div class="fb" role="status"></div>'; if (q > 1) stage.querySelector<HTMLElement>("h2")!.focus({ preventScroll: true }); };
  function hear(a: Item, b: Item) {
    const both = Object.keys(a[3]).filter((r) => b[3][r]), rec = both[Math.floor(Math.random() * both.length)]!, pair = mix([a, b]);
    put(head(T.sets[set].ask) + `<div class="pair">${pair.map((_, i) => `<div class="opt"><button class="btn play" type="button" data-p="${i}"><span class="ic" aria-hidden="true"></span><span class="lbl">${T.sound} ${num(i + 1)}</span></button><p class="qi big" lang="ar" dir="rtl"></p><button class="btn" type="button" data-c="${i}">${T.this} ${num(i + 1)}</button></div>`).join("")}</div>`);
    const heard = new Set<number>(), pick = [...stage.querySelectorAll<HTMLButtonElement>("[data-c]")]; pick.forEach((p) => (p.disabled = true));
    stage.querySelectorAll<HTMLButtonElement>("[data-p]").forEach((p) => p.addEventListener("click", () => {
      const i = +p.dataset.p!, it = pair[i]!, c = it[3][rec]!; if (p.classList.contains("playing")) return stop();
      play(urlFor(rec, it[0]), c[0], c[1], p).then((end) => { if (end) heard.add(i); if (heard.size === 2 && !stage.querySelector(".fb")!.innerHTML) pick.forEach((x) => (x.disabled = false)); }).catch(() => (stage.querySelector(".fb")!.textContent = T.fail));
    }));
    pick.forEach((p) => p.addEventListener("click", () => {
      const ok = pair[+p.dataset.c!] === a; pick.forEach((x) => (x.disabled = true));
      stage.querySelectorAll(".qi.big").forEach((e, i) => (e.innerHTML = pair[i]![2]));
      after(ok, T.sets[set].why.replace("{n}", num(pair.indexOf(a) + 1)));
    }));
  }
  function findIt(f: Find) {
    put(head(T.sets[set].find) + `<p class="verse" lang="ar" dir="rtl"></p>`);
    const v = stage.querySelector(".verse")!; let open = true;
    f[2].forEach((w, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "w"; b.textContent = w; b.addEventListener("click", () => { if (!open) return; open = false; const ok = f[3].some(([x, y]) => x <= i + 1 && y >= i + 1); v.innerHTML = f[4]; after(ok, T.sets[set].found); }); v.append(b, " "); });
  }
  function end() {
    stage.innerHTML = `<h2 tabindex="-1">${T.score.replace("{a}", num(right)).replace("{b}", num(TOTAL))}</h2><p>${right >= 7 ? T.great : right >= 5 ? T.good : T.again} <a href="${T.sets[set].page}">${T.sets[set].read}</a></p>`;
    const b = h(`<button class="btn main" type="button">${T.more}</button>`); b.addEventListener("click", () => start(set, false)); stage.append(b); stage.querySelector<HTMLElement>("h2")!.focus({ preventScroll: true });
  }
  next();
}
tabs.forEach((t) => t.addEventListener("click", () => start(t.dataset.set!)));
share.addEventListener("click", async () => {
  const url = `${location.origin}${location.pathname}?set=${set}`, text = T.shareText.replace("{x}", T.sets[set].name);
  if (navigator.share && matchMedia("(pointer:coarse)").matches) { try { await navigator.share({ title: document.title, text, url }); } catch {} return; }
  try { await navigator.clipboard.writeText(`${text} ${url}`); said.textContent = T.copied; } catch { said.textContent = url; }
});
start(new URLSearchParams(location.search).get("set") ?? "ghunnah", false);
