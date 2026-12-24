/** Reads a printed word of the KFGQPC Ḥafṣ or Qālūn text into one plain
 * notation, so that two spellings of one form compare equal.
 *
 * Consonants keep their Arabic letter and every hamzah is ء. Vowels are
 * a i u, long A I U, tanwīn aN iN uN. A doubled letter is written twice, a
 * letter without a vowel stands alone. ^ is hamzat al-waṣl, ~ a softened
 * hamzah (its vowel follows), ° a written alif that is read only at a stop.
 * This module knows spelling only. It holds no reading. */
import { readFileSync } from "node:fs";

export interface PrintedWord { readonly text: string; readonly surah: number; readonly ayah: number; readonly word: number }

const SHORT: Record<string, string> = { "َ": "a", "ِ": "i", "ُ": "u" };
const TANWIN: Record<string, string> = { "ً": "a", "ٗ": "a", "ٌ": "u", "ٞ": "u", "ٍ": "i", "ٖ": "i" };
const HAMZA = "ءأإؤئ", ALIFS = "اىٱ";
const isMark = (c: string): boolean => /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200F]/u.test(c) && !"ۥۦۧۨ".includes(c);

const OPENINGS: Record<string, string> = Object.fromEntries(
  ["الم", "المص", "الر", "المر", "كهيعص", "طه", "طسم", "طس", "يس", "ص", "حم", "عسق", "ق", "ن"].map((x) => [x, x]));

interface Seg { c: string; v: string; n: boolean; double: boolean; soft: boolean; deg: boolean; bare: boolean }

