import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { inspectShubahVerse } from "../src/riwayat/shubah/coverage.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
// This is an inventory, not a proof: signs can move between letters even
// when their multiset agrees. Hints are evidence and never rule selectors.
it.skipIf(paths.some((p) => !existsSync(p)))("lists sign-multiset differences on both sides of each changed word", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const groups = new Map<string, string[]>();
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
      if (JSON.stringify(shubah) === JSON.stringify(hafs)) continue;
      changed++;
      const key = `Shuʿbah [${shubah.join(",")}] / Ḥafṣ [${hafs.join(",")}]`;
      const locations = groups.get(key) ?? [];
      locations.push(`${ref}:s${d.shubahIndices.join(",")}:h${d.hafsIndices.join(",")}:${d.candidateEntries.join("+")}`);
      groups.set(key, locations);
    }
  }
  console.log(JSON.stringify({ compared, changed, groups: [...groups].map(([signs, locations]) => ({ signs, count: locations.length, locations })) }, null, 2));
  expect(changed).toBe([...groups.values()].reduce((sum, locations) => sum + locations.length, 0));
}, 120_000);
