import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";
import { tokenize } from "../src/tokenizer.js";

describe("Warsh al-lāʾī", () => {
  it("shows the two continuation lengths and the stop alternatives", () => {
    const text = "اُ۬ل۪ےْ";
    const a = annotate(text, { riwayah: WARSH_AZRAQ }).find((x) => x.rule === "tashil-hamzah")!;
    expect(a.wajh).toEqual({ selected: "tashil-6", options: ["tashil-6", "tashil-2"] });
    expect(annotate(text.replace("۪", ""), { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "tashil-hamzah")).toBe(true);
    const both = annotate(text, { riwayah: WARSH_AZRAQ, mode: "both" });
    expect(both.find((x) => x.rule === "ibdal-hamzah")?.wajh?.options).toEqual(["ibdal-6", "rawm-tashil-6", "rawm-tashil-2"]);
    expect(both.find((x) => x.rule === "tashil-hamzah")?.appliesIn).toBe("wasl");
    const rawm = annotate(text, { riwayah: { ...WARSH_AZRAQ, allaiStop: "rawm-tashil-2" }, mode: "stop" }).find((x) => x.rule === "tashil-hamzah")!;
    expect(rawm.counts).toBe(2);
    expect(annotate("إِلَيَّ", { riwayah: WARSH_AZRAQ }).some((x) => x.citation.lines.includes(966))).toBe(false); // ilayya is a different word.
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds all four transmitted sites in three verses", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a, count] of [[33, 4, 1], [58, 2, 1], [65, 4, 2]] as const) {
      expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.filter((x) => x.rule === "tashil-hamzah" && x.citation.lines.includes(966))).toHaveLength(count);
    }
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("keeps the softened al-lāʾī distinct from the following yāʾ in 65:4", () => {
    // Wāfī 965–966: Warsh has tashīl with 2 or 6; Ghayth's disputed
    // idghām here concerns the sākin-yāʾ reading of al-Bazzī and al-Baṣrī.
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const allaiWasl of [2, 6] as const) {
      const v = annotateVerse(65, 4, { riwayah: { ...WARSH_AZRAQ, allaiWasl }, corpus });
      const first = v.annotations.filter(a => a.rule === "tashil-hamzah" && a.citation.lines.includes(966))[0]!;
      const word = tokenize(v.text, { profile: "kfgqpc" }).words.find(w => w.start <= first.range[0] && first.range[1] <= w.end)!;
      const ya = word.letters.at(-1)!;
      expect(first.counts).toBe(allaiWasl);
      expect(first.wajh?.options).toEqual(["tashil-6", "tashil-2"]);
      expect(v.annotations.some(a => a.rule === "idgham-mithlayn" && a.range[0] <= ya.start && ya.start < a.range[1])).toBe(false);
      const stopped = annotateVerse(65, 4, { riwayah: WARSH_AZRAQ, corpus, stopAt: word.index });
      expect(stopped.annotations.find(a => a.rule === "ibdal-hamzah" && a.range[0] === first.range[0])?.counts).toBe(6);
    }
  });

});
