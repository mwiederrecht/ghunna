import type { Merger, Reading, ReadingItem, SoundOrigin } from "./phonology.js";
import { mergerRules, type MergerPair } from "./mergers.js";
import { nasalAnalysis } from "./nasal.js";
import { nextConsonant } from "./reading-rules.js";
import { MEEM, NOON, WAW, YANMU } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";

/** Record both origins of context-dependent mergers without discarding either
 * source position. Run after boundary and sakt context is established. */
export function withMergerPartners(reading: Reading, pairs: readonly MergerPair[], params?: RiwayahParams): Reading {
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
      if (!next || next.crossedSakt || next.sound.kind !== "consonant") return;
      if (item.base === NOON && !next.sound.opening && next.sound.base === WAW && !next.crossedWasl &&
          (next.external || next.sound.origin.word !== item.origin.word)) {
        const choice = (reading.verseRef?.surah === 68 ? params?.noonQalam : params?.noonYasin) ?? "izhar";
        if (choice === "idgham") opening.push({ first: item.origin, second: next.sound.origin, rule: "idgham-bighunnah" });
        return;
      }
      if (next.external || !next.sound.opening || next.sound.origin.word !== item.origin.word || next.sound.origin.letter === item.origin.letter) return;
      if (item.base === MEEM && next.sound.base === MEEM)
        opening.push({ first: item.origin, second: next.sound.origin, rule: "idgham-mithlayn" });
      else if (item.base === NOON && YANMU.has(next.sound.base))
        opening.push({ first: item.origin, second: next.sound.origin, rule: "idgham-bighunnah" });
    }
  });
  const mergers = [...nasalAnalysis(reading).mergers, ...mergerRules(reading, pairs).mergers, ...articles, ...opening];
  const items: ReadingItem[] = [...reading.items];
  const same = (a: SoundOrigin, b: SoundOrigin) => a.word === b.word && a.letter === b.letter;
  for (const merger of mergers) {
    const firstCandidates = items.map((item, i) => ({ item, i })).filter(({ item }) => "origin" in item && same(item.origin, merger.first));
    // Tanwīn shares its written origin with the vowel-bearing consonant.
    const first = firstCandidates.find(({ item }) => item.kind === "tanwin") ??
      firstCandidates.filter(({ item }) => item.kind === "consonant" || item.kind === "omitted").at(-1);
    if (first && "origin" in first.item) items[first.i] = { ...first.item, mergedInto: merger.second };
    if (merger.second.source === "following") continue;
    const targetIndex = items.findIndex((item) => (item.kind === "consonant" || item.kind === "hamzah") && same(item.origin, merger.second));
    const target = items[targetIndex];
    if (target?.kind === "consonant") items[targetIndex] = { ...target, geminated: true,
      mergedFrom: target.mergedFrom?.some((origin) => same(origin, merger.first)) ? target.mergedFrom : [...(target.mergedFrom ?? []), merger.first],
      ...(merger.retainedQuality ? { retainedQualities: [...new Set([...(target.retainedQualities ?? []), merger.retainedQuality])] } : {}) };
    else if (target?.kind === "hamzah") items[targetIndex] = { ...target,
      mergedFrom: target.mergedFrom?.some((origin) => same(origin, merger.first)) ? target.mergedFrom : [...(target.mergedFrom ?? []), merger.first] };
  }
  return { ...reading, items, mergers };
}
