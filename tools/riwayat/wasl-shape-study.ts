/** Independently sourced waṣl forms retaining their alif seat. Exclude any
 * initial-qaṭʿ homograph with the same written shape in the Tanzil source. */
import { readFileSync, writeFileSync } from "node:fs";
import { HAMZAT_WASL, HAMZA_FAMILY, LAM, TEH } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";
import { waslShapeKey } from "../../src/riwayat/common/wasl-key.js";

const wasl = new Set<string>(), qat = new Set<string>();
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const parts = line.split("|");
  if (parts.length !== 3) continue;
  for (const word of tokenize(parts[2]!).words) {
    const first = word.letters[0];
    if (!first) continue;
    const key = waslShapeKey(word), skeleton = tanwinSkeleton(word);
    if (HAMZA_FAMILY.has(first.base)) qat.add(key);
    const verbalLam = word.letters[1]?.base === LAM && word.letters[2]?.base === TEH && skeleton !== "التي";
    if (first.base === HAMZAT_WASL && (word.letters[1]?.base !== LAM || verbalLam) && !["اتل", "اجعل"].includes(skeleton)) wasl.add(key);
  }
}
for (const key of qat) wasl.delete(key);
if (process.argv.includes("--write")) {
  const values = [...wasl].sort().map((v) => `  ${JSON.stringify(v)},`).join("\n");
  writeFileSync("src/riwayat/warsh/wasl-shape-lexicon.ts", `/** Independently sourced waṣl spellings; see tools/riwayat/wasl-shape-study.ts. */\nexport const WASL_SHAPE_FORMS: ReadonlySet<string> = new Set([\n${values}\n]);\n`);
}
console.log(`Independent unambiguous waṣl shapes: ${wasl.size}`);
