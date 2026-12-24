import type { Annotation } from "../../annotation.js";
import type { Reading, Sound, SoundOrigin } from "./phonology.js";
import { localEnd, nextConsonant } from "./reading-rules.js";

type Consonant = Extract<Sound, { kind: "consonant" }>;
/** A recitation names the lexical families whose clear pronunciation is
 * contrasted with another transmitted merger. */
export type ClearConsonantPolicy = (reading: Reading, first: Consonant, second: Consonant) =>
  { readonly poemLines: readonly number[]; readonly description: string } | undefined;

export function clearConsonantRules(reading: Reading, policy: ClearConsonantPolicy): Annotation[] {
  const out: Annotation[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind !== "consonant" || !item.sakin || item.geminated || item.opening || item.article) return;
    const next = nextConsonant(reading, index);
    if (!next || next.crossedSakt || next.crossedWasl || next.sound.kind !== "consonant" ||
        !next.external && next.sound.origin.word === item.origin.word) return;
    const treatment = policy(reading, item, next.sound);
    if (!treatment) return;
    const name = { arabic: "الإظهار", transliteration: "iẓhār", english: "clear consonant" };
    const origin: SoundOrigin = item.origin;
    out.push({ rule: "izhar-riwayah", name, range: [origin.range[0], localEnd(origin, next)],
      trigger: { letters: [...reading.text].slice(...origin.range).join(""), description: name.english },
      derivation: treatment.description, citation: { text: "shatibiyyah", lines: [...treatment.poemLines] },
      waqfDependent: true, confidence: "certain" });
  });
  return out;
}
