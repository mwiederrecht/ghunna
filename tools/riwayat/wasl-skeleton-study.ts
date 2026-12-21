/** Independently derived waṣl spellings, excluding every initial-qaṭʿ
 * homograph in the Tanzil source and known Warsh homographs. */
import { readFileSync, writeFileSync } from "node:fs";
import { HAMZAT_WASL, HAMZA_FAMILY, LAM, TEH } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";

const wasl = new Set<string>(), qat = new Set<string>();
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const parts = line.split("|");
  if (parts.length !== 3) continue;
  for (const word of tokenize(parts[2]!).words) {
    const first = word.letters[0];
    if (!first) continue;
    const key = tanwinSkeleton(word);
    if (HAMZA_FAMILY.has(first.base)) qat.add(key);
    const verbalLam = word.letters[1]?.base === LAM && word.letters[2]?.base === TEH && key !== "التي";
    if (first.base === HAMZAT_WASL && (word.letters[1]?.base !== LAM || verbalLam) && !["اتل", "اجعل"].includes(key)) wasl.add(key);
  }
}
for (const key of qat) wasl.delete(key);
if (process.argv.includes("--write")) {
  const values = [...wasl].sort().map((v) => `  ${JSON.stringify(v)},`).join("\n");
  writeFileSync("src/riwayat/warsh/wasl-skeleton-lexicon.ts", `/** Independently derived unambiguous waṣl spellings; see tools/riwayat/wasl-skeleton-study.ts. */\nexport const WASL_SKELETON_FORMS: ReadonlySet<string> = new Set([\n${values}\n]);\n`);
}
console.log(`Independent unambiguous waṣl spellings: ${wasl.size}`);
