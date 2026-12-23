import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { YEH } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { shubahPossessiveYa, type SHUBAH_POSSESSIVE_YA_CLASSES } from "../src/riwayat/shubah/yas.js";

const path = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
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
