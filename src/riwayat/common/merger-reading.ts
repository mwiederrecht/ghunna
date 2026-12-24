import type { Merger, Reading, ReadingItem, SoundOrigin } from "./phonology.js";
import { mergerRules, type MergerPair } from "./mergers.js";
import { nasalAnalysis } from "./nasal.js";
import { nextConsonant } from "./reading-rules.js";
import { DAL, MEEM, NOON, THAL, WAW, YANMU } from "../../chars.js";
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
    // 282: the dāl of the letter ṣād before dhikr, for those who merge it.
    if (item.kind === "consonant" && item.opening && item.sakin && item.base === DAL && params?.saadDhikr === "idgham") {
      const next = nextConsonant(reading, index);
      if (next && !next.crossedSakt && next.sound.kind === "consonant" && !next.sound.opening && next.sound.base === THAL)
        opening.push({ first: item.origin, second: next.sound.origin, rule: "idgham-mutajanisayn" });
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
        opening.push({ first: item.origin, second: next.sound.origin, rule: "idgham-shafawi" });
      else if (item.base === NOON && YANMU.has(next.sound.base))
        opening.push({ first: item.origin, second: next.sound.origin, rule: "idgham-bighunnah" });
    }
  });
  const mergers = [...(reading.mergers ?? []), ...nasalAnalysis(reading).mergers, ...mergerRules(reading, pairs).mergers, ...articles, ...opening];
  const items: ReadingItem[] = [...reading.items];
  const same = (a: SoundOrigin, b: SoundOrigin) => a.word === b.word && a.letter === b.letter;
  // A merger at the left edge was chosen by the preceding verse. Its
  // source range is external, its receiving sound belongs to this verse.
  for (const merger of reading.preceding?.mergers ?? []) {
    if (merger.second.source !== "following") continue;
    const i = items.findIndex(x => x.kind === "consonant" && same(x.origin, merger.second));
    const target = items[i];
    if (target?.kind === "consonant") items[i] = { ...target, geminated: merger.rule !== "idgham-bighunnah" || [MEEM, NOON].includes(target.base),
      mergedFrom: [...(target.mergedFrom ?? []), { ...merger.first, source: "preceding" }] };
  }
  for (const merger of mergers) {
    // Tanwīn shares its origin with a moving consonant. In a great
    // merger the omitted short vowel shares it with the first partner.
    let first = -1;
    for (let i = 0; i < items.length; i++) {
      const candidate = items[i]!;
      if (!("origin" in candidate) || !same(candidate.origin, merger.first)) continue;
      if (candidate.kind === "tanwin") { first = i; break; }
      if (candidate.kind === "consonant" || candidate.kind === "omitted" && candidate.reason !== "idgham-kabir-vowel") first = i;
    }
    const source = items[first];
    if (source && "origin" in source) items[first] = { ...source, mergedInto: merger.second };
    if (merger.second.source === "following") continue;
    const targetIndex = items.findIndex((item) => (item.kind === "consonant" || item.kind === "hamzah") && same(item.origin, merger.second));
    const target = items[targetIndex];
    if (target?.kind === "consonant") items[targetIndex] = { ...target, geminated: merger.rule !== "idgham-bighunnah" || [MEEM, NOON].includes(target.base),
      mergedFrom: target.mergedFrom?.some((origin) => same(origin, merger.first)) ? target.mergedFrom : [...(target.mergedFrom ?? []), merger.first],
      ...(merger.retainedQuality ? { retainedQualities: [...new Set([...(target.retainedQualities ?? []), merger.retainedQuality])] } : {}) };
    else if (target?.kind === "hamzah") items[targetIndex] = { ...target,
      mergedFrom: target.mergedFrom?.some((origin) => same(origin, merger.first)) ? target.mergedFrom : [...(target.mergedFrom ?? []), merger.first] };
  }
  return { ...reading, items, mergers };
}
