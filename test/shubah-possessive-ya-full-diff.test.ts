import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { YEH } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("checks the whole lexical word for each cited possessive-yāʾ contrast", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  const failures: string[] = [];
  const entries = SHUBAH_FARSH.filter((e) => e.word.startsWith("yah-") && e.word !== "yah-ibadi");
  const word = (text: string, index: number) => tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "")).words[index]!;
  for (const entry of entries) {
    const ref = `${entry.surah}:${entry.ayah}`;
    const a = word(sm.get(ref)!, entry.wordIndex), b = word(hm.get(ref)!, entry.wordIndex);
    const signature = (w: typeof a): Array<Array<number | string | boolean | null>> => w.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
    const x = signature(a), y = signature(b);
    const ax = a.letters.map((l) => l.base).lastIndexOf(YEH), by = b.letters.map((l) => l.base).lastIndexOf(YEH);
    if (ax < 0 || by < 0) { failures.push(`${ref}:${entry.word}:missing yāʾ`); continue; }
    // The source reading of this yāʾ is checked by the farsh-location tests.
    for (const field of [1, 4]) { x[ax]![field] = null; y[by]![field] = null; }
    if (JSON.stringify(x) !== JSON.stringify(y)) failures.push(`${ref}:${entry.word}`);
  }
  expect(entries.length).toBeGreaterThan(30);
  expect(failures).toEqual([]);
});
