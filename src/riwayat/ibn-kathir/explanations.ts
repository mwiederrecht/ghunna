import type { Annotation, RuleId } from "../../annotation.js";
import type { RiwayahParams } from "../../riwayah.js";
import { waysOf } from "./options.js";

/* The shared rule texts describe Ḥafṣ or all readers at once. A reader of
 * Ibn Kathīr is told what he reads here: his length, his hamzah, his rāʾ. */

const NUMBER: Readonly<Record<number, string>> = { 2: "two", 4: "four", 6: "six" };
const counts = (entry: Annotation) => NUMBER[entry.counts ?? 0] ?? String(entry.counts);
const SOFT = { "soften-alif": "between hamzah and alif", "soften-ya": "between hamzah and yāʾ", "soften-waw": "between hamzah and wāw" } as const;
const soft = (action: string) => SOFT[action as keyof typeof SOFT];

/** The two hamzahs, from the actions the shared pass names. */
function pairText(text: string): string | undefined {
  const across = / as (\S+) \/ (\S+)$/u.exec(text), inside = /treated as (\S+)/u.exec(text)?.[1];
  if (across) {
    const [, first, second] = across as unknown as [string, string, string];
    if (first === "omit") return "the first of the two hamzahs is dropped and the second is kept";
    if (soft(first)) return `the first hamzah is softened ${soft(first)}, and the second is kept`;
    if (soft(second)) return `the first hamzah is kept, and the second is softened ${soft(second)}`;
    if (second === "replace-long") return "the first hamzah is kept, and a long vowel stands for the second";
    return `the first hamzah is kept, and the second becomes a ${second === "replace-waw" ? "wāw" : "yāʾ"} that keeps its vowel`;
  }
  if (inside === "joined-waw") return "the first hamzah becomes a wāw with fatḥah after the ḍammah before it, and the second is softened between hamzah and alif";
  if (inside && soft(inside)) return `the second hamzah is softened ${soft(inside)}, with no alif between the two`;
  return text.includes("first hamzah becomes wāw") ? "the first hamzah becomes a wāw that merges with the wāw before it, and the second is kept" : undefined;
}

const LENGTHS: Partial<Record<RuleId, string>> = {
  "madd-munfasil": "separated lengthening", "madd-muttasil": "connected lengthening",
  "madd-lazim-harfi-mukhaffaf": "required letter-name lengthening, light", "madd-lazim-kalimi-mukhaffaf": "required word lengthening, light",
};
const LENGTH_TEXT: Partial<Record<RuleId, (entry: Annotation) => string>> = {
  "madd-munfasil": (entry) => `a madd letter ends the word and a hamzah begins the next: Ibn Kathīr gives it ${counts(entry)} counts`,
  "madd-muttasil": (entry) => `a madd letter stands before a hamzah in the same word: Ibn Kathīr gives it ${counts(entry)} counts here`,
};
const WEIGHT: Partial<Record<RuleId, string>> = {
  "ra-tarqiq": "this rāʾ is light: it has kasrah, or it is sākin after a kasrah of the word itself or after a sākin yāʾ, also at a stop with a sākin between",
  "ra-tafkhim": "this rāʾ is heavy: it has fatḥah or ḍammah, or it is sākin after one of them, after a passing kasrah or before an elevated letter",
};
const LENGTH_OPTIONS = { "madd-arid-lissukun": "maddArid", "madd-lin": "maddLinStop" } as const;

export function explained(entry: Annotation, params: RiwayahParams): Annotation {
  let { name, derivation, wajh } = entry;
  const length = LENGTHS[entry.rule];
  if (length && entry.counts !== undefined) name = { ...name, english: `${length} (${entry.counts} counts)` };
  // A text about one word already says what is read there.
  const general = /permitted madd|obligatory madd|→ taf|→ tarq/u.test(derivation);
  if (general) derivation = entry.wajh && WEIGHT[entry.rule] ? `both weights of this rāʾ are transmitted; here it is read ${entry.wajh.selected === "tarqiq" ? "light" : "heavy"}` :
    LENGTH_TEXT[entry.rule]?.(entry) ?? WEIGHT[entry.rule] ?? derivation;
  if (entry.rule === "hamzatayn-kalima" || entry.rule === "hamzatayn-kalimatayn") derivation = pairText(derivation) ?? derivation;
  if (name.english === "interrogative before the article") derivation = wajh?.selected === "tashil" ? "the connecting hamzah after the question is softened between hamzah and alif" :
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
  return { ...entry, name, derivation, trigger: { ...entry.trigger, description: entry.trigger.description === entry.name.english ? name.english : entry.trigger.description }, ...(wajh ? { wajh } : {}) };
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
