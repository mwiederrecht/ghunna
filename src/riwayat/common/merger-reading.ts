import type { Merger, Reading } from "./phonology.js";
import { mergerRules, type MergerPair } from "./mergers.js";
import { nasalAnalysis } from "./nasal.js";
import { nextConsonant } from "./reading-rules.js";
import { MEEM, NOON, YANMU } from "../../chars.js";

/** Record both origins of context-dependent mergers without discarding either
 * source position. Run after boundary and sakt context is established. */
export function withMergerPartners(reading: Reading, pairs: readonly MergerPair[]): Reading {
  const articles: Merger[] = [];
  const opening: Merger[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind === "omitted" && item.reason === "sun-article-lam") {
      const next = nextConsonant(reading, index);
      if (next && !next.external && next.sound.origin.word === item.origin.word)
        articles.push({ first: item.origin, second: next.sound.origin, rule: "lam-shamsiyyah" });
    }
    if (item.kind === "consonant" && item.opening && item.sakin && (item.base === MEEM || item.base === NOON)) {
      const next = nextConsonant(reading, index);
      if (!next || next.external || next.sound.kind !== "consonant" || !next.sound.opening || next.sound.origin.word !== item.origin.word || next.sound.origin.letter === item.origin.letter) return;
      if (item.base === MEEM && next.sound.base === MEEM)
        opening.push({ first: item.origin, second: next.sound.origin, rule: "idgham-mithlayn" });
      else if (item.base === NOON && YANMU.has(next.sound.base))
        opening.push({ first: item.origin, second: next.sound.origin, rule: "idgham-bighunnah" });
    }
  });
  return { ...reading, mergers: [...nasalAnalysis(reading).mergers, ...mergerRules(reading, pairs).mergers, ...articles, ...opening] };
}
