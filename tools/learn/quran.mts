/**
 * Quran text, engine checks and transliteration for the learning site.
 * Every verse comes from getVerseText (Tanzil, carried intact); nothing is typed.
 * Word numbers are 1-based inside the ayah and never count the basmalah that
 * Tanzil prints before ayah 1 of a surah.
 */
import { annotateVerse, getVerseText } from "../../src/index.js";
import { tokenize, isMaddLetter, type Letter, type Word } from "../../src/tokenizer.js";
import type { Annotation, RuleId } from "../../src/annotation.js";

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export { familyOf } from "./family.mts";
import { familyOf } from "./family.mts";
const PRIORITY = ["madd6", "madd45", "madd2", "ghunnah", "qalq", "tafkhim", "gray", "perf", "izhar"];

const cache = new Map<string, { text: string; words: Word[]; anns: Annotation[]; off: number }>();
export function verse(s: number, a: number) {
  const k = `${s}:${a}`;
  let v = cache.get(k);
  if (!v) {
    const r = annotateVerse(s, a, { mode: "both" });
    v = { text: r.text, words: tokenize(r.text).words, anns: r.annotations, off: a === 1 && s !== 1 && s !== 9 ? 4 : 0 };
    cache.set(k, v);
  }
  return v;
}
export const wordCount = (s: number, a: number) => { const v = verse(s, a); return v.words.length - v.off; };

export interface Ref { s: number; a: number; w1: number; w2: number }
export function parseRef(v: string, w?: string): Ref {
  const [s, a] = v.split(":").map(Number) as [number, number];
  const n = wordCount(s, a);
  const [w1, w2] = w ? (w.includes("-") ? w.split("-").map(Number) : [Number(w), Number(w)]) as [number, number] : [1, n];
  if (!(w1 >= 1 && w2 >= w1 && w2 <= n)) throw new Error(`bad words ${v} ${w} (verse has ${n})`);
  return { s, a, w1, w2 };
}

/** Annotations inside a phrase. `rules` empty: all of them. */
export function annsIn(r: Ref, rules: string[] = [], stop = false): Annotation[] {
  const v = verse(r.s, r.a);
  const from = v.words[r.w1 - 1 + v.off]!.start, to = v.words[r.w2 - 1 + v.off]!.end;
  return v.anns.filter((x) => x.range[0] >= from && x.range[0] < to && x.range[1] <= to
    && (rules.length === 0 || rules.includes(x.rule))
    && (stop ? x.appliesIn !== "wasl" : x.appliesIn !== "waqf"));
}

/** Coloured HTML of a phrase; throws if a named rule is not derived there. */
export function phrase(r: Ref, rules: string[] = [], stop = false, all = false): string {
  const v = verse(r.s, r.a);
  const cps = [...v.text];
  const from = v.words[r.w1 - 1 + v.off]!.start, to = v.words[r.w2 - 1 + v.off]!.end;
  const anns = annsIn(r, all ? [] : rules, stop);
  for (const x of rules) if (!annsIn(r, [x], stop).length) throw new Error(`the engine does not derive ${x} at ${r.s}:${r.a} words ${r.w1}-${r.w2}${stop ? " (stopping)" : ""}`);
  const fam = new Array<string | null>(cps.length).fill(null), rank = new Array<number>(cps.length).fill(99);
  if (rules.length || all) for (const x of anns) {
    const f = familyOf(x.rule), k = PRIORITY.indexOf(f);
    if (all && f === "izhar") continue;
    for (let i = x.range[0]; i < x.range[1]; i++) if (k < rank[i]!) { rank[i] = k; fam[i] = f; }
  }
  // never split a base letter from its marks
  for (const w of v.words) for (const l of w.letters) for (let i = l.start + 1; i < l.end; i++) fam[i] = fam[l.start]!;
  let out = "", i = from;
  while (i < to) {
    const f = cps[i] === " " ? null : fam[i]!;
    let j = i + 1;
    while (j < to && (cps[j] === " " ? null : fam[j]) === f) j++;
    const seg = esc(cps.slice(i, j).join(""));
    out += f ? `<b class="f-${f}">${seg}</b>` : seg;
    i = j;
  }
  return out;
}
export function plain(r: Ref): string {
  const v = verse(r.s, r.a), cps = [...v.text];
  return cps.slice(v.words[r.w1 - 1 + v.off]!.start, v.words[r.w2 - 1 + v.off]!.end).join("");
}

// ---------- transliteration as recited (joined), from the letters ----------
const CON: Record<number, string> = {
  0x621: "ʾ", 0x623: "ʾ", 0x624: "ʾ", 0x625: "ʾ", 0x626: "ʾ", 0x628: "b", 0x629: "t", 0x62a: "t", 0x62b: "th", 0x62c: "j",
  0x62d: "ḥ", 0x62e: "kh", 0x62f: "d", 0x630: "dh", 0x631: "r", 0x632: "z", 0x633: "s", 0x634: "sh", 0x635: "ṣ", 0x636: "ḍ",
  0x637: "ṭ", 0x638: "ẓ", 0x639: "ʿ", 0x63a: "gh", 0x641: "f", 0x642: "q", 0x643: "k", 0x644: "l", 0x645: "m", 0x646: "n",
  0x647: "h", 0x648: "w", 0x649: "y", 0x64a: "y", 0x6e5: "w", 0x6e6: "y",
};
const V = { fatha: "a", damma: "u", kasra: "i" } as const, TV = { fath: "a", damm: "u", kasr: "i" } as const;
const FAWATIH: Record<number, string> = { 0x627: "alif", 0x644: "lām", 0x645: "mīm", 0x635: "ṣād", 0x631: "rā", 0x643: "kāf", 0x647: "hā", 0x64a: "yā", 0x639: "ʿayn", 0x637: "ṭā", 0x633: "sīn", 0x62d: "ḥā", 0x642: "qāf", 0x646: "nūn", 0x649: "yā" };

