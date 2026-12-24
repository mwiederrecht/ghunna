/** Shows what the library says of one verse, word by word: the second reader's window. */
import { readFileSync } from "node:fs";
import { annotateVerse, loadRiwayahCorpus, DURI_ABU_AMR, SUSI } from "../../src/index.js";
import type { Annotation, AnnotateVerseOptions, RiwayahParams, RiwayahCorpus } from "../../src/index.js";

const load = (path: string): RiwayahCorpus =>
  loadRiwayahCorpus(readFileSync(new URL(`../../vendor/riwayat/kfgqpc/${path}.json`, import.meta.url), "utf8"));
export const CORPUS = { d: load("doori/DooriData_v09"), s: load("soosi/SoosiData09") };
export const PARAMS = { d: DURI_ABU_AMR, s: SUSI };
export type Who = "d" | "s";

export interface PlacedWord { text: string; start: number; end: number }
export function wordsOf(text: string): PlacedWord[] {
  const out: PlacedWord[] = [];
  let word: PlacedWord | undefined;
  [...text].forEach((c, i) => {
    if (/[\s\u00a0\u06de\u06e9\u200f]/u.test(c)) { word = undefined; return; }
    if (!word) out.push(word = { text: "", start: i, end: i });
    word.text += c; word.end = i + 1;
  });
  return out;
}

export function ask(who: Who, s: number, a: number, opts: AnnotateVerseOptions = {}, params: Partial<RiwayahParams> = {}) {
  const r = annotateVerse(s, a, { corpus: CORPUS[who], ...opts, riwayah: { ...PARAMS[who], ...params } });
  return { ...r, words: wordsOf(r.text) };
}
export const brief = (x: Annotation) =>
  `${x.rule}[${x.trigger.letters}]${x.counts ? "=" + x.counts : ""}${x.wajh ? `{${x.wajh.selected}: ${x.wajh.options.join("|")}}` : ""}${x.confidence === "flagged" ? "?" : ""}`;

if (process.argv[1]?.endsWith("abu-amr-second-reading.ts")) {
  const verbose = process.argv.includes("-v");
  for (const arg of process.argv.slice(2).filter((x) => x !== "-v")) {
    // who s:a [@stopAt] [!fresh] [+param=value]
    const m = /^([ds])(\d+):(\d+)(?:@(\d+))?(!)?((?:\+\w+=\w+)*)(?:#(\d+)-(\d+))?$/.exec(arg)!;
    const params = Object.fromEntries((m[6] ?? "").split("+").filter(Boolean).map((p) => { const [k, v] = p.split("="); return [k, /^\d+$/.test(v!) ? +v! : v]; }));
    const r = ask(m[1] as Who, +m[2]!, +m[3]!, { ...(m[4] ? { stopAt: +m[4], mode: "stop" } : {}), ...(m[5] ? { startFresh: true } : {}) }, params);
    console.log(`== ${arg}`);
    r.words.forEach((w, i) => {
      if (m[7] && (i < +m[7] || i > +m[8]!)) return;
      if (m[4] && i > +m[4]) return;
      const here = r.annotations.filter((x) => x.range[0] < w.end && x.range[0] >= w.start);
      console.log(`${i} ${w.text}  ${here.map((x) => brief(x) + (verbose ? ` <<${x.derivation}>>` : "")).join("  ")}`);
    });
  }
}
