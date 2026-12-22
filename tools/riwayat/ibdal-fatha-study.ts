/** Build an unambiguous word-form index from the independent Tanzil text.
 * A sākin first-radical hamzah after fatḥah becomes alif for Warsh (214–215).
 * No KFGQPC outcome mark is consulted. */
import { readFileSync, writeFileSync } from "node:fs";
import { ALEF, ALEF_HAMZA_ABOVE, FEH, HAMZA_FAMILY, MEEM, NOON, TEH, WAW, YEH } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { waslFormKey } from "../../src/riwayat/common/wasl-key.js";

const eligible = new Map<string, Set<number>>(), other = new Map<string, Set<number>>();
const eligibleFinal = new Map<string, Set<number>>(), otherFinal = new Map<string, Set<number>>();
const prefixes = new Set([WAW, FEH, ALEF, ALEF_HAMZA_ABOVE, YEH, NOON, TEH, MEEM]);
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const parts = line.split("|"); if (parts.length !== 3) continue;
  for (const word of tokenize(parts[2]!).words) {
    const ls = word.letters, key = waslFormKey(word);
    for (let i = 1; i < ls.length; i++) {
      const letter = ls[i]!, previous = ls[i - 1]!;
      if (previous.vowel !== "fatha" || !ls.slice(0, i).every((l) => prefixes.has(l.base))) continue;
      const isCandidate = HAMZA_FAMILY.has(letter.base) && letter.sukun && i <= 3;
      if (!isCandidate && letter.base !== ALEF) continue;
      const map = isCandidate ? eligible : other;
      const indexes = map.get(key) ?? new Set<number>(); indexes.add(i); map.set(key, indexes);
      const finalMap = isCandidate ? eligibleFinal : otherFinal, finalKey = waslFormKey(word, true);
      const finalIndexes = finalMap.get(finalKey) ?? new Set<number>(); finalIndexes.add(i); finalMap.set(finalKey, finalIndexes);
    }
  }
}
const entries: string[] = [];
for (const [key, indexes] of eligible) for (const index of indexes) {
  if (!other.get(key)?.has(index)) entries.push(`  [${JSON.stringify(key)}, ${index}],`);
}
entries.sort();
const finalEntries: string[] = [];
for (const [key, indexes] of eligibleFinal) for (const index of indexes) {
  if (!otherFinal.get(key)?.has(index)) finalEntries.push(`  [${JSON.stringify(key)}, ${index}],`);
}
finalEntries.sort();
if (process.argv.includes("--write")) writeFileSync("src/riwayat/warsh/fatha-ibdal-lexicon.ts", `/** Independently sourced unambiguous forms; see tools/riwayat/ibdal-fatha-study.ts. */\nexport const FATHA_IBDAL_FORMS: ReadonlyMap<string, number> = new Map([\n${entries.join("\n")}\n]);\nexport const FATHA_IBDAL_FINAL_FORMS: ReadonlyMap<string, number> = new Map([\n${finalEntries.join("\n")}\n]);\n`);
console.log(`Unambiguous candidates: ${entries.length}; final-vowel independent: ${finalEntries.length}`);
