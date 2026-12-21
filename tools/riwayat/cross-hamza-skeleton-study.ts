/** Initial qaṭʿ skeletons from independent Tanzil data, excluding every
 * skeleton also used with hamzat al-waṣl. The written vowel is checked by
 * the runtime separately. */
import { readFileSync, writeFileSync } from "node:fs";
import { HAMZAT_WASL, HAMZA_FAMILY } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";

const qat = new Set<string>(), wasl = new Set<string>();
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const parts = line.split("|");
  if (parts.length !== 3) continue;
  for (const word of tokenize(parts[2]!).words) {
    const first = word.letters[0];
    if (!first) continue;
    const key = tanwinSkeleton(word);
    if (first.base === HAMZAT_WASL) wasl.add(key);
    if (HAMZA_FAMILY.has(first.base) && first.vowel) qat.add(key);
  }
}
for (const key of wasl) qat.delete(key);
if (process.argv.includes("--write")) {
  const values = [...qat].sort().map((v) => `  ${JSON.stringify(v)},`).join("\n");
  writeFileSync("src/riwayat/warsh/cross-hamza-skeleton-lexicon.ts", `/** Independent initial-qaṭʿ candidates; see tools/riwayat/cross-hamza-skeleton-study.ts. */\nexport const CROSS_HAMZA_SKELETONS: ReadonlySet<string> = new Set([\n${values}\n]);\n`);
}
console.log(`Independent non-waṣl qaṭʿ skeletons: ${qat.size}`);
