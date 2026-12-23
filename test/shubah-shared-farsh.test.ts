import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { HAMZA_FAMILY } from "../src/chars.js";

const path = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
// Check the source-described feature at each shared word independently of
// the separate literal equality and location checks.
const checks: Record<string, Array<[string, "vowel" | "tanwin" | "sukun" | "shadda" | "present", unknown]>> = {
  tusawwa: [["ت", "vowel", "damma"]], "as-salam": [["ٰ", "present", true]],
  ghayru: [["ر", "vowel", "damma"]], yusliha: [["ي", "vowel", "damma"], ["ص", "sukun", true], ["ل", "vowel", "kasra"]],
  "nazzala-shared": [["ن", "vowel", "fatha"], ["ز", "vowel", "fatha"]],
  "anzala-shared": [["أ", "vowel", "fatha"], ["ز", "vowel", "fatha"]],
  "wa-yaqulu": [["و", "present", true], ["ل", "vowel", "damma"]],
  kaffarah: [["ة", "tanwin", "damm"]], "taamu-kaffarah": [["م", "vowel", "damma"]],
  darajatin: [["ت", "tanwin", "kasr"]], iqtidih: [["ه", "sukun", true]],
  qubulan: [["ق", "vowel", "damma"], ["ب", "vowel", "damma"]],
  kalimatu: [["ٰ", "present", false]], qiyaman: [["ق", "vowel", "kasra"], ["ي", "vowel", "fatha"], ["ي", "shadda", false]],
  tukhrajun: [["ت", "vowel", "damma"], ["ر", "vowel", "fatha"]], laanatu: [["ة", "vowel", "damma"]],
  dakkaa: [["ء", "vowel", "fatha"]], birisalati: [["ٰ", "present", true]], yudahiun: [["ه", "vowel", "kasra"], ["ء", "vowel", "damma"]],
  tasalni: [["ل", "sukun", true], ["ن", "shadda", false]], kudhibu: [["ذ", "shadda", false]],
  yusqa: [["ي", "present", true]], yuthbitu: [["ث", "sukun", true], ["ب", "shadda", false]],
  "al-kuffar": [["ٰ", "present", true]], "yahdi-shared": [["ي", "vowel", "fatha"], ["د", "vowel", "kasra"]],
  zan: [["ع", "sukun", true]], thamar: [["ث", "vowel", "fatha"], ["م", "vowel", "fatha"]], uqban: [["ق", "sukun", true]],
  yajuj: [["أ", "sukun", true]], majuj: [["أ", "sukun", true]], tuwa: [["و", "tanwin", "fath"]],
  mahdan: [["ه", "sukun", true], ["ٰ", "present", false]], hadhirun: [["ٰ", "present", true]],
  bishihabin: [["ب", "tanwin", "kasr"]],
};
it.skipIf(!existsSync(path))("checks features in the additional source-cited shared farsh readings", () => {
  const rows: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const verses = new Map(rows.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const failures: string[] = [];
  const selected = SHUBAH_FARSH.filter((e) => checks[e.word]);
  expect(selected.length).toBe(47);
  for (const entry of selected) {
    const ref = `${entry.surah}:${entry.ayah}:${entry.word}`;
    const text = verses.get(`${entry.surah}:${entry.ayah}`)!.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
    const word = tokenizeKfgqpcUthmani(text).words[entry.wordIndex]!;
    for (const [base, key, expected] of checks[entry.word]!) {
      const letter = word.letters.find((l) => l.base === base.codePointAt(0));
      const value = key === "present" ? !!letter : letter?.[key];
      if (value !== expected) failures.push(`${ref}:${base}:${key}=${String(value)} expected ${String(expected)}`);
    }
    if (entry.word === "yudahiun" && !word.letters.some((l) => HAMZA_FAMILY.has(l.base))) failures.push(`${ref}:missing hamzah`);
  }
  expect(failures).toEqual([]);
});
