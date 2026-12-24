import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";
import { tokenize } from "../src/tokenizer.js";

describe("Warsh inclination of past raʾā", () => {
  const inclined = (text: string) => annotate(text, { riwayah: WARSH_AZRAQ }).filter((a) => a.rule === "taqlil" && a.citation.lines.includes(647));
  it("inclines both letters when the alif is pronounced", () => {
    for (const text of ["ر۪ء۪ا كَوْكَباٗ", "ر۪ء۪اهَا", "ر۪ء۪اهُ", "ر۪أ۪ىٰ مِنْ", "ر۪أ۪يٰهَا"]) {
      expect(inclined(text)).toHaveLength(2);
      expect(inclined(text.replace(/۪/gu, ""))).toHaveLength(2);
    }
    expect(inclined("رَأَيْتَ")).toHaveLength(0); // The alif is absent in raʾayta.
  });
  it("opens both letters before an elided alif and inclines at the stop", () => {
    const text = "رَءَا اَ۬لْقَمَرَ";
    expect(inclined(text)).toHaveLength(0);
    expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).filter((a) => a.rule === "taqlil" && a.citation.lines.includes(647))).toHaveLength(2);
    const both = annotate("رَءَا", { riwayah: WARSH_AZRAQ, mode: "both", followingText: "اَ۬لْقَمَرَ" });
    expect(both.filter((a) => a.rule === "taqlil" && a.citation.lines.includes(647)).map((a) => a.appliesIn)).toEqual(["waqf", "waqf"]);
  });
  it("resolves badal against separated and stop-induced lengthening", () => {
    const followed = annotate("رَءَا", { riwayah: WARSH_AZRAQ, mode: "both", followingText: "أَحَدٌ" });
    expect(followed.find((a) => a.rule === "madd-munfasil")?.appliesIn).toBe("wasl");
    expect(followed.find((a) => a.rule === "madd-badal")?.appliesIn).toBe("waqf");
    const stopped = annotate("رَءَاهُ", { riwayah: WARSH_AZRAQ, mode: "stop" });
    expect(stopped.some((a) => a.rule === "madd-badal")).toBe(false);
    expect(stopped.some((a) => a.rule === "madd-arid-lissukun")).toBe(true);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("recognizes the transmitted forms in the corpus", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[6, 77], [27, 10], [27, 41]] as const) {
      expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.filter((x) => x.rule === "taqlil" && x.citation.lines.includes(647))).toHaveLength(2);
    }
    expect(annotateVerse(6, 78, { riwayah: WARSH_AZRAQ, corpus }).annotations.some((x) => x.rule === "taqlil" && x.citation.lines.includes(647))).toBe(false);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("does not give two lengths to the split alif of raʾā", () => {
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
    const relevant=(mode:"continue"|"stop"|"both")=>annotateVerse(53,11,{riwayah:WARSH_AZRAQ,corpus,mode}).annotations.filter(x=>x.range[0]>=29&&["madd-badal","madd-munfasil"].includes(x.rule));
    expect(relevant("continue").map(x=>[x.rule,x.counts])).toEqual([["madd-munfasil",6]]);
    expect(relevant("stop").map(x=>[x.rule,x.counts])).toEqual([["madd-badal",4]]);
    expect(relevant("both").map(x=>[x.rule,x.counts,x.appliesIn])).toEqual([["madd-badal",4,"waqf"],["madd-munfasil",6,"wasl"]]);
  });
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("marks the optional final inclination in tarāʾā only when stopped", () => {
  // al-Budūr, Sūrat al-Shuʿarāʾ 26:61; Ghayth, its discussion of tarāʾā.
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
  for (const [maddBadal, dhawatAlYa] of [[2, "fath"], [4, "taqlil"], [6, "fath"], [6, "taqlil"]] as const) {
    const riwayah = { ...WARSH_AZRAQ, maddBadal, dhawatAlYa };
    const stopped = annotateVerse(26, 61, { corpus, riwayah, stopAt: 1 });
    const word = tokenize(stopped.text, { profile: "kfgqpc" }).words[1]!;
    const last = word.letters.at(-1)!;
    expect(stopped.annotations.some(x => x.rule === "madd-muttasil" && x.counts === 6 && x.range[0] >= word.start && x.range[1] <= word.end)).toBe(true);
    expect(stopped.annotations.find(x => x.rule === "madd-badal" && x.range[0] <= last.start && last.start < x.range[1])?.counts).toBe(maddBadal);
    const inclination = stopped.annotations.find(x => x.rule === "dhawat-al-ya" && x.derivation.includes("tarāʾā"));
    expect(inclination?.wajh?.selected, `${maddBadal}/${dhawatAlYa}`).toBe(dhawatAlYa);
    expect(inclination?.derivation).toContain("2/fatḥ, 4/taqlīl, 6/fatḥ and 6/taqlīl");
    expect(stopped.annotations.some(x => x.rule === "taqlil" && x.derivation.includes("rāʾ of tarāʾā"))).toBe(false);
    expect(annotateVerse(26, 61, { corpus, riwayah }).annotations.some(x => x.rule === "dhawat-al-ya" && x.derivation.includes("tarāʾā"))).toBe(false);
  }
});
