import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";
import { BASE_LETTERS } from "../src/chars.js";

const paths = ["vendor/riwayat/kfgqpc/doori/DooriData_v09.json", "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/[\u06e5\u06e6]/gu, "");

it.skipIf(paths.some(path => !existsSync(path)))("distinguishes the two adjacent source cases of amma yamalun", () => {
  const editions = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
  const last = (edition: number, ayah: number) => {
    const row = editions[edition]!.find(item => (item.sura_no ?? item.sora) === 2 && item.aya_no === ayah);
    expect(row).toBeDefined();
    return row!.aya_text.trim().split(/\s+/u).filter(word => /[\u0621-\u064a]/u.test(word)).map(key).at(-1);
  };
  expect(SELECTED_FARSH.find(entry => entry.id === "amma-yamaluna-qibla")?.lines).toEqual([488]);
  expect([last(0, 143), last(1, 143), last(2, 144)]).toEqual(["يعملون", "يعملون", "يعملون"]);
  expect(SELECTED_FARSH.find(entry => entry.id === "amma-yamaluna-baqara")?.lines).toEqual([489]);
  expect([last(0, 148), last(1, 148), last(2, 149)]).toEqual(["يعملون", "يعملون", "تعملون"]);
});

it.skipIf(paths.some(path => !existsSync(path)))("checks three additional source-named readings in all editions", () => {
  const editions = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
  const cases = [
    { id: "ma-nansakh-baqara", skeleton: "ننسخ", vowels: [["ن", "\u064e"], ["س", "\u064e"]] },
    { id: "huwa-muwalliha-baqara", skeleton: "موليها", vowels: [["ل", "\u0650"]] },
    { id: "usara-baqara", skeleton: "اسري", vowels: [["ا", "\u064f"], ["س", "\u064e"]] },
  ] as const;
  for (const item of cases) {
    const source = SELECTED_FARSH.find(entry => entry.id === item.id)!;
    expect(source).toBeDefined();
    const refs = [source.reference.duri, source.reference.susi, source.reference.hafs];
    for (let edition = 0; edition < 3; edition++) {
      const [surah, ayah] = refs[edition]!;
      const row = editions[edition]!.find(r => (r.sura_no ?? r.sora) === surah && r.aya_no === ayah);
      expect(row).toBeDefined();
      const words = row!.aya_text.trim().split(/\s+/u);
      const word = words.find(w => key(w).replace(/ى/gu, "ي").replace(/ٱ/gu, "ا") === item.skeleton);
      expect(word, `${item.id}/${edition}`).toBeDefined();
      const letters: { base: string; marks: string }[] = [];
      for (const char of word!.normalize("NFD")) {
        if (BASE_LETTERS.has(char.codePointAt(0)!)) letters.push({ base: char, marks: "" });
        else if (letters.length) letters[letters.length - 1]!.marks += char;
      }
      for (const [base, vowel] of item.vowels) expect(letters.find(letter => letter.base === base)?.marks, `${item.id}/${edition}/${base}`).toContain(vowel);
    }
  }
});
