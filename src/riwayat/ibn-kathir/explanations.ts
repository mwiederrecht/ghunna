import type { Annotation } from "../../annotation.js";
import type { RiwayahParams } from "../../riwayah.js";
import { waysOf } from "./options.js";

/* The shared passes say what is read. What only Ibn Kathīr has, or orders in
 * his own way, is said here. */

/** Two ways of two hamzahs that are Ibn Kathīr's alone, by their names. */
const PAIR_TEXT: Readonly<Record<string, string>> = {
  "ibdal-waw-tashil": "the first hamzah becomes a wāw with fatḥah after the ḍammah before it, and the second is softened between hamzah and alif",
  "ibdal-idgham": "the first hamzah becomes a wāw that merges with the wāw before it, and the second is kept",
};

const LENGTH_OPTIONS = { "madd-arid-lissukun": "maddArid", "madd-lin": "maddLinStop" } as const;

export function explained(entry: Annotation, params: RiwayahParams): Annotation {
  let { derivation, wajh } = entry;
  if (entry.rule.startsWith("hamzatayn-")) derivation = PAIR_TEXT[wajh?.selected ?? ""] ?? derivation;
  if (entry.name.english === "interrogative before the article") derivation = wajh?.selected === "tashil" ? "the connecting hamzah after the question is softened between hamzah and alif" :
    "the connecting hamzah after the question becomes an alif of six counts";
  // Al-Nashr 1:284–285 on wa-llāy yaʾisna. Each way says whose it is.
  if (entry.citation.lines.join() === "131,965,966" && wajh) derivation = wajh.selected === "izhar" ?
    "the sākin yāʾ, itself in place of a hamzah, is clear before the yāʾ: the way of al-Dānī and al-Shāṭibī, given for Abū ʿAmr and by analogy for al-Bazzī; the other way, from Ibn al-Bādhish and Abū Shāmah, merges the two" :
    "the sākin yāʾ merges into its like: the way of Ibn al-Bādhish and Abū Shāmah, as the rule for any first sākin asks; the other way, from al-Dānī and al-Shāṭibī, keeps it clear; al-Nashr takes both";
  // The lengths before a sukūn of stopping, in this recitation's order.
  const option = LENGTH_OPTIONS[entry.rule as keyof typeof LENGTH_OPTIONS];
  if (option && wajh && wajh.options.length === 3) wajh = { ...wajh, options: waysOf("bazzi", option).map((way) => way === "qasr" ? 2 : Number(way))
    // The soft letter has the lengths that go with the chosen passing madd.
    .filter((way) => option === "maddArid" || way <= (params.maddArid ?? 6)).map((way) => `${way} ḥarakāt`) };
  if (entry.rule === "madd-muttasil" && wajh?.options.join() === "4 ḥarakāt,6 ḥarakāt") wajh = { ...wajh, options: (params.maddArid === 2 ? [4] : [6, 4]).map((way) => `${way} ḥarakāt`) };
  return { ...entry, derivation, ...(wajh ? { wajh } : {}) };
}

/** The alif of lā in 744 has one entry, which gives its length and its ways. */
export function joinedWays(annotations: readonly Annotation[]): Annotation[] {
  const ways = annotations.filter((entry) => entry.rule === "madd-munfasil" && entry.counts === undefined);
  const starts = annotations.filter((entry) => entry.rule === "hamzat-wasl" && entry.wajh);
  return annotations.flatMap((entry): Annotation[] => {
    if (ways.includes(entry) || entry.rule === "hamzat-wasl" && !entry.wajh && starts.some((start) => start.range[0] === entry.range[0])) return [];
    // 526–535: the cause of this madd is not in the same word.
    if (entry.rule === "madd-lazim-kalimi-muthaqqal" && annotations.some((ta) => ta.rule === "idgham-mithlayn" && ta.citation.lines.some((line) => line >= 526 && line <= 535) &&
        ta.range[0] > entry.range[0] && ta.range[1] === entry.range[1]))
      return [{ ...entry, derivation: "a madd letter ends the word and al-Bazzī's doubled tāʾ begins the next → required madd, six counts" }];
    const own = entry.rule === "madd-munfasil" ? ways.find((way) => way.range[0] === entry.range[0]) : undefined;
    return [own?.wajh ? { ...entry, wajh: own.wajh, citation: own.citation } : entry];
  });
}