export function plain(raw: string, print: "hafs" | "qalun"): string {
  // An opening spelt with the ends of its letters' names.
  const opening = OPENINGS[raw.replace(/[^\u0621-\u064A]/gu, "").replace(/أ/gu, "ا")];
  if (opening && !/[ْۡ]/u.test(raw) && (opening.length > 1 || raw.includes("ٓ"))) return opening;
  const text = raw.replace(/\u0622/gu, "\u0627\u0653").replace(/\u064A(?=[\u064E\u0653\u0654]*\u0654)(?=[\u064E\u0653\u0654]*\u0653)[\u064E\u0653\u0654]{3}/gu, "\u064A\u0640\u0654\u064E").replace(/\u0626\u0650\u06D2/gu, "\u0626\u0650").replace(/ـٰ(?![ٓ]?[ٕٔ])/gu, "ٰ").replace(/ـ([\u064B-\u0653\u0656-\u065F\u0670]*)([ٕٔ])/gu, "ـ$2$1")
    .replace(/ـ([َُِ])/gu, "$1").replace(/ٰٔ/gu, "ٔ").replace(/ٰءۡ/gu, "ءۡ").replace(/[۞۩\u200F]/gu, "").replace(/ص(َ?)ۜ/gu, "س$1").replace(/[ۖۗۘۚۛۜ]/gu, "").replace(/ۤ/gu, "");
  const units: { base: string; marks: string }[] = [];
  for (const ch of text) {
    if (ch === "ٔ" || ch === "ٕ") {
      // A hamzah on a seat: tatweel or a letter without a sound of its own.
      const last = units.at(-1);
      if (last && (last.base === "ـ" || ("ىےوي".includes(last.base) && last.marks.replace(/[ٰٓ]/gu, "") === ""))) { last.base = "ء"; last.marks = ""; }
      else units.push({ base: "ء", marks: "" });
    } else if (ch === "ـ") units.push({ base: "ـ", marks: "" });
    else if (isMark(ch) || (print === "qalun" && ch === "\u200F")) { if (units.length) units.at(-1)!.marks += ch; }
    else units.push({ base: ch, marks: "" });
  }
  const out: Seg[] = [];
  const prev = (): Seg | undefined => out.at(-1);
  const lengthen = (v: string): void => { const p = prev(); if (p) { p.v = v; } };
  units.forEach((u, i) => {
    // The Ḥafṣ print marks a written letter without sound with a small circle.
    if (print === "hafs" && u.marks.includes("ْ")) return;
    const m = u.marks, short = [...m].find((c) => SHORT[c]), tan = [...m].find((c) => TANWIN[c]);
    const sukun = /[ْۡ]/u.test(m), shadda = m.includes("ّ"), dagger = m.includes("ٰ");
    const small = /[ۭۢ]/u.test(m);
    const add = (c: string, extra: Partial<Seg> = {}): void => {
      const s: Seg = { c, v: m.includes("ٜ") ? "ə" : short ? SHORT[short]! : tan ? TANWIN[tan]! : "", n: Boolean(tan) || Boolean(short && small), double: shadda, soft: false, deg: false,
        bare: !short && !tan && !sukun && !shadda, ...extra };
      if (dagger) s.v = print === "qalun" && /[۪۟۬]/u.test(m) ? "A~" : "A";
      out.push(s);
    };
    if (u.base === "ـ") { if (dagger) lengthen("A"); return; }
    if (u.base === "ۨ") { out.push({ c: "ن", v: "", n: false, double: false, soft: false, deg: false, bare: true }); return; }
    if (u.base === "ۥ") { if (prev()?.v === "u") lengthen("U"); else add("و"); return; }
    if (u.base === "ۦ" || u.base === "ۧ") {
      if (short || sukun || shadda) { add("ي"); return; }
      if (prev()?.v === "i") lengthen("I"); else add("ي");
      return;
    }
    if (HAMZA.includes(u.base)) { add("ء", m.includes("ٓ") && !short && !tan ? { v: "A" } : {}); return; }
    if (ALIFS.includes(u.base)) {
      if (print === "qalun" && u.base === "ا" && dagger && /[۪۟۬]/u.test(m)) { out.push({ c: "~", v: "A", n: false, double: false, soft: true, deg: false, bare: false }); return; }
      if (print === "qalun" && u.base === "ا" && /[۪۟۬]/u.test(m)) {
        if (i === 0 || short || i === 1 && !out[0]!.v) { if (i === 0 || short) { out.push({ c: short ? "^" : "~", v: "", n: false, double: false, soft: false, deg: false, bare: true }); return; } }
        // An alif with a dot and no vowel after a hamzah: the softened one.
        out.push({ c: "~", v: m.includes("۬") ? "a" : m.includes("۪") ? "i" : "u", n: false, double: false, soft: true, deg: false, bare: false }); return;
      }
      if (print === "hafs" && m.includes("۬")) { add("ء", { v: "a", bare: false }); return; }
      if (u.base === "ٱ") { out.push({ c: "^", v: "", n: false, double: false, soft: false, deg: false, bare: true }); return; }
      if (print === "qalun" && u.base === "ا" && m === "" && i > 0 && units.slice(0, i).every((x) => "وفبكلتأء".includes(x.base) && !/[ْٰ]/u.test(x.marks))
        && units[i + 1] && units[i + 1]!.base !== "ا" && !/[ًٌٍَُِٰٖٗٞ]/u.test(units[i + 1]!.marks.includes("ّ") ? "" : units[i + 1]!.marks) && units[i + 2] && !(units[i + 2]!.base === "ا" && units[i + 2]!.marks !== "")) {
        out.push({ c: "^", v: "", n: false, double: false, soft: false, deg: false, bare: true }); return;
      }
      if (sukun && u.base === "ا") return;
      if (short && small && out.length) { prev()!.v = SHORT[short]!; prev()!.n = true; return; }
      if (tan) { const p = prev(); if (p) { p.v = TANWIN[tan]!; p.n = true; } return; }
      const p = prev();
      if (!p) { add("ا"); return; }
      if (p.n || p.v === "A") return;
      if (m.includes("۠") || m.includes("۟")) { p.deg = true; return; }
      if (p.v === "a" || (p.v === "" && p.bare && u.base !== "ا") || dagger || (p.v === "" && m.includes("۪"))) { p.v = "A"; return; }
      if (p.v === "u" || p.v === "i" || p.v === "") { if (u.base === "ى" && p.v === "i") p.v = "I"; else if (p.v !== "u" && !(p.c === "و")) out.push({ c: "ا?", v: "", n: false, double: false, soft: false, deg: false, bare: true }); return; }
      return;
    }
    const base = u.base === "ے" ? "ي" : u.base;
    if (print === "qalun" && "ےي".includes(u.base) && sukun && prev()?.c === "ء" && prev()?.v === "i") return;
    if (print === "qalun" && base === "و" && m.includes("۟") && i > 0) { add("~"); return; }
    if (print === "qalun" && base === "ي" && m.includes("۪")) { add("~", { v: "i", bare: false }); return; }
    if (base === "ي" && !short && !tan && !shadda && prev()?.v === "i" && units[i + 1]?.base === "ا" && /[ًٗ]/u.test(units[i + 1]!.marks)) { add("ي", { bare: false }); return; }
    if ("وي".includes(base) && !short && !tan && !shadda) {
      const p = prev();
      if (dagger && p?.v === "a") { p.v = "A"; return; }
      if (base === "و" && p?.v === "u") { if (!sukun) p.v = "U"; return; }
      if (base === "ي" && p?.v === "i" && !sukun) { p.v = "I"; return; }
      if (!sukun && p?.v === "A" ) return;
    }
    add(base);
  });
  let s = "";
  out.forEach((g, i) => {
    const doubled = g.double && i > 0 && !(g.c === "ت" && out[i - 1]!.c === "ط" && out[i - 1]!.v === "") && !(out[i - 1]!.bare && out[i - 1]!.v === "" && !"^".includes(out[i - 1]!.c) && !("ل" === out[i - 1]!.c && out[i - 2]?.c === "^"));
    s += (doubled ? g.c : "") + g.c + g.v + (g.n ? "N" : "") + (g.deg ? "°" : "");
  });
  // One written lām of the article for two: the relatives, al-layl, the Name.
  // li-yasūʾū is printed with one wāw for its two long vowels.
  return s.replace(/ة/gu, "ت").replace(/^لiيaسuءU$/u, "لiيaسUءU")
    .replace(/^((?:وa|فa|كa|بi|تa|ءa)*\^)لل?a?A?ه([aiu])$/u, "$1للAه$2")
    .replace(/^((?:وa|فa|ءa)*)لiلل?a?A?هi$/u, "$1لiللAهi")
    .replace(/\^لa?ذ(?=I|aين|Aنi?$)/u, "^للaذ").replace(/\^لa?تI$/u, "^للaتI").replace(/لiلa?تI$/u, "لiللaتI").replace(/^لaلذ/u, "لaللaذ").replace(/^((?:وa|فa|كa|بi)*\^)لي(?=ل)/u, "$1للaي").replace(/^((?:وa|فa)*)لiلa?ذ(?=I|aين)/u, "$1لiللaذ");
}

