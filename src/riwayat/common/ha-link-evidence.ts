import { HEH, SMALL_WAW, SMALL_YEH } from "../../chars.js";
import type { Reading, ReadingItem } from "./phonology.js";
import type { HaKinayahPolicy } from "./ha-kinayah.js";
import { isHadihiHa } from "./demonstrative-ha.js";
import { isJalalahHeh } from "./article.js";
import { isKnownRootHa } from "./root-ha.js";
import { nextConsonant } from "./reading-rules.js";

/** Written small letters are evidence of a link, not its cause. Retain their
 * origins as silent placeholders until a lexical policy decides the sound.
 * A potentially linking, unidentified final hāʾ remains explicitly unknown. */
export function prepareHaLinks(reading: Reading, policy: HaKinayahPolicy): Reading {
  const replacements = new Map<number, ReadingItem>(), unresolved = new Map<number, ReadingItem>();
  reading.items.forEach((item, index) => {
    if (item.kind !== "consonant" || item.base !== HEH || item.stopTail ||
        (item.sourceVowel !== "damma" && item.sourceVowel !== "kasra")) return;
    let cursor = index + 1, written = -1;
    while (cursor < reading.items.length) {
      const next = reading.items[cursor]!;
      if (next.kind === "vowel" && next.origin.word === item.origin.word && next.origin.letter === item.origin.letter) { cursor++; continue; }
      if (next.kind === "vowel" && next.cause === "sila-ha" && next.origin.word === item.origin.word && next.origin.letter === item.origin.letter + 1) {
        written = cursor++; continue;
      }
      if (next.kind === "omitted" && next.origin.word === item.origin.word) { cursor++; continue; }
      break;
    }
    const boundary = reading.items[cursor];
    if (!boundary || boundary.kind !== "word-boundary" || boundary.afterWord !== item.origin.word) return;
    if (written >= 0) {
      const link = reading.items[written]!;
      if (link.kind === "vowel") replacements.set(written, { kind: "omitted", origin: link.origin, reason: "written-ha-link",
        base: link.vowel === "damma" ? SMALL_WAW : SMALL_YEH });
    }
    if (policy.isKinayah(item.origin, reading) || (policy.isRootHa ?? isKnownRootHa)(item.origin, reading) || isHadihiHa(reading, index) || isJalalahHeh(reading, index)) return;
    // A known waṣl or other non-moving successor prevents ṣilah regardless
    // of the hāʾ's lexical identity, so no guess is required at that join.
    const next = nextConsonant(reading, cursor);
    if (next && (next.crossedWasl || next.crossedSakt || (next.sound.kind === "hamzah" ? next.sound.vowel === null : next.sound.sakin || next.sound.geminated))) return;
    let previous: ReadingItem | undefined;
    for (let i = index - 1; i >= 0; i--) {
      const candidate = reading.items[i]!;
      if (candidate.kind === "word-boundary" || candidate.kind === "verse-boundary") break;
      if (candidate.kind !== "omitted") { previous = candidate; break; }
    }
    if (previous?.kind === "vowel" && previous.length === "short")
      unresolved.set(index, { kind: "unresolved", origin: item.origin, reason: "ha-lexeme" });
  });
  const items: ReadingItem[] = [];
  reading.items.forEach((item, index) => {
    items.push(replacements.get(index) ?? item);
    const unknown = unresolved.get(index);
    if (unknown) items.push(unknown);
  });
  return { ...reading, items };
}
