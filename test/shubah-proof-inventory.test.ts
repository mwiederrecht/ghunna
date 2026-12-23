import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { inspectShubahVerse } from "../src/riwayat/shubah/coverage.js";
import { alifAndVowelNames, alifCases, complexShapeNames, contrasts, families, finalLongVowelNames, hamzaShapeNames, haNames, insertedLetters, interrogativeNames, lexicalShapeNames, personOnly, soundNames, specificNames, stopNames } from "./shubah-proof-cases.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
// Companion full-difference tests must pass for these manifests to represent
// evidence. This inventory concerns parsed lexical features only: outcome
// hints still need independent accounting, and a citation alone is not proof.
const multiLetter = new Set(["7:190:5", "17:76:10", "27:87:16"]);
it.skipIf(paths.some((p) => !existsSync(p)))("lists both positions of differences without a complete lexical comparison", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const remaining: string[] = [], conventionDetails: string[] = [];
  let conventions = 0, withCompanionChecks = 0, all = 0;
  const text = (v: string) => v.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
  for (let i = 0; i < s.length; i++) {
    const sv = s[i]!, hv = h[i]!, ref = `${sv.sura_no}:${sv.aya_no}`;
    const a = tokenizeKfgqpcUthmani(text(sv.aya_text)), b = tokenizeKfgqpcUthmani(text(hv.aya_text));
    const inventory = inspectShubahVerse(sv.sura_no, sv.aya_no, a, b);
    expect(inventory.alignment, ref).not.toBe("unresolved");
    if (inventory.alignment === "unresolved") continue;
    for (const d of inventory.differences) {
      all++;
      if (d.category !== "unreviewed") {
        conventions++;
        conventionDetails.push(`${ref}:s${d.shubahIndices.join(",")}:h${d.hafsIndices.join(",")}:${d.category}`);
        continue;
      }
      const key = `${ref}:${d.shubahIndices[0]}`;
      const proven = multiLetter.has(key) || d.candidateEntries.some((id) =>
        Object.hasOwn(alifCases, id) || alifAndVowelNames.has(id) || complexShapeNames.has(id) || finalLongVowelNames.has(id) || Object.hasOwn(insertedLetters, id) || interrogativeNames.has(id) || lexicalShapeNames.has(id) || families.has(id) || hamzaShapeNames.has(id) || haNames.has(id) || stopNames.has(id) || soundNames.has(id) || id.startsWith("opening-inclination-") || personOnly.has(id) ||
        Object.hasOwn(contrasts, id) || specificNames.has(id) || (id.startsWith("yah-") && id !== "yah-ibadi"));
      if (proven) withCompanionChecks++;
      else remaining.push(`${ref}:s${d.shubahIndices.join(",")}:h${d.hafsIndices.join(",")}:${d.candidateEntries.join("+")}`);
    }
  }
  console.log(JSON.stringify({ all, conventions, conventionDetails, withCompanionChecks, remainingCount: remaining.length, remaining }, null, 2));
  expect(all).toBe(conventions + withCompanionChecks + remaining.length);
  expect(remaining.every((entry) => !entry.endsWith(":"))).toBe(true);
}, 120_000);