function words(file: string, surahKey: string): PrintedWord[] {
  const rows = JSON.parse(readFileSync(file, "utf8")) as Record<string, string | number>[];
  return rows.flatMap((r) => String(r["aya_text"]).split(/\s+/u).filter((w) => /[\u0621-\u064A]/u.test(w))
    .map((text, i) => ({ text, surah: Number(r[surahKey]), ayah: Number(r["aya_no"]), word: i + 1 })));
}
export const HAFS_FILE = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
export const QALUN_FILE = "vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json";
export const hafsWords = (): PrintedWord[] => words(HAFS_FILE, "sora");
export const qalunWords = (): PrintedWord[] => words(QALUN_FILE, "sura_no");

/** Pairs the two texts word by word. Verse edges play no part. */
export function pairWords(h: readonly PrintedWord[], q: readonly PrintedWord[]): [PrintedWord | null, PrintedWord | null][] {
  const skeleton = (w: PrintedWord, p: "hafs" | "qalun"): string => plain(w.text, p).replace(/[aiuAIUN°^~ءوياى]/gu, "");
  const pairs: [PrintedWord | null, PrintedWord | null][] = [];
  for (let s = 1; s <= 114; s++) {
    const a = h.filter((w) => w.surah === s), b = q.filter((w) => w.surah === s);
    const x = a.map((w) => skeleton(w, "hafs")), y = b.map((w) => skeleton(w, "qalun"));
    // The texts differ by a word at a handful of places: look a little ahead.
    let i = 0, j = 0;
    const near = (p: number, r: number): number => { let n = 0; for (let k = 0; k < 4; k++) if (x[p + k] === y[r + k]) n++; return n; };
    while (i < a.length || j < b.length) {
      if (i >= a.length) { pairs.push([null, b[j++]!]); continue; }
      if (j >= b.length) { pairs.push([a[i++]!, null]); continue; }
      if (x[i] !== y[j]) {
        const here = near(i, j), skipA = near(i + 1, j), skipB = near(i, j + 1);
        if (skipA > here && skipA >= skipB && skipA >= 3) { pairs.push([a[i++]!, null]); continue; }
        if (skipB > here && skipB >= 3) { pairs.push([null, b[j++]!]); continue; }
      }
      pairs.push([a[i++]!, b[j++]!]);
    }
  }
  return pairs;
}
