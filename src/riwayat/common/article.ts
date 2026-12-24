import type { Annotation } from "../../annotation.js";
import { HEH, LAM, MEEM, YEH } from "../../chars.js";
import type { Reading } from "./phonology.js";
import { consonantBase, emitRule, nextConsonant } from "./reading-rules.js";

export function isJalalahLam(reading: Reading, index: number): boolean {
  const lam = reading.items[index];
  if (!lam || lam.kind !== "consonant" || lam.base !== LAM || !lam.geminated) return false;
  const word = lam.origin.word;
  let precedingLam = false;
  for (let i = index - 1; i >= 0; i--) {
    const previous = reading.items[i]!;
    if (!("origin" in previous)) break;
    if (previous.origin.word !== word) break;
    if (previous.origin.letter === lam.origin.letter) continue;
    if (previous.origin.letter !== lam.origin.letter - 1) break;
    if (previous.kind === "consonant" || previous.kind === "omitted") precedingLam = previous.base === LAM;
    if (previous.kind === "consonant" || previous.kind === "omitted") break;
  }
  if (!precedingLam) return false;
  const heh = nextConsonant(reading, index);
  if (!heh || heh.external || heh.sound.origin.word !== word || consonantBase(heh.sound) !== HEH) return false;
  const after = nextConsonant(reading, heh.index);
  return !after || after.external || after.sound.origin.word !== word ||
    (consonantBase(after.sound) === MEEM && after.sound.kind === "consonant" && after.sound.geminated &&
      (!nextConsonant(reading, after.index) || nextConsonant(reading, after.index)!.external || nextConsonant(reading, after.index)!.sound.origin.word !== word));
}
export function isJalalahHeh(reading: Reading, index: number): boolean {
  const heh = reading.items[index];
  if (!heh || heh.kind !== "consonant" || heh.base !== HEH) return false;
  for (let i = index - 1; i >= 0; i--) {
    const item = reading.items[i]!;
    if (item.kind === "word-boundary" || item.kind === "verse-boundary") break;
    if (item.kind === "consonant") return item.origin.word === heh.origin.word && isJalalahLam(reading, i);
  }
  return false;
}
function jalalahAfter(reading: Reading, index: number, word: number): boolean {
  const lam = nextConsonant(reading, index);
  return !!lam && !lam.external && lam.sound.origin.word === word && isJalalahLam(reading, lam.index);
}

/** The noun layl, whose article is written with its own lām. */
function isNightAfter(reading: Reading, lam: number): boolean {
  const ya = nextConsonant(reading, lam), end = ya && nextConsonant(reading, ya.index);
  return ya?.sound.kind === "consonant" && ya.sound.base === YEH && !!ya.sound.sakin && end?.sound.kind === "consonant" && end.sound.base === LAM;
}

export function articleRules(reading: Reading): Annotation[] {
  const out: Annotation[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind === "omitted" && item.reason === "sun-article-lam") {
      const next = nextConsonant(reading, index);
      if (!next || next.external || next.sound.origin.word !== item.origin.word || jalalahAfter(reading, index, item.origin.word)) return;
      // The relatives (alladhī, allatī, allāʾī) share the one written lām with
      // al-layl, but their lām belongs to the word and is no article.
      if (item.mergedInto?.letter === item.origin.letter && !isNightAfter(reading, next.index)) return;
      out.push(emitRule(reading, "lam-shamsiyyah", item.origin, next.sound.origin.range[1], consonantBase(next.sound)));
    } else if (item.kind === "consonant" && item.base === LAM && item.article) {
      const next = nextConsonant(reading, index);
      if (next && !next.external && next.sound.origin.word === item.origin.word)
        out.push(emitRule(reading, "lam-qamariyyah", item.origin, item.origin.range[1], consonantBase(next.sound)));
    }
  });
  return out;
}
