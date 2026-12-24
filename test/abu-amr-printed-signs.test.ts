import { describe, expect, it } from "vitest";
import type { Annotation } from "../src/annotation.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { breathe, corpora, corpusPresent, PARAMS, verses } from "./abu-amr-harness.js";

/** The signs of the printed texts beside the entries, class by class. They
 * are evidence from outside: no rule reads them. Each word where a sign and an
 * entry do not meet must fall under a named reason. */
interface Word { readonly text: string; readonly first: boolean; readonly labels: readonly Annotation[]; readonly verse: string; readonly lastOfSurah: boolean }
interface Class { readonly sign: (text: string) => boolean; readonly entry: (a: Annotation) => boolean; readonly reasons: readonly (readonly [string, (w: Word) => boolean])[] }
const selected = (a: Annotation, ...ways: string[]) => ways.includes(a.wajh?.selected ?? "");
/** Without the dot or circle that only tells how to start on a connecting alif. */
const inner = (text: string) => text.replace(/^([وفكبتل]?[\u064e-\u0650]?)ا[\u064e-\u0650]?[\u06ea\u06ec]/u, "$1ا");
const has = (w: Word, rule: Annotation["rule"]) => w.labels.some((a) => a.rule === rule);

const CLASSES: Record<string, Class> = {
  "full inclination: the low circle": {
    sign: (t) => /\u06ea/u.test(inner(t)), entry: (a) => a.rule === "imala-kubra" && selected(a, "imala"),
    reasons: [["the circle marks a softened or changed hamza", (w) => has(w, "hamzatayn-kalimatayn") || has(w, "hamzatayn-kalima")],
      ["the circle marks a shortened kasra (454, 485, 536)", (w) => /^(?:وَ)?أَر۪ن|نِع۪مّ/u.test(w.text)],
      ["the print of al-Susi leaves these two of the class before a still letter without a sign", (w) => ["20:22:3", "27:20:6"].includes(w.verse)]],
  },
  "slight inclination: the low mim": {
    sign: (t) => /\u06ed/u.test(t), entry: (a) => a.rule === "taqlil" && selected(a, "taqlil"),
    reasons: [["the same sign turns a tanwin to mim", (w) => has(w, "iqlab")]],
  },
  "tanwin and nun before ba: the small mim": {
    sign: (t) => /\u06e2/u.test(t), entry: (a) => a.rule === "iqlab",
    reasons: [["the print joins the surah to the basmalah, the reading pauses", (w) => w.lastOfSurah]],
  },
  "a madd longer than two: the maddah": {
    sign: (t) => /[^أإؤئء][\u064b-\u0652\u0670\u06e1\u06e4-\u06e6]*\u0653/u.test(t.replace(/أ\u0653/gu, "أ")),
    entry: (a) => /^madd-(?:munfasil|muttasil|lazim)/u.test(a.rule) && (a.counts ?? 0) > 2,
    reasons: [["the print leaves the sign out here and has it on the same word elsewhere", (w) => ["6:144:9", "8:47:8"].includes(w.verse)],
      ["the long waw of li-yasu'u is not written, so nothing can carry the sign", (w) => w.verse === "17:7:11"]],
  },
  "a changed hamza or a shortened vowel: dot, circle or ring": {
    sign: (t) => /[\u06ec\u06ea\u06df]/u.test(t), entry: (a) => /tashil/u.test(a.wajh?.selected ?? "") || a.rule === "hamzatayn-kalimatayn" && selected(a, "ibdal") || a.rule === "taamanna" || selected(a, "ikhtilas"),
    reasons: [["the sign tells how to start on a connecting alif", (w) => has(w, "hamzat-wasl")], ["li-yahaba, where the sign puts a ya for the hamza (862)", (w) => w.verse === "19:18:5"], ["the circle of inclination", (w) => has(w, "imala-kubra")]],
  },
};

describe.skipIf(!corpusPresent)("the printed signs", () => {
  it.each(["duri", "susi"] as const)("%s", { timeout: 120_000 }, async (who) => {
    // The print of al-Duri marks the longer munfasil.
    const riwayah = { ...PARAMS[who], ...(who === "duri" ? { maddMunfasil: 4 } : {}) }, words: Word[] = [];
    for (const [i, { sura_no: s, aya_no: a }] of verses[who].entries()) {
      if (i % 40 === 0) await breathe();
      const r = annotateVerse(s, a, { corpus: corpora![who], riwayah }), chars = [...r.text];
      for (const w of tokenize(r.text, { profile: "kfgqpc" }).words) words.push({ text: chars.slice(w.start, w.end).join(""), first: w.index === 0, verse: `${s}:${a}:${w.index}`,
        lastOfSurah: verses[who][i + 1]?.sura_no !== s, labels: r.annotations.filter((x) => x.range[0] >= w.start && x.range[0] < w.end) });
    }
    const left: Record<string, string[]> = {}, met: Record<string, number> = {};
    for (const [name, c] of Object.entries(CLASSES)) {
      left[name] = []; met[name] = 0;
      for (const w of words) {
        const sign = c.sign(w.text), entry = w.labels.some(c.entry);
        if (sign && entry) met[name]!++;
        else if (sign !== entry && !c.reasons.some(([, f]) => f(w))) left[name]!.push(`${sign ? "sign" : "entry"} ${w.verse} ${w.text}`);
      }
    }
    if (process.env.SHOW) console.log(met, Object.fromEntries(Object.entries(left).map(([k, v]) => [k, [v.length, ...v.slice(0, 45)]])));
    for (const name of Object.keys(CLASSES)) { expect(met[name], name).toBeGreaterThan(20); expect(left[name], name).toEqual([]); }
  });
});
