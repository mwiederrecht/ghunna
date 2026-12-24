import type { Transmitter } from "./great-idgham.js";

/** `ordinary` asserts that the caller ruled out the cited lexical exceptions.
 * Previous/following describe the resolved adjacent sounds, including waṣl:
 * a long-vowel letter counts as sākin for this chapter. */
export type HaKinayaCase = "ordinary" | "yuddihi" | "nuwallihi" | "nuslihi" | "nutihi"
  | "alqihi" | "yattaqhi" | "yatihi" | "yardahu" | "arjih" | "yarahu-zalzala";
export interface HaKinayaInput {
  transmitter: Transmitter;
  lexicalCase: HaKinayaCase;
  connected: boolean;
  previous: "moving" | "sakin" | "unknown";
  following: "moving" | "sakin" | "unknown";
  /** Underlying vowel after earlier context-changing treatments. */
  vowel: "i" | "u";
}
export interface HaKinayaReading { vowel: "i" | "u" | "sukun"; sila: 0 | 2; }
export type HaKinayaResult =
  | { kind: "undecided"; reason: string; lines: readonly number[] }
  | { kind: "reading"; readings: readonly HaKinayaReading[]; lines: readonly number[] };
const sakin: HaKinayaReading = { vowel: "sukun", sila: 0 };
const result = (readings: readonly HaKinayaReading[], lines: readonly number[]): HaKinayaResult => ({ kind: "reading", readings, lines });

/** Continuation and stop readings for hāʾ al-kināyah, al-Wāfī 158–167.
 * A word identity does not license inferring an absent following context. */
export function haKinaya(input: HaKinayaInput): HaKinayaResult {
  if (!input.connected) return result([sakin], [158, 159, 164, 165]);
  if (input.following === "unknown") return { kind: "undecided", reason: "following sound is not supplied", lines: [158, 159] };
  const c = input.lexicalCase;
  if (["yuddihi", "nuwallihi", "nuslihi", "nutihi", "alqihi", "yattaqhi"].includes(c)) return result([sakin], [160, 161, 162, 163]);
  if (c === "yatihi") return input.transmitter === "susi" ? result([sakin], [160, 161, 162, 163]) : result([{ vowel: "i", sila: input.following === "moving" ? 2 : 0 }], [160, 161, 162, 163]);
  if (c === "yardahu") return input.transmitter === "susi" ? result([sakin], [164, 165]) : result([sakin, { vowel: "u", sila: input.following === "moving" ? 2 : 0 }], [164, 165]);
  if (c === "arjih") return result([{ vowel: "u", sila: 0 }], [166, 167]);
  if (c === "yarahu-zalzala") return result([{ vowel: "u", sila: input.following === "moving" ? 2 : 0 }], [164, 165]);
  if (input.following === "sakin") return result([{ vowel: input.vowel, sila: 0 }], [158, 159]);
  if (input.previous === "unknown") return { kind: "undecided", reason: "preceding sound is not supplied", lines: [158, 159] };
  return result([{ vowel: input.vowel, sila: input.previous === "moving" ? 2 : 0 }], [158, 159]);
}
