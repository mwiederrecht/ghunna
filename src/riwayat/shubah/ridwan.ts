import { ALEF, DAD, DAGGER_ALIF, NOON, REH, WAW } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** Al-Shāṭibiyyah 548; al-Wāfī explains the general form and 5:16 exception.
 * Recognition uses written letters only, never outcome hints or vowel marks. */
export function shubahRidwan(word: Word, surah: number, ayah: number):
  { readonly line: 548; readonly raIndex: number; readonly readings: readonly ["damma" | "kasra"]; readonly hafs: "kasra" } | undefined {
  const letters = word.letters;
  for (let i = 0; i + 4 < letters.length; i++) {
    if (letters[i]?.base !== REH || letters[i + 1]?.base !== DAD || letters[i + 2]?.base !== WAW ||
        ![ALEF, DAGGER_ALIF].includes(letters[i + 3]!.base) || letters[i + 4]?.base !== NOON) continue;
    return { line: 548, raIndex: i, readings: [surah === 5 && ayah === 16 ? "kasra" : "damma"], hafs: "kasra" };
  }
  return undefined;
}
