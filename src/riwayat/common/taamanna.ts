import type { Annotation } from "../../annotation.js";
import { MEEM } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Reading, ReadingItem } from "./phonology.js";

/** Al-Wāfī on Shāṭibiyyah 773–776: the first nūn is indicated either by
 * soundless rounding after merger or by an abbreviated ḍammah. */
export function taamannaReading(reading: Reading, params: RiwayahParams): Reading {
  const choice = params.taamanna ?? "ishmam";
  if (choice !== "ishmam" && choice !== "ikhtilas") throw new RangeError("taamanna must be ishmam or ikhtilas");
  const items: ReadingItem[] = [];
  for (const item of reading.items) {
    if (item.kind !== "consonant" || item.lexeme !== "taamanna") { items.push(item); continue; }
    if (choice === "ishmam") items.push({ ...item, performance: "ishmam" });
    else {
      items.push({ ...item, geminated: false, sakin: false, stopTail: false, sourceVowel: "damma", performance: "ikhtilas" });
      items.push({ kind: "vowel", origin: item.origin, vowel: "damma", length: "short", intensity: "ikhtilas" });
      items.push({ ...item, geminated: false, performance: "ikhtilas" });
    }
  }
  return { ...reading, items };
}

export function taamannaRules(reading: Reading, params: RiwayahParams): Annotation[] {
  const out: Annotation[] = [], seen = new Set<string>(), chars = [...reading.text];
  for (let i = 0; i < reading.items.length; i++) {
    const item = reading.items[i]!;
    if (item.kind !== "consonant" || item.lexeme !== "taamanna") continue;
    const key = `${item.origin.word}:${item.origin.letter}`;
    if (seen.has(key)) continue;
    seen.add(key);
    let start = item.origin.range[0];
    for (let j = i - 1; j >= 0; j--) {
      const previous = reading.items[j]!;
      if (previous.kind === "word-boundary" || previous.kind === "verse-boundary") break;
      if (previous.kind === "consonant" && previous.base === MEEM && previous.origin.word === item.origin.word) { start = previous.origin.range[0]; break; }
    }
    const name = { arabic: "تأمنا", transliteration: "taʾmannā", english: "the nūns in taʾmannā" };
    const selected = params.taamanna ?? "ishmam", end = item.origin.range[1];
    out.push({ rule: "taamanna", name, range: [start, end],
      trigger: { letters: chars.slice(start, end).join(""), description: name.english },
      derivation: selected === "ishmam" ? "merge the nūns and indicate the first ḍammah with silent lip-rounding" : "pronounce the first nūn with an abbreviated ḍammah before the second nūn",
      citation: { text: "shatibiyyah", lines: [773, 774] }, waqfDependent: false, confidence: "certain",
      wajh: { selected, options: ["ishmam", "ikhtilas"] } });
  }
  return out;
}
