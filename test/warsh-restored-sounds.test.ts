/** What a stop or a fresh start gives back, and what it takes away. Each
 * expectation follows a line of al-Shāṭibiyyah or a cited commentary. */
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotateVerse, type AnnotateVerseOptions } from "../src/verse.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;

/** Annotations touching one word of a performance. */
function on(s: number, a: number, index: number, opts: AnnotateVerseOptions = {}) {
  const result = annotateVerse(s, a, { corpus: corpus!, riwayah: WARSH_AZRAQ, ...opts });
  const word = tokenize(result.text, { profile: "kfgqpc" }).words[index]!;
  return { word, all: result.annotations.filter(x => x.range[0] < word.end && word.start < x.range[1]) };
}
const rules = (xs: { rule: string }[]) => xs.map(x => x.rule);

describe.skipIf(!corpus)("sounds restored or dropped at a stop or a start", () => {
  it("keeps the rāʾ heavy after li- and the article: the preposition is another word (352)", () => {
    for (const [s, a, i] of [[19,25,12],[12,43,22],[41,42,7],[8,41,8],[59,7,9]] as const) {
      const { word, all } = on(s, a, i);
      const ra = word.letters.find(l => l.base === 0x0631)!;
      const weights = all.filter(x => x.rule.startsWith("ra-") && x.range[0] === ra.start);
      expect(rules(weights), `${s}:${a}`).toEqual(["ra-tafkhim"]);
    }
  });

  it("labels āl-dhakarayn and āllāh as madd before a doubled letter (176, 192)", () => {
    for (const [s, a, i] of [[6,144,9],[6,145,7],[10,59,13],[27,61,8]] as const) {
      const lazim = on(s, a, i).all.filter(x => x.rule.startsWith("madd-lazim"));
      expect(lazim.map(x => [x.rule, x.counts])).toEqual([["madd-lazim-kalimi-muthaqqal", 6]]);
    }
  });

  it("offers no vowel and no second length at a stop on an opening letter (177)", () => {
    for (const s of [26, 27, 28, 36, 40, 41, 43, 44, 45, 46, 68]) {
      const { all } = on(s, 1, 0, { stopAt: 0 });
      expect(rules(all), `${s}:1`).not.toContain("waqf-vowel");
      expect(rules(all), `${s}:1`).not.toContain("madd-arid-lissukun");
    }
  });

  it("gives the long yāʾ of ābāʾī and duʿāʾī its badal length at a stop (al-Nashr I, 343–344)", () => {
    for (const [s, a, i] of [[12,38,2],[71,6,2]] as const) {
      const { word, all } = on(s, a, i, { stopAt: i });
      const ya = word.letters.at(-1)!;
      const lengths = all.filter(x => x.counts !== undefined && x.range[0] === ya.start);
      expect(lengths.map(x => [x.rule, x.counts])).toEqual([["madd-badal", 4]]);
    }
  });

  it("restores the inclination of every maqṣūrah except the five words of 296", () => {
    const text = (s: number, a: number) => tokenize(corpus!.get(s, a)!, { profile: "kfgqpc" });
    let inclined = 0, plain = 0;
    for (let s = 1; s <= 114; s++) for (let a = 1; corpus!.get(s, a) !== undefined; a++) for (const w of text(s, a).words) {
      const last = w.letters.at(-1)!;
      if (last.base !== 0x0649 || last.vowel) continue; // bare maqṣūrah, dropped in connection
      const key = w.letters.filter(l => l.base !== 0x0670).map(l => String.fromCodePoint(l.base)).join("");
      const excepted = /^(?:و|ف|ل)?(?:على|[إا]لى|حتى|لدى)$/u.test(key);
      const found = on(s, a, w.index, { stopAt: w.index }).all.filter(x => ["taqlil", "dhawat-al-ya"].includes(x.rule) && x.range[1] === last.end);
      expect(found.length, `${s}:${a} ${w.index}`).toBe(excepted ? 0 : 1);
      if (excepted) plain++; else inclined++;
    }
    expect(inclined).toBeGreaterThan(100); expect(plain).toBeGreaterThan(100);
  }, 120_000);

  it("reads kiltā with fatḥ at a stop and names taqlīl beside it (al-Nashr II, 79)", () => {
    const [found, ...more] = on(18, 33, 0, { stopAt: 0 }).all.filter(x => x.rule === "dhawat-al-ya");
    expect(more).toEqual([]);
    expect(found?.wajh?.selected).toBe("fath");
    expect(found?.transmittedReadings?.map(x => x.reading)).toEqual(["fath", "taqlil"]);
    expect(on(18, 33, 0, { stopAt: 0, riwayah: { ...WARSH_AZRAQ, maddBadal: 6 } }).all.filter(x => x.counts === 2)).toHaveLength(1);
  });

  it("sounds the hamzah in full when starting on a word changed only by the hamzah before it (212)", () => {
    for (const [s, a, stop, vowel] of [[11,40,2,"fatha"],[4,5,2,"fatha"],[2,30,11,"kasra"],[12,53,6,"kasra"]] as const) {
      const { word, all } = on(s, a, stop + 1, { stopAt: stop });
      const onset = all.filter(x => x.rule === "hamzat-qat" && x.range[0] === word.start);
      expect(onset.map(x => x.wajh?.selected), `${s}:${a}`).toEqual([vowel]);
      expect(all.some(x => x.rule === "hamzatayn-kalimatayn")).toBe(false);
    }
  });

  it("does not lengthen the ḍammah of ulāʾika, whose wāw is only written (al-Nashr I, 456)", () => {
    const { word, all } = on(2, 160, 6, { stopAt: 5 });
    const waw = word.letters[1]!;
    expect(all.filter(x => x.range[0] <= waw.start && waw.start < x.range[1] && x.counts !== undefined)).toEqual([]);
    expect(all.some(x => x.rule === "silent" && x.range[0] === waw.start)).toBe(true);
  });

  it("silences the linking wāw or yāʾ at a stop (111–112, 158–159)", () => {
    for (const [s, a, i] of [[2,106,4],[2,12,2],[2,24,25]] as const) {
      const link = on(s, a, i).word.letters.at(-1)!;
      expect(on(s, a, i, { stopAt: i }).all.some(x => x.rule === "silent" && x.range[0] === link.start), `${s}:${a}`).toBe(true);
      expect(on(s, a, i).all.some(x => x.rule === "silent" && x.range[0] === link.start), `${s}:${a}`).toBe(false);
    }
  });

  it("offers no rawm where the kasrah only separates two sākin letters (373)", () => {
    // Imperative jāhid and feminine past iltaffat, both before the article.
    for (const [s, a, i] of [[9,74,2],[66,9,2],[75,28,0]] as const)
      expect(rules(on(s, a, i, { stopAt: i }).all), `${s}:${a}`).not.toContain("waqf-vowel");
  });

  it("drops the long ī of akhī before the next verse's connecting hamzah and restores it at a stop (335)", () => {
    const ya = on(20, 29, 1).word.letters.at(-1)!;
    const at = (mode: "continue" | "stop") => rules(on(20, 29, 1, { mode }).all.filter(x => x.range[0] === ya.start));
    expect([at("continue"), at("stop")]).toEqual([["silent"], ["madd-tabii"]]);
  });

  it("names both rāʾ weights at a stop on fa-sri, light first (al-Nashr II, 110–111)", () => {
    for (const [s, a, i] of [[11,80,8],[15,65,0],[44,22,0]] as const) {
      const at = (riwayah = WARSH_AZRAQ as typeof WARSH_AZRAQ) => on(s, a, i, { stopAt: i, riwayah }).all.filter(x => x.rule.startsWith("ra-"));
      expect(at().map(x => [x.rule, x.wajh?.options]), `${s}:${a}`).toEqual([["ra-tarqiq", ["tarqiq", "tafkhim"]]]);
      expect(rules(at({ ...WARSH_AZRAQ, raZaidahStop: "tafkhim" }))).toEqual(["ra-tafkhim"]);
      expect(rules(on(s, a, i).all.filter(x => x.rule.startsWith("ra-")))).toEqual(["ra-tarqiq"]);
    }
  });

  it("stops on the written open tāʾ without doubt (376–378)", () => {
    for (const [s, a, i] of [[3,35,2],[44,41,1],[56,92,2],[66,11,5]] as const)
      expect(on(s, a, i, { stopAt: i }).all.find(x => x.rule === "waqf-ta-maftuha")?.confidence).toBe("certain");
  });
});

