import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { REVIEWED_EXACT_LEXICAL_SITES, remainingExactHafs } from "../src/riwayat/ibn-kathir/reviewed-exact-sites.js";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
function getWord(rows: readonly Verse[], surah: number, ayah: number, index: number) {
  const verse = rows.find(x => (x.sura_no ?? x.sora) === surah && x.aya_no === ayah)!;
  return verse.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")))[index];
}

it("anchors readings that a letter-skeleton match alone would hide", () => {
  const inventory = JSON.parse(readFileSync("src/riwayat/ibn-kathir/unreviewed-exact-hafs.json", "utf8")) as { pairs: Record<string, Record<string, number[][]>> };
  type Partitioned = { pairs: Record<string, number[][]>; fullyExplained: Record<string, number[][]>; otherDifferences: Record<string, number[][]> };
  const buyut = JSON.parse(readFileSync("src/riwayat/ibn-kathir/buyut-sites.json", "utf8")) as Partitioned & { entry: string; lines: number[] };
  const mim = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-hamza-sites.json", "utf8")) as Partitioned & { entries: string[] };
  const mimMoving = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-moving-sites.json", "utf8")) as Partitioned & { entries: string[] };
  type WithNeighbors = Partitioned & { entries: string[]; unresolvedNeighbors: Record<string, number[][]>; withoutExactPair: Record<string, number[][]> };
  const mimExtra = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-extra-sites.json", "utf8")) as WithNeighbors;
  const mimNoun = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-noun-sites.json", "utf8")) as WithNeighbors;
  const mimMore = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-more-sites.json", "utf8")) as WithNeighbors;
  const mimVerb = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-verb-sites.json", "utf8")) as WithNeighbors & { resolvedGap: { entries: string[]; lines: number[] } };
  const buyutMim = JSON.parse(readFileSync("src/riwayat/ibn-kathir/buyut-mim-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  const pronounMerge = JSON.parse(readFileSync("src/riwayat/ibn-kathir/pronoun-merge-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  const mimNeighbors = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-neighbor-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  const mimMeeting = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-meeting-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  const mimFollowing = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-following-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  const mimFollowingOverlap = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-following-overlap-sites.json", "utf8")) as { pairs: Record<string, number[][]>; alreadyAccounted: Record<string, number[][]> };
  const mimBa = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-ba-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  const mimOverlap = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-overlap-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  const mimVerbMeetings = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-verb-meeting-sites.json", "utf8")) as { pairs: Record<string, number[][]>; followingPairs: Record<string, number[][]>; resolvedOther: Record<string, number[][]> };
  const munfasil = JSON.parse(readFileSync("src/riwayat/ibn-kathir/munfasil-sites.json", "utf8")) as Partitioned & { entries: string[] };
  const munfasilExtra = JSON.parse(readFileSync("src/riwayat/ibn-kathir/munfasil-extra-sites.json", "utf8")) as Partitioned & { entries: string[] };
  const ha = JSON.parse(readFileSync("src/riwayat/ibn-kathir/ha-hamza-sites.json", "utf8")) as { entries: string[]; pairs: Record<string, number[][]> };
  const haMoving = JSON.parse(readFileSync("src/riwayat/ibn-kathir/ha-moving-sites.json", "utf8")) as Partitioned & { entries: string[] };
  const haExtra = JSON.parse(readFileSync("src/riwayat/ibn-kathir/ha-extra-sites.json", "utf8")) as WithNeighbors & { sharedException: { surah: number; ayah: number; word: number; lines: number[] } };
  const haNeighbors = JSON.parse(readFileSync("src/riwayat/ibn-kathir/ha-neighbor-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  const haOverlap = JSON.parse(readFileSync("src/riwayat/ibn-kathir/ha-overlap-sites.json", "utf8")) as { pairs: Record<string, number[][]>; followingPairs: Record<string, number[][]>; alreadyAccounted: Record<string, number[][]> };
  const sirat = JSON.parse(readFileSync("src/riwayat/ibn-kathir/sirat-sites.json", "utf8")) as { entry: string; lines: number[]; pairs: number[][] };
  expect(buyut.entry).toBe("buyut");
  expect(buyut.lines).toEqual([503]);
  expect(mim.entries).toEqual(["mim-jam-moving", "munfasil"]);
  expect(mimMoving.entries).toEqual(["mim-jam-moving"]);
  expect(mimExtra.entries).toEqual(["mim-jam-moving"]);
  expect(mimNoun.entries).toEqual(["mim-jam-moving"]);
  expect(mimMore.entries).toEqual(["mim-jam-moving"]);
  expect(mimVerb.entries).toEqual(["mim-jam-moving"]);
  expect(mimVerb.resolvedGap.entries).toEqual(["mim-jam-moving", "taqulu-yulhidun-nadharuhum"]);
  expect(mimVerb.resolvedGap.lines).toEqual([111, 708, 709]);
  expect(munfasil.entries).toEqual(["munfasil"]);
  expect(munfasilExtra.entries).toEqual(["munfasil"]);
  expect(ha.entries).toEqual(["ha-kinaya-before-moving", "munfasil"]);
  expect(haMoving.entries).toEqual(["ha-kinaya-before-moving"]);
  expect(haExtra.sharedException).toEqual({ surah: 25, ayah: 69, word: 6, lines: [158, 159] });
  expect(sirat.entry).toBe("sirat");
  expect(sirat.lines).toEqual([108, 109]);
  expect(sirat.pairs).toHaveLength(45);
  const expected = [
    ["يُخَٰدِعُونَ", "يَخۡدَعُونَ"], ["يُكَذِّبُونَ", "يَكۡذِبُونَ"],
    ["تَظَّٰهَرُونَ", "تَظَٰهَرُونَ"], ["لِّـجَبۡرِيلَ", "لِّـجِبۡرِيلَ"],
    ["وَجَبۡرِيلَ", "وَجِبۡرِيلَ"], ["نَنسَـٔۡهَا", "نُنسِهَا"],
    ["يَغۡشَىٰكُمُ", "يُغَشِّيكُمُ"], ["ٱلنُّعَاسُ", "ٱلنُّعَاسَ"],
    ["ٱمۡرَأَتُكَۖ", "ٱمۡرَأَتَكَۖ"],
    ["تَظَّٰهَرَا", "تَظَٰهَرَا"], ["وَجَبۡرِيلُ", "وَجِبۡرِيلُ"],
  ] as const;
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Verse[]);
  for (const [i, site] of REVIEWED_EXACT_LEXICAL_SITES.entries()) {
    expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
    for (const rows of corpora.slice(0, 2)) expect(getWord(rows, site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(expected[i]![0]);
    expect(getWord(corpora[2]!, site.surah, site.hafs.ayah, site.hafs.word)).toBe(expected[i]![1]);
  }
  const residual: Record<string, Record<string, number[][]>> = {};
  for (const name of ["bazzi-hafs", "qunbul-hafs"]) {
    const rows = inventory.pairs[name]!;
    const before = Object.values(rows).flat().length;
    expect(buyut.pairs[name]).toHaveLength(37);
    expect(mim.pairs[name]).toHaveLength(97);
    expect(mimMoving.pairs[name]).toHaveLength(183);
    expect(mimExtra.fullyExplained[name]).toHaveLength(669);
    expect(mimNoun.fullyExplained[name]).toHaveLength(524);
    expect(mimMore.fullyExplained[name]).toHaveLength(617);
    expect(mimMore.withoutExactPair[name]).toHaveLength(0);
    expect(mimVerb.fullyExplained[name]).toHaveLength(128);
    expect(mimVerb.withoutExactPair[name]).toEqual([[7, 186, 6]]);
    expect(buyutMim.pairs[name]).toHaveLength(9);
    expect(pronounMerge.pairs[name]).toHaveLength(3);
    expect(mimNeighbors.pairs[name]).toHaveLength(6);
    expect(mimMeeting.pairs[name]).toHaveLength(197);
    expect(mimFollowing.pairs[name]).toHaveLength(183);
    expect(mimFollowingOverlap.pairs[name]).toHaveLength(12);
    expect(mimFollowingOverlap.alreadyAccounted[name]).toHaveLength(2);
    expect(mimBa.pairs[name]).toHaveLength(68);
    expect(mimOverlap.pairs[name]).toHaveLength(11);
    expect(mimVerbMeetings.pairs[name]).toHaveLength(45);
    expect(mimVerbMeetings.followingPairs[name]).toHaveLength(28);
    expect(mimVerbMeetings.resolvedOther[name]).toHaveLength(1);
    expect(munfasil.pairs[name]).toHaveLength(462);
    expect(munfasilExtra.fullyExplained[name]).toHaveLength(430);
    expect(ha.pairs[name]).toHaveLength(52);
    expect(haMoving.pairs[name]).toHaveLength(114);
    expect(haExtra.fullyExplained[name]).toHaveLength(name === "bazzi-hafs" ? 272 : 273);
    expect(haNeighbors.pairs[name]).toHaveLength(2);
    expect(haOverlap.pairs[name]).toHaveLength(name === "bazzi-hafs" ? 4 : 3);
    expect(haOverlap.followingPairs[name]).toHaveLength(name === "bazzi-hafs" ? 1 : 0);
    expect(haOverlap.alreadyAccounted[name]).toHaveLength(6);
    const siratPairs = name === "qunbul-hafs" ? sirat.pairs : [];
    for (const partition of [buyut, mim, mimMoving, mimExtra, mimNoun, mimMore, mimVerb, munfasil, munfasilExtra, haMoving, haExtra]) {
      expect(partition.fullyExplained[name]!.length + partition.otherDifferences[name]!.length).toBe(partition.pairs[name]!.length);
    }
    const candidates = [...buyut.fullyExplained[name]!, ...buyutMim.pairs[name]!, ...mim.fullyExplained[name]!, ...mimMoving.fullyExplained[name]!, ...mimExtra.fullyExplained[name]!, ...mimNoun.fullyExplained[name]!, ...mimMore.fullyExplained[name]!, ...mimVerb.fullyExplained[name]!, ...mimNeighbors.pairs[name]!, ...mimMeeting.pairs[name]!, ...mimFollowing.pairs[name]!, ...mimFollowingOverlap.pairs[name]!, ...mimBa.pairs[name]!, ...mimOverlap.pairs[name]!, ...mimVerbMeetings.pairs[name]!, ...mimVerbMeetings.followingPairs[name]!, ...mimVerbMeetings.resolvedOther[name]!, ...munfasil.fullyExplained[name]!, ...munfasilExtra.fullyExplained[name]!, ...ha.pairs[name]!, ...haMoving.fullyExplained[name]!, ...haExtra.fullyExplained[name]!, ...haNeighbors.pairs[name]!, ...haOverlap.pairs[name]!, ...haOverlap.followingPairs[name]!, ...pronounMerge.pairs[name]!, ...siratPairs];
    const nounKeys = new Set(mimNoun.fullyExplained[name]!.map(row => row.slice(0, 5).join(":")));
    const verbKeys = new Set(mimVerb.fullyExplained[name]!.map(row => row.slice(0, 5).join(":")));
    const meetingKeys = new Set([...mimMeeting.pairs[name]!, ...mimBa.pairs[name]!].map(row => row.slice(0, 5).join(":")));
    const verbMeetingKeys = new Set(mimVerbMeetings.pairs[name]!.map(row => row.slice(0, 5).join(":")));
    const followingKeys = new Set(mimFollowing.pairs[name]!.map(row => row.slice(0, 5).join(":")));
    const verbFollowingKeys = new Set(mimVerbMeetings.followingPairs[name]!.map(row => row.slice(0, 5).join(":")));
    const unique = new Map<string, number[]>();
    for (const pair of candidates) {
      const k = pair.slice(0, 5).join(":");
      if (unique.has(k)) expect((nounKeys.has(k) && verbKeys.has(k)) || (meetingKeys.has(k) && verbMeetingKeys.has(k)) || (followingKeys.has(k) && verbFollowingKeys.has(k))).toBe(true);
      else unique.set(k, pair);
    }
    expect(candidates.length - unique.size).toBe(17);
    const complete = [...unique.values()];
    const fullyAccounted = new Set(complete.map(row => row.slice(0, 5).join(":")));
    for (const pair of mimFollowingOverlap.alreadyAccounted[name]!) {
      expect(fullyAccounted.has(pair.slice(0, 5).join(":"))).toBe(true);
    }
    for (const pair of haOverlap.alreadyAccounted[name]!) {
      expect(fullyAccounted.has(pair.slice(0, 5).join(":"))).toBe(true);
    }
    for (const source of [mimExtra, mimNoun, haExtra]) {
      expect(source.withoutExactPair[name]).toHaveLength(0);
      for (const pair of [...source.pairs[name]!, ...source.unresolvedNeighbors[name]!]) {
        expect(fullyAccounted.has(pair.slice(0, 5).join(":"))).toBe(true);
      }
    }
    for (const pair of [...mimVerb.pairs[name]!, ...mimVerb.unresolvedNeighbors[name]!]) {
      expect(fullyAccounted.has(pair.slice(0, 5).join(":"))).toBe(true);
    }
    residual[name] = remainingExactHafs(rows, complete);
    expect(Object.values(residual[name]!).flat())
      .toHaveLength(before - REVIEWED_EXACT_LEXICAL_SITES.length - complete.length);
    expect(() => remainingExactHafs({})).toThrow();
  }
  if (process.env.IBN_KATHIR_WRITE_EXACT_REMAINDER === "1") {
    writeFileSync("src/riwayat/ibn-kathir/remaining-exact-hafs.json", JSON.stringify({
      status: "Conservative word references: all exact-skeleton print inequalities except the source-linked pairs checked as fully explained by the exact-sites and corpus tests. Printed outcomes alone never select readings.",
      fields: ["targetAyah", "targetWord", "hafsAyah", "hafsWord", "equalAfterSelectedSignRemoval"], pairs: residual,
    }) + "\n");
  }
});
