import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BEH, NOON, YEH } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { inspectShubahVerse } from "../src/riwayat/shubah/coverage.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
// This is an inventory, not a proof: signs can move between letters even
// when their multiset agrees. Hints are evidence and never rule selectors.
it.skipIf(paths.some((p) => !existsSync(p)))("lists sign-multiset differences on both sides of each changed word", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const groups = new Map<string, string[]>(), attachmentGroups = new Map<string, string[]>(), changedAttachments: string[] = [], repeatedBaseMoves: string[] = [], accountedRepeatedBaseMoves: string[] = [];
  let compared = 0, changed = 0;
  for (let i = 0; i < s.length; i++) {
    const sv = s[i]!, hv = h[i]!, ref = `${sv.sura_no}:${sv.aya_no}`;
    const a = tokenizeKfgqpcUthmani(sv.aya_text), b = tokenizeKfgqpcUthmani(hv.aya_text);
    const result = inspectShubahVerse(sv.sura_no, sv.aya_no, a, b);
    expect(result.alignment, ref).not.toBe("unresolved");
    if (result.alignment === "unresolved") continue;
    for (const d of result.differences) {
      if (d.category !== "unreviewed") continue;
      compared++;
      const hints = (verse: typeof a, indices: readonly number[]) => indices.flatMap((index) =>
        verse.words[index]!.letters.flatMap((letter) => letter.hints.map((cp) => cp.toString(16).toUpperCase()))).sort();
      const shubah = hints(a, d.shubahIndices), hafs = hints(b, d.hafsIndices);
      const attached = (verse: typeof a, indices: readonly number[]) => indices.flatMap((index) =>
        verse.words[index]!.letters.flatMap((letter) => letter.hints.map((cp) => `${letter.base.toString(16)}:${cp.toString(16)}`))).sort();
      const attachedS = attached(a, d.shubahIndices), attachedH = attached(b, d.hafsIndices);
      const occurrenceRanks = (verse: typeof a, indices: readonly number[]) => {
        const counts = new Map<number, number>(), positions = new Map<string, number[]>();
        for (const index of indices) for (const letter of verse.words[index]!.letters) {
          const rank = (counts.get(letter.base) ?? 0) + 1;
          counts.set(letter.base, rank);
          for (const cp of letter.hints) {
            const key = `${letter.base.toString(16)}:${cp.toString(16)}`, ranks = positions.get(key) ?? [];
            ranks.push(rank); positions.set(key, ranks);
          }
        }
        return positions;
      };
      const rankS = occurrenceRanks(a, d.shubahIndices), rankH = occurrenceRanks(b, d.hafsIndices);
      for (const [atom, ranks] of rankS) {
        const other = rankH.get(atom);
        if (other && JSON.stringify(ranks) !== JSON.stringify(other)) {
          const report = `${ref}:${d.candidateEntries.join("+")}:${atom}:${ranks}/${other}`;
          if (ref === "16:11" && d.shubahIndices[0] === 0 && d.hafsIndices[0] === 0 && d.candidateEntries.includes("nunbitu") && atom === "646:6e2") {
            const sa = a.words[0]!.letters, hb = b.words[0]!.letters;
            // The changed initial person letter alters the ordinal of the
            // nūn; the iqlāb sign remains on the same following nūn before bāʾ.
            expect([sa[0]?.base, hb[0]?.base, sa[1]?.base, hb[1]?.base, sa[2]?.base, hb[2]?.base]).toEqual([NOON, YEH, NOON, NOON, BEH, BEH]);
            expect(sa[1]?.hints).toContain(0x06e2); expect(hb[1]?.hints).toContain(0x06e2);
            accountedRepeatedBaseMoves.push(report);
          } else repeatedBaseMoves.push(report);
        }
      }
      if (JSON.stringify(shubah) === JSON.stringify(hafs) && JSON.stringify(attachedS) !== JSON.stringify(attachedH)) {
        changedAttachments.push(`${ref}:s${d.shubahIndices.join(",")}:h${d.hafsIndices.join(",")}:${d.candidateEntries.join("+")}:${attachedS.join(",")}/${attachedH.join(",")}`);
      }
      if (JSON.stringify(shubah) === JSON.stringify(hafs)) continue;
      changed++;
      const attachmentKey = `Shuʿbah [${attachedS.join(",")}] / Ḥafṣ [${attachedH.join(",")}]`;
      const attachedLocations = attachmentGroups.get(attachmentKey) ?? [];
      attachedLocations.push(`${ref}:${d.candidateEntries.join("+")}`);
      attachmentGroups.set(attachmentKey, attachedLocations);
      const key = `Shuʿbah [${shubah.join(",")}] / Ḥafṣ [${hafs.join(",")}]`;
      const locations = groups.get(key) ?? [];
      locations.push(`${ref}:s${d.shubahIndices.join(",")}:h${d.hafsIndices.join(",")}:${d.candidateEntries.join("+")}`);
      groups.set(key, locations);
    }
  }
  console.log(JSON.stringify({ compared, changed, changedAttachments, repeatedBaseMoves, accountedRepeatedBaseMoves,
    groups: [...groups].map(([signs, locations]) => ({ signs, count: locations.length, locations })),
    attachmentGroups: [...attachmentGroups].map(([signs, locations]) => ({ signs, count: locations.length, locations })),
  }, null, 2));
  expect(changed).toBe([...groups.values()].reduce((sum, locations) => sum + locations.length, 0));
  expect(accountedRepeatedBaseMoves).toHaveLength(1);
  expect(repeatedBaseMoves).toEqual([]);
}, 120_000);
