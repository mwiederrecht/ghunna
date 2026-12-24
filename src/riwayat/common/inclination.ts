import type { Annotation } from "../../annotation.js";
import type { Inclination, Reading, ReadingItem } from "./phonology.js";

type VowelSound = Extract<ReadingItem, { kind: "vowel" }>;
export type InclinationPolicy = (vowel: VowelSound, reading: Reading) => Omit<Inclination, "origin"> | undefined;

/** The table decides membership and alternatives; marks are not consulted. */
export function withInclinations(reading: Reading, policy: InclinationPolicy): Reading {
  const choices = new Map<string, Inclination>();
  const items = reading.items.map((item): ReadingItem => {
    if (item.kind !== "vowel") return item;
    const key = `${item.origin.word}:${item.origin.letter}`;
    let choice = choices.get(key);
    if (!choice) {
      const candidate = policy(item, reading);
      if (!candidate) return item;
      if (!candidate.options.includes(candidate.selected) || !candidate.poemLines.length) throw new RangeError("Invalid inclination choice");
      choice = { origin: item.origin, ...candidate };
      choices.set(key, choice);
    }
    const { quality: _quality, ...rest } = item;
    return choice.selected === "fath" ? rest : { ...rest, quality: choice.selected };
  });
  // The letter before an inclined alif inclines with it (al-Wāfī on 291).
  items.forEach((item, index) => {
    let at = index - 1;
    while (items[at]?.kind === "omitted") at--;
    const before = items[at];
    if (item.kind === "vowel" && item.length === "long" && (item.quality === "imala" || item.quality === "taqlil") &&
        before?.kind === "vowel" && before.length === "short" && before.vowel === "fatha" && before.origin.word === item.origin.word)
      items[at] = { ...before, quality: item.quality };
  });
  return { ...reading, items, inclinations: [...choices.values()] };
}

export function inclinationRules(reading: Reading): Annotation[] {
  const chars = [...reading.text];
  return (reading.inclinations ?? []).map((choice): Annotation => {
    const name = { arabic: "الإمالة والفتح", transliteration: "al-imālah wa-l-fatḥ", english: "vowel inclination" };
    return { rule: choice.rule, name, range: [choice.origin.range[0], choice.origin.range[1]],
      trigger: { letters: chars.slice(...choice.origin.range).join(""), description: name.english },
      derivation: `the selected vocalic reading is ${choice.selected}${choice.note ? `; ${choice.note}` : ""}`,
      citation: { text: "shatibiyyah", lines: [...choice.poemLines] }, waqfDependent: true, confidence: choice.note ? "flagged" : "certain",
      wajh: { selected: choice.selected, options: [...choice.options] } };
  });
}
