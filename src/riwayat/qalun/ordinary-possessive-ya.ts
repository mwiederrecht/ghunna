import { AIN, BEH, DAL, FEH, HAMZA_FAMILY, HEH, JEEM, KAF, LAM, MEEM, NOON, QAF, REH, SEEN, SHEEN, TEH, WAW, YEH } from "../../chars.js";
import type { YaPolicy } from "../common/yaat.js";
import type { ReadingItem } from "../common/phonology.js";

/** Named possessive yāʾs whose actual vowel has already been established by
 * the reader. Lexical membership is determined from the sounded stem. */
export const qalunOrdinaryPossessiveYa: YaPolicy = (sound, reading) => {
  if (reading.lexicalChoices?.some((choice) => choice.rule === "ya-idafah" && choice.origin.word === sound.origin.word &&
      choice.origin.letter === sound.origin.letter)) return undefined;
  if (sound.kind === "omitted" || sound.stopTail || reading.items.some(i => "origin" in i && i.origin.word === sound.origin.word && i.origin.letter > sound.origin.letter)) return undefined;
  const action = sound.kind === "vowel" && sound.length === "long" && sound.carrier === "ya" ? "sukun" :
    sound.kind === "consonant" && !sound.geminated && sound.sourceVowel === "fatha" ? "open" : undefined;
  if (!action) return undefined;
  const stem = reading.items.filter((item): item is Extract<ReadingItem, { kind: "consonant" | "hamzah" }> => (item.kind === "consonant" || item.kind === "hamzah") &&
    item.origin.word === sound.origin.word && item.origin.letter < sound.origin.letter);
  const forms = [stem];
  for (let i = 0; i < 2 && i < stem.length; i++) {
    const prefix = stem[i];
    if (!prefix || prefix.kind !== "consonant" || !([WAW, FEH].includes(prefix.base) && prefix.sourceVowel === "fatha" ||
        [BEH, LAM].includes(prefix.base) && prefix.sourceVowel === "kasra")) break;
    forms.push(stem.slice(i + 1));
  }
  const matches = (bases: readonly number[], vowels: readonly ("fatha" | "damma" | "kasra" | null)[], doubled: readonly number[] = []) => forms.some((form) =>
    form.length === bases.length && bases.every((base, index) => {
      const item = form[index];
      return !!item && (base === -1 ? item.kind === "hamzah" && HAMZA_FAMILY.has(item.base ?? -1) : item.kind === "consonant" && item.base === base) &&
        item.sourceVowel === vowels[index] && (!doubled.includes(index) || item.kind === "consonant" && item.geminated);
    }));
  const known = matches([HEH, DAL], ["damma", "fatha"]) ||
    matches([NOON, AIN, MEEM, TEH], ["kasra", null, "fatha", "kasra"]) ||
    matches([-1, JEEM, REH], ["fatha", null, "kasra"]) ||
    matches([SHEEN, REH, KAF, -1], ["damma", "fatha", "fatha", "kasra"]) ||
    matches([MEEM, AIN], ["fatha", "kasra"]) ||
    matches([BEH, YEH, TEH], ["fatha", null, "kasra"]) ||
    matches([WAW, JEEM, HEH], ["fatha", null, "kasra"]) ||
    matches([AIN, BEH, DAL], ["kasra", "fatha", "kasra"]) ||
    matches([DAL, NOON], ["kasra", "kasra"]) ||
    matches([-1, MEEM, REH], ["fatha", null, "kasra"]) ||
    matches([QAF, WAW, MEEM], ["fatha", null, "kasra"]) ||
    matches([NOON, FEH, SEEN], ["fatha", null, "kasra"]) ||
    matches([REH, BEH], ["fatha", "kasra"], [1]) ||
    matches([BEH, YEH, NOON], ["fatha", null, "kasra"]) ||
    matches([LAM, SEEN, NOON], ["kasra", "fatha", "kasra"]);
  const key = stem.map(i => i.kind === "hamzah" ? "ء" : String.fromCodePoint(i.base)).join("");
  // 391–392, 402, 404–406 name the exceptions to opening before qaṭʿ.
  // Distinguish an object suffix -nī from the final radical of a verb.
  const lines = /^(?:[وف])?(?:ءرن|تفتن|تبعن|ترحمن)$/u.test(key) ? [391] :
    /^(?:[وف])?(?:ذرون|دعون|ذكرون|ءوزعن)$/u.test(key) ? [392] :
    key === "ءخوت" ? [402] :
    /^(?:[وف])?(?:يصدقن|ءنظرن|ءخرتن|ذريت|يدعونن)$/u.test(key) ? [404,405] :
    key === "بعهد" || key === "ءتون" ? [406] : undefined;
  if (!known && !lines) return undefined;
  const selected = action === "open" ? "fath" : "sukun";
  return { rule: "ya-idafah", action, selected, options: [selected],
    description: "the independently established possessive yāʾ is read as shown", poemLines: lines ?? [387, 388, 389] };
};

/** Al-Wāfī on Shāṭibiyyah 413–419: Qālūn keeps these nine yāʾs sākin. */
export const QALUN_MAI_SITES = [
  { surah: 7, ayah: 104, word: 15 }, { surah: 9, ayah: 84, word: 15 },
  { surah: 18, ayah: 66, word: 4 }, { surah: 18, ayah: 71, word: 6 }, { surah: 18, ayah: 74, word: 7 },
  { surah: 21, ayah: 24, word: 11 }, { surah: 26, ayah: 62, word: 3 }, { surah: 26, ayah: 118, word: 6 },
  { surah: 28, ayah: 34, word: 7 },
] as const;

/** Retain the named possessive-yāʾ choice as well as its sounded long ī. */
export const qalunMaiYaPolicy: YaPolicy = (sound, reading) => {
  if (sound.origin.letter !== 2 || !QALUN_MAI_SITES.some((site) => site.surah === reading.verseRef?.surah &&
      site.ayah === reading.verseRef.ayah && site.word === sound.origin.word)) return undefined;
  const stem = reading.items.filter((item) => item.kind === "consonant" && item.origin.word === sound.origin.word);
  if (stem[0]?.kind !== "consonant" || stem[0].base !== MEEM || stem[1]?.kind !== "consonant" || stem[1].base !== AIN) return undefined;
  return { rule: "ya-idafah", action: "sukun", selected: "sukun", options: ["sukun"],
    description: "Qālūn retains the possessive yāʾ sākin in this cited word", poemLines: [413, 419] };
};
