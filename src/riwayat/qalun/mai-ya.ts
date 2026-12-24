import { AIN, MEEM, YEH } from "../../chars.js";
import type { YaPolicy } from "../common/yaat.js";

/** Al-Wāfī on Shāṭibiyyah 413–419: Qālūn keeps these nine yāʾs sākin. */
export const QALUN_MAI_SITES = [
  { surah: 7, ayah: 104, word: 15 }, { surah: 9, ayah: 84, word: 15 },
  { surah: 18, ayah: 66, word: 4 }, { surah: 18, ayah: 71, word: 6 }, { surah: 18, ayah: 74, word: 7 },
  { surah: 21, ayah: 24, word: 11 }, { surah: 26, ayah: 62, word: 3 }, { surah: 26, ayah: 118, word: 6 },
  { surah: 28, ayah: 34, word: 7 },
] as const;

export const QALUN_MAI_FARSH = QALUN_MAI_SITES.map((site) => ({
  ...site, parameter: "fixed" as const, readings: [{ name: "maʿī", option: "fixed" }] as const,
  poemLines: [413, 419] as const, bases: [MEEM, AIN, YEH] as const, vowels: ["fatha", "kasra", null] as const, doubled: [] as const,
}));

/** Retain the named possessive-yāʾ choice as well as its sounded long ī. */
export const qalunMaiYaPolicy: YaPolicy = (sound, reading) => {
  if (sound.origin.letter !== 2 || !QALUN_MAI_SITES.some((site) => site.surah === reading.verseRef?.surah &&
      site.ayah === reading.verseRef.ayah && site.word === sound.origin.word)) return undefined;
  const stem = reading.items.filter((item) => item.kind === "consonant" && item.origin.word === sound.origin.word);
  if (stem[0]?.kind !== "consonant" || stem[0].base !== MEEM || stem[1]?.kind !== "consonant" || stem[1].base !== AIN) return undefined;
  return { rule: "ya-idafah", action: "sukun", selected: "sukun", options: ["sukun"],
    description: "Qālūn retains the possessive yāʾ sākin in this cited word", poemLines: [413, 419] };
};
