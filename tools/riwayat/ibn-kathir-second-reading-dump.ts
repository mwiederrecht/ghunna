/** Writes the library's answer for the whole text as JSON lines, for a separate comparison.
 *  node --import tsx tools/riwayat/ibn-kathir-second-reading-dump.ts bazzi|qunbul MODE OUT [option=value ...]
 *  MODE: continue | stop | fresh | every-stop (keeps the stopped word and the word started after it).
 *  shard=1/4 takes one part of the verses, so that parts can run side by side. */
import { createWriteStream } from "node:fs";
import { annotateVerse, type Annotation, type RiwayahParams } from "../../src/index.js";
import { corpusOf, PARAMS } from "./ibn-kathir-second-reading.js";

const [who = "bazzi", mode = "continue", out = "/dev/stdout", ...rest] = process.argv.slice(2);
const params: Record<string, unknown> = { ...PARAMS[who] };
let part = [1, 1];
for (const r of rest) { if (r.startsWith("shard=")) { part = r.slice(6).split("/").map(Number); continue; } const [k = "", v = ""] = r.split("="); params[k] = /^\d+$/.test(v) ? Number(v) : v; }
const riwayah = params as unknown as RiwayahParams;
const corpus = corpusOf(who);
const stream = createWriteStream(out);
const pack = (a: Annotation) => [a.rule, a.range[0], a.range[1], a.counts ?? null, a.wajh?.selected ?? null, a.wajh?.options ?? null, a.confidence === "flagged" ? 1 : 0, a.derivation, a.tahrirat ?? null, a.citation.lines];
const wordOf = (x: number, text: string) => [...text].slice(0, x + 1).join("").split(" ").filter(Boolean).length - 1;
const keep = (x: Annotation, text: string, w: number | null) => { if (w === null) return true; const at = wordOf(x.range[0], text), end = wordOf(x.range[1] - 1, text); return at === w || at === w + 1 || end === w; };
const emit = (s: number, a: number, w: number | null, opts: object) => {
  let anns: unknown;
  let text = corpus.get(s, a);
  try { const r = annotateVerse(s, a, { corpus, riwayah, ...opts }); anns = r.annotations.filter((x) => keep(x, r.text, w)).map(pack); text = r.text; }
  catch (e) { anns = String(e); }
  stream.write(JSON.stringify({ s, a, w, ...(w ? {} : { t: text }), n: anns }) + "\n");
};
let row = 0;
for (let s = 1; s <= 114; s++) for (let a = 1; corpus.get(s, a) !== undefined; a++) {
  if (row++ % part[1]! !== part[0]! - 1) continue;
  if (mode === "continue" || mode === "stop") emit(s, a, null, { mode });
  else if (mode === "fresh") emit(s, a, null, { mode: "continue", startFresh: true });
  else {
    const words = corpus.get(s, a)!.split(" ").filter(Boolean).length;
    for (let w = 0; w < words; w++) emit(s, a, w, { mode: "continue", stopAt: w });
  }
}
stream.end();
