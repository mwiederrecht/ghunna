import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_OPENING_INCLINATIONS, shubahOpeningInclination } from "../src/riwayat/shubah/openings.js";

it("selects only the source-cited opening letter and verse", () => {
  expect(SHUBAH_OPENING_INCLINATIONS).toHaveLength(21);
  expect(shubahOpeningInclination(20, 1, 0, 1)).toEqual({ line: 740, readings: ["inclined"], hafs: "open" });
  expect(shubahOpeningInclination(20, 2, 0, 1)).toBeUndefined();
  expect(shubahOpeningInclination(20, 1, 0, 2)).toBeUndefined();
});
const shubahPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
const hafsPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
it.skipIf(!existsSync(shubahPath) || !existsSync(hafsPath))("checks every listed opening against both texts", () => {
  const shubah: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(shubahPath, "utf8"));
  const hafs: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hafsPath, "utf8"));
  const a = new Map(shubah.map((row) => [`${row.sura_no}:${row.aya_no}`, row.aya_text]));
  const b = new Map(hafs.map((row) => [`${row.sora}:${row.aya_no}`, row.aya_text]));
  for (const entry of SHUBAH_OPENING_INCLINATIONS) {
    const ref = `${entry.surah}:${entry.ayah}`;
    const parse = (text: string) => tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, ""));
    const first = parse(a.get(ref)!).words[entry.wordIndex]!.letters[entry.letterIndex]!;
    const second = parse(b.get(ref)!).words[entry.wordIndex]!.letters[entry.letterIndex]!;
    expect(first.base, ref).toBe(entry.letter);
    expect(second.base, ref).toBe(entry.letter);
    // Outcome signs are external evidence in the test, never rule inputs.
    expect(first.hints, ref).toContain(0x065c);
    expect(second.hints, ref).not.toContain(0x065c);
  }
});
