/** Construct a list of vocalized qaṭʿ-hamzah word forms from the independent
 * Tanzil text. The runtime still derives naql from the preceding sākin class. */
import { readFileSync, writeFileSync } from "node:fs";
import { ALEF, HAMZAT_WASL, HAMZA_FAMILY } from "../../src/chars.js";
import { isMaddLetter, isSakin, tokenize } from "../../src/tokenizer.js";
import { waslFormKey } from "../../src/riwayat/common/wasl-key.js";

const qat = new Set<string>(), wasl = new Set<string>(), qatFinal = new Set<string>(), waslFinal = new Set<string>();
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const parts = line.split("|");
  if (parts.length !== 3) continue;
  const words = tokenize(parts[2]!).words;
  for (let i = 0; i < words.length; i++) {
    const word = words[i]!, base = word.letters[0]?.base;
    if (base === HAMZAT_WASL) { wasl.add(waslFormKey(word)); waslFinal.add(waslFormKey(word, true)); }
    if (i === 0 || !base || !HAMZA_FAMILY.has(base)) continue;
    const previous = words[i - 1]!, letters = previous.letters;
    let j = letters.length - 1;
    while (j >= 0 && letters[j]!.silent === "always") j--;
    const last = letters[j], before = letters[j - 1];
    if (last && (last.tanwin || before?.tanwin || (isSakin(last) && !isMaddLetter(letters, j) && last.base !== ALEF))) {
      qat.add(waslFormKey(word)); qatFinal.add(waslFormKey(word, true));
    }
  }
}
for (const form of wasl) qat.delete(form); // ambiguous with a connecting-hamzah form
for (const form of waslFinal) qatFinal.delete(form);
if (process.argv.includes("--write")) {
  const values = [...qat].sort().map((v) => `  ${JSON.stringify(v)},`).join("\n");
  const finalValues = [...qatFinal].sort().map((v) => `  ${JSON.stringify(v)},`).join("\n");
  writeFileSync("src/riwayat/warsh/qat-naql-lexicon.ts", `/** Candidate qaṭʿ-hamzah forms derived from independent Tanzil data;\n * see tools/riwayat/qat-naql-study.ts. No KFGQPC hint is read. */\nexport const QAT_NAQL_FORMS: ReadonlySet<string> = new Set([\n${values}\n]);\nexport const QAT_NAQL_FINAL_FORMS: ReadonlySet<string> = new Set([\n${finalValues}\n]);\n`);
}
console.log(`Independent non-ambiguous qaṭʿ candidates: ${qat.size}`);
