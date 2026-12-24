import type { LexicalChoice, Reading, ReadingItem } from "../common/phonology.js";
export { interrogativeWasl } from "../common/interrogative-wasl.js";

/** Use the selected farsh entries. The outcome marks on sīn and dāl
 * are independent evidence and do not choose these readings. */
export function vowelPerformances(reading: Reading): Reading {
  const choices: LexicalChoice[] = [];
  const mixed = new Set<number>();
  for (const entry of reading.farshReadings ?? []) {
    if (entry.poemLines.includes(448) && ["sīʾa", "sīʾat"].includes(entry.selected.name)) {
      mixed.add(entry.origin.word);
      choices.push({ origin: entry.origin, rule: "ishmam-vowel",
        name: {arabic: "إشمام كسر السين ضمًا", transliteration: "ishmām kasr al-sīn ḍamman", english: "mixed vowel in sīʾa and sīʾat"},
        selected: "ishmam", options: ["ishmam"], description: "Nāfiʿ blends ḍammah with the initial kasrah.", poemLines: [447, 448] });
    }
    if (entry.poemLines.includes(234)) {
      const dal = reading.items.find(i => i.kind === "consonant" && i.origin.word === entry.origin.word && i.origin.letter === 1);
      if (dal && "origin" in dal) choices.push({ origin: dal.origin, rule: "naql",
        name: { arabic: "نقل", transliteration: "naql", english: "vowel transfer" }, selected: "naql", options: ["naql"],
        description: "Nāfiʿ transfers the hamzah’s vowel to dāl in ridʾan and omits the hamzah.", poemLines: [234] });
    }
  }
  for (const choice of reading.vowelChoices ?? []) {
    if (!choice.options.includes("ikhtilas")) continue;
    choices.push({ ...choice, rule: "idgham-riwayah",
      name: { arabic: "الاختلاس والإسكان قبل الإدغام", transliteration: "ikhtilās wa-iskān", english: "vowel before assimilation" },
      description: "Qālūn permits a shortened vowel or sukūn immediately before the assimilated consonants." });
  }
  if (!choices.length) return reading;
  const items = mixed.size ? reading.items.map((item): ReadingItem =>
    item.kind === "vowel" && item.length === "short" && item.origin.letter === 0 && mixed.has(item.origin.word)
      ? { ...item, quality: "ishmam" } : item) : reading.items;
  return { ...reading, items, lexicalChoices: [...(reading.lexicalChoices ?? []), ...choices] };
}
