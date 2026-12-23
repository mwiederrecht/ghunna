import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_WINDS } from "../src/riwayat/shubah/winds.js";

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/shouba/ShoubaData08.json"))("checks the named wind-family readings in both witnesses", () => {
  for (const [path, surahField] of [
    ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "sura_no"],
    ["vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", "sora"],
  ] as const) {
    const verses: Array<Record<string, any>> = JSON.parse(readFileSync(path, "utf8"));
    for (const site of SHUBAH_WINDS) {
      const verse = verses.find((v) => v[surahField] === site.surah && v.aya_no === site.ayah)!;
      const text = verse.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
      const word = tokenizeKfgqpcUthmani(text).words[site.wordIndex]!;
      const bases = word.letters.map((l) => String.fromCodePoint(l.base)).join("");
      expect(bases, `${site.surah}:${site.ayah}`).toMatch(site.shubah === "plural" ? /ري[ٰا]ح/ : /ريح/);
    }
  }
});
