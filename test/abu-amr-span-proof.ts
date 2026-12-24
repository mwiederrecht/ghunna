import { readFileSync } from "node:fs";
import { expect } from "vitest";
import { EXPLAINED_HAFS_ONLY, REVIEWED_ALIGNMENTS, REVIEWED_WEAK_ALIGNMENTS } from "../src/riwayat/abu-amr/reviewed-alignments.js";
import { REVIEWED_WEAK_FAMILY_SITES } from "../src/riwayat/abu-amr/reviewed-weak-families.js";
import { REVIEWED_MOVING_HAMZAS } from "../src/riwayat/abu-amr/reviewed-moving-hamzas.js";
import { REVIEWED_SPANS } from "../src/riwayat/abu-amr/reviewed-spans.js";
import { REVIEWED_DURI_SUSI, REVIEWED_WASL_HAMZA_PAIRS } from "../src/riwayat/abu-amr/reviewed-duri-susi.js";
import type { ResidualRef, RawResiduals } from "../src/riwayat/abu-amr/residual-review.js";
import type { Span, Token } from "./abu-amr-editions.js";

const key = (ref: ResidualRef) => String([ref.surah,ref.ayah,ref.index]);
const refs = (tokens: Token[]) => tokens.map(x=>x.ref);

/** Join the entire old residual ledger against a three-way walk which
 * never used those residuals. A match here only checks the position.
 * The same walk separately compares the predicted Duri and Susi forms. */
export function verifyPositions(spans: Span[], basmala: Token[]) {
  const {unresolved:{duriHafs:h, duriSusi:s}} =
    JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json","utf8")) as RawResiduals;
  const index = {duri:new Map<string,Span>(),susi:new Map<string,Span>(),hafs:new Map<string,Span>()};
  for (const span of spans) for (const k of ["duri","susi","hafs"] as const) {
    if (!span[k].length) throw Error("missing "+k+" span");
    for (const token of span[k]) {
      if (index[k].has(String(token.ref))) throw Error("reused "+k+" word "+token.ref);
      index[k].set(String(token.ref),span);
    }
  }
  expect(refs(basmala)).toEqual(EXPLAINED_HAFS_ONLY.map(x=>x.hafs));
  const introductory = new Set(refs(basmala).map(String));
  for (const r of [...s.duriOnly,...h.duriOnly]) expect(index.duri.has(key(r)),key(r)).toBe(true);
  for (const r of s.susiOnly) expect(index.susi.has(key(r)),key(r)).toBe(true);
  for (const r of h.hafsOnly) expect(index.hafs.has(key(r)) || introductory.has(key(r)),key(r)).toBe(true);
  for (const pair of [...s.weak,...h.weak]) {
    const row = index.duri.get(key(pair.duri));
    const compared = "susi" in pair ? index.susi.get(key(pair.susi)) : index.hafs.get(key(pair.hafs));
    if (!row || row!==compared) throw Error("weak pair crosses spans "+key(pair.duri));
  }
  for (const site of [...REVIEWED_ALIGNMENTS,...REVIEWED_WEAK_ALIGNMENTS,...REVIEWED_WEAK_FAMILY_SITES,
    ...REVIEWED_MOVING_HAMZAS,...REVIEWED_DURI_SUSI,...REVIEWED_WASL_HAMZA_PAIRS]) {
    const row = index.duri.get(String(site.duri));
    if (!row || !site.lines.length || row!==index.susi.get(String(site.susi)) ||
        ("hafs" in site && row!==index.hafs.get(String(site.hafs)))) throw Error("bad anchor "+site.duri);
  }
  for (const site of REVIEWED_SPANS) {
    const row = index.duri.get(String(site.duri[0]))!;
    for (const k of ["duri","susi","hafs"] as const) expect(refs(row[k]),site.id).toEqual(site[k]);
  }
}
