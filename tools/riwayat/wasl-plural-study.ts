/** Derive plural imperative word-form candidates from the independent Tanzil
 * corpus. No KFGQPC mark or KFGQPC verse is read to construct this table. */
import { readFileSync, writeFileSync } from "node:fs";
import { HAMZAT_WASL, LAM } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";

const forms = new Set<string>();
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const parts = line.split("|");
  if (parts.length !== 3) continue;
  for (const word of tokenize(parts[2]!).words) {
    const skeleton = tanwinSkeleton(word);
    if (word.letters[0]?.base === HAMZAT_WASL && word.letters[1]?.base !== LAM && skeleton.endsWith("وا")) forms.add(skeleton);
  }
}
if (process.argv.includes("--write")) {
  const values = [...forms].sort().map((v) => `  ${JSON.stringify(v)},`).join("\n");
  writeFileSync("src/riwayat/warsh/wasl-plural-lexicon.ts", `/** Word forms derived from the independently bundled Tanzil text.\n * See tools/riwayat/wasl-plural-study.ts. No KFGQPC hint is read. */\nexport const WASL_PLURAL_FORMS: ReadonlySet<string> = new Set([\n${values}\n]);\n`);
}
console.log(`Independent plural-verb candidates: ${forms.size}`);
