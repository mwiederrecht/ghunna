import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN, type RiwayahParams } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows as never);
function ra(s: number, a: number, w: number, params: Partial<RiwayahParams> = {}) {
  const words = tokenize(corpus.get(s, a)!, { profile: "kfgqpc" }).words, index = w < 0 ? words.length + w : w;
  return annotateVerse(s, a, { corpus, riwayah: { ...QALUN, ...params }, stopAt: index }).annotations
    .filter(i => /^ra-ta[rf]/u.test(i.rule) && i.range[0] >= words[index]!.start && i.range[0] < words[index]!.end).at(-1)!;
}

describe("explanations agree with the output", () => {
  it("speaks only of lengths the entry has, and in words", () => {
    const wrong = new Set<string>();
    for (const mode of ["continue", "stop"] as const) for (const { sura_no: s, aya_no: a } of rows)
      for (const i of annotateVerse(s, a, { corpus, riwayah: QALUN, mode }).annotations) {
        const text = [i.name.english, i.trigger.description, i.derivation].join(" | ");
        if (/4–5|five counts|keep \/|soften-|replace-|undefined|\{[tn]\}/u.test(text)) wrong.add(`${s}:${a} ${text}`);
        if ((i.rule === "madd-muttasil" || i.rule === "madd-munfasil") && !/anā|hā antum/u.test(i.derivation) && !i.derivation.includes(`${i.counts} counts`)) wrong.add(`${s}:${a} ${text}`);
      }
    expect([...wrong].slice(0, 5)).toEqual([]);
  }, 60_000);
  it("gives the rāʾ its own cause", () => {
    expect(ra(2, 125, -1).derivation).toContain("after a long ī");
    expect(ra(2, 58, 4).derivation).toContain("after a still yāʾ → tarqīq");
    expect(ra(1, 6, 0).derivation).toContain("it has fatḥah → tafkhīm");
  });
});

describe("the rāʾ where rawm is open (357)", () => {
  it("keeps the weight of connection, and the entry with sukūn says so", () => {
    // Al-fajri is heavy with sukūn and light with rawm; yaghfiru the other way.
    expect(ra(89, 1, 0)).toMatchObject({ rule: "ra-tafkhim", derivation: expect.stringContaining("rawm keeps its kasrah and its weight in connection, light") });
    expect(ra(89, 1, 0, { stopVowel: "rawm" }).rule).toBe("ra-tarqiq");
    expect(ra(3, 129, 7)).toMatchObject({ rule: "ra-tarqiq", derivation: expect.stringContaining("rawm keeps its ḍammah and its weight in connection, heavy") });
    expect(ra(3, 129, 7, { stopVowel: "rawm" }).rule).toBe("ra-tafkhim");
    expect(ra(2, 58, 4).derivation).not.toContain("rawm");
  });
});

// Al-Nashr II, 109–110: an asri with waṣl is light at a stop; fa-asri and
// yasri have both weights, the light first.
it("stops on asri, fa-sri and yasri as al-Nashr has it", () => {
  for (const [s, a, w] of [[20, 76, 5], [26, 52, 4]] as const) expect([ra(s, a, w).rule, ra(s, a, w).wajh], `${s}:${a}`).toEqual(["ra-tarqiq", undefined]);
  for (const [s, a, w] of [[11, 80, 8], [15, 65, 0], [44, 22, 0], [89, 4, 2]] as const)
    expect(ra(s, a, w), `${s}:${a}`).toMatchObject({ rule: "ra-tarqiq", wajh: { selected: "tarqiq", options: ["tarqiq", "tafkhim"] } });
});

it("names the qalqalah at the end of the letter name ṣād", () => {
  const rules = (s: number, stopAt?: number) => annotateVerse(s, 1, { corpus, riwayah: QALUN, ...(stopAt === undefined ? {} : { stopAt }) }).annotations
    .filter(i => i.rule.startsWith("qalqalah") && i.range[1] <= [...corpus.get(s, 1)!.split(" ")[0]!].length).map(i => i.rule);
  for (const s of [7, 19, 38]) { expect(rules(s), String(s)).toEqual(["qalqalah-sughra"]); expect(rules(s, 0), String(s)).toEqual(["qalqalah-kubra"]); }
  // Ṣād itself is no letter of quṭb jad: the entry speaks of the dāl.
  for (const s of [7, 19, 38]) for (const stopAt of [undefined, 0]) {
    const entry = annotateVerse(s, 1, { corpus, riwayah: QALUN, ...(stopAt === undefined ? {} : { stopAt }) }).annotations.find(i => i.rule.startsWith("qalqalah"))!;
    expect(entry.derivation, String(s)).toContain("the dāl that ends the name ṣād");
    expect(entry.derivation, String(s)).not.toMatch(/^ص/u);
  }
});
