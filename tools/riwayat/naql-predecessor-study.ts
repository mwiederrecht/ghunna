/** Independent candidates for a word ending in a consonantal sākin before
 * naql. Remove forms with a moving-final homograph in the Tanzil corpus. */
import { readFileSync, writeFileSync } from "node:fs";
import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, SMALL_WAW, SMALL_YEH, WAW, YEH } from "../../src/chars.js";
import { isSakin, tokenize } from "../../src/tokenizer.js";
import { waslFormKey } from "../../src/riwayat/common/wasl-key.js";

const sakin = new Set<string>(), moving = new Set<string>();
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const parts = line.split("|");
  if (parts.length !== 3) continue;
  for (const word of tokenize(parts[2]!).words) {
    const last = word.letters.at(-1);
    if (!last || [ALEF, ALEF_MAKSURA, DAGGER_ALIF, SMALL_WAW, SMALL_YEH, WAW, YEH].includes(last.base)) continue;
    const key = waslFormKey(word, true);
    if (isSakin(last) && !last.tanwin && !last.shadda) sakin.add(key);
    else moving.add(key);
  }
}
for (const key of moving) sakin.delete(key);
if (process.argv.includes("--write")) {
  const values = [...sakin].sort().map((v) => `  ${JSON.stringify(v)},`).join("\n");
  writeFileSync("src/riwayat/warsh/naql-predecessor-lexicon.ts", `/** Independently derived sākin-final forms; see tools/riwayat/naql-predecessor-study.ts. */\nexport const NAQL_PREDECESSOR_FORMS: ReadonlySet<string> = new Set([\n${values}\n]);\n`);
}
console.log(`Independent unambiguous sākin-final forms: ${sakin.size}`);
