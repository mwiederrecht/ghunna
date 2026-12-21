import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const opts = { riwayah: WARSH_AZRAQ };
describe("consonants in the names of the opening letters", () => {
  it("merges the nūn of sīn into mīm in both Ṭā-Sīn-Mīm openings", () => {
    for (const s of [26, 28]) {
      const a = annotate("طسٓمٓ تِلْكَ", { ...opts, verseRef: { surah: s, ayah: 1 } });
      expect(a.some((x) => x.rule === "idgham-bighunnah" && x.citation.lines.includes(283))).toBe(true);
    }
    expect(annotate("طسٓمٓ تِلْكَ", { ...opts, verseRef: { surah: 27, ayah: 1 } }).some((x) => x.citation.lines.includes(283))).toBe(false); // Wrong opening for this sūrah.
  });
  it("conceals the final nūn of ʿayn or sīn before their following sounds", () => {
    for (const [s, text] of [[19, "كٓه۪ي۪عٓصٓ ذِكْرُ"], [42, "حٓمٓ عٓسٓقٓ كَذَٰلِكَ"], [27, "طسٓ تِلْكَ"]] as const) {
      expect(annotate(text, { ...opts, verseRef: { surah: s, ayah: 1 } }).some((x) => x.rule === "ikhfa-haqiqi" && (x.citation.lines.includes(290) || x.citation.lines.includes(283)))).toBe(true);
    }
    expect(annotate("طسٓ تِلْكَ", { ...opts, verseRef: { surah: 27, ayah: 1 }, stopAt: 0 }).some((x) => x.rule === "ikhfa-haqiqi" && x.citation.lines.includes(283))).toBe(false);
  });
  it("keeps the dāl of ṣād clear before dhikr, but not across a stop", () => {
    const text = "كٓه۪ي۪عٓصٓ ذِكْرُ";
    const options = { ...opts, verseRef: { surah: 19, ayah: 1 } };
    expect(annotate(text, options).some((x) => x.rule === "izhar-mutajanisayn" && x.citation.lines.includes(282))).toBe(true);
    expect(annotate(text, { ...options, stopAt: 0 }).some((x) => x.rule === "izhar-mutajanisayn" && x.citation.lines.includes(282))).toBe(false);
  });
  it("derives the final mīm of lām before mīm or rāʾ", () => {
    for (const s of [2, 3, 29]) {
      expect(annotate("أَلَٓمّٓ", { ...opts, verseRef: { surah: s, ayah: 1 } }).some((x) => x.rule === "idgham-shafawi" && x.citation.lines.includes(276))).toBe(true);
    }
    for (const s of [10, 11, 12]) {
      expect(annotate("أَلَٓر۪", { ...opts, verseRef: { surah: s, ayah: 1 } }).some((x) => x.rule === "izhar-shafawi" && x.otherCitations?.some((c) => c.text === "tuhfah" && c.lines.includes(22)))).toBe(true);
    }
    expect(annotate("أَلَٓمّٓ", opts).some((x) => x.rule === "idgham-shafawi")).toBe(false); // Letter names require a matching opening reference.
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds the rules in the supplied Madani-count verses", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, rule] of [[19, "izhar-mutajanisayn"], [26, "idgham-bighunnah"], [27, "ikhfa-haqiqi"], [28, "idgham-bighunnah"], [42, "ikhfa-haqiqi"]] as const) {
      expect(annotateVerse(s, 1, { ...opts, corpus }).annotations.some((a) => a.rule === rule)).toBe(true);
    }
  });
});
