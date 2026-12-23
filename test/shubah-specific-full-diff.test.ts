import { specificNames } from "./shubah-proof-cases.js";
import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, HAMZA, HAH, HEH, LAM, MEEM, NOON, REH, SMALL_YEH, WAW, WAW_HAMZA, YEH } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];

it.skipIf(paths.some((p) => !existsSync(p)))("accounts for all parsed features in several recurring source-cited contrasts", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  const entries = SHUBAH_FARSH.filter((e) => specificNames.has(e.word));
  const failures: string[] = [];
  const word = (text: string, index: number) => tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "")).words[index]!;
  for (const entry of entries) {
    const ref = `${entry.surah}:${entry.ayah}`;
    const a = word(sm.get(ref)!, entry.wordIndex), b = word(hm.get(ref)!, entry.wordIndex);
    const signature = (w: typeof a): Array<Array<number | string | boolean | null>> => w.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
    const x = signature(a), y = signature(b);
    const index = (w: typeof a, base: number) => w.letters.map((l) => l.base).lastIndexOf(base);
    const clear = (p: number, q: number, fields: number[]) => {
      if (p < 0 || q < 0) { failures.push(`${ref}:${entry.word}:missing targeted letter`); return; }
      for (const field of fields) { x[p]![field] = null; y[q]![field] = null; }
    };
    if (entry.word === "imala-rama" || entry.word === "imala-ama") clear(index(a, MEEM), index(b, MEEM), [1]);
    else if (entry.word === "imala-naa") clear(index(a, HAMZA), index(b, HAMZA), [1]);
    else if (entry.word === "imala-har") clear(index(a, HEH), index(b, HEH), [1]);
    else if (entry.word === "imala-ran") {
      // The additional rāʾ shadda follows the separate bal-without-sakt rule.
      clear(index(a, REH), index(b, REH), [1, 3]);
    } else if (entry.word === "yah-ibadi") {
      const p = index(a, YEH);
      if (p < 0 || a.letters[p]?.vowel !== "fatha") failures.push(`${ref}:${entry.word}:missing open yāʾ`); else x.splice(p, 1);
    } else if (entry.word === "atani-naml") {
      const q = index(b, SMALL_YEH);
      if (q < 0 || b.letters[q]?.vowel !== "fatha") failures.push(`${ref}:${entry.word}:missing open yāʾ`); else y.splice(q, 1);
    } else if (entry.word === "mubayyinah" || entry.word === "bunayya") clear(index(a, YEH), index(b, YEH), [1]);
    else if (entry.word === "wa-inna-jinn") clear(index(a, ALEF_HAMZA_BELOW), index(b, ALEF_HAMZA_ABOVE), [0, 1]);
    else if (entry.word === "zakariyya") {
      const p = index(a, HAMZA);
      if (p < 0) failures.push(`${ref}:${entry.word}:missing source hamzah`); else x.splice(p, 1);
    } else if (entry.word === "lulu-first-hamzah") {
      const p = a.letters.findIndex((l, i) => l.base === LAM && a.letters[i + 1]?.base === WAW);
      const q = b.letters.findIndex((l, i) => l.base === LAM && b.letters[i + 1]?.base === WAW_HAMZA);
      if (p < 0 || q < 0) failures.push(`${ref}:${entry.word}:missing first lām`); else clear(p + 1, q + 1, [0, 4]);
    } else if (entry.word === "yuha-ilayhim") {
      // The previous tanwīn causes the Ḥafṣ initial nūn's printed shadda.
      clear(index(a, YEH), index(b, NOON), [0, 3]);
      clear(index(a, HAH), index(b, HAH), [1]);
      const p = x.length - 2, q = y.length - 1;
      clear(p, q, [0]); x.splice(p + 1, 1);
    }
    if (JSON.stringify(x) !== JSON.stringify(y)) failures.push(`${ref}:${entry.word}`);
  }
  expect(entries.length).toBeGreaterThan(35);
  expect(failures).toEqual([]);
});
