/** What rule is this? The ghunna engine runs in the page: any ayah, every rule, with its reason. */
import { annotate } from "../../../src/engine.js";
import { tokenize } from "../../../src/tokenizer.js";
import { RULE_META } from "../../../src/rules/meta.js";
import type { Annotation } from "../../../src/annotation.js";
import { RULE_TEXT } from "../../../tools/learn/rule-text.mts";
import { familyOf } from "../../../tools/learn/family.mts";
import { play, stop } from "./player.ts";

const root = document.querySelector<HTMLElement>("[data-tool]")!;
const lang = document.documentElement.lang as "en" | "ar", T = JSON.parse(root.querySelector("[data-t]")!.textContent!);
const $ = <E extends HTMLElement>(s: string) => root.querySelector<E>(s)!;
const sel = $<HTMLSelectElement>("[name=surah]"), ay = $<HTMLSelectElement>("[name=ayah]"), pause = $<HTMLInputElement>("[name=stop]"), box = $("[data-verse]"), list = $("[data-list]"), info = $("[data-info]"), msg = $("[role=status]"), listen = $<HTMLButtonElement>("[data-listen]");
const digits = (n: number) => (lang === "ar" ? String(n).replace(/\d/g, (d) => String.fromCharCode(0x660 + +d)) : String(n));
const names: Array<[string, string, number]> = JSON.parse($("[data-surahs]").textContent!);
const pages: Record<string, string> = JSON.parse($("[data-pages]").textContent!);
names.forEach((n, i) => sel.add(new Option(`${digits(i + 1)}. ${lang === "ar" ? n[1] : n[0]}`, String(i + 1))));
const mem = new Map<number, Promise<any>>();
const load = (s: number) => { if (!mem.has(s)) mem.set(s, fetch(`/data/q/${s}.json`).then((r) => { if (!r.ok) throw 0; return r.json(); })); return mem.get(s)!; };
let picked = -1;
const PRI = ["madd6", "madd45", "madd2", "ghunnah", "qalq", "tafkhim", "gray", "perf", "izhar"];

