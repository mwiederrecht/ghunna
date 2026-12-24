import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REPEATED_INTERROGATION_PASSAGES } from "../src/riwayat/abu-amr/selected-usul.js";
import { EXPLAINED_HAFS_ONLY, REVIEWED_ALIGNMENTS, REVIEWED_WEAK_ALIGNMENTS } from "../src/riwayat/abu-amr/reviewed-alignments.js";
import { REVIEWED_SPANS } from "../src/riwayat/abu-amr/reviewed-spans.js";
import { REVIEWED_MOVING_HAMZAS } from "../src/riwayat/abu-amr/reviewed-moving-hamzas.js";
import { REVIEWED_WEAK_FAMILY_SITES, WORD_CONTRASTS, SPELLING_ALIFS } from "../src/riwayat/abu-amr/reviewed-weak-families.js";
import { alignmentLedger, type ReferencedWord } from "../src/riwayat/abu-amr/alignment-ledger.js";
import { ALEF, ALEF_HAMZA_ABOVE, BASE_LETTERS, YEH_HAMZA } from "../src/chars.js";
import type { Letter, Word } from "../src/tokenizer.js";

const paths = ["vendor/riwayat/kfgqpc/doori/DooriData_v09.json", "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي").replace(/[\u06e5\u06e6]/gu, "");

describe.skipIf(paths.some(path => !existsSync(path)))("repeated-interrogation passages", () => {
  it("anchors both source-named words in all three editions and preserves verse boundaries", () => {
    const editions = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
    const words = (edition: number, surah: number, ayah: number) => {
      const row = editions[edition]!.find(r => (r.sura_no ?? r.sora) === surah && r.aya_no === ayah);
      expect(row).toBeDefined();
      return row!.aya_text.trim().split(/\s+/u).filter(w => /[\u0621-\u064a]/u.test(w)).map(key);
    };
    expect(REPEATED_INTERROGATION_PASSAGES).toHaveLength(11);
    for (const site of REPEATED_INTERROGATION_PASSAGES) {
      expect(site.lines).toContain(789);
      expect(site.lines).toContain(793);
      expect(site.duri).toEqual(["interrogative", "interrogative"]);
      expect(site.susi).toEqual(["interrogative", "interrogative"]);
      expect(site.hafs).toEqual([site.surah === 29 ? "statement" : "interrogative", "interrogative"]);
      for (const n of [0, 1] as const) {
        const [da, di] = site.reference.duri[n], [sa, si] = site.reference.susi[n], [ha, hi] = site.reference.hafs[n];
        const d = words(0, site.surah, da), s = words(1, site.surah, sa), h = words(2, site.surah, ha);
        const suffix = site.surah === 29 ? "نكم" : site.surah === 79 ? (n === 0 ? "نا" : "ذا") : (n === 0 ? "ذا" : "نا");
        expect(d[di]!.endsWith(suffix)).toBe(true);
        expect(s[si]!.endsWith(suffix)).toBe(true);
        expect(h[hi]!.endsWith(suffix)).toBe(true);
        expect(d[di + 1]).toBe(s[si + 1]);
        expect(d[di + 1]).toBe(h[hi + 1]);
      }
      expect(site.reference.duri[0][0] !== site.reference.duri[1][0]).toBe(site.crossVerse);
      expect(site.reference.hafs[0][0] !== site.reference.hafs[1][0]).toBe(site.crossVerse);
    }
  });
  it("accounts for the raw unmatched and weak pairs and detects the hidden exact match", () => {
    type Ref = { surah: number; ayah: number; index: number };
    const ledger = JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json", "utf8")) as {
      unresolved: { duriHafs: { duriOnly: Ref[]; hafsOnly: Ref[]; weak: { duri: Ref; hafs: Ref }[] } };
    };
    const has = (row: Ref, surah: number, [ayah, index]: readonly [number, number]) => row.surah === surah && row.ayah === ayah && row.index === index;
    let newUnmatched = 0, newWeak = 0;
    for (const site of REPEATED_INTERROGATION_PASSAGES) for (const n of [0, 1] as const) {
      const d = site.reference.duri[n], h = site.reference.hafs[n];
      if (site.surah === 29 && n === 0) {
        expect(ledger.unresolved.duriHafs.duriOnly.some(row => has(row, site.surah, d))).toBe(false);
        expect(ledger.unresolved.duriHafs.hafsOnly.some(row => has(row, site.surah, h))).toBe(false);
      } else if (site.surah === 29) {
        expect(ledger.unresolved.duriHafs.weak.some(row => has(row.duri, site.surah, d) && has(row.hafs, site.surah, h))).toBe(true);
        newWeak++;
      } else {
        expect(ledger.unresolved.duriHafs.duriOnly.some(row => has(row, site.surah, d))).toBe(true);
        expect(ledger.unresolved.duriHafs.hafsOnly.some(row => has(row, site.surah, h))).toBe(true);
        if (site.surah !== 17) newUnmatched++;
      }
    }
    expect(newUnmatched).toBe(16);
    expect(newWeak).toBe(1);
    expect(ledger.unresolved.duriHafs.duriOnly.length - REVIEWED_ALIGNMENTS.length - newUnmatched - REVIEWED_SPANS.flatMap(span => span.unmatchedDuri).length).toBe(0);
    expect(ledger.unresolved.duriHafs.hafsOnly.length - REVIEWED_ALIGNMENTS.length - newUnmatched - EXPLAINED_HAFS_ONLY.length - REVIEWED_SPANS.flatMap(span => span.unmatchedHafs).length).toBe(0);
    expect(ledger.unresolved.duriHafs.weak.length - REVIEWED_WEAK_ALIGNMENTS.length - newWeak - REVIEWED_SPANS.flatMap(span => span.weak).length - REVIEWED_WEAK_FAMILY_SITES.length)
      .toBe(REVIEWED_MOVING_HAMZAS.length + WORD_CONTRASTS.length + SPELLING_ALIFS.length);

    // Reproduce the ledger's private, hint-free skeletal reader for this
    // surah only; the matching result is not a phonological decision.
    const readSurah = (path: string): ReferencedWord[] => {
      const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
      const out: ReferencedWord[] = [];
      for (const row of rows) {
        if ((row.sura_no ?? row.sora) !== 29) continue;
        let index = 0;
        for (const spelling of row.aya_text.replace(/[\s\u00a0]+[\u0660-\u0669]+\s*$/u, "").split(/[\s\u00a0]+/u)) {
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
          out.push({ surah: 29, ayah: row.aya_no, index: index++, word });
        }
      }
      return out;
    };
    const exact = alignmentLedger(readSurah(paths[0]!), readSurah(paths[2]!)).find(row => row.kind !== "source-only" && row.target.ayah === 27 && row.target.index === 4);
    expect(exact).toMatchObject({ kind: "match", strength: "exact", source: { surah: 29, ayah: 28, index: 4 } });
  });
});
