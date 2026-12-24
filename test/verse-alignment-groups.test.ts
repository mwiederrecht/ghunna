import { expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { loadRiwayahCorpus, type RiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilGroups, alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { NAFI_ALIGNMENT_POLICY } from "../src/riwayat/warsh/aligned-farsh.js";

const corpus = (text: string): RiwayahCorpus => ({ size: 6214, get: (s, a) => s === 1 && a === 1 ? text : undefined });

it("exposes a split target as a group without lending the entire source word to either part", () => {
  const target = corpus("محمد رس ول كتاب"), source = new Map([["1|1", "محمد رسول كتاب"]]);
  const groups = alignedTanzilGroups(target, source, 1, 1)!;
  expect(groups).toHaveLength(1);
  expect(groups[0]!.target.map(x => x.index)).toEqual([1, 2]);
  expect(groups[0]!.source.map(x => x.index)).toEqual([1]);
  expect(alignedTanzilWords(target, source, 1, 1)?.[1]).toBeUndefined();
  expect(alignedTanzilWords(target, source, 1, 1)?.[2]).toBeUndefined();
});

it("exposes a joined target with two source words", () => {
  const target = corpus("محمد رسول كتاب"), source = new Map([["1|1", "محمد رس ول كتاب"]]);
  const groups = alignedTanzilGroups(target, source, 1, 1)!;
  expect(groups).toHaveLength(1);
  expect(groups[0]!.target.map(x => x.index)).toEqual([1]);
  expect(groups[0]!.source.map(x => x.index)).toEqual([1, 2]);
  expect(alignedTanzilWords(target, source, 1, 1)?.[1]).toBeUndefined();
});

it("does not establish a group across a different word or missing anchor", () => {
  const target = corpus("محمد رس ول كتاب");
  expect(alignedTanzilGroups(target, new Map([["1|1", "محمد رسال كتاب"]]), 1, 1)).toEqual([]);
  expect(alignedTanzilGroups(target, new Map([["1|1", "محمد رسول"]]), 1, 1)).toEqual([]);
});

it("does not apply a cited position to unrelated words between the same anchors", () => {
  const target = corpus("محمد وان كتاب"), source = new Map([["1|1", "محمد بل عجب كتاب"]]);
  const policy = { wordGroups: () => [{ target:[{ayah:1,index:1}], source:[{ayah:1,index:1},{ayah:1,index:2}],
    kind:"reading-and-division" as const }] };
  expect(alignedTanzilGroups(target, source, 1, 1, policy)).toEqual([]);
});

it("keeps an ordinary one-word match when a related edition has no spelling gap", () => {
  const target = corpus("محمد كريم كتاب"), source = new Map([["1|1", "محمد كريم كتاب"]]);
  const policy = { wordGroups: () => [{ target:[{ayah:1,index:1}], source:[{ayah:1,index:1}],
    kind:"orthographic" as const, allowDifferentLetters:true }] };
  expect(alignedTanzilGroups(target, source, 1, 1, policy)).toEqual([]);
  expect(alignedTanzilWords(target, source, 1, 1, policy)?.[1]).toBeDefined();
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("exposes the five source-checked Warsh divisions without inventing word partners", () => {
  const target = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
  const source = new Map<string,string>();
  for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
    const [s,a,text] = line.split("|"); if (s && a && text) source.set(`${s}|${a}`, text);
  }
  const cases = [
    [15,7,[0],[[7,0],[7,1]],"division"], [37,17,[0,1],[[17,0]],"division"],
    [40,26,[12],[[26,12],[26,13]],"reading-and-division"], [41,50,[5],[[51,5],[51,6]],"division"],
    [72,16,[0,1],[[16,0]],"division"],
    [7,136,[12],[[137,12]],"orthographic"], [33,53,[29],[[53,29]],"orthographic"],
    [39,66,[6],[[69,6]],"orthographic"],
  ] as const;
  for (const [surah, ayah, indices, originals, kind] of cases) {
    const group = alignedTanzilGroups(target, source, surah, ayah, NAFI_ALIGNMENT_POLICY)!
      .find(g => g.target.some(w => w.ayah === ayah && w.index === indices[0]));
    expect(group, `${surah}:${ayah}`).toBeDefined();
    expect(group!.target.map(w => w.index)).toEqual(indices);
    expect(group!.source.map(w => [w.ayah, w.index])).toEqual(originals);
    expect(group!.kind).toBe(kind);
    for (const index of indices) expect(alignedTanzilWords(target, source, surah, ayah, NAFI_ALIGNMENT_POLICY)?.[index]).toBeUndefined();
  }
});
