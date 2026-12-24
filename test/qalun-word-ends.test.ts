import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")));
function at(s: number, a: number, w: number, stop = false) {
  const words = tokenize(corpus.get(s, a)!, { profile: "kfgqpc" }).words, index = w < 0 ? words.length + w : w, word = words[index]!;
  const { annotations } = annotateVerse(s, a, { corpus, riwayah: QALUN, ...(stop ? { stopAt: index } : {}) });
  return annotations.filter(i => i.range[0] >= word.start && i.range[0] < word.end);
}

describe("a stop on rāʾ", () => {
  // Al-Wāfī on 355–357 names two words with both weights, miṣr and al-qiṭr:
  // a still emphatic stands between the kasrah and the rāʾ.
  it("is light alone after a still yāʾ (al-maṣīr)", () => {
    for (const [s, a, w] of [[2, 125, -1], [22, 46, -1], [64, 3, -1]] as const) {
      const ra = at(s, a, w, true).filter(i => i.rule.startsWith("ra-"));
      expect(ra.map(i => [i.rule, i.wajh]), `${s}:${a}`).toEqual([["ra-tarqiq", undefined]]);
    }
  });
  it("is heavy alone after ḍammah (wa-nudhur)", () => {
    expect(at(54, 16, 3, true).filter(i => i.rule.startsWith("ra-")).map(i => [i.rule, i.wajh])).toEqual([["ra-tafkhim", undefined]]);
  });
  it("offers both weights in miṣr and al-qiṭr", () => {
    expect(at(12, 21, 4, true)).toContainEqual(expect.objectContaining({ wajh: { selected: "tafkhim", options: ["tafkhim", "tarqiq"] } }));
    expect(at(34, 12, 9, true)).toContainEqual(expect.objectContaining({ wajh: { selected: "tarqiq", options: ["tarqiq", "tafkhim"] } }));
  });
});

describe("a final hamzah on a seat before a silent alif", () => {
  it("meets the next word's hamzah (209–212)", () => {
    for (const [s, a, w] of [[11, 87, 15], [27, 29, 2], [35, 28, 12]] as const)
      expect(at(s, a, w + 1), `${s}:${a}`).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalimatayn", wajh: { selected: "tashil", options: ["tashil", "ibdal-waw"] } }));
    for (const [s, a, w] of [[27, 32, 2], [27, 39, 2]] as const)
      expect(at(s, a, w + 1), `${s}:${a}`).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalimatayn" }));
  });
  it("keeps its tanwīn", () => {
    for (const [s, a, w, rule] of [[4, 175, 7, "izhar-halqi"], [38, 66, 2, "izhar-halqi"], [44, 32, 5, "idgham-bighunnah"]] as const)
      expect(at(s, a, w), `${s}:${a}`).toContainEqual(expect.objectContaining({ rule }));
  });
});

it("reads mawaddatan with tanwīn before baynakum (953)", () => {
  expect(at(29, 24, 7)).toContainEqual(expect.objectContaining({ rule: "iqlab" }));
});
it("does not take the verb's mīm in taktumū for a plural mīm", () => {
  for (const [s, a, w] of [[2, 41, 4], [2, 282, 21]] as const) {
    expect(at(s, a, w).some(i => i.rule === "sila-mim-jam")).toBe(false);
    expect(at(s, a, w, true)).toContainEqual(expect.objectContaining({ rule: "madd-tabii" }));
  }
});
it("ends huwa, hiya and yaʿfuwa in a long vowel at a stop", () => {
  for (const [s, a, w] of [[2, 28, 0], [20, 17, 1], [2, 235, 17]] as const)
    expect(at(s, a, w, true), `${s}:${a}`).toContainEqual(expect.objectContaining({ rule: "madd-tabii", counts: 2 }));
});
it("lengthens the līn yāʾ of bi-aydin at a stop", () => {
  expect(at(51, 47, 2, true)).toContainEqual(expect.objectContaining({ rule: "madd-lin" }));
});
it("merges yuʿadhdhib man by the poem's own line (285)", () => {
  expect(at(2, 283, 20)).toContainEqual(expect.objectContaining({ rule: "idgham-riwayah", citation: { text: "shatibiyyah", lines: [285] } }));
});
it("names both ways in the hāʾ and yāʾ of Maryam, fatḥ first (741)", () => {
  for (const selected of ["fath", "taqlil"] as const) {
    const { annotations } = annotateVerse(19, 1, { corpus, riwayah: { ...QALUN, haYaMaryam: selected } });
    expect(annotations.filter(a => a.rule === "taqlil").map(a => [a.wajh, a.confidence])).toEqual(
      Array(2).fill([{ selected, options: ["fath", "taqlil"] }, "flagged"]));
  }
});

// The classes an independent second reading of Qālūn found.
describe("the second reading", () => {
  it("keeps amattanā's fatḥah (40:11): 574 rules on the simple verb", () => {
    expect(at(40, 10, 2).some(i => i.citation.lines.includes(574))).toBe(false);
  });
  it("joins lākinna huwa without its alif and stops on it (839)", () => {
    expect(at(18, 37, 0)).toContainEqual(expect.objectContaining({ rule: "silent" }));
    expect(at(18, 37, 0, true).filter(i => i.rule === "madd-tabii")).toHaveLength(2);
    expect(at(28, 45, 0).some(i => i.rule === "silent")).toBe(false);
  });
  it("starts iltaqā with kasrah", () => {
    const { text, annotations } = annotateVerse(3, 155, { corpus, riwayah: QALUN, stopAt: 4 });
    const word = tokenize(text, { profile: "kfgqpc" }).words[5]!;
    expect(annotations.find(i => i.range[0] === word.start)).toMatchObject({ rule: "hamzat-wasl", derivation: expect.stringContaining("kasrah") });
  });
  it("finds no article in the verb wa-lghaw (41:26)", () => {
    expect(at(41, 25, 7).some(i => i.rule.startsWith("lam-"))).toBe(false);
  });
  it("starts al-ismu with the article's fatḥah (49:11)", () => {
    const { text, annotations } = annotateVerse(49, 11, { corpus, riwayah: QALUN, stopAt: 28 });
    const word = tokenize(text, { profile: "kfgqpc" }).words[29]!;
    expect(annotations.find(i => i.range[0] === word.start)?.derivation).toContain("fatḥah");
  });
  it("stops on a root hāʾ like on any letter (370)", () => {
    for (const [s, a, w, ways] of [[37, 42, 0, 3], [20, 108, 1, 3], [67, 28, 4, 3], [22, 70, 7, 2]] as const)
      expect(at(s, a, w, true).find(i => i.rule === "waqf-vowel")?.wajh?.options, `${s}:${a}`).toHaveLength(ways);
  });
  it("covers a tanwīn at a verse end with its sign", () => {
    const { text, annotations } = annotateVerse(4, 1, { corpus, riwayah: QALUN });
    expect([...text].slice(...annotations.filter(i => /^idgham|^ikhfa|^izhar|^iqlab/u.test(i.rule)).at(-1)!.range).join("")).toMatch(/[ًٗ]/u);
  });
});
