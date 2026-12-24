import type { Annotation } from "../../annotation.js";
import { MEEM } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Reading, ReadingItem, SoundOrigin } from "./phonology.js";
import { nextConsonant } from "./reading-rules.js";

/** Lexical membership is supplied by the recitation, not inferred from a
 * printed linking sign. */
export interface MimJamPolicy {
  readonly isMimJam: (origin: SoundOrigin, reading: Reading) => boolean;
  /** The recitation's ways before a moving letter; Qālūn's two by default. */
  readonly options?: readonly ("sukun" | "sila")[];
  readonly poemLines?: readonly number[];
  /** The vowel before waṣl: ḍammah, or Abū ʿAmr's kasrah (113–114). */
  readonly junctionVowel?: (origin: SoundOrigin, reading: Reading) => "damma" | "kasra";
}

/** Apply the selected connection before the shared nasal and madd passes. */
export function withMimJam(reading: Reading, params: RiwayahParams, policy: MimJamPolicy): Reading {
  const selected = params.mimJam ?? "sukun";
  const options = policy.options ?? ["sukun", "sila"];
  if (!options.includes(selected)) throw new RangeError(`mimJam must be ${options.join(" or ")}`);
  const replacements = new Map<number, ReadingItem>(), suppressed = new Set<number>();
  const insertions = new Map<number, ReadingItem[]>();
  reading.items.forEach((item, index) => {
    if (item.kind !== "consonant" || item.base !== MEEM || !policy.isMimJam(item.origin, reading)) return;
    if (item.stopTail) { replacements.set(index, { ...item, mimJam: "stop" }); return; }
    let cursor = index + 1, existingLong = -1, link: SoundOrigin | undefined;
    const ownVowels: number[] = [];
    while (cursor < reading.items.length) {
      const candidate = reading.items[cursor]!;
      if (candidate.kind === "vowel" && candidate.origin.word === item.origin.word && candidate.origin.letter === item.origin.letter) {
        ownVowels.push(cursor++); continue;
      }
      if (candidate.kind === "vowel" && candidate.length === "long" && candidate.origin.word === item.origin.word && candidate.origin.letter === item.origin.letter + 1) {
        existingLong = cursor++; continue;
      }
      if (candidate.kind === "omitted" && candidate.origin.word === item.origin.word) {
        if (candidate.reason === "written-link") link = candidate.origin;
        cursor++; continue;
      }
      break;
    }
    const boundary = reading.items[cursor];
    if (!boundary || boundary.kind !== "word-boundary" || boundary.stop) return;
    const next = nextConsonant(reading, cursor);
    if (!next || next.crossedSakt) return;
    const moving = next.sound.kind === "hamzah" ? next.sound.vowel !== null :
      (!next.sound.sakin || (next.sound.geminated && next.sound.origin.letter === 0 && next.sound.sourceVowel != null));
    if (!next.crossedWasl && !moving) return;
    const state = next.crossedWasl ? "junction" : selected;
    replacements.set(index, { ...item, sakin: state === "sukun", originalSakin: state === "sukun", sourceVowel: state === "sukun" ? null : "damma", mimJam: state,
      mimJamOptions: options, ...(policy.poemLines ? { mimJamLines: policy.poemLines } : {}) });
    for (const i of ownVowels) suppressed.add(i);
    if (existingLong >= 0) {
      const original = reading.items[existingLong]!;
      if (state !== "sila" && "origin" in original) replacements.set(existingLong, { kind: "omitted", origin: original.origin, reason: "mim-jam-sukun" });
      else if (original.kind === "vowel") suppressed.add(existingLong);
    }
    const added: ReadingItem[] = [];
    if (state !== "sukun") added.push({ kind: "vowel", origin: item.origin, length: "short",
      vowel: state === "junction" ? policy.junctionVowel?.(item.origin, reading) ?? "damma" : "damma" });
    if (state === "sila") {
      const written = existingLong >= 0 ? reading.items[existingLong] : undefined;
      added.push(written?.kind === "vowel" ? { ...written, cause: "sila-mim" } :
        { kind: "vowel", origin: link ?? item.origin, vowel: "damma", length: "long", carrier: "waw", cause: "sila-mim" });
    }
    if (added.length) insertions.set(cursor, added);
  });
  const items: ReadingItem[] = [];
  reading.items.forEach((item, index) => {
    items.push(...(insertions.get(index) ?? []));
    if (!suppressed.has(index)) items.push(replacements.get(index) ?? item);
  });
  return { ...reading, items };
}

export function mimJamRules(reading: Reading): Annotation[] {
  const chars = [...reading.text], out: Annotation[] = [];
  for (const item of reading.items) {
    if (item.kind !== "consonant" || (item.mimJam !== "sukun" && item.mimJam !== "sila")) continue;
    // With one way only, name the link; its absence is the plain reading.
    const options = item.mimJamOptions ?? ["sukun", "sila"];
    if (options.length === 1 && item.mimJam === "sukun") continue;
    const name = { arabic: "ميم الجمع", transliteration: "mīm al-jamʿ", english: "plural mīm reading" };
    out.push({ rule: "sila-mim-jam", name, range: [item.origin.range[0], item.origin.range[1]],
      trigger: { letters: chars.slice(...item.origin.range).join(""), description: name.english },
      derivation: item.mimJam === "sila" ? "the plural mīm is linked with a ḍammah and a wāw" : "the plural mīm is read with sukūn",
      citation: { text: "shatibiyyah", lines: [...item.mimJamLines ?? [111]] }, waqfDependent: true, confidence: "certain",
      wajh: { selected: item.mimJam, options: [...options] } });
  }
  return out;
}
