/** Prints what the library says of al-Bazzi and Qunbul at chosen places.
 *  node --import tsx tools/riwayat/ibn-kathir-second-reading.ts bazzi 2:255[:word] [stop=3] [fresh] [mode=both] [option=value ...] */
import { readFileSync } from "node:fs";
import { annotateVerse, BAZZI, QUNBUL, loadRiwayahCorpus, type Annotation, type RiwayahCorpus, type RiwayahParams } from "../../src/index.js";

export const CORPORA: Record<string, string> = { bazzi: "bazzi/BazziData_v07", qunbul: "qumbul/QumbulData_v07" };
export const PARAMS: Record<string, RiwayahParams> = { bazzi: BAZZI, qunbul: QUNBUL };
const loaded: Record<string, RiwayahCorpus> = {};
export const corpusOf = (who: string): RiwayahCorpus =>
  loaded[who] ??= loadRiwayahCorpus(readFileSync(new URL(`../../vendor/riwayat/kfgqpc/${CORPORA[who]}.json`, import.meta.url), "utf8"));

export function line(a: Annotation, text: string): string {
  const cp = [...text];
  const w = cp.slice(0, a.range[0]).filter((c) => c === " ").length;
  return `${w} ${cp.slice(a.range[0], a.range[1]).join("")} | ${a.rule}${a.counts !== undefined ? ` ${a.counts}` : ""}${a.wajh ? ` <${a.wajh.selected}> of [${a.wajh.options.join(" ; ")}]` : ""}${a.confidence === "flagged" ? " FLAGGED" : ""}${a.appliesIn ? ` @${a.appliesIn}` : ""} | ${a.derivation}${a.tahrirat ? ` || T: ${a.tahrirat}` : ""} (${a.citation.lines.join(",")})`;
}

if (process.argv[1]?.endsWith("ibn-kathir-second-reading.ts")) {
  const [who = "bazzi", place = "1:1", ...rest] = process.argv.slice(2);
  const params: Record<string, unknown> = { ...PARAMS[who] };
  const opts: Record<string, unknown> = {};
  for (const r of rest) {
    const [k = "", v] = r.split("=");
    if (k === "fresh") opts.startFresh = true;
    else if (k === "stop") opts.stopAt = Number(v);
    else if (k === "mode") opts.mode = v;
    else if (k === "prev") opts.previousSurahWasl = true;
    else params[k] = /^\d+$/.test(v ?? "") ? Number(v) : v;
  }
  for (const p of place.split(",")) {
    const [s, a, w] = p.split(":").map(Number);
    const r = annotateVerse(s!, a!, { corpus: corpusOf(who), riwayah: params as unknown as RiwayahParams, ...opts });
    console.log(`${who} ${s}:${a} ${w === undefined ? r.text : ""}`);
    for (const x of r.annotations) { const l = line(x, r.text); if (w === undefined || Number(l.split(" ")[0]) === w) console.log("  " + l); }
  }
}
