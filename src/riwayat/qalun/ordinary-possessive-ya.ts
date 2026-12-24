import { AIN, BEH, DAL, FEH, HEH, HAMZA_FAMILY, JEEM, KAF, LAM, MEEM, NOON, QAF, REH, SEEN, SHEEN, TEH, WAW, YEH } from "../../chars.js";
import type { YaPolicy } from "../common/yaat.js";
import type { ReadingItem } from "../common/phonology.js";

/** Named possessive yāʾs whose actual vowel has already been established by
 * the reader. Lexical membership is determined from the sounded stem. */
export const qalunOrdinaryPossessiveYa: YaPolicy = (sound, reading) => {
  if (reading.lexicalChoices?.some((choice) => choice.rule === "ya-idafah" && choice.origin.word === sound.origin.word &&
      choice.origin.letter === sound.origin.letter)) return undefined;
  if (sound.kind === "omitted" || sound.kind === "consonant" && sound.stopTail) return undefined;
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
  if (!known) return undefined;
  const selected = action === "open" ? "fath" : "sukun";
  return { rule: "ya-idafah", action, selected, options: [selected],
    description: "the independently established possessive yāʾ is read as shown", poemLines: [390, 391] };
};