function ayat(s: number, a = 1) { ay.length = 0; for (let i = 1; i <= names[s - 1]![2]; i++) ay.add(new Option(digits(i), String(i))); ay.value = String(a); }
async function show(push = true) {
  stop(); picked = -1; const s = +sel.value, a = +ay.value; msg.textContent = "";
  let d; try { d = await load(s); } catch { mem.delete(s); msg.textContent = T.fail; return; }
  if (+sel.value !== s || +ay.value !== a) return;
  const text: string = d.q[a - 1], tok = tokenize(text), cps = [...text];
  const anns: Annotation[] = annotate(text, { mode: pause.checked ? "stop" : "continue", saktAfterWord: d.k?.[a] ?? [] });
  for (const i of (d.k?.[a] ?? []) as number[]) if (!anns.some((x) => x.rule === "sakt")) { const w = tok.words[i]!; anns.push({ rule: "sakt", name: RULE_META.sakt.name, range: [w.start, w.end], trigger: { letters: "", description: "" }, derivation: "", citation: RULE_META.sakt.citation, waqfDependent: false, confidence: "certain" }); }
  const seen = anns.filter((x) => !(x.rule === "rawm" || x.rule === "ishmam"));
  const fam: (string | null)[] = cps.map(() => null), rk = cps.map(() => 99);
  for (const x of seen) { const f = familyOf(x.rule), k = PRI.indexOf(f); if (f !== "izhar") for (let i = x.range[0]; i < x.range[1]; i++) if (k < rk[i]!) { rk[i] = k; fam[i] = f; } }
  for (const w of tok.words) for (const l of w.letters) for (let i = l.start + 1; i < l.end; i++) fam[i] = fam[l.start]!;
  const inWord = tok.words.map((w) => anns.filter((x) => x.range[0] < w.end && x.range[1] > w.start));
  box.replaceChildren(...tok.words.flatMap((w, i) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "w"; b.setAttribute("aria-pressed", "false");
    for (let p = w.start; p < w.end; ) { let q = p + 1; while (q < w.end && fam[q] === fam[p]) q++; const e = document.createElement("b"); if (fam[p]) e.className = "f-" + fam[p]; e.textContent = cps.slice(p, q).join(""); b.append(e); p = q; }
    b.addEventListener("click", () => { picked = picked === i ? -1 : i; box.querySelectorAll(".w").forEach((x, j) => x.setAttribute("aria-pressed", String(j === picked))); rules(picked < 0 ? anns : inWord[picked]!, cps, picked < 0 ? "" : cps.slice(w.start, w.end).join("")); });
    return [b, document.createTextNode(" ")];
  }));
  rules(anns, cps, "");
  const t = d.t[a - 1]; listen.hidden = !t; listen.onclick = () => { if (listen.classList.contains("playing")) return stop(); play(d.u, t[0], t[1], listen).catch(() => (msg.textContent = T.fail)); };
  if (push) history.replaceState(null, "", `?v=${s}:${a}${pause.checked ? "&stop=1" : ""}`);
}
function rules(a: Annotation[], cps: string[], word: string) {
  info.innerHTML = word ? `${T.word} <span class="qi" lang="ar" dir="rtl"></span>` : T.all; if (word) info.querySelector("span")!.textContent = word;
  const by = new Map<string, Annotation[]>(); for (const x of a) { if (!by.has(x.rule)) by.set(x.rule, []); by.get(x.rule)!.push(x); }
  const order = [...by].sort((x, y) => PRI.indexOf(familyOf(x[0])) - PRI.indexOf(familyOf(y[0])));
  if (!order.length) { list.innerHTML = `<li>${T.none}</li>`; return; }
  list.replaceChildren(...order.map(([r, xs]) => {
    const li = document.createElement("li"), [name, why] = RULE_TEXT[r]![lang], f = familyOf(r), first = xs[0]!, nm = first.derivation.match(/[\u0621-\u064a]/g);
    const n = nm && /\{n\}/.test(why) ? followed(first) : "";
    li.innerHTML = `<h3><i class="dot b-${f}"></i>${name}</h3><p class="qi" lang="ar" dir="rtl"></p><p></p><p class="more"><a href="${pages[r]}">${T.learn}</a> <span>${T.src} ${T[first.citation.text]} ${first.citation.lines.map(digits).join(lang === "ar" ? "، " : ", ")}</span></p>`;
    li.children[1]!.textContent = [...new Set(xs.map((x) => cps.slice(x.range[0], x.range[1]).join("")))].slice(0, 6).join(" ، ");
    li.children[2]!.textContent = why.replace("{n}", xs.length === 1 && n ? n : T.next);
    return li;
  }));
}
/** the causing letter, read from the engine's own derivation sentence */
function followed(x: Annotation): string { const m = x.derivation.match(/(?:letter|by|before|boundary by) ([\u0621-\u064a\u0671])/); return m ? m[1]!.replace("\u0671", "ا") : ""; }
const q = new URLSearchParams(location.search).get("v")?.match(/^(\d{1,3}):(\d{1,3})$/);
const s0 = q && +q[1]! >= 1 && +q[1]! <= 114 ? +q[1]! : 112, a0 = q && +q[2]! >= 1 && +q[2]! <= names[s0 - 1]![2] ? +q[2]! : 1;
pause.checked = new URLSearchParams(location.search).get("stop") === "1";
sel.value = String(s0); ayat(s0, a0);
sel.addEventListener("change", () => { ayat(+sel.value); show(); }); ay.addEventListener("change", () => show()); pause.addEventListener("change", () => show());
$("[data-prev]").addEventListener("click", () => step(-1)); $("[data-next]").addEventListener("click", () => step(1));
function step(d: number) { let s = +sel.value, a = +ay.value + d; if (a < 1) { s = s > 1 ? s - 1 : 114; a = names[s - 1]![2]; } else if (a > names[s - 1]![2]) { s = s < 114 ? s + 1 : 1; a = 1; } sel.value = String(s); ayat(s, a); show(); }
show(false);
