/** Independent waṣl candidates allowing the final consonant's vowel to
 * change at a junction. Reject word forms also found with initial qaṭʿ. */
import { readFileSync, writeFileSync } from "node:fs";
import { HAMZAT_WASL, HAMZA_FAMILY, LAM } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";
import { waslFormKey } from "../../src/riwayat/common/wasl-key.js";

const wasl = new Set<string>(), qat = new Set<string>();
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const parts = line.split("|");
  if (parts.length !== 3) continue;
  for (const word of tokenize(parts[2]!).words) {
    const first = word.letters[0];
    if (!first) continue;
    const key = waslFormKey(word, true);
    if (HAMZA_FAMILY.has(first.base)) qat.add(key);
    if (first.base === HAMZAT_WASL && word.letters[1]?.base !== LAM && !["اتل", "اجعل"].includes(tanwinSkeleton(word))) wasl.add(key);
  }
}
for (const key of qat) wasl.delete(key);
if (process.argv.includes("--write")) {
  const values = [...wasl].sort().map((v) => `  ${JSON.stringify(v)},`).join("\n");
  writeFileSync("src/riwayat/warsh/wasl-final-vowel-lexicon.ts", `/** Independently derived waṣl candidates; see tools/riwayat/wasl-final-vowel-study.ts. */\nexport const WASL_FINAL_VOWEL_FORMS: ReadonlySet<string> = new Set([\n${values}\n]);\n`);
}
console.log(`Unambiguous final-vowel-independent waṣl forms: ${wasl.size}`);
