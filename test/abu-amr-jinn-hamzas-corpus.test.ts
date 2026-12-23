import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { JINN_TWELVE_HAMZAS } from "../src/riwayat/abu-amr/selected-usul.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
function letters(word: string): Letter[] {
  const result: Letter[] = [];
  for (const c of word.normalize("NFD")) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) result.push({ base: c, marks: "" });
    else if (result.length) result[result.length - 1]!.marks += c;
  }
  return result;
}
const key = (word: Letter[]) => word.map(letter => letter.base).join("").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("anchors the twelve source-named al-Jinn clauses and compares their initial vowel", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<Edition, Row[]>;
  const nextWords = ["تعلي", "كان", "ظننا", "كان", "ظنوا", "لمسنا", "كنا", "لا", "منا", "ظننا", "لما", "منا"];
  const observations: { clause: number; edition: Edition; reference: readonly number[]; printedVowel: string }[] = [];
  for (let index = 0; index < JINN_TWELVE_HAMZAS.references.length; index++) {
    const site = JINN_TWELVE_HAMZAS.references[index]!;
    for (const edition of Object.keys(paths) as Edition[]) {
      const [surah, ayah, wordIndex] = site[edition];
      const verse = editions[edition].find(row => (row.sura_no ?? row.sora) === surah && row.aya_no === ayah);
      expect(verse, `${edition}/${surah}:${ayah}`).toBeDefined();
      const words = verse!.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
      expect.soft(key(words[wordIndex + 1]!), `${edition}/${surah}:${ayah} following word`).toBe(nextWords[index]);
      const hamzaAlif = words[wordIndex]!.find(letter => letter.base === "ا");
      expect(hamzaAlif, `${edition}/${surah}:${ayah} hamza`).toBeDefined();
      const vowel = hamzaAlif!.marks.includes("\u0650") ? "kasra" : hamzaAlif!.marks.includes("\u064e") ? "fatha" : "not-printed";
      expect.soft(vowel, `${edition}/${surah}:${ayah} vowel`).toBe(JINN_TWELVE_HAMZAS.readings[edition]);
      observations.push({ clause: index + 1, edition, reference: site[edition], printedVowel: vowel });
    }
  }
  if (process.env.ABU_AMR_WRITE_JINN_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/jinn-twelve-hamzas-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 1084 with al-Wafi", status: "Source-selected clauses; printed vowels are comparison evidence.", observations,
  }) + "\n");
});
