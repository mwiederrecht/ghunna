/** Build candidate vocalized connective-hamzah forms from independent Tanzil
 * data. The two homographs explicitly excluded can be qaṭʿ in Warsh context. */
import { readFileSync, writeFileSync } from "node:fs";
import { HAMZAT_WASL, LAM } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";
import { waslFormKey } from "../../src/riwayat/common/wasl-key.js";

const forms = new Set<string>();
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const parts = line.split("|");
  if (parts.length !== 3) continue;
  for (const word of tokenize(parts[2]!).words) {
    if (word.letters[0]?.base !== HAMZAT_WASL || word.letters[1]?.base === LAM ||
        ["اتل", "اجعل"].includes(tanwinSkeleton(word))) continue;
    forms.add(waslFormKey(word));
  }
}
if (process.argv.includes("--write")) {
  const values = [...forms].sort().map((v) => `  ${JSON.stringify(v)},`).join("\n");
  writeFileSync("src/riwayat/warsh/wasl-vocalized-lexicon.ts", `/** Vocalized forms from independent Tanzil data; see\n * tools/riwayat/wasl-vocalized-study.ts. No KFGQPC hint is read. */\nexport const WASL_VOCALIZED_FORMS: ReadonlySet<string> = new Set([\n${values}\n]);\n`);
}
console.log(`Independent vocalized candidates: ${forms.size}`);
