import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALEF, DAGGER_ALIF, DAL, HAMZA, HAMZAT_WASL, HEH, LAM, MEEM, NOON, REH, SAD, SMALL_YEH, TEH, TEH_MARBUTA, WAW, YEH } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { inspectShubahVerse } from "../src/riwayat/shubah/coverage.js";
import { shubahRaaStem } from "../src/riwayat/shubah/inclination.js";
import { SHUBAH_OPENING_INCLINATIONS } from "../src/riwayat/shubah/openings.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
const maddSource = new Map<string, number>([
  ["2:98:7", DAGGER_ALIF], ["3:37:8", ALEF], ["3:37:12", ALEF], ["3:38:2", ALEF], ["6:85:0", ALEF],
  ["17:7:11", WAW], ["24:35:15", YEH], ["34:52:5", ALEF],
]);
const maddHafs = new Map<string, number>([["3:75:7", SMALL_YEH], ["3:75:15", SMALL_YEH], ["7:190:5", ALEF]]);
const imalaAnchors: Record<string, number> = {
  "imala-rama": MEEM, "imala-ama": MEEM, "imala-naa": HAMZA,
  "imala-har": HEH, "imala-ran": REH, "adra-inclination": REH,
};
const saktOrSin: Record<string, number> = {
  yabsut: SAD, bastatan: SAD, "al-musaytirun": SAD, iwajan: ALEF, marqadina: ALEF,
  "man-before-raq": NOON, "bal-before-ran": LAM,
};
const stopZero = new Set(["zununa", "rasula", "sabila", "qawarir-first"]);

// Predictions come from cited readings, lexical letters, and the following
// boundary. Printed signs are read only afterward as evidence. A same-base
// multiset cannot distinguish identical repeated letters; that residual is
// separately listed by the inventory test.
it.skipIf(paths.some((p) => !existsSync(p)))("compares source-predicted outcome signs with both printed texts", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const failures: string[] = [];
  let checked = 0, different = 0;
  for (let i = 0; i < s.length; i++) {
    const sv = s[i]!, hv = h[i]!, ref = `${sv.sura_no}:${sv.aya_no}`;
    const a = tokenizeKfgqpcUthmani(sv.aya_text), b = tokenizeKfgqpcUthmani(hv.aya_text);
    const inv = inspectShubahVerse(sv.sura_no, sv.aya_no, a, b);
    if (inv.alignment === "unresolved") { failures.push(`${ref}:unaligned`); continue; }
    for (const d of inv.differences) {
      if (d.category !== "unreviewed") continue;
      checked++;
      const index = d.shubahIndices[0]!, key = `${ref}:${index}`, ids = d.candidateEntries;
      const expectedS: string[] = [], expectedH: string[] = [];
      const add = (target: string[], base: number, cp: number) => target.push(`${base.toString(16)}:${cp.toString(16)}`);
      if (ids.includes("raa-inclination")) {
        const stem = shubahRaaStem(a.words[index]!);
        if (!stem) failures.push(`${key}:missing-ra-stem`);
        else {
          add(expectedS, REH, 0x065c);
          const next = a.words[index + 1], finalAlif = stem.alifIndex === a.words[index]!.letters.length - 1;
          if (!finalAlif || next?.letters[0]?.base !== HAMZAT_WASL) add(expectedS, a.words[index]!.letters[stem.hamzaIndex]!.base, 0x065c);
        }
      }
      for (const entry of SHUBAH_OPENING_INCLINATIONS) if (entry.surah === sv.sura_no && entry.ayah === sv.aya_no && entry.wordIndex === index) add(expectedS, entry.letter, 0x065c);
      for (const id of ids) if (Object.hasOwn(imalaAnchors, id)) add(expectedS, imalaAnchors[id]!, 0x065c);
      if (maddSource.has(key)) add(expectedS, maddSource.get(key)!, 0x0653);
      if (maddHafs.has(key)) add(expectedH, maddHafs.get(key)!, 0x0653);
      // Both readings lengthen before the following hamzah, but their
      // source-cited final long vowels have different written carriers.
      if (ids.includes("yuha-ilayhim") || ids.includes("yujaza")) {
        add(expectedS, DAGGER_ALIF, 0x0653); add(expectedH, YEH, 0x0653);
      }
      // A source-listed possessive yāʾ held sākin before a qaṭʿ hamzah has
      // a connected madd; the contrasting Ḥafṣ form opens that yāʾ.
      if (ids.some((id) => id.startsWith("yah-"))) {
        const ya = a.words[index]!.letters.at(-1), next = a.words[index + 1]?.letters[0];
        if (ya?.base === YEH && ya.vowel === null && next && [HAMZA, 0x0623, 0x0625].includes(next.base)) add(expectedS, YEH, 0x0653);
      }
      for (const id of ids) {
        if (Object.hasOwn(saktOrSin, id)) add(expectedH, saktOrSin[id]!, 0x06dc);
        if (stopZero.has(id)) add(expectedH, ALEF, 0x06e0);
      }
      if (ids.includes("mujraha")) add(expectedH, REH, 0x06ea);
      if (ids.includes("musakhkharat")) { add(expectedS, TEH, 0x06ed); add(expectedH, TEH, 0x06e2); }
      if (ids.includes("mawaddatan")) add(expectedS, TEH_MARBUTA, 0x06e2);
      if (ids.includes("ladunhi") || ids.includes("ladunni")) add(expectedS, DAL, 0x06ec);
      if (ids.includes("interrogative-aajamiyy")) add(expectedH, ALEF, 0x06ec);

      const actual = (verse: typeof a, indices: readonly number[]) => indices.flatMap((wordIndex) =>
        verse.words[wordIndex]!.letters.flatMap((letter) => letter.hints.map((cp) => `${letter.base.toString(16)}:${cp.toString(16)}`)));
      const actualS = actual(a, d.shubahIndices), actualH = actual(b, d.hafsIndices);
      const subtract = (left: string[], right: string[]) => {
        const remaining = [...left];
        for (const item of right) { const at = remaining.indexOf(item); if (at >= 0) remaining.splice(at, 1); }
        return remaining.sort();
      };
      const deltaS = subtract(actualS, actualH), deltaH = subtract(actualH, actualS);
      if (deltaS.length || deltaH.length) different++;
      if (JSON.stringify(deltaS) !== JSON.stringify(expectedS.sort()) || JSON.stringify(deltaH) !== JSON.stringify(expectedH.sort())) {
        failures.push(`${key}:${ids.join("+")}:source ${deltaS}/${expectedS}; hafs ${deltaH}/${expectedH}`);
      }
    }
  }
  console.log({ checked, different, failures });
  expect(failures).toEqual([]);
}, 120_000);
