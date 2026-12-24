import type { Word } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

/** Vocalized Warsh word pairs that differ from the Tanzil Ḥafṣ reading.
 * The pairs are constrained by the following word and documented in al-Wāfī. */
export function warshTanwinVariant(word: Word, next: Word, vowel: "fath" | "damm" | "kasr"): number[] | undefined {
  const left = tanwinSkeleton(word), right = tanwinSkeleton(next);
  if (left === "نشرا" && vowel === "fath" && right === "بين") return [688];
  // Nāfiʿ reads the feminine plural in the accusative, while Ḥafṣ
  // reads it in the nominative (al-Wāfī on 687–688).
  if (left === "مسخرت" && vowel === "kasr" && right === "بامره") return [687, 688];
  if (left === "طارا" && vowel === "fath" && right.startsWith("باذن")) return [558];
  if (left === "مودة" && vowel === "fath" && right === "بينكم") return [953];
  if (left === "بيس" && vowel === "kasr" && right === "بما") return [704];
  if (left === "مصيبة" && vowel === "kasr" && right === "بما") return [1019];
  if (left === "موذن" && vowel === "damm" && right === "بينهم") return [215];
  if (left === "طاافة" && vowel === "damm" && right === "بانهم") return [730, 731];
  return undefined;
}
