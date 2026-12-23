import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALEF, ALEF_HAMZA_ABOVE, BASE_LETTERS, YEH_HAMZA } from "../src/chars.js";
import type { Letter, Word } from "../src/tokenizer.js";
import { alignmentLedger, type ReferencedWord } from "../src/riwayat/abu-amr/alignment-ledger.js";
import { segmentationCandidates } from "../src/riwayat/abu-amr/segmentation-candidates.js";

const paths = ["vendor/riwayat/kfgqpc/doori/DooriData_v09.json", "vendor/riwayat/kfgqpc/soosi/SoosiData09.json"];
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Ref = { surah: number; ayah: number; index: number };
const ref = (word: ReferencedWord): Ref => ({ surah: word.surah, ayah: word.ayah, index: word.index });
const refKey = (word: Ref) => `${word.surah}:${word.ayah}:${word.index}`;
function readSurah(rows: readonly Row[], surah: number): ReferencedWord[] {
  const out: ReferencedWord[] = [];
  for (const row of rows.filter(item => (item.sura_no ?? item.sora) === surah)) {
    let index = 0;
    for (const spelling of row.aya_text.split(/[\s\u00a0]+/u)) {
      const letters: Letter[] = [];
      let pos = 0;
      const add = (base: number) => letters.push({ base, start: pos, end: pos + 1, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null, ortho: [], hints: [] });
      for (const ch of spelling) {
        const cp = ch.codePointAt(0)!;
        if (cp === 0x0622) { add(ALEF_HAMZA_ABOVE); add(ALEF); }
        else if (cp === 0x066e) add(YEH_HAMZA);
        else if (BASE_LETTERS.has(cp)) add(cp);
        pos++;
      }
      if (!letters.length) continue;
      const word: Word = { letters, start: 0, end: pos, index };
      out.push({ surah, ayah: row.aya_no, index: index++, word });
    }
  }
  return out;
}
it.skipIf(paths.some(path => !existsSync(path)))("retains one-to-many candidates without treating skeletons as sound proof", () => {
  const [duri, susi] = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
  const raw = JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json", "utf8")) as {
    unresolved: { duriSusi: { duriOnly: Ref[]; susiOnly: Ref[] } };
  };
  const candidates: { target: Ref[]; source: Ref[]; overlap: "unique" | "ambiguous" }[] = [];
  for (let surah = 1; surah <= 114; surah++) {
    const rows = alignmentLedger(readSurah(duri!, surah), readSurah(susi!, surah));
    for (const candidate of segmentationCandidates(rows)) candidates.push({
      target: candidate.target.map(ref), source: candidate.source.map(ref), overlap: candidate.overlap,
    });
  }
  expect(candidates.length).toBeGreaterThan(0);
  const unique = candidates.filter(candidate => candidate.overlap === "unique");
  const targetRefs = new Set(unique.flatMap(candidate => candidate.target.map(refKey)));
  const sourceRefs = new Set(unique.flatMap(candidate => candidate.source.map(refKey)));
  const coveredDuriOnly = raw.unresolved.duriSusi.duriOnly.filter(item => targetRefs.has(refKey(item))).length;
  const coveredSusiOnly = raw.unresolved.duriSusi.susiOnly.filter(item => sourceRefs.has(refKey(item))).length;
  if (process.env.ABU_AMR_WRITE_SEGMENTATION_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/segmentation-candidates.json", JSON.stringify({
    status: "Reference-only 1:n spelling candidates; they do not resolve sounds or remove any raw residual. Overlapping candidates require separate review.",
    counts: { candidates: candidates.length, unique: unique.length, ambiguous: candidates.length - unique.length,
      coveredDuriOnly, coveredSusiOnly, rawDuriOnly: raw.unresolved.duriSusi.duriOnly.length, rawSusiOnly: raw.unresolved.duriSusi.susiOnly.length },
    candidates,
  }) + "\n");
});