describe.skipIf(!corpus)("a sūrah's last word joined to the basmalah", () => {
  const joined = (surah: number, ayah: number) => {
    const result = annotateVerse(surah, ayah, { corpus: corpus!, riwayah: { ...WARSH_AZRAQ, surahBoundary: "basmalah" },
      basmalah: { text: corpus!.get(1, 1)!.startsWith("بِسْمِ") ? corpus!.get(1, 1)! : "بِسْمِ اِ۬للَّهِ اِ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ", afterSurah: "join", afterBasmalah: "join" } });
    const word = tokenize(result.text, { profile: "kfgqpc" }).words.at(-1)!;
    return { word, last: result.annotations.filter(x => x.range[1] > word.start).map(x => x.rule), first: result.basmalah!.annotations.filter(x => x.range[0] === 0).map(x => x.rule) };
  };
  it("sounds the inclined alif of ihtadā, since the bāʾ is moving (306, 335)", () => {
    expect(joined(20, 134).last).toEqual(expect.arrayContaining(["taqlil", "madd-tabii"]));
  });
  it("conceals the unlinked plural mīm before the bāʾ (112, 1151)", () => {
    const { last, first } = joined(47, 39);
    expect(last).toEqual(expect.arrayContaining(["ikhfa-shafawi", "silent"]));
    expect(last).not.toContain("sila-mim-jam");
    expect(first).toContain("ikhfa-shafawi");
  });
  it("merges the sākin bāʾ of iqtarib and irghab into the bāʾ of the basmalah (276)", () => {
    for (const [s, a] of [[96, 20], [94, 8]] as const) {
      expect(joined(s, a).last).toContain("idgham-mithlayn");
      expect(joined(s, a).last).not.toContain("naql");
      expect(joined(s, a).first).toContain("idgham-mithlayn");
    }
  });
});
