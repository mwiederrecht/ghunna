import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const rows: { sura_no: number; aya_no: number }[] = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
const corpus = rows.length ? loadRiwayahCorpus(rows) : undefined;
const joinedRiwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
const firstRules = new Set(["idgham-bighunnah", "idgham-bila-ghunnah", "ikhfa-haqiqi", "iqlab", "izhar-halqi", "idgham-shafawi", "ikhfa-shafawi", "izhar-shafawi"]);

describe.skipIf(!corpus)("reviewed verse and sūrah junctions", () => {
  it("honors the selected kitābiyah reading at the beginning of 69:19", () => {
    for (const kitabiyahHa of ["sukun", "naql"] as const) {
      const riwayah = { ...WARSH_AZRAQ, kitabiyahHa };
      const before = annotateVerse(69, 18, { corpus: corpus!, riwayah });
      const after = annotateVerse(69, 19, { corpus: corpus!, riwayah });
      const first = tokenize(after.text, { profile: "kfgqpc" }).words[0]!.letters[0]!;
      const last = tokenize(before.text, { profile: "kfgqpc" }).words.at(-1)!;
      expect(before.annotations.some(a => a.rule === (kitabiyahHa === "naql" ? "naql" : "izhar-riwayah") && a.citation.lines.includes(234))).toBe(true);
      for (const rule of ["naql", "silent"] as const) {
        expect(after.annotations.some(a => a.rule === rule && a.range[0] === first.start), `${kitabiyahHa} ${rule}`).toBe(kitabiyahHa === "naql");
      }
      if (kitabiyahHa === "naql") expect(after.annotations.some(a => a.rule === "naql" && a.range[0] === first.start && a.citation.lines.includes(234))).toBe(true);
      expect(before.annotations.some(a => a.rule === "naql" && a.range[0] >= last.start && a.range[0] < last.end), `${kitabiyahHa} prior`).toBe(kitabiyahHa === "naql");
      for (const mode of ["continue", "stop", "both"] as const) {
        const stoppedFirst = annotateVerse(69, 19, { corpus: corpus!, riwayah, mode, stopAt: 0 });
        expect(stoppedFirst.annotations.some(a => a.rule === "naql" && a.range[0] === first.start), `${kitabiyahHa} ${mode} stopAt`).toBe(kitabiyahHa === "naql");
      }
      const fresh = annotateVerse(69, 19, { corpus: corpus!, riwayah, startFresh: true });
      expect(fresh.annotations.some(a => ["naql", "silent"].includes(a.rule) && a.range[0] === first.start)).toBe(false);
    }
  });

  it.each([[2, 7], [2, 20], [2, 29]] as const)("keeps the incoming junction at %i:%i when stopping on the first word", (surah, ayah) => {
    for (const mode of ["continue", "stop", "both"] as const) {
      const options = { corpus: corpus!, riwayah: WARSH_AZRAQ, mode };
      const continued = annotateVerse(surah, ayah, options);
      const stopped = annotateVerse(surah, ayah, { ...options, stopAt: 0 });
      const first = tokenize(continued.text, { profile: "kfgqpc" }).words[0]!.letters[0]!;
      const atFirst = (r: typeof continued) => r.annotations.filter(a => firstRules.has(a.rule) && a.range[0] === first.start).map(a => a.rule).sort();
      expect(atFirst(continued).length, `${surah}:${ayah} continued`).toBeGreaterThan(0);
      expect(atFirst(stopped), `${surah}:${ayah} ${mode} stop on first`).toEqual(atFirst(continued));
      const fresh = annotateVerse(surah, ayah, { ...options, stopAt: 0, startFresh: true });
      expect(fresh.annotations.some(a => a.range[0] === first.start && a.derivation.startsWith("At the start of this verse:"))).toBe(false);
    }
  });

  it.each([[5, 122], [17, 110], [33, 73], [34, 54], [54, 55], [100, 11]] as const)("marks kasrah at %i:%i before the next-sūrah connecting alif", (surah, ayah) => {
      const options = { corpus: corpus!, riwayah: joinedRiwayah };
      const result = annotateVerse(surah, ayah, options);
      const word = tokenize(result.text, { profile: "kfgqpc" }).words.at(-1)!;
      expect(result.annotations.some(a => a.rule === "hamzat-wasl" && a.range[0] >= word.start && a.derivation.includes("tanwīn") && a.derivation.includes("kasrah")), `${surah}:${ayah}`).toBe(true);
      const stopped = annotateVerse(surah, ayah, { ...options, mode: "stop" });
      expect(stopped.annotations.some(a => a.rule === "hamzat-wasl" && a.range[0] >= word.start && a.derivation.includes("tanwīn"))).toBe(false);
  });

  it.each([[7, "naql"], [32, "naql"], [94, "naql"], [97, "naql"], [102, "naql"], [105, "naql"], [107, "naql"], [36, "idgham-bighunnah"], [68, "idgham-bighunnah"]] as const)
    ("exposes the joined rule on %i:1", (surah, rule) => {
      const options = { corpus: corpus!, riwayah: joinedRiwayah };
      const joined = annotateVerse(surah, 1, { ...options, previousSurahWasl: true });
      const fresh = annotateVerse(surah, 1, { ...options, startFresh: true });
      const first = tokenize(joined.text, { profile: "kfgqpc" }).words[0]!.letters[0]!;
      const matching = (r: typeof joined) => r.annotations.filter(a => a.rule === rule && a.range[0] === first.start);
      expect(matching(joined).length).toBeGreaterThan(matching(fresh).length);
      if (rule === "naql") expect(joined.annotations.some(a => a.rule === "silent" && a.range[0] === first.start)).toBe(true);
    });
});
