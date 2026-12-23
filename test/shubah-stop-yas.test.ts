import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_STOP_YA_794, SHUBAH_YUNADI_STOP, shubahStopYa794 } from "../src/riwayat/shubah/stop-yas.js";

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/shouba/ShoubaData08.json"))("checks all eight line 794 stop-yāʾ sites in both witnesses", () => {
  for (const [path, surahField] of [
    ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "sura_no"],
    ["vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", "sora"],
  ] as const) {
    const verses: Array<Record<string, any>> = JSON.parse(readFileSync(path, "utf8"));
    const yunadi = verses.find((v) => v[surahField] === 50 && v.aya_no === 41)!;
    const yunadiText = yunadi.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
    const yunadiWord = tokenizeKfgqpcUthmani(yunadiText).words[SHUBAH_YUNADI_STOP.wordIndex]!;
    expect(yunadiWord.letters.map((l) => String.fromCodePoint(l.base)).join("")).toBe("يناد");
    expect(SHUBAH_YUNADI_STOP.shubah).toEqual({ stop: "omit", continuation: "omit" });
    for (const site of SHUBAH_STOP_YA_794) {
      const verse = verses.find((v) => v[surahField] === site.surah && v.aya_no === site.ayah)!;
      const text = verse.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
      const word = tokenizeKfgqpcUthmani(text).words[site.wordIndex]!;
      const bases = word.letters.map((l) => String.fromCodePoint(l.base)).join("");
      expect(bases, `${site.surah}:${site.ayah}`).toMatch({ hadin: /^هاد$/, walin: /^وال$/, waqin: /^واق$/, baqin: /^باق$/ }[site.word]);
      expect(shubahStopYa794(site.surah, site.ayah, site.wordIndex)).toEqual({ line: 794, shubah: "omit", hafs: "omit" });
    }
  }
  expect(shubahStopYa794(13, 7, 13)).toBeUndefined();
});
