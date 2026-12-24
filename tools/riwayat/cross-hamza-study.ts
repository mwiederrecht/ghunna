/** Independent, non-ambiguous initial-qaṭʿ word forms from the project's
 * existing Tanzil source. No KFGQPC texts or outcome marks are used. */
import { readFileSync, writeFileSync } from "node:fs";
import { HAMZAT_WASL, HAMZA_FAMILY } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { waslFormKey } from "../../src/riwayat/common/wasl-key.js";

const qat = new Map<string, Set<string>>(), wasl = new Set<string>();
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const parts = line.split("|");
  if (parts.length !== 3) continue;
  for (const word of tokenize(parts[2]!).words) {
    const first = word.letters[0];
    if (!first) continue;
    const key = waslFormKey(word);
    if (first.base === HAMZAT_WASL) wasl.add(key);
    if (HAMZA_FAMILY.has(first.base) && first.vowel) {
      const vowels = qat.get(key) ?? new Set<string>();
      vowels.add(first.vowel);
      qat.set(key, vowels);
    }
  }
}
const forms = [...qat].filter(([key, values]) => values.size === 1 && !wasl.has(key))
  .map(([key, values]) => [key, [...values][0]!] as const).sort(([a], [b]) => a.localeCompare(b));
if (process.argv.includes("--write")) {
  const body = forms.map(([key, value]) => `  [${JSON.stringify(key)}, ${JSON.stringify(value)}],`).join("\n");
  writeFileSync("src/riwayat/warsh/cross-hamza-lexicon.ts", `/** Initial qaṭʿ candidates generated from the independent Tanzil source.\n * See tools/riwayat/cross-hamza-study.ts. */\nexport const CROSS_HAMZA_FORMS: ReadonlyMap<string, \"fatha\" | \"damma\" | \"kasra\"> = new Map([\n${body}\n]);\n`);
}
console.log(`Independent unambiguous qaṭʿ forms: ${forms.length}`);
