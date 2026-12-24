/** Writes the library's answers for a whole edition: joined (c), and stopped after every word with a
 * start on the next one (w). One JSON line for each verse. Usage: dump.ts d|s OUT c|w PART/PARTS [param=value ...] */
import { closeSync, openSync, writeSync } from "node:fs";
import { CORPUS, ask, type Who } from "./abu-amr-second-reading.js";
import type { Annotation } from "../../src/index.js";

const [who, out, kind, share, ...rest] = process.argv.slice(2) as [Who, string, "c" | "w", string, ...string[]];
const [part, parts] = share.split("/").map(Number) as [number, number];
let verse = 0;
const params = Object.fromEntries(rest.map((p) => { const [k, v] = p.split("="); return [k, /^\d+$/.test(v!) ? +v! : v]; }));
const file = openSync(out, "w");
const pack = (x: Annotation, words: { start: number; end: number }[]) => {
  const w = words.findIndex((y) => x.range[0] < y.end);
  return [w, x.range[0] - words[w]!.start, x.range[1] - words[w]!.start, x.rule, x.trigger.letters, x.counts ?? null,
    x.wajh?.selected ?? null, x.wajh?.options.join("|") ?? null, x.confidence === "flagged" ? 1 : 0, x.idghamFamily ?? null, x.derivation,
    `${x.citation.text}:${x.citation.lines.join(",")}`, x.tahrirat ?? null];
};
for (let s = 1; s <= 114; s++) for (let a = 1; CORPUS[who].get(s, a) !== undefined; a++) {
  if (verse++ % parts !== part) continue;
  const line: Record<string, unknown> = { s, a };
  try {
    if (kind === "c") {
      const r = ask(who, s, a, {}, params);
      line.words = r.words.map((w) => w.text);
      line.c = r.annotations.map((x) => pack(x, r.words));
    } else {
      const n = ask(who, s, a, {}, params).words.length;
      const stops: unknown[] = [];
      for (let k = 0; k < n; k++) {
        const r = ask(who, s, a, { stopAt: k }, params);
        stops.push(r.annotations.map((x) => pack(x, r.words)).filter((x) => (x[0] as number) >= k - 1 && (x[0] as number) <= k + 1));
      }
      line.w = stops;
      const f = ask(who, s, a, { startFresh: true }, params);
      line.f = f.annotations.map((x) => pack(x, f.words)).filter((x) => x[0] === 0);
    }
  } catch (e) { line.error = String(e); }
  writeSync(file, JSON.stringify(line) + "\n");
}
closeSync(file);
