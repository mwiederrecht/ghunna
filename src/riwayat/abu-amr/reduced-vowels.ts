import type { Transmitter } from "./great-idgham.js";

/** The caller supplies a source-verified word identity, not a printed sign.
 * `arina-arini` covers only arina manasikana, arina Allah, arini kayfa,
 * arini anzur, and arina alladhayn (al-Wāfī 485–486). */
export type ReducedVowelCase = "barikum" | "yamurukum" | "yamuruhum" | "tamuruhum" | "yansurukumu" | "yushirukum" | "arina-arini";
export interface ReducedVowelReading {
  consonant: "hamza" | "ra";
  underlyingVowel: "i" | "u";
  performance: "sukun" | "ikhtilas";
  /** Al-Wāfī describes ikhtilās here as about two thirds of the vowel. */
  retainedVowel: "none" | "about-two-thirds";
  /** Sūsī's artificially stilled hamza in bāriʾikum is not replaced. */
  hamza: "retain" | "not-applicable";
}
export interface ReducedVowelResult { readings: readonly ReducedVowelReading[]; lines: readonly number[]; }

/** Applies to the cited lexical forms in both continuation and stop, because
 * the reduced consonant is internal to the word. */
export function reducedVowel(input: { transmitter: Transmitter; lexicalCase: ReducedVowelCase }): ReducedVowelResult {
  const arina = input.lexicalCase === "arina-arini";
  const hamza = input.lexicalCase === "barikum";
  const base = { consonant: hamza ? "hamza" as const : "ra" as const, underlyingVowel: hamza || arina ? "i" as const : "u" as const, hamza: hamza ? "retain" as const : "not-applicable" as const };
  const sakin: ReducedVowelReading = { ...base, performance: "sukun", retainedVowel: "none" };
  const ikhtilas: ReducedVowelReading = { ...base, performance: "ikhtilas", retainedVowel: "about-two-thirds" };
  if (arina) return { readings: [input.transmitter === "susi" ? sakin : ikhtilas], lines: [485, 486] };
  return { readings: input.transmitter === "susi" ? [sakin] : [sakin, ikhtilas], lines: hamza ? [221, 454, 455] : [454, 455] };
}

/** The named Yunus form has a reduced fatḥa on hāʾ for both transmitters;
 * its dāl remains shaddened. Al-Wāfī on 748 distinguishes this from both
 * a completely silent hāʾ and Ḥafṣ's full kasra. */
export function yahiddiReading(): {
  duri: "ha-fatha-ikhtilas"; susi: "ha-fatha-ikhtilas";
  hafs: "ha-kasra"; dal: "shaddah"; lines: readonly number[];
} {
  return { duri: "ha-fatha-ikhtilas", susi: "ha-fatha-ikhtilas", hafs: "ha-kasra", dal: "shaddah", lines: [748] };
}

/** The Yā Sīn form reduces the fatḥa of khāʾ while retaining ṣād-shaddah,
 * al-Wāfī on 988. This is distinct from Ḥafṣ's full kasra. */
export function yakhassimunReading(): {
  duri: "kha-fatha-ikhtilas"; susi: "kha-fatha-ikhtilas";
  hafs: "kha-kasra"; sad: "shaddah"; lines: readonly number[];
} {
  return { duri: "kha-fatha-ikhtilas", susi: "kha-fatha-ikhtilas", hafs: "kha-kasra", sad: "shaddah", lines: [988] };
}
