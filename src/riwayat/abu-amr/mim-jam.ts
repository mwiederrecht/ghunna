/** Context of a grammatically identified plural mīm. If there is a preceding
 * pronoun hāʾ, `beforeHa` identifies the sound before that hāʾ. Neither this
 * analysis nor the following sound may be inferred from printed outcome signs. */
export interface MimJamInput {
  connected: boolean;
  following: "moving" | "sakin" | "unknown";
  beforeHa: "kasra" | "sakin-ya" | "other" | "no-ha" | "unknown";
  attachedPronoun: boolean;
}
export type MimJamResult =
  | { kind: "reading"; vowel: "sukun" | "i" | "u"; sila: 0 | 2; lines: readonly number[] }
  | { kind: "undecided"; reason: string; lines: readonly number[] }
  | { kind: "not-covered"; reason: string; lines: readonly number[] };

/** Both transmitters: al-Shāṭibiyyah 111–115 with al-Wāfī. A stop on the
 * mīm inside a word carrying a following attached pronoun is not modeled. */
export function mimJam(input: MimJamInput): MimJamResult {
  if (!input.connected) return input.attachedPronoun
    ? { kind: "not-covered", reason: "mim is internal to the word", lines: [111] }
    : { kind: "reading", vowel: "sukun", sila: 0, lines: [112, 115] };
  if (input.following === "unknown") return { kind: "undecided", reason: "following sound is not supplied", lines: [111, 112, 113, 114, 115] };
  if (input.attachedPronoun) return input.following === "moving"
    ? { kind: "reading", vowel: "u", sila: 2, lines: [111] }
    : { kind: "not-covered", reason: "attached pronoun does not begin with the supplied sakin", lines: [111] };
  if (input.following === "moving") return { kind: "reading", vowel: "sukun", sila: 0, lines: [111, 112] };
  if (input.beforeHa === "unknown") return { kind: "undecided", reason: "preceding ha context is not supplied", lines: [113, 114, 115] };
  return { kind: "reading", vowel: input.beforeHa === "kasra" || input.beforeHa === "sakin-ya" ? "i" : "u", sila: 0, lines: [113, 114, 115] };
}
