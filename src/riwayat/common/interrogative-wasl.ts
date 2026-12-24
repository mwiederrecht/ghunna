import { ALEF, HAMZA, LAM, THAL } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { LexicalChoice, Reading, ReadingItem } from "./phonology.js";

/** Al-Wāfī 192–194. An interrogative immediately before the article
 * replaces waṣl by a long alif or softens it, without a separating alif.
 * This is so for all readers. Where Nāfiʿ also transfers the hamzah of
 * āl-āna, that word has a lexical reading of its own. */
export function interrogativeWasl(reading: Reading, params: RiwayahParams): Reading {
  const choices: LexicalChoice[] = [];
  const items = reading.items.map((item, i): ReadingItem => {
    if (item.kind !== "vowel" || item.length !== "long" || item.carrier !== "alif" || item.origin.letter !== 1) return item;
    const first = reading.items[i - 2], article = reading.items[i + 1], target = reading.items[i + 2];
    if (first?.kind !== "hamzah" || first.base !== HAMZA || first.vowel !== "fatha") return item;
    const sun = article?.kind === "omitted" && article.reason === "sun-article-lam" && target?.kind === "consonant" && [LAM, THAL].includes(target.base);
    const alana = article?.kind === "consonant" && article.article && article.sakin && target?.kind === "hamzah" && target.state === "realized";
    if (!sun && !alana) return item;
    const selected = params.interrogativeWasl ?? "ibdal";
    choices.push({ origin: item.origin, rule: "hamzatayn-kalima",
      name: {arabic: "همزة الوصل بعد الاستفهام", transliteration: "hamzat al-waṣl", english: "interrogative before the article"},
      selected, options: ["ibdal", "tashil"], poemLines: [192, 193, 194],
      description: "The interrogative precedes the article. Replace waṣl with a six-count alif or soften the hamzah." });
    return selected === "ibdal" ? item : {kind: "hamzah", state: "softened", origin: item.origin, base: ALEF, vowel: "fatha"};
  });
  return choices.length ? {...reading, items, lexicalChoices: [...(reading.lexicalChoices ?? []), ...choices]} : reading;
}