export function translit(r: Ref, stop = false): string {
  const v = verse(r.s, r.a);
  const words = v.words.slice(r.w1 - 1 + v.off, r.w2 + v.off);
  const anns = v.anns.filter((x) => (stop ? x.appliesIn !== "wasl" : x.appliesIn !== "waqf"));
  const at = (l: Letter, re: RegExp) => anns.some((x) => re.test(x.rule) && x.range[0] === l.start);
  const parts: string[] = [];
  let merged = r.w1 > 1; // the last word (shown or not) ended by merging into this one: say its first letter once here
  words.forEach((w, wi) => {
    const L = w.letters;
    const single = merged; merged = false; let first = true;
    if (L.every((l) => l.vowel === null && !l.shadda && !l.sukun && l.tanwin === null && l.silent === null) && L.every((l) => FAWATIH[l.base])) {
      parts.push(L.map((l) => FAWATIH[l.base]).join(" ")); return;
    }
    const lastWord = wi === words.length - 1;
    const next = words[wi + 1]?.letters.find((l) => l.silent === null) ?? null;
    let o = "";
    for (let i = 0; i < L.length; i++) {
      const l = L[i]!;
      if (l.silent) continue;
      if (l.ortho.includes(0x6ec) && l.vowel === null) { o += "ʾa"; first = false; continue; } // softened hamzah (41:44)
      if (l.base === 0x671) { // connective alif: heard only when the phrase starts here
        if (r.w1 > 1 && wi === 0) first = false;
        if (wi === 0 && i === 0) o += L[1]?.base === 0x644 ? "a" : startVowel(L);
        continue;
      }
      if (isMaddLetter(L, i)) { o = o.replace(/[aiu]$/, (c) => ({ a: "ā", i: "ī", u: "ū" })[c]!); continue; }
      if ((l.base === 0x627 || l.base === 0x649 || l.base === 0x648) && l.vowel === null && !l.shadda && !l.sukun && l.tanwin === null) {
        const lin = (l.base !== 0x627) && L[i - 1]?.vowel === "fatha" && L[i + 1]?.base !== 0x670;
        if (!lin) continue; // silent seat
      }
      if (l.base === 0x670) { o = o.replace(/[aiu]$/, "ā"); continue; }
      let c = CON[l.base] ?? "";
      const n = L[i + 1];
      if (l.base === 0x644 && at(l, /^lam-shamsiyyah/) ) c = ""; // written, not said: the next letter is doubled
      else if (l.base === 0x644 && !o && wi > 0 && at(l, /^lam-qamariyyah/)) c = "l-";
      if (l.base === 0x644 && n?.base === 0x644 && n.shadda && l.vowel === null && !l.shadda) c = "";
      if (l.vowel === null && l.tanwin === null && !l.shadda) {
        const nn = n ?? next;
        if (c === "n" && nn && at(l, /^iqlab/)) c = "m";
        else if (nn && !n && at(l, /^idgham/)) { c = CON[nn.base] ?? ""; merged = true; }
        else if (n && n.shadda && at(l, /^idgham-(mith|muta)/)) c = "";
      }
      if (l.shadda && !(single && first)) c = c.length > 1 || (!o && wi > 0) ? c + "-" + c : c + c;
      first = false;
      o += c;
      if (l.vowel) o += V[l.vowel];
      if (l.base === 0x644 && l.shadda && L[i - 1]?.base === 0x644 && anns.some((x) => x.rule.startsWith("lam-jalalah") && x.range[0] <= l.start && x.range[1] > l.start)) o = o.replace(/a$/, "ā");
      if (l.ortho.includes(0x6ea)) o += "ē";
      if (l.tanwin) {
        let t = "n";
        if (stop && lastWord) { o += l.base === 0x629 ? "" : l.tanwin === "fath" ? "ā" : ""; continue; }
        if (next && at(l, /^iqlab/)) t = "m"; else if (next && at(l, /^idgham/)) { t = CON[next.base] ?? ""; merged = true; }
        o += TV[l.tanwin] + t;
      }
    }
    if (stop && lastWord) {
      const last = [...L].reverse().find((l) => l.silent === null)!;
      if (last.base === 0x629) o = o.replace(/t[aiu]?n?$/, "h");
      else if (last.vowel) o = o.replace(/[aiu]$/, "");
      o = o.replace(/(.)\1$/, "$1$1");
    }
    parts.push(o);
  });
  return parts.join(" ").replace(/^ʾ/, "").replace(/ ʾ/g, " ");
}
function startVowel(L: Letter[]): string {
  const third = L.filter((l) => l.base !== 0x671)[1];
  return third?.vowel === "damma" ? "u" : "i";
}
export type { RuleId };
