import type { Annotation } from "../../annotation.js";
import { BEH, MEEM } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Vowel } from "../../tokenizer.js";
import type { GreatMerger, Merger, Reading, ReadingItem, Sound } from "./phonology.js";
import { emitRule, localEnd, nextConsonant } from "./reading-rules.js";

type Consonant = Extract<Sound, {kind: "consonant"}>;
export interface GreatMergerSite {
  readonly first: Consonant;
  readonly second: Consonant;
  readonly index: number;
  readonly vowel: Vowel;
  readonly acrossWords: boolean;
  /** The first letter follows a consonant sākin that is not a madd or līn. */
  readonly afterSoundSakin: boolean;
  readonly reading: Reading;
}
type GreatRule = Extract<Merger["rule"], "idgham-mithlayn" | "idgham-mutajanisayn" | "idgham-mutaqaribayn">;
/** The reader's table says which letters meet so. `hidden` is the mīm before
 * bāʾ, which loses its vowel and is hidden instead of merged (152). */
export type GreatMergerPolicy = (site: GreatMergerSite) => GreatRule | { readonly rule: GreatRule | "hidden"; readonly poemLines: readonly number[];
  /** The word is also transmitted without the merger (127–148). */
  readonly twoWays?: boolean } | undefined;

/** Shāṭibiyyah 116–157. A moving first consonant can lose its short
 * vowel and assimilate. The reader supplies the pair and its lexical
 * restrictions; the performance is common. Rawm is no true merger: a trace
 * of the vowel keeps the first letter apart (155; al-Wāfī there). After a
 * sound sākin rawm is what the later authorities teach, whatever the vowel
 * and the letters: 157 has al-ʿafwa wa-ʾmur and al-ʿilmi mā. Run before
 * withMergerPartners. */
export function withGreatMergers(reading: Reading, policy: GreatMergerPolicy, params?: Pick<RiwayahParams, "greatMergerVowel" | "greatMergerNamed">): Reading {
  const items = [...reading.items], mergers: Merger[] = [...(reading.mergers ?? [])], greatMergers: GreatMerger[] = [];
  for (const [index, first] of reading.items.entries()) {
    if (first.kind !== "consonant" || first.opening || first.sakin || first.stopTail || first.geminated ||
        first.sourceTanwin || !first.sourceVowel || first.mergedInto) continue;
    const vowel = items[index + 1];
    if (vowel?.kind !== "vowel" || vowel.length !== "short" || vowel.origin.letter !== first.origin.letter ||
        vowel.origin.word !== first.origin.word) continue;
    const next = nextConsonant(reading, index + 1);
    if (!next || next.crossedSakt || next.crossedWasl || next.sound.kind !== "consonant") continue;
    const end = next.external ? items.length : next.index;
    if (items.slice(index + 2, end).some(i => i.kind !== "word-boundary" && i.kind !== "verse-boundary" && i.kind !== "omitted")) continue;
    const second = next.sound, before = items.slice(0, index).reverse().find((item) => item.kind !== "omitted");
    const afterSoundSakin = before?.kind === "consonant" && !!before.sakin && !before.lin && before.origin.word === first.origin.word;
    const found = policy({ first, second, index, vowel: vowel.vowel, reading, afterSoundSakin,
      acrossWords: next.external || second.origin.word !== first.origin.word });
    if (!found) continue;
    const { rule, poemLines, twoWays } = typeof found === "string" ? { twoWays: false, rule: found, poemLines: next.external || second.origin.word !== first.origin.word ? [116, 118, 119, 120, 121] : [116, 117] } : found;
    // 155: neither sign is given where both letters close the lips.
    const lips = [BEH, MEEM].includes(first.base) && [BEH, MEEM].includes(second.base);
    const merged: GreatMerger["options"] = afterSoundSakin && rule !== "hidden" ? vowel.vowel === "damma" && !lips ? ["rawm", "sukun", "ishmam"] : ["rawm", "sukun"] :
      lips || vowel.vowel === "fatha" ? ["sukun"] : vowel.vowel === "damma" ? ["sukun", "ishmam", "rawm"] : ["sukun", "rawm"];
    const options: GreatMerger["options"] = twoWays ? [...merged, "izhar"] : merged;
    const wanted = twoWays && params?.greatMergerNamed === "izhar" ? "izhar" : params?.greatMergerVowel, selected = wanted && options.includes(wanted) ? wanted : options[0]!;
    greatMergers.push({ first: first.origin, second: second.origin, rule: rule === "hidden" ? "ikhfa-shafawi" : rule, selected, options, poemLines });
    if (selected === "izhar") continue;
    if (selected === "rawm") {
      items[index] = { ...first, greatMerger: "rawm" };
      items[index + 1] = { ...vowel, intensity: "rawm" };
      continue;
    }
    items[index] = rule === "hidden" ? { ...first, sakin: true, greatMerger: "hidden" } :
      { ...first, mergedInto: second.origin, greatMerger: "merged", ...(selected === "ishmam" ? { stopMethod: "ishmam" as const } : {}) };
    items[index + 1] = { kind: "omitted", origin: vowel.origin, reason: "idgham-kabir-vowel" };
    if (rule !== "hidden") mergers.push({ first: first.origin, second: second.origin, rule });
  }
  return { ...reading, items, mergers, greatMergers };
}

/** A great merger suppresses a vowel. The small-merger pass deals only
 * with an already still first consonant, so the two cannot duplicate. */
export function greatMergerRules(reading: Reading): Annotation[] {
  const at = (origin: { word: number; letter: number }) => reading.items.findIndex((item: ReadingItem) => item.kind === "consonant" &&
    item.origin.word === origin.word && item.origin.letter === origin.letter);
  return (reading.greatMergers ?? []).flatMap((great): Annotation[] => {
    const index = at(great.first), next = index < 0 ? undefined : nextConsonant(reading, index + 1);
    if (!next || next.sound.kind !== "consonant") return [];
    const hidden = great.rule === "ikhfa-shafawi", annotation = emitRule(reading, great.rule, great.first, localEnd(great.first, next), next.sound.base);
    if (great.selected === "izhar") {
      annotation.rule = "izhar-riwayah";
      annotation.name = { arabic: "إظهار", transliteration: "iẓhār", english: "clear pronunciation" };
    }
    annotation.derivation = great.selected === "izhar" ? "this word is transmitted both with the great merger and without it; here the first letter keeps its vowel" : great.selected === "rawm" ? "the vowel of the first letter is reduced to rawm before the like or near letter, instead of a full merger" :
      `the first letter loses its vowel and ${hidden ? "is hidden before" : "merges into"} the second${great.selected === "ishmam" ? ", with the lips rounded for its ḍammah" : ""}`;
    annotation.citation = { text: "shatibiyyah", lines: [...great.poemLines] };
    annotation.otherCitations = [{ text: "shatibiyyah", lines: great.options[0] === "rawm" ? [155, 156, 157] : [155] }];
    annotation.wajh = { selected: great.selected, options: [...great.options] };
    return [annotation];
  });
}
