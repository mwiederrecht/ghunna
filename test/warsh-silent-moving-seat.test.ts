import { expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

it("retains the hamzah and pronounced glide beside the extra yāʾ in bi-ayyid", () => {
  const text = "بِأَيَيْدٖ";
  const letters = tokenize(text, {profile:"kfgqpc"}).words[0]!.letters;
  const hamza = letters[1]!, extra = letters[2]!, glide = letters[3]!;
  expect(hamza.vowel).toBe("fatha");
  expect(glide.sukun).toBe(true);
  const silent = annotate(text,{riwayah:WARSH_AZRAQ}).find(a=>a.rule==="silent"&&a.derivation.includes("al-Nashr"))!;
  expect(silent.range).toEqual([extra.start,extra.end]);
  expect(silent.range[0]<=hamza.start&&hamza.start<silent.range[1]).toBe(false);
  expect(silent.range[0]<=glide.start&&glide.start<silent.range[1]).toBe(false);
  expect(annotate("بِأَييِّكُمُ",{riwayah:WARSH_AZRAQ}).some(a=>a.rule==="silent"&&a.derivation.includes("al-Nashr"))).toBe(true);
  expect(annotate("بِأَيْدِيهِمْ",{riwayah:WARSH_AZRAQ}).some(a=>a.rule==="silent"&&a.derivation.includes("al-Nashr"))).toBe(false);
});
