import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { inspectShubahVerse } from "../src/riwayat/shubah/coverage.js";
import { alignWords } from "../src/riwayat/common/word-alignment.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";

it("reports a candidate without claiming that it explains a literal difference", () => {
  const shubah = tokenizeKfgqpcUthmani("ءَأَن");
  const hafs = tokenizeKfgqpcUthmani("أَن");
  expect(inspectShubahVerse(68, 14, shubah, hafs)).toEqual({
    alignment: "positional", differences: [{ shubahIndices: [0], hafsIndices: [0], candidateEntries: ["an-kana"], category: "unreviewed" }],
    segmentationDifferences: [],
    entriesWithoutLiteralDifference: [],
  });
});
it("distinguishes a structural sign from a change in written letters", () => {
  const withSign = tokenizeKfgqpcUthmani("بَۖ");
  const withoutSign = tokenizeKfgqpcUthmani("بَ");
  expect(inspectShubahVerse(1, 1, withSign, withoutSign)).toMatchObject({
    differences: [{ shubahIndices: [0], hafsIndices: [0], category: "structural-sign-only" }],
  });
});
it("treats tatweel as typography only when the parsed letters agree", () => {
  expect(inspectShubahVerse(19, 79, tokenizeKfgqpcUthmani("كـَلَّا"), tokenizeKfgqpcUthmani("كَلَّا"))).toMatchObject({
    differences: [{ category: "structural-sign-only" }],
  });
});
it("lists both sides rather than inventing a match when word counts differ", () => {
  const shubah = tokenizeKfgqpcUthmani("أَن كَانَ");
  const hafs = tokenizeKfgqpcUthmani("أَن");
  expect(inspectShubahVerse(68, 14, shubah, hafs)).toEqual({ alignment: "unresolved", shubahIndices: [0, 1], hafsIndices: [0],
    candidateEntries: [{ shubahIndex: 0, id: "an-kana" }] });
});
it("retains cited entries that have no literal difference for review", () => {
  const text = tokenizeKfgqpcUthmani("أَن");
  expect(inspectShubahVerse(68, 14, text, text)).toEqual({
    alignment: "positional", differences: [], segmentationDifferences: [], entriesWithoutLiteralDifference: ["an-kana"],
  });
});
it("groups a documented joined spelling only when the source characters agree", () => {
  const shubah = tokenizeKfgqpcUthmani("وَمَا لِيَ");
  const hafs = tokenizeKfgqpcUthmani("وَمَالِيَ");
  expect(inspectShubahVerse(36, 22, shubah, hafs)).toEqual({
    alignment: "documented-segmentation", differences: [],
    segmentationDifferences: [{ shubahIndices: [0, 1], hafsIndices: [0] }], entriesWithoutLiteralDifference: [],
  });
  expect(inspectShubahVerse(36, 22, shubah, tokenizeKfgqpcUthmani("وَمَالُهُ"))).toMatchObject({ alignment: "unresolved" });
});

const hafsPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
const shubahPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
it.skipIf(!existsSync(hafsPath) || !existsSync(shubahPath))("inventories all verses without treating candidate locations as proof", () => {
  const hafs: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hafsPath, "utf8"));
  const shubah: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(shubahPath, "utf8"));
  expect(hafs).toHaveLength(6236);
  expect(shubah).toHaveLength(6236);
  const unresolved: string[] = [], segmented: string[] = [], shiftedAnchors: string[] = [], unanchoredUnchanged: string[] = [], entriesWithoutLiteralDifference: string[] = [], firstUnmatched: string[] = [];
  const candidateCounts = new Map<string, number>();
  let differences = 0, withoutCandidate = 0, candidates = 0, conventions = 0;
  for (let i = 0; i < shubah.length; i++) {
    const s = shubah[i]!, h = hafs[i]!;
    expect([s.sura_no, s.aya_no]).toEqual([h.sora, h.aya_no]);
    const ref = `${s.sura_no}:${s.aya_no}`;
    const text = (value: string) => tokenizeKfgqpcUthmani(value.replace(/[ \u00a0][\u0660-\u0669]+$/u, ""));
    const a = text(s.aya_text), b = text(h.aya_text);
    const result = inspectShubahVerse(s.sura_no, s.aya_no, a, b);
    if (result.alignment === "unresolved") { unresolved.push(ref); continue; }
    if (result.alignment === "documented-segmentation") segmented.push(ref);
    else {
      const anchors = alignWords(a.words, b.words);
      if (anchors.some((match, index) => match !== undefined && match.sourceIndex !== index)) shiftedAnchors.push(ref);
      for (let index = 0; index < anchors.length; index++) {
        if (!anchors[index] && !result.differences.some((difference) => difference.shubahIndices.includes(index))) unanchoredUnchanged.push(`${ref}:${index}`);
      }
    }
    if (ref === "2:72") expect(result.differences.find((difference) => difference.shubahIndices[0] === 3)?.category).toBe("hamza-seat-spelling");
    if (ref === "16:12") expect(result.differences.find((difference) => difference.shubahIndices[0] === 5)?.category).toBe("structural-sign-only");
    for (const difference of result.differences) {
      differences++;
      if (difference.category !== "unreviewed") conventions++;
      else if (difference.candidateEntries.length) {
        candidates++;
        for (const id of difference.candidateEntries) candidateCounts.set(id, (candidateCounts.get(id) ?? 0) + 1);
      }
      else {
        withoutCandidate++;
        if (firstUnmatched.length < 100) firstUnmatched.push(`${ref}:${difference.shubahIndices.join(",")}`);
      }
    }
    for (const id of result.entriesWithoutLiteralDifference) entriesWithoutLiteralDifference.push(`${ref}:${id}`);
  }
  console.log({ unresolved, segmented, shiftedAnchors, unanchoredUnchanged, differences, conventions, candidates, withoutCandidate, entriesWithoutLiteralDifference, firstUnmatched, mostFrequentCandidates: [...candidateCounts].sort((a, b) => b[1] - a[1]).slice(0, 30) });
  expect(unresolved).toEqual([]);
  expect(segmented).toEqual(["36:22", "37:17", "41:51"]);
  expect(shiftedAnchors).toEqual([]);
  expect(unanchoredUnchanged).toEqual([]);
  // Shared readings are retained; suwā and sudā differ only at a stop.
  // The shared reading at 16:12:5 has a documented structural sign
  // difference, so it is accounted for above instead of in this list.
  const documentedShared = SHUBAH_FARSH.filter((entry) => "sharedText" in entry && entry.sharedText &&
    !(entry.surah === 16 && entry.ayah === 12 && entry.wordIndex === 5 && entry.word === "walqamara-araf"))
    .map((entry) => `${entry.surah}:${entry.ayah}:${entry.word}`);
  const otherSoundOrShared = ["1:4:maliki", "1:6:sirata", "1:7:sirata", "3:157:mut", "3:158:mut", "5:16:ridwan", "6:109:innaha", "7:111:arjih", "12:11:tamanna", "20:58:imala-suwa", "26:36:arjih", "27:28:alqihi", "39:7:yardahu", "75:36:imala-suda", "99:7:yarahu", "99:8:yarahu"];
  expect([...entriesWithoutLiteralDifference].sort()).toEqual([...documentedShared, ...otherSoundOrShared].sort());
  expect(differences).toBe(conventions + candidates + withoutCandidate);
  // A location is still only a candidate; the separate reading-evidence and
  // lexical-family tests must establish what it actually explains.
  expect(withoutCandidate).toBe(0);
}, 120_000);
