import type { Annotation } from "../../annotation.js";
import { HAMZA, WAW, YEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { CrossHamzaPair, MaddOverride, Reading, ReadingItem } from "./phonology.js";

type Hamzah = Extract<ReadingItem, { kind: "hamzah" }>;
export type HamzaAction = "keep" | "omit" | "soften-alif" | "soften-ya" | "soften-waw" | "replace-alif" | "replace-ya" | "replace-waw";
/** What happens to a hamzah, in words. */
export const HAMZA_TEXT: Readonly<Record<HamzaAction | "replace-long", string>> = {
  keep: "is kept", omit: "is dropped", "soften-alif": "is softened, between hamzah and alif", "soften-ya": "is softened, between hamzah and yāʾ",
  "soften-waw": "is softened, between hamzah and wāw", "replace-alif": "becomes an alif", "replace-ya": "becomes a yāʾ", "replace-waw": "becomes a wāw",
  "replace-long": "becomes a long vowel with its own vowel",
};
export interface CrossHamzaDecision {
  readonly first: HamzaAction;
  /** `replace-long`: a long vowel of the hamzah's own quality stands for the
   * hamzah and its vowel together, as Qunbul reads jāʾa ajalu (206). */
  readonly second: HamzaAction | "replace-long";
  readonly selected: string;
  readonly options: readonly string[];
  readonly poemLines: readonly number[];
  readonly precedingMadd?: { readonly rule: "madd-munfasil" | "madd-muttasil"; readonly selected: number; readonly options: readonly number[]; readonly through: "first" | "second" };
  /** Transmitted lengths of that long vowel, where its context gives two. */
  readonly replacementMadd?: { readonly selected: number; readonly options: readonly number[] };
}
export type CrossHamzaPolicy = (first: Hamzah, second: Hamzah, reading: Reading, params: RiwayahParams) => CrossHamzaDecision | undefined;

/** Resolve adjacent qaṭʿ hamzahs across a connected word boundary. The
 * recitation policy owns vowel patterns, lexical exceptions and alternatives. */
export function withCrossHamzas(reading: Reading, params: RiwayahParams, policy: CrossHamzaPolicy): Reading {
  const replacements = new Map<number, ReadingItem>(), insertions = new Map<number, ReadingItem[]>(), suppressed = new Set<number>();
  const followingReplacements = new Map<number, ReadingItem>(), followingInsertions = new Map<number, ReadingItem[]>(), followingSuppressed = new Set<number>();
  const pairs: CrossHamzaPair[] = [], overrides: MaddOverride[] = [], followingOverrides: MaddOverride[] = [];
  const occupied = new Set<number>();
  reading.items.forEach((first, index) => {
    if (first.kind !== "hamzah" || first.state !== "realized" || first.vowel === null || occupied.has(index)) return;
    let j = index + 1;
    while (j < reading.items.length) {
      const item = reading.items[j]!;
      if (item.kind === "vowel" && item.length === "short" && item.origin.word === first.origin.word && item.origin.letter === first.origin.letter) { j++; continue; }
      if (item.kind === "omitted" && item.origin.word === first.origin.word) { j++; continue; }
      break;
    }
    const boundary = reading.items[j];
    if (!boundary || boundary.kind !== "word-boundary" || boundary.stop || reading.saktAfterWord?.has(boundary.afterWord)) return;
    let secondIndex = j + 1, second = reading.items[secondIndex], external = false;
    if (second?.kind === "verse-boundary" && second.edge === "end" && reading.following) {
      external = true; secondIndex = 0;
      while (reading.following.items[secondIndex]?.kind === "verse-boundary") secondIndex++;
      second = reading.following.items[secondIndex];
    }
    if (!second || second.kind !== "hamzah" || second.state !== "realized" || second.vowel === null || second.origin.letter !== 0 || (!external && occupied.has(secondIndex))) return;
    const decision = policy(first, second, reading, params);
    if (!decision) return;
    if (!decision.options.includes(decision.selected) || !decision.poemLines.length) throw new RangeError("Invalid cross-hamzah decision");
    if (decision.first !== "keep" && decision.second !== "keep") throw new RangeError("A cross-hamzah decision cannot alter both hamzahs");
    if (decision.precedingMadd && !decision.precedingMadd.options.includes(decision.precedingMadd.selected))
      throw new RangeError("Selected preceding madd is not among its options");
    const apply = (at: number, sound: Hamzah, action: HamzaAction | "replace-long", inFollowing = false) => {
      if (action === "keep") return;
      const target = inFollowing ? reading.following!.items : reading.items;
      const replace = inFollowing ? followingReplacements : replacements;
      const insert = inFollowing ? followingInsertions : insertions;
      const suppress = inFollowing ? followingSuppressed : suppressed;
      const state = action === "omit" ? "omitted" : action.startsWith("soften-") ? "softened" : "replaced";
      replace.set(at, { ...sound, state, ...(state === "omitted" ? { vowel: null } : {}) });
      if (state === "omitted") {
        for (let k = at + 1; k < target.length; k++) {
          const item = target[k]!;
          if (item.kind !== "vowel" || item.origin.word !== sound.origin.word || item.origin.letter !== sound.origin.letter) break;
          suppress.add(k);
        }
      } else if (action === "replace-long" && sound.vowel) {
        // Its own short vowel goes, and an alif that follows it (jāʾa āla)
        // becomes one long vowel with it.
        let k = at + 1;
        for (; k < target.length; k++) {
          const item = target[k]!;
          if (item.kind !== "vowel" || item.origin.word !== sound.origin.word || item.origin.letter !== sound.origin.letter && !(item.length === "long" && item.vowel === sound.vowel)) break;
          suppress.add(k);
        }
        insert.set(k, [{ kind: "vowel", origin: sound.origin, vowel: sound.vowel, length: "long", carrier: sound.vowel === "damma" ? "waw" : sound.vowel === "kasra" ? "ya" : "alif", cause: "hamza-replacement" }]);
        const madd = decision.replacementMadd;
        if (madd) (inFollowing ? followingOverrides : overrides).push({ origin: sound.origin, end: sound.origin.range[1], rule: madd.selected === 6 ? "madd-lazim-kalimi-mukhaffaf" : "madd-tabii",
          selected: madd.selected, options: madd.options, poemLines: decision.poemLines, description: "the long vowel in place of the second hamzah has both lengths before what follows it" });
      } else if (state === "replaced") {
        if (action === "replace-alif") insert.set(at + 1, [{ kind: "vowel", origin: sound.origin, vowel: "fatha", length: "long", cause: "hamza-replacement" }]);
        else insert.set(at + 1, [{ kind: "consonant", origin: sound.origin, base: action === "replace-ya" ? YEH : WAW, geminated: false, article: false, sakin: false }]);
      }
    };
    apply(index, first, decision.first);
    apply(secondIndex, second, decision.second, external);
    occupied.add(index); if (!external) occupied.add(secondIndex);
    let previous = index - 1;
    while (previous >= 0 && reading.items[previous]?.kind === "omitted") previous--;
    const preceding = reading.items[previous];
    const spec = decision.precedingMadd;
    const through = spec?.through === "second" ? second : first;
    pairs.push({ first: first.origin, second: external ? { ...second.origin, source: "following" } : second.origin,
      changed: decision.first === "keep" ? "second" : "first", selected: decision.selected, options: decision.options,
      poemLines: decision.poemLines, description: `the first hamzah ${HAMZA_TEXT[decision.first]}, the second ${HAMZA_TEXT[decision.second]}`,
      ...(spec && preceding?.kind === "vowel" && preceding.length === "long" && preceding.origin.word === first.origin.word ?
        { precedingMadd: { origin: preceding.origin, end: external && through === second ? first.origin.range[1] : through.origin.range[1], nextBase: through.base ?? HAMZA,
          rule: spec.rule, selected: spec.selected, options: spec.options } } : {}) });
  });
  const items: ReadingItem[] = [];
  reading.items.forEach((item, index) => {
    items.push(...(insertions.get(index) ?? []));
    if (!suppressed.has(index)) items.push(replacements.get(index) ?? item);
  });
  let following = reading.following;
  if (following && (followingReplacements.size || followingInsertions.size || followingSuppressed.size)) {
    const nextItems: ReadingItem[] = [];
    following.items.forEach((item, index) => {
      nextItems.push(...(followingInsertions.get(index) ?? []));
      if (!followingSuppressed.has(index)) nextItems.push(followingReplacements.get(index) ?? item);
    });
    following = { ...following, items: nextItems, ...(followingOverrides.length ? { maddOverrides: [...following.maddOverrides ?? [], ...followingOverrides] } : {}) };
  }
  return { ...reading, items, ...(following ? { following } : {}), ...(overrides.length ? { maddOverrides: [...reading.maddOverrides ?? [], ...overrides] } : {}), crossHamzas: [...(reading.crossHamzas ?? []), ...pairs] };
}

export function crossHamzaRules(reading: Reading): Annotation[] {
  const chars = [...reading.text];
  const local = (reading.crossHamzas ?? []).filter((pair) => !(pair.changed === "second" && pair.second.source === "following"));
  const inherited = (reading.preceding?.crossHamzas ?? []).filter((pair) => pair.changed === "second" && pair.second.source === "following");
  return [...local, ...inherited].map((pair): Annotation => {
    const name = { arabic: "الهمزتان من كلمتين", transliteration: "al-hamzatān min kalimatayn", english: "two hamzahs in two words" };
    const origin = pair.changed === "second" ? pair.second : pair.first;
    const end = pair.changed === "second" ? pair.second.range[1] : pair.second.source === "following" ? pair.first.range[1] : pair.second.range[1];
    return { rule: "hamzatayn-kalimatayn", name, range: [origin.range[0], end],
      trigger: { letters: chars.slice(origin.range[0], end).join(""), description: name.english },
      derivation: `in connection ${pair.description}`,
      citation: { text: "shatibiyyah", lines: [...pair.poemLines] }, waqfDependent: true, confidence: "certain",
      wajh: { selected: pair.selected, options: [...pair.options] } };
  });
}
