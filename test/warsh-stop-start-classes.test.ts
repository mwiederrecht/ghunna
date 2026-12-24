/** Three rules over the whole text: the last glide at a stop, the first vowel
 * at a start, and a named source for every reading that has another beside it. */
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotate } from "../src/engine.js";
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

describe.skipIf(!corpus)("starts and stops of particular words", () => {
  const WASL_STARTS = [[2,282,15],[6,71,28],[7,76,8],[8,32,16],[9,49,3],[10,15,10],[10,79,2],[12,50,2],[12,54,2],[12,59,4],
    [20,63,3],[26,9,5],[29,29,11],[41,10,9],[45,24,11],[46,3,17]] as const;
  /** The passage from one word on, as an app may cut it out of the verse. */
  const cut = (s: number, a: number, i: number) => {
    const text = corpus!.get(s, a)!;
    return [...text].slice(tokenize(text, { profile: "kfgqpc" }).words[i]!.start).join("");
  };

  // Al-Shāṭibiyyah 174: after a newly sounded hamzat al-waṣl the badal is short.
  it("gives iʾti, īdhan and uʾtumina two counts at a start, in the verse and cut out of it", () => {
    for (const [s, a, i] of WASL_STARTS) for (const maddBadal of [2, 4, 6] as const) {
      const choice = { ...riwayah, maddBadal, dhawatAlYa: maddBadal === 2 ? "fath" as const : "taqlil" as const };
      const from = tokenize(corpus!.get(s, a)!, { profile: "kfgqpc" }).words[i]!.letters[1]!.start;
      const start = annotateVerse(s, a, { corpus: corpus!, riwayah: choice, stopAt: i - 1 }).annotations.filter(x => x.counts !== undefined && x.range[0] === from);
      const passage = cut(s, a, i), second = tokenize(passage, { profile: "kfgqpc" }).words[0]!.letters[1]!.start;
      const fresh = annotate(passage, { riwayah: choice, startFresh: true }).filter(x => x.counts !== undefined && x.range[0] === second);
      for (const found of [start, fresh]) expect(found.map(x => [x.rule, x.counts, x.confidence]), `${s}:${a}`).toEqual([["madd-badal", 2, "certain"]]);
      const joined = annotate(passage, { riwayah: choice }).filter(x => x.counts !== undefined && x.range[0] === second);
      expect(joined.map(x => x.counts), `${s}:${a} joined`).toEqual([2]);
    }
  });

  // Al-Wāfī on 233 allows both starts to every reader; al-Nashr I, p. 416 prefers the hamzah.
  it("names both starts on al-ism (49:11), in the verse and cut out of it", () => {
    const verse = annotateVerse(49, 11, { corpus: corpus!, riwayah, stopAt: 28 }).annotations;
    const at = tokenize(corpus!.get(49, 11)!, { profile: "kfgqpc" }).words[29]!.start;
    const passage = annotate(cut(49, 11, 29), { riwayah, startFresh: true });
    for (const found of [verse.filter(x => x.range[0] === at), passage.filter(x => x.range[0] === 0)]) {
      expect(found.map(x => [x.rule, x.confidence, x.wajh?.selected])).toEqual([["hamzat-wasl", "certain", "hamzat-wasl"]]);
      expect(found[0]!.transmittedReadings?.map(x => x.reading)).toEqual(["hamzat-wasl", "lam"]);
    }
    expect(passage.some(x => x.rule === "naql" && x.range[0] < 8)).toBe(false);
  });

  // Al-Nashr I, p. 352, as for huwa.
  it("ends yaʿfuwa, tatluwa, nadʿuwa, atluwa, yabluwa and nabluwa in a long ū at a stop", () => {
    for (const [s, a, i] of [[2,235,17],[13,31,9],[18,14,11],[27,94,1],[47,5,7],[47,32,6]] as const) {
      const letters = tokenize(corpus!.get(s, a)!, { profile: "kfgqpc" }).words[i]!.letters, waw = letters.at(-2)!;
      const found = annotateVerse(s, a, { corpus: corpus!, riwayah, stopAt: i }).annotations;
      expect(found.filter(x => x.counts !== undefined && x.range[0] <= waw.start && waw.start < x.range[1]).map(x => [x.rule, x.counts]), `${s}:${a}`).toEqual([["madd-tabii", 2]]);
      expect(found.some(x => x.rule === "silent" && x.range[0] === letters.at(-1)!.start)).toBe(true);
    }
  });

  // Al-Jazariyyah 101: a verb whose third letter has no lasting ḍammah starts
  // with kasrah. The lām of these twelve words is a root letter, so the
  // rules of the article's lām do not apply to it.
  it("keeps the article's labels off the twelve verbs whose root begins with lām", () => {
    const VERBS = [[3,13,6],[3,155,5],[3,166,3],[8,41,26],[8,45,3],[28,7,0],[33,68,5],[37,142,0],[41,25,7],[54,12,3],[57,13,13],[75,28,0]] as const;
    for (const [s, a, i] of VERBS) {
      const words = tokenize(corpus!.get(s, a)!, { profile: "kfgqpc" }).words, word = words[i]!;
      const lam = word.letters.findIndex(l => l.base === 0x0644), prefixed = lam === 2;
      const alif = word.letters[lam - 1]!, passage = cut(s, a, i);
      const runs = [annotateVerse(s, a, { corpus: corpus!, riwayah }), annotateVerse(s, a, { corpus: corpus!, riwayah, stopAt: i }),
        annotateVerse(s, a, { corpus: corpus!, riwayah, ...(i ? { stopAt: i - 1 } : { startFresh: true }) })].map(x => ({ found: x.annotations, from: 0 }));
      runs.push({ found: annotate(passage, { riwayah, startFresh: true }), from: word.start });
      for (const [n, { found, from }] of runs.entries()) {
        expect(found.filter(x => ["lam-qamariyyah", "lam-shamsiyyah"].includes(x.rule) && x.range[0] >= word.start - from && x.range[1] <= word.end - from), `${s}:${a} ${n}`).toEqual([]);
        const wasl = found.filter(x => x.rule === "hamzat-wasl" && x.range[0] === alif.start - from);
        expect(wasl.map(x => x.confidence), `${s}:${a} ${n}`).toEqual(["certain"]);
        if (!prefixed && n >= 2) expect(wasl[0]!.derivation).toContain("kasrah");
      }
    }
  });
});
