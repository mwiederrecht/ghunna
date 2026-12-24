import type { Annotation, HafsRuleId } from "../../annotation.js";
import { BEH, DAL, KAF, LAM, MEEM, NOON, QAF, REH, TAH, TEH, THAL, THEH, ZAH } from "../../chars.js";
import type { Merger, Reading, SoundOrigin } from "./phonology.js";
import { consonantBase, emitRule, localEnd, nextConsonant } from "./reading-rules.js";

/** The first consonant is sākin. Other riwāyāt supply their own pair table. */
export interface MergerPair {
  readonly first: number;
  readonly second: number;
  readonly rule: "idgham-mutajanisayn" | "idgham-mutaqaribayn";
  readonly applies?: (reading: Reading, first: SoundOrigin, second: SoundOrigin) => boolean;
  readonly poemLines?: readonly number[];
}
export const HAFS_MERGER_PAIRS: readonly MergerPair[] = [
  ...[[TEH, TAH], [TAH, TEH], [TEH, DAL], [DAL, TEH], [THAL, ZAH], [THEH, THAL], [BEH, MEEM]].map(([first, second]) => ({ first: first!, second: second!, rule: "idgham-mutajanisayn" as const })),
  ...[[LAM, REH], [QAF, KAF]].map(([first, second]) => ({ first: first!, second: second!, rule: "idgham-mutaqaribayn" as const })),
];

export function mergerRules(reading: Reading, pairs: readonly MergerPair[]): { annotations: Annotation[]; consumed: ReadonlySet<string>; mergers: readonly Merger[] } {
  const annotations: Annotation[] = [], consumed = new Set<string>();
  const mergers: Merger[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind !== "consonant" || item.opening || !item.sakin || item.geminated || item.article || item.base === NOON || item.base === MEEM) return;
    const next = nextConsonant(reading, index);
    if (!next || next.crossedSakt || next.crossedWasl) return;
    const base = consonantBase(next.sound);
    // Līn wāw/yāʾ remains a consonant and can merge with its like. A madd
    // carrier is represented as a vowel and never reaches this pass.
    if (item.lin && (next.external || next.sound.origin.word !== item.origin.word) && item.base !== base) return;
    const pair = pairs.find((candidate) => candidate.first === item.base && candidate.second === base &&
      (!candidate.applies || candidate.applies(reading, item.origin, next.sound.origin)));
    const rule: HafsRuleId | undefined = item.base === base ? "idgham-mithlayn" : pair?.rule;
    if (!rule) return;
    const choice = reading.mergerChoices?.find((c) => c.first.word === item.origin.word && c.first.letter === item.origin.letter);
    if (choice?.selected === "izhar") {
      const name = { arabic: "إظهار", transliteration: "iẓhār", english: "clear pronunciation" };
      annotations.push({ rule: "izhar-riwayah", name, range: [item.origin.range[0], localEnd(item.origin, next)],
        trigger: { letters: [...reading.text].slice(...item.origin.range).join(""), description: name.english },
        derivation: "the first consonant remains distinct before the following consonant",
        citation: { text: "shatibiyyah", lines: [...choice.poemLines] }, waqfDependent: true, confidence: "certain",
        wajh: { selected: choice.selected, options: [...choice.options] } });
      return;
    }
    const annotation = emitRule(reading, rule, item.origin, localEnd(item.origin, next), base);
    // Ghayth al-Nafʿ, at basaṭta and aḥaṭtu: ṭāʾ retains iṭbāq
    // when merging into tāʾ; this is an incomplete merger for all readers.
    const retainedQuality = item.base === TAH && base === TEH ? "itbaq" as const :
      item.base === QAF && base === KAF && choice?.selected === "partial" ? "istila" as const : undefined;
    if (retainedQuality === "itbaq") annotation.derivation += "; the ṭāʾ retains its iṭbāq in the merger";
    if (retainedQuality === "istila") annotation.derivation += "; the qāf retains its istiʿlāʾ in the merger";
    if (pair?.poemLines?.length) annotation.citation = { text: "shatibiyyah", lines: [...pair.poemLines] };
    if (choice) { annotation.citation = { text: "shatibiyyah", lines: [...choice.poemLines] }; annotation.wajh = { selected: choice.selected, options: [...choice.options] }; }
    annotations.push(annotation);
    consumed.add(`${item.origin.word}:${item.origin.letter}`);
    if (rule === "idgham-mithlayn" || rule === "idgham-mutajanisayn" || rule === "idgham-mutaqaribayn")
      mergers.push({ first: item.origin, second: next.sound.origin, rule, ...(retainedQuality ? { retainedQuality } : {}) });
  });
  return { annotations, consumed, mergers };
}
