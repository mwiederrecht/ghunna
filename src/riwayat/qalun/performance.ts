import { ALEF, HAMZA, LAM, THAL } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { LexicalChoice, Reading, ReadingItem } from "../common/phonology.js";

/** Al-Wāfī 192–194. An interrogative immediately before the article
 * replaces waṣl by a long alif or softens it, without a separating alif.
 * Āl-āna has an additional transfer, handled by its own lexical reading. */
export function interrogativeWasl(reading: Reading, params: RiwayahParams): Reading {
  const choices: LexicalChoice[] = [];
  const items = reading.items.map((item, i): ReadingItem => {
    if (item.kind !== "vowel" || item.length !== "long" || item.carrier !== "alif" || item.origin.letter !== 1) return item;
    const first = reading.items[i - 2], article = reading.items[i + 1], target = reading.items[i + 2];
    if (first?.kind !== "hamzah" || first.base !== HAMZA || first.vowel !== "fatha" ||
        article?.kind !== "omitted" || article.reason !== "sun-article-lam" ||
        target?.kind !== "consonant" || ![LAM, THAL].includes(target.base)) return item;
    const selected = params.interrogativeWasl ?? "ibdal";
    choices.push({ origin: item.origin, rule: selected === "ibdal" ? "ibdal-hamzah" : "tashil-hamzah",
      name: {arabic: "همزة الوصل بعد الاستفهام", transliteration: "hamzat al-waṣl", english: "interrogative before the article"},
      selected, options: ["ibdal", "tashil"], poemLines: [192, 193, 194],
      description: "The interrogative precedes the article. Replace waṣl with a six-count alif or soften the hamzah." });
    return selected === "ibdal" ? item : {kind: "hamzah", state: "softened", origin: item.origin, base: ALEF, vowel: "fatha"};
  });
  return choices.length ? {...reading, items, lexicalChoices: [...(reading.lexicalChoices ?? []), ...choices]} : reading;
}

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
