import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HAMZA_FAMILY, HAMZAT_WASL, SMALL_YEH, YEH } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_ADDITIONAL_YA_SITES, SHUBAH_POSSESSIVE_YA_OTHER_SITES, SHUBAH_POSSESSIVE_YA_SITES, shubahAdditionalYaAt, shubahPossessiveOtherAt, shubahPossessiveYa, type SHUBAH_POSSESSIVE_YA_CLASSES } from "../src/riwayat/shubah/yas.js";

const path = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
// Consonantal anchors are transcriptions of the source lemmas, not printed
// outcome signs. They prevent an adjacent word with the same yāʾ ending
// from satisfying a location check by accident.
const anchors: Record<string, string> = {
  yasri: "يسر", dai: "دع", jawari: "جور", munadi: "مند", yahdini: "هدي", yutini: "ءتي", tuallimani: "تعلمن",
  akhkhartani: "ءخرتن", tattabiani: "تتبعن", nabghi: "نبغ", yati: "يءت", duai: "دعء", ittabiuni: "تبعون",
  tarani: "ترن", tumiddunani: "تمدونن", wadi: "ود", akramani: "ءكرمن", ahanani: "ءهنن", atani: "ءت",
  jawabi: "جوب", badi: "بد", muhtadi: "مهتد", ittabaani: "تبعن", kiduni: "كيدون", tutuni: "تءتون", tasalni: "تسءلن",
  tukhzuni: "تخزون", ashraktumuni: "ءشركتمون", hadani: "هد", ittaquni: "تقون", ikhshawni: "خشون", khafuni: "خفون", yattaqi: "يتق",
  mutaali: "متعل", talaqi: "تلق", tanadi: "تند", daani: "دعن", nadhiri: "نذير", tardini: "تردين", tarjumuni: "ترجمون",
  itaziluni: "عتزلون", nudhuri: "نذر", waidi: "وعيد", yunqidhuni: "ينقذون", yukadhdhibuni: "يكذبون", nakiri: "نكير", ibadi: "عبد",
};
it.skipIf(!existsSync(path) || !existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"))("checks the poem's 62 additional-yāʾ locations against both texts", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  expect(SHUBAH_ADDITIONAL_YA_SITES).toHaveLength(62);
  expect(new Set(SHUBAH_ADDITIONAL_YA_SITES.map((e) => `${e.surah}:${e.ayah}:${e.wordIndex}`)).size).toBe(62);
  const failures: string[] = [];
  for (const c of SHUBAH_ADDITIONAL_YA_SITES) {
    const ref = `${c.surah}:${c.ayah}:${c.wordIndex}`;
    const word = (text: string) => tokenizeKfgqpcUthmani(text).words[c.wordIndex];
    const sw = word(sm.get(`${c.surah}:${c.ayah}`)!), hw = word(hm.get(`${c.surah}:${c.ayah}`)!);
    const sEnding = sw?.letters.at(-1)?.base, hEnding = hw?.letters.at(-1)?.base;
    const skeleton = (letters: NonNullable<typeof sw>["letters"]) => letters.map((l) =>
      l.base === ALEF || l.base === HAMZAT_WASL || l.base === DAGGER_ALIF ? "" :
        HAMZA_FAMILY.has(l.base) ? "ء" : l.base === ALEF_MAKSURA ? "ي" : String.fromCodePoint(l.base)).join("");
    if (!sw || !hw || !skeleton(sw.letters).includes(anchors[c.lexeme] ?? "\u0000") ||
        !skeleton(hw.letters).includes(anchors[c.lexeme] ?? "\u0000")) failures.push(`${ref}:${c.lexeme}:anchor`);
    if ([YEH, SMALL_YEH].includes(sEnding ?? -1) !== (c.shubah === "retain")) failures.push(`${ref}:Shuʿbah`);
    if ([YEH, SMALL_YEH].includes(hEnding ?? -1) !== (c.hafs !== "omit")) failures.push(`${ref}:Ḥafṣ`);
    expect(shubahAdditionalYaAt(c.surah, c.ayah, c.wordIndex), ref).toEqual(c);
  }
  expect(shubahAdditionalYaAt(7, 178, 4)).toBeUndefined();
  expect(shubahAdditionalYaAt(28, 22, 8)).toMatchObject({ line: 441, shubah: "retain", hafs: "retain" });
  expect(failures).toEqual([]);
});
it.skipIf(!existsSync(path) || !existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"))("checks the 30 possessive-yāʾ sites before non-hamzah letters", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  expect(SHUBAH_POSSESSIVE_YA_OTHER_SITES).toHaveLength(30);
  const failures: string[] = [];
  for (const site of SHUBAH_POSSESSIVE_YA_OTHER_SITES) {
    const ref = `${site.surah}:${site.ayah}:${site.wordIndex}`;
    for (const [map, index, expected] of [[sm, site.wordIndex, site.shubah], [hm, site.hafsWordIndex, site.hafs]] as const) {
      const word = tokenizeKfgqpcUthmani(map.get(`${site.surah}:${site.ayah}`)!).words[index];
      const final = word?.letters.at(-1);
      if (expected === "omit") {
        if ([YEH, SMALL_YEH].includes(final?.base ?? -1)) failures.push(`${ref}:unexpected-yāʾ`);
      } else if (![YEH, SMALL_YEH].includes(final?.base ?? -1) || final?.vowel !== (expected === "fatha" ? "fatha" : null)) {
        failures.push(`${ref}:${expected}`);
      }
    }
    expect(shubahPossessiveOtherAt(site.surah, site.ayah, site.wordIndex, true), ref).toEqual({ line: site.line, vowel: site.shubah });
    expect(shubahPossessiveOtherAt(site.surah, site.ayah, site.wordIndex, false)?.vowel, ref).toBe("sukun");
  }
  expect(failures).toEqual([]);
});
const cases: Array<{ surah: number; ayah: number; index: number; sourceClass: keyof typeof SHUBAH_POSSESSIVE_YA_CLASSES; badi?: boolean }> = [
  { surah: 6, ayah: 15, index: 1, sourceClass: "disputedBeforeQatFatha" },
  { surah: 5, ayah: 28, index: 8, sourceClass: "disputedBeforeQatKasra" },
  { surah: 3, ayah: 36, index: 17, sourceClass: "disputedBeforeQatDamma" },
  { surah: 2, ayah: 124, index: 17, sourceClass: "disputedBeforeWaslArticle" },
  { surah: 20, ayah: 30, index: 1, sourceClass: "disputedBeforeBareWasl" },
  { surah: 61, ayah: 6, index: 21, sourceClass: "disputedBeforeBareWasl", badi: true },
];
it.skipIf(!existsSync(path))("checks each source class against representative printed words", () => {
  const rows: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const verses = new Map(rows.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  for (const c of cases) {
    const ref = `${c.surah}:${c.ayah}`;
    const text = verses.get(ref)!.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
    const letters = tokenizeKfgqpcUthmani(text).words[c.index]!.letters;
    const ya = letters.filter((l) => l.base === YEH).at(-1)!;
    const reading = shubahPossessiveYa({ sourceClass: c.sourceClass, continues: true, isBadiBeforeIsmuhu: c.badi === true });
    expect(ya.vowel, ref).toBe(reading.vowel === "fatha" ? "fatha" : null);
  }
});

it.skipIf(!existsSync(path))("finds the retained yāʾ at 28:22", () => {
  const rows: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const row = rows.find((v) => v.sura_no === 28 && v.aya_no === 22)!;
  const word = tokenizeKfgqpcUthmani(row.aya_text).words[8]!;
  expect(word.letters.at(-1)?.base).toBe(YEH);
});

it.skipIf(!existsSync(path) || !existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"))("checks all fourteen article and seven bare-waṣl sites against both texts", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  expect(SHUBAH_POSSESSIVE_YA_SITES).toHaveLength(21);
  for (const c of SHUBAH_POSSESSIVE_YA_SITES) {
    const ref = `${c.surah}:${c.ayah}`;
    for (const [map, expected] of [[sm, c.shubah], [hm, c.hafs]] as const) {
      const ya = tokenizeKfgqpcUthmani(map.get(ref)!).words[c.wordIndex]!.letters.filter((l) => l.base === YEH).at(-1)!;
      expect(ya.vowel, ref).toBe(expected === "fatha" ? "fatha" : null);
    }
    const reading = shubahPossessiveYa({ sourceClass: c.sourceClass, continues: true,
      isBadiBeforeIsmuhu: c.surah === 61 && c.ayah === 6 });
    expect(reading.vowel, ref).toBe(c.shubah);
  }
});
