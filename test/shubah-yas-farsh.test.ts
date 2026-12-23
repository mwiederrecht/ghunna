import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SMALL_YEH, YEH } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_YA_FARSH_SITES, shubahFarshYaAt } from "../src/riwayat/shubah/yas-farsh.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("checks the surah-specific possessive-yāʾ lists in both texts", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  expect(SHUBAH_YA_FARSH_SITES).toHaveLength(97);
  expect(new Set(SHUBAH_YA_FARSH_SITES.map((e) => `${e.surah}:${e.ayah}:${e.wordIndex}`)).size).toBe(97);
  const failures: string[] = [];
  for (const site of SHUBAH_YA_FARSH_SITES) {
    const ref = `${site.surah}:${site.ayah}:${site.wordIndex}`;
    for (const [map, expected] of [[sm, site.shubah], [hm, site.hafs]] as const) {
      const word = tokenizeKfgqpcUthmani(map.get(`${site.surah}:${site.ayah}`)!).words[site.wordIndex];
      const ya = word?.letters.at(-1);
      if (![YEH, SMALL_YEH].includes(ya?.base ?? -1) || ya?.vowel !== (expected === "fatha" ? "fatha" : null)) failures.push(`${ref}:${expected}`);
    }
    expect(shubahFarshYaAt(site.surah, site.ayah, site.wordIndex, true), ref).toEqual({ line: site.line, vowel: site.shubah });
    expect(shubahFarshYaAt(site.surah, site.ayah, site.wordIndex, false)?.vowel, ref).toBe("sukun");
  }
  expect(failures).toEqual([]);
});
