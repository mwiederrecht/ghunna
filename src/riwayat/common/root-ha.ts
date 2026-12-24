import { FEH, HEH, KAF, NOON, QAF, TEH, WAW, YEH } from "../../chars.js";
import type { Reading, ReadingItem, SoundOrigin } from "./phonology.js";

/** Independently identified root hāʾs, not masculine pronominal suffixes. */
export function isKnownRootHa(origin: SoundOrigin, reading: Reading): boolean {
  const sounds = reading.items.filter((item): item is Extract<ReadingItem, { kind: "consonant" | "hamzah" }> =>
    (item.kind === "consonant" || item.kind === "hamzah") && item.origin.word === origin.word);
  // Root hāʾ in wajh, ilāh and the verbs kariha and tashābaha.
  // The separate suffixed forms wajhahu, ilāhuhu etc. end in two hāʾs.
  const key = sounds.map(s => s.kind === "hamzah" ? "ء" : String.fromCodePoint(s.base)).join("");
  if (/^[وف]?[بلك]?(?:ل?وجه|ل?ءله|كره|تشبه|سفه)$/u.test(key)) return true;
  const index = sounds.findIndex((item) => item.kind === "consonant" && item.base === HEH && item.origin.letter === origin.letter);
  if (index < 0 || index !== sounds.length - 1) return false;
  const stem = sounds.slice(0, index), forms = [stem];
  if (stem[0]?.kind === "consonant" && [WAW, FEH].includes(stem[0].base) && stem[0].sourceVowel === "fatha") forms.push(stem.slice(1));
  const matches = (bases: readonly number[], vowels: readonly ("fatha" | "kasra" | null)[], ending: "kasra" | "damma") =>
    sounds[index]?.kind === "consonant" && sounds[index].sourceVowel === ending && forms.some((form) => form.length === bases.length &&
      bases.every((base, i) => form[i]?.kind === "consonant" && form[i]?.base === base && form[i]?.sourceVowel === vowels[i]));
  return matches([TEH, NOON, TEH], ["fatha", null, "fatha"], "kasra") ||
    matches([YEH, NOON, TEH], ["fatha", null, "fatha"], "kasra") ||
    matches([NOON, FEH, QAF], ["fatha", null, "fatha"], "damma") ||
    matches([FEH, WAW, KAF], ["fatha", "fatha", "kasra"], "damma");
}
