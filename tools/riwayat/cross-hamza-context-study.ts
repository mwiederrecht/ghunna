/** Independent two-word lexical contexts for the vowel of initial qaṭʿ.
 * Drop contexts with multiple vowels or an initial-waṣl homograph. */
import { readFileSync, writeFileSync } from "node:fs";
import { HAMZAT_WASL, HAMZA_FAMILY } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";

const qat = new Map<string, Set<string>>(), wasl = new Set<string>();
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const parts = line.split("|");
  if (parts.length !== 3) continue;
  const words = tokenize(parts[2]!).words;
  for (let i = 0; i + 1 < words.length; i++) {
    const word = words[i]!, first = word.letters[0];
    if (!first) continue;
    const key = `${tanwinSkeleton(word)}|${tanwinSkeleton(words[i + 1]!)}`;
    if (first.base === HAMZAT_WASL) wasl.add(key);
    if (HAMZA_FAMILY.has(first.base) && first.vowel) {
      const vowels = qat.get(key) ?? new Set<string>(); vowels.add(first.vowel); qat.set(key, vowels);
    }
  }
}
const forms = [...qat].filter(([key, values]) => values.size === 1 && !wasl.has(key))
  .map(([key, values]) => [key, [...values][0]!] as const).sort(([a], [b]) => a.localeCompare(b));
if (process.argv.includes("--write")) {
  const body = forms.map(([key, value]) => `  [${JSON.stringify(key)}, ${JSON.stringify(value)}],`).join("\n");
  writeFileSync("src/riwayat/warsh/cross-hamza-context-lexicon.ts", `/** Independent initial-qaṭʿ contexts; see tools/riwayat/cross-hamza-context-study.ts. */\nexport const CROSS_HAMZA_CONTEXTS: ReadonlyMap<string, \"fatha\" | \"damma\" | \"kasra\"> = new Map([\n${body}\n]);\n`);
}
console.log(`Independent unambiguous initial-qaṭʿ contexts: ${forms.length}`);
