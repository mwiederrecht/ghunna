import { HEH, THAL } from "../../chars.js";
import type { Reading, ReadingItem } from "./phonology.js";
import { nextConsonant } from "./reading-rules.js";

/** Identify the sounded hāʾ of hādhihi from the word's sounds. This hāʾ
 * links like a pronominal hāʾ (Ibn Barrī, al-Durar 55), while remaining a
 * demonstrative rather than a masculine pronominal suffix. */
export function isHadihiHa(reading: Reading, index: number): boolean {
  const current = reading.items[index];
  if (current?.kind !== "consonant" || current.base !== HEH || current.sourceVowel !== "kasra") return false;
  const earlier: ReadingItem[] = [];
  for (let i = index - 1; i >= 0; i--) {
    const item = reading.items[i]!;
    if (item.kind === "word-boundary" || item.kind === "verse-boundary") break;
    if (item.kind !== "omitted") earlier.push(item);
  }
  const consonants = earlier.filter((item): item is Extract<ReadingItem, { kind: "consonant" }> => item.kind === "consonant");
  return consonants[0]?.base === THAL && consonants[0].sourceVowel === "kasra" && consonants[1]?.base === HEH &&
    earlier.some((item) => item.kind === "vowel" && item.length === "long" && item.vowel === "fatha");
}

/** Realize the link from lexical identity and the next sound, not from a
 * printed small yāʾ. An unavailable following context remains untouched. */
export function withHadihiSila(reading: Reading): Reading {
  const replacements = new Map<number, ReadingItem>(), insertions = new Map<number, ReadingItem>();
  reading.items.forEach((item, index) => {
    if (!isHadihiHa(reading, index) || item.kind !== "consonant" || item.stopTail) return;
    let after = index + 1, existing = -1;
    while (after < reading.items.length) {
      const next = reading.items[after]!;
      if ("origin" in next && next.origin.word === item.origin.word && next.origin.letter === item.origin.letter) { after++; continue; }
      if (next.kind === "vowel" && next.length === "long" && next.origin.word === item.origin.word && next.origin.letter === item.origin.letter + 1) {
        existing = after++; continue;
      }
      if (next.kind === "omitted" && next.reason === "written-ha-link" && next.origin.word === item.origin.word) {
        existing = after++; continue;
      }
      if (next.kind === "omitted" && next.origin.word === item.origin.word) { after++; continue; }
      break;
    }
    const boundary = reading.items[after];
    if (!boundary || boundary.kind !== "word-boundary" || boundary.stop || reading.saktAfterWord?.has(boundary.afterWord)) return;
    const next = nextConsonant(reading, after);
    if (!next || next.crossedSakt) return;
    const link = !next.crossedWasl && (next.sound.kind === "hamzah" ? next.sound.vowel !== null : !next.sound.sakin && !next.sound.geminated);
    if (link) replacements.set(index, { ...item, haKinayah: "sila", haKinayahLines: [158] });
    if (link && existing < 0) insertions.set(after, { kind: "vowel", origin: item.origin, vowel: "kasra", length: "long", cause: "sila-ha" });
    else if (link && existing >= 0 && reading.items[existing]?.kind === "omitted") {
      const written = reading.items[existing]!;
      if ("origin" in written) replacements.set(existing, { kind: "vowel", origin: written.origin, vowel: "kasra", length: "long", cause: "sila-ha" });
    }
    else if (!link && existing >= 0) {
      const previous = reading.items[existing]!;
      if ("origin" in previous) replacements.set(existing, { kind: "omitted", origin: previous.origin, reason: "demonstrative-ha-before-sakin" });
    }
  });
  const items: ReadingItem[] = [];
  reading.items.forEach((item, index) => { const added = insertions.get(index); if (added) items.push(added); items.push(replacements.get(index) ?? item); });
  return { ...reading, items };
}
