/** Three rules over the whole text: the last glide at a stop, the first vowel
 * at a start, and a named source for every reading that has another beside it. */
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const rows: { sura_no: number; aya_no: number }[] = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
const corpus = rows.length ? loadRiwayahCorpus(rows as never) : undefined;
const riwayah = WARSH_AZRAQ;
const WAW = 0x0648, YEHS = [0x064a, 0x0649, 0x06d2];
const HAMZAHS = [0x0621, 0x0623, 0x0624, 0x0625, 0x0626, 0x0654, 0x0655];

describe.skipIf(!corpus)("classes over the whole text", () => {
  // Al-Nashr I, p. 352 counts the wāw of huwa and the yāʾ of hiya as long
  // vowels at a stop; I, pp. 343–344 gives the badal lengths after hamzah.
  it("lengthens every last moving wāw after ḍammah and yāʾ after kasrah at a stop", () => {
    const wrong: string[] = [];
    let natural = 0, badal = 0;
    for (const { sura_no: s, aya_no: a } of rows) for (const word of tokenize(corpus!.get(s, a)!, { profile: "kfgqpc" }).words) {
      const last = word.letters.at(-1)!, before = word.letters.at(-2);
      if (!last.vowel || last.shadda || !before ||
          !(last.base === WAW && before.vowel === "damma" || YEHS.includes(last.base) && before.vowel === "kasra")) continue;
      const lengths = annotateVerse(s, a, { corpus: corpus!, riwayah, stopAt: word.index }).annotations
        .filter(x => x.counts !== undefined && x.range[0] <= last.start && last.start < x.range[1]);
      const rule = HAMZAHS.includes(before.base) ? "madd-badal" : "madd-tabii";
      if (lengths.length !== 1 || lengths[0]!.rule !== rule || lengths[0]!.counts !== (rule === "madd-badal" ? 4 : 2))
        wrong.push(`${s}:${a}:${word.index} ${lengths.map(x => `${x.rule} ${x.counts}`)}`);
      if (rule === "madd-badal") badal++; else natural++;
    }
    expect(wrong).toEqual([]);
    expect(natural).toBeGreaterThan(500);
    expect(badal).toBe(6);
  }, 60_000);

  it("names the vowel at every start whose first letter is printed without one", () => {
    const wrong: string[] = [];
    let starts = 0;
    for (const { sura_no: s, aya_no: a } of rows) for (const word of tokenize(corpus!.get(s, a)!, { profile: "kfgqpc" }).words) {
      const first = word.letters[0]!;
      if (first.vowel || first.tanwin || ![0x0621, 0x0622, 0x0623, 0x0625, 0x0627, 0x0671].includes(first.base)) continue;
      const found = annotateVerse(s, a, { corpus: corpus!, riwayah, ...(word.index ? { stopAt: word.index - 1 } : { startFresh: true }) })
        .annotations.filter(x => x.rule === "hamzat-qat" && x.range[0] === first.start);
      starts++;
      if (found.length !== 1 || !["fatha", "kasra", "damma"].includes(found[0]!.wajh?.selected ?? "")) wrong.push(`${s}:${a}:${word.index}`);
    }
    expect(wrong).toEqual([]);
    expect(starts).toBeGreaterThan(300);
  }, 60_000);

  it("names a source for each reading wherever two are transmitted", () => {
    const missing = new Set<string>();
    for (const { sura_no, aya_no } of rows) for (const mode of ["continue", "stop"] as const)
      for (const x of annotateVerse(sura_no, aya_no, { corpus: corpus!, riwayah, mode }).annotations) {
        const ways = x.transmittedReadings ?? [], options = x.wajh?.options ?? [];
        if (options.length > 1 && ways.length < Math.min(options.length, 2) ||
            ways.some(w => !(w.source.lines?.length || w.source.location || w.source.work === "site source") || /Available under/.test(w.conditions ?? "")))
          missing.add(`${x.rule} ${options.join("/")} ${sura_no}:${aya_no}`);
      }
    expect([...missing]).toEqual([]);
  }, 120_000);

  it("rests the light rāʾ after a dropped yāʾ on al-Nashr, not on the poem", () => {
    for (const [s, a, i] of [[54, 16, 3], [89, 4, 2], [11, 80, 8]] as const) {
      const words = tokenize(corpus!.get(s, a)!, { profile: "kfgqpc" }).words;
      const at = words.length > i ? i : words.length - 1;
      const ra = annotateVerse(s, a, { corpus: corpus!, riwayah, stopAt: at }).annotations
        .find(x => x.rule.startsWith("ra-") && x.wajh?.options.length === 2);
      expect(ra?.transmittedReadings?.find(x => x.reading === "tarqiq")?.source.work, `${s}:${a}`).toBe("al-Nashr");
      expect(ra?.transmittedReadings?.find(x => x.reading === "tafkhim")?.source.lines, `${s}:${a}`).toContain(355);
    }
  });
});
