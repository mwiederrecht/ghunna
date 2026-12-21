import type { Annotation } from "../../annotation.js";
import { HEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { tokenize, type TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

/** Nāfiʿ reads yarḍahu lakum with a short ḍammah and no ṣilah, despite the
 * moving sounds on both sides. This is the particular site in 39:8 in the
 * Madani count, identified by its words rather than an outcome sign. */
export function qasrHaKinayah(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const out: Annotation[] = [], chars = [...verse.text];
  const following = opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined;
  for (const word of verse.words) {
    const ha = word.letters.at(-1), final = word.index === verse.words.length - 1;
    const next = verse.words[word.index + 1] ?? (final ? following : undefined);
    if (!ha || ha.base !== HEH || ha.vowel !== "damma" || tanwinSkeleton(word) !== "يرضه" || !next || tanwinSkeleton(next) !== "لكم") continue;
    if (opts.stopAt === word.index || (final && opts.mode === "stop")) continue;
    const both = final && opts.mode === "both";
    const name = { arabic: "قصر هاء الكناية", transliteration: "qaṣr hāʾ al-kināyah", english: "unlinked pronominal hāʾ" };
    out.push({ rule: "qasr-ha-kinayah", name, range: [ha.start, ha.end],
      trigger: { letters: chars.slice(ha.start, ha.end).join(""), description: name.english },
      derivation: "Nāfiʿ reads the ḍammah of yarḍahu lakum without the linking wāw in continuation",
      citation: { text: "shatibiyyah", lines: [164, 165] }, waqfDependent: true, confidence: "certain",
      wajh: { selected: "qasr", options: ["qasr"] }, ...(both ? { appliesIn: "wasl" as const } : {}) });
  }
  return out;
}
