/** Al-Wāfī on al-Shāṭibiyyah 495–497. The caller establishes that a
 * word-final sākin meets the sākin after a dropped hamzat al-waṣl, and that
 * no other grammatical rule (such as plural mīm) owns that final sound. */
export interface JoinedSukunsInput {
  firstWord: "qul" | "aw" | "ordinary-eligible" | "unknown";
  /** The vowel with which the following waṣl is begun in isolation. */
  followingWaslStart: "a" | "i" | "u" | "unknown";
  connected: boolean;
}

export type JoinedSukunsResult =
  | { kind: "not-applicable"; reason: string; lines: readonly number[] }
  | { kind: "unresolved"; reason: string; lines: readonly number[] }
  | { kind: "reading"; finalVowel: "i" | "u"; lines: readonly number[] };

/** Both al-Dūrī and al-Sūsī: kasra is the general reading; qul and aw take
 * ḍamma only before a waṣl that begins with ḍamma. This pure rule does not
 * infer the start vowel, the lexical exception, or the word boundary. */
export function joinedSukuns(input: JoinedSukunsInput): JoinedSukunsResult {
  const lines = [495, 496, 497] as const;
  if (!input.connected) return { kind: "not-applicable", reason: "the stop prevents the junction", lines };
  if (input.firstWord === "unknown") return { kind: "unresolved", reason: "the first word has not been classified", lines };
  if (input.firstWord === "ordinary-eligible") return { kind: "reading", finalVowel: "i", lines };
  if (input.followingWaslStart === "unknown") return { kind: "unresolved", reason: "the following waṣl start vowel is unknown", lines };
  return { kind: "reading", finalVowel: input.followingWaslStart === "u" ? "u" : "i", lines };
}
