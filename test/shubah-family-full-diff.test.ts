import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { HAMZA } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { inspectShubahVerse } from "../src/riwayat/shubah/coverage.js";
import { shubahBuyut } from "../src/riwayat/shubah/buyut.js";
import { shubahAkhadhMerger } from "../src/riwayat/shubah/mergers.js";
import { shubahRauf } from "../src/riwayat/shubah/rauf.js";
import { shubahKhutuwat } from "../src/riwayat/shubah/khutuwat.js";
import { shubahPluralVowel } from "../src/riwayat/shubah/plural-vowels.js";
import { shubahMut } from "../src/riwayat/shubah/mut.js";
import { shubahMakanat, shubahTadhakkarun } from "../src/riwayat/shubah/lexical-variants.js";
import { shubahRidwan } from "../src/riwayat/shubah/ridwan.js";
import { shubahHuzuwan } from "../src/riwayat/shubah/huzuwan.js";
import { shubahAlMayyit } from "../src/riwayat/shubah/mayyit.js";
import { shubahRaaStem, shubahAdraStem } from "../src/riwayat/shubah/inclination.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
const families = new Set(["buyut", "akhadh-ta", "rauf", "khutuwat", "uyun", "ghuyub", "shuyukh", "mut", "tadhakkarun", "makanat", "ridwan", "huzuwan", "kufuwan", "al-mayyit", "raa-inclination", "adra-inclination"]);
// Remove only the source-described features from each side. The separate
// family census tests establish direction, occurrence and source meaning.
// Equality after removal verifies all remaining parsed lexical features.
it.skipIf(paths.some((p) => !existsSync(p)))("accounts for the full parsed difference in recurring cited families", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const failures: string[] = [], counts: Record<string, number> = {};
  const text = (v: string) => v.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
  for (let i = 0; i < s.length; i++) {
    const sv = s[i]!, hv = h[i]!, ref = `${sv.sura_no}:${sv.aya_no}`;
    const a = tokenizeKfgqpcUthmani(text(sv.aya_text)), b = tokenizeKfgqpcUthmani(text(hv.aya_text));
    const inventory = inspectShubahVerse(sv.sura_no, sv.aya_no, a, b);
    if (inventory.alignment === "unresolved") continue;
    for (const difference of inventory.differences) {
      const id = difference.candidateEntries.find((candidate) => families.has(candidate) || candidate.startsWith("opening-inclination-"));
      if (!id || difference.shubahIndices.length !== 1 || difference.hafsIndices.length !== 1) continue;
      const aw = a.words[difference.shubahIndices[0]!]!, bw = b.words[difference.hafsIndices[0]!]!;
      const signature = (word: typeof aw): Array<Array<number | string | boolean | null>> => word.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
      const x = signature(aw), y = signature(bw);
      const clear = (indexA: number, indexB: number, fields: number[]) => { for (const field of fields) { x[indexA]![field] = null; y[indexB]![field] = null; } };
      if (id === "buyut") clear(shubahBuyut(aw)!.baIndex, shubahBuyut(bw)!.baIndex, [1]);
      else if (id === "akhadh-ta") {
        const p = shubahAkhadhMerger(aw)!.thalIndex, q = shubahAkhadhMerger(bw)!.thalIndex;
        clear(p, q, [4]); clear(p + 1, q + 1, [3]);
      } else if (id === "rauf") {
        const p = shubahRauf(aw)!.hamzaIndex, q = shubahRauf(bw)!.hamzaIndex;
        x[p]![0] = HAMZA; y[q]![0] = HAMZA; y.splice(q + 1, 1);
      } else if (id === "khutuwat") clear(shubahKhutuwat(aw)!.tahIndex, shubahKhutuwat(bw)!.tahIndex, [1, 4]);
      else if (["uyun", "ghuyub", "shuyukh"].includes(id)) clear(shubahPluralVowel(aw, sv.sura_no, sv.aya_no)!.letterIndex, shubahPluralVowel(bw, sv.sura_no, sv.aya_no)!.letterIndex, [1]);
      else if (id === "mut") clear(shubahMut(aw, sv.sura_no)!.mimIndex, shubahMut(bw, sv.sura_no)!.mimIndex, [1]);
      else if (id === "tadhakkarun") clear(shubahTadhakkarun(aw)!.dhalIndex, shubahTadhakkarun(bw)!.dhalIndex, [3]);
      else if (id === "makanat") x.splice(shubahMakanat(aw)!.nunIndex + 1, 1);
      else if (id === "ridwan") clear(shubahRidwan(aw, sv.sura_no, sv.aya_no)!.raIndex, shubahRidwan(bw, sv.sura_no, sv.aya_no)!.raIndex, [1]);
      else if (id === "huzuwan" || id === "kufuwan") clear(shubahHuzuwan(aw)!.carrierIndex, shubahHuzuwan(bw)!.carrierIndex, [0]);
      else if (id === "al-mayyit") clear(shubahAlMayyit(aw)!.yaIndex, shubahAlMayyit(bw)!.yaIndex, [1, 3, 4]);
      else if (id === "raa-inclination") {
        const p = shubahRaaStem(aw)!, q = shubahRaaStem(bw)!;
        // This encoding can replace the written fatḥa with the imālah dot.
        clear(p.raIndex, q.raIndex, [1]); clear(p.hamzaIndex, q.hamzaIndex, [1]);
      } else if (id === "adra-inclination") clear(shubahAdraStem(aw)!.raIndex, shubahAdraStem(bw)!.raIndex, [1]);
      counts[id] = (counts[id] ?? 0) + 1;
      if (JSON.stringify(x) !== JSON.stringify(y)) failures.push(`${ref}:${difference.shubahIndices[0]}:${id}`);
    }
  }
  console.log({ familyDifferencesChecked: counts });
  expect(counts.buyut).toBeGreaterThan(30);
  expect(counts["akhadh-ta"]).toBeGreaterThan(10);
  expect(failures).toEqual([]);
}, 120_000);
