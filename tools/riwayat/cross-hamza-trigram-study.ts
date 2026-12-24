/** Independent lexical contexts for ambiguous inna/anna after a hamzah.
 * Retain only contexts with one qaṭʿ vowel in Tanzil. */
import { readFileSync, writeFileSync } from "node:fs";
import { HAMZA_FAMILY } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";

const contexts = new Map<string, Set<string>>();
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const parts = line.split("|");
  if (parts.length !== 3) continue;
  const words = tokenize(parts[2]!).words;
  for (let i = 0; i + 2 < words.length; i++) {
    const first = words[i]!, middle = words[i + 1]!, third = words[i + 2]!;
    const tail = first.letters.at(-1), hamza = middle.letters[0], middleKey = tanwinSkeleton(middle);
    if (!tail || !HAMZA_FAMILY.has(tail.base) || !hamza?.vowel || !HAMZA_FAMILY.has(hamza.base) || !["ان", "انا", "انه"].includes(middleKey)) continue;
    const key = `${tanwinSkeleton(first)}|${middleKey}|${tanwinSkeleton(third)}`;
    const vowels = contexts.get(key) ?? new Set<string>(); vowels.add(hamza.vowel); contexts.set(key, vowels);
  }
}
const forms = [...contexts].filter(([, values]) => values.size === 1).map(([key, values]) => [key, [...values][0]!] as const).sort(([a], [b]) => a.localeCompare(b));
if (process.argv.includes("--write")) {
  const body = forms.map(([key, vowel]) => `  [${JSON.stringify(key)}, ${JSON.stringify(vowel)}],`).join("\n");
  writeFileSync("src/riwayat/warsh/cross-hamza-trigram-lexicon.ts", `/** Independently sourced ambiguous qaṭʿ contexts; see tools/riwayat/cross-hamza-trigram-study.ts. */\nexport const CROSS_HAMZA_TRIGRAMS: ReadonlyMap<string, \"fatha\" | \"damma\" | \"kasra\"> = new Map([\n${body}\n]);\n`);
}
console.log(`Independent inna/anna contexts: ${forms.length}`);
