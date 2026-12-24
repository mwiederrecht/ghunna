import { AIN, BEH, DAL, FEH, HEH, HAMZA_FAMILY, JEEM, KAF, LAM, MEEM, NOON, REH, SHEEN, TEH, WAW } from "../../chars.js";
import type { YaPolicy } from "../common/yaat.js";

/** Named possessive yāʾs whose actual vowel has already been established by
 * the reader. Lexical membership is determined from the sounded stem. */
export const qalunOrdinaryPossessiveYa: YaPolicy = (sound, reading) => {
  if (reading.lexicalChoices?.some((choice) => choice.rule === "ya-idafah" && choice.origin.word === sound.origin.word &&
      choice.origin.letter === sound.origin.letter)) return undefined;
  if (sound.kind === "omitted" || sound.kind === "consonant" && sound.stopTail) return undefined;
  const action = sound.kind === "vowel" && sound.length === "long" && sound.carrier === "ya" ? "sukun" :
    sound.kind === "consonant" && sound.sourceVowel === "fatha" ? "open" : undefined;
  if (!action) return undefined;
  const stem = reading.items.filter((item) => (item.kind === "consonant" || item.kind === "hamzah") &&
    item.origin.word === sound.origin.word && item.origin.letter < sound.origin.letter);
  const forms = [stem];
  for (let i = 0; i < 2 && i < stem.length; i++) {
    const prefix = stem[i];
    if (!prefix || prefix.kind !== "consonant" || !([WAW, FEH].includes(prefix.base) && prefix.sourceVowel === "fatha" ||
        [BEH, LAM].includes(prefix.base) && prefix.sourceVowel === "kasra")) break;
    forms.push(stem.slice(i + 1));
  }
  const matches = (bases: readonly number[], vowels: readonly ("fatha" | "damma" | "kasra" | null)[]) => forms.some((form) =>
    form.length === bases.length && bases.every((base, index) => {
      const item = form[index];
      return !!item && (base === -1 ? item.kind === "hamzah" && HAMZA_FAMILY.has(item.base ?? -1) : item.kind === "consonant" && item.base === base) &&
        item.sourceVowel === vowels[index];
    }));
  const known = matches([HEH, DAL], ["damma", "fatha"]) ||
    matches([NOON, AIN, MEEM, TEH], ["kasra", null, "fatha", "kasra"]) ||
    matches([-1, JEEM, REH], ["fatha", null, "kasra"]) ||
    matches([SHEEN, REH, KAF, -1], ["damma", "fatha", "fatha", "kasra"]) ||
    matches([MEEM, AIN], ["fatha", "kasra"]);
  if (!known) return undefined;
  const selected = action === "open" ? "fath" : "sukun";
  return { rule: "ya-idafah", action, selected, options: [selected],
    description: "the independently established possessive yāʾ is read as shown", poemLines: [390, 391] };
};
