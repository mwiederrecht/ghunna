import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
describe.skipIf(!corpus)("rāʾ of opening letters and arsalnā", () => {
  it("lightens the inclined letter-name rāʾ in all six openings", () => {
    for (const s of [10, 11, 12, 13, 14, 15]) {
      const v = annotateVerse(s, 1, { riwayah: WARSH_AZRAQ, corpus: corpus! });
      const ra = tokenize(v.text, { profile: "kfgqpc" }).words[0]!.letters.find(l => l.base === 0x0631)!;
      expect(v.annotations.some(a => a.rule === "ra-tarqiq" && a.range[0] === ra.start && a.citation.lines.includes(741))).toBe(true);
    }
  });
  it("keeps the sākin rāʾ of arsalnā heavy after the original fatḥah", () => {
    for (const [s, a] of [[30,50], [36,13], [51,38], [51,41]] as const) {
      const v = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus: corpus! });
      const word = tokenize(v.text, { profile: "kfgqpc" }).words.find(w => w.letters.map(l => String.fromCodePoint(l.base)).join("").startsWith("ارسل"))!;
      const ra = word.letters.find(l => l.base === 0x0631)!;
      expect(v.annotations.some(x => x.rule === "ra-tafkhim" && x.range[0] === ra.start)).toBe(true);
    }
  });
});
