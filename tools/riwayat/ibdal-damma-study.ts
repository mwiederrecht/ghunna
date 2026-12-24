/** Index unambiguous sourced fāʾ-hamzah forms after ḍammah. This reads the
 * independent Tanzil text, never the KFGQPC outcome hints. */
import { readFileSync, writeFileSync } from "node:fs";
import { ALEF, ALEF_HAMZA_ABOVE, FEH, HAMZA_FAMILY, MEEM, NOON, TEH, WAW, YEH } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { waslFormKey } from "../../src/riwayat/common/wasl-key.js";
const candidates = new Map<string, Set<number>>(), ordinary = new Map<string, Set<number>>();
const prefixes = new Set([WAW, FEH, ALEF, ALEF_HAMZA_ABOVE, YEH, NOON, TEH, MEEM]);
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const parts = line.split("|"); if (parts.length !== 3) continue;
  for (const word of tokenize(parts[2]!).words) for (let i = 1; i < word.letters.length && i <= 3; i++) {
    const current = word.letters[i]!, prev = word.letters[i - 1]!;
    if (prev.vowel !== "damma" || !word.letters.slice(0, i).every((l) => prefixes.has(l.base))) continue;
    const changed = HAMZA_FAMILY.has(current.base) && current.sukun;
    if (!changed && current.base !== WAW) continue;
    const base = current.base; if (changed) current.base = WAW;
    const key = waslFormKey(word, true); current.base = base;
    const map = changed ? candidates : ordinary, indexes = map.get(key) ?? new Set<number>();
    indexes.add(i); map.set(key, indexes);
  }
}
const entries: string[] = [];
for (const [key, indexes] of candidates) for (const index of indexes) {
  if (!ordinary.get(key)?.has(index)) entries.push(`  [${JSON.stringify(key)}, ${index}],`);
}
entries.sort();
if (process.argv.includes("--write")) writeFileSync("src/riwayat/warsh/damma-ibdal-lexicon.ts", `/** Independently sourced unambiguous forms; see tools/riwayat/ibdal-damma-study.ts. */\nexport const DAMMA_IBDAL_FORMS: ReadonlyMap<string, number> = new Map([\n${entries.join("\n")}\n]);\n`);
console.log(`Unambiguous candidates: ${entries.length}`);
