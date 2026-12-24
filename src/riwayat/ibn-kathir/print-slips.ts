import type { Transmitter } from "./lexical.js";

/** Places where one of the two digital Meccan prints does not write the
 * reading of this table letter for letter. Evidence for tests, never a rule.
 * A slip contradicts the sources. A notation is another way to write the
 * reading. `printed` is a lexical form, sites are Kūfan. */
export interface PrintSite {
  readonly edition: Transmitter;
  readonly kind: "slip" | "notation";
  readonly sites: string;
  readonly printed: string;
  readonly poemLines: readonly number[];
  readonly note: string;
}
const at = (edition: Transmitter, kind: PrintSite["kind"], sites: string, printed: string, poemLines: readonly number[], note: string): PrintSite =>
  ({ edition, kind, sites, printed, poemLines, note });

export const PRINT_SITES: readonly PrintSite[] = [
  at("qunbul", "slip", "4:136:13", "أُنِزَلَ", [610], "Kasrah on nūn and fatḥah on zāy. The passive has them the other way round (al-Wāfī on 610, al-Nashr 2:252)."),
  at("bazzi", "slip", "81:24:4", "بِضظَنِينٖ", [1104], "Both ḍād and ẓāʾ. Ibn Kathīr reads ẓāʾ (al-Wāfī on 1104)."),
  at("qunbul", "slip", "81:24:4", "بِضظَنِينٖ", [1104], "Both ḍād and ẓāʾ. Ibn Kathīr reads ẓāʾ (al-Wāfī on 1104)."),
  at("qunbul", "slip", "10:16:7", "وَلَا", [744], "An alif without a mark of silence. Qunbul has no alif here (al-Wāfī on 744)."),
  at("qunbul", "slip", "20:71:1", "ءَاٰمَنتُم", [190], "The sign of a softened second hamzah, as for al-Bazzī. Qunbul drops the first and realises the second (al-Wāfī on 189–191)."),
  at("qunbul", "slip", "67:16:0", "امِنتُم", [191, 1076], "The wāw that replaces the first hamzah in connection is missing."),
  at("qunbul", "notation", "33:4:11 58:2:11", "ٱلَّٰيِٕ", [965], "The hamzah below a seat of yāʾ."),
  at("qunbul", "notation", "65:4:0 65:4:11", "وَٱلَّٰيِٕ", [965], "The hamzah below a seat of yāʾ."),
  at("qunbul", "notation", "84:12:0", "وَيُصَلَّيٰ", [1106], "A dagger alif over yāʾ."),
  at("qunbul", "notation", "75:1:0", "لَاأُقسِمُ", [744], "Two words, the alif marked silent."),
  at("bazzi", "notation", "75:1:0", "لَأُاقسِمُ", [744], "One word, a silent alif after the hamzah."),
  at("bazzi", "notation", "8:42:28", "حَِييَ", [719], "Both vowels stand before the small first yāʾ."),
  at("bazzi", "notation", "2:220:21", "لَاعنَتَكُم", [509], "The bare seat of the softened hamzah, his first way."),
  at("bazzi", "notation", "12:80:1", "ٱستَٰيَسُوا", [782], "A dagger alif, his first way."),
  at("bazzi", "notation", "12:110:2", "ٱستَٰيَسَ", [782], "A dagger alif, his first way."),
  ...(["bazzi", "qunbul"] as const).flatMap(edition => [
    at(edition, "notation", "12:110:10", "فَنُۨجِي", [784], "The second nūn written small."),
    at(edition, "notation", "22:23:18 35:33:9", "وَلُؤلُوٕٖا", [895], "The hamzah below the wāw, and a silent alif."),
    at(edition, "notation", "43:38:2", "جَاءَٰنَا", [1024], "The alif of the dual as a dagger alif."),
  ]),
  at("bazzi", "notation", "84:12:0", "وَيُصَلَّي", [1106], "No dagger alif over the final letter."),
  at("qunbul", "notation", "13:7:14 13:33:38", "هَادِ", [794], "A small yāʾ in place of the tanwīn. Tanwīn in connection, yāʾ at a stop (al-Taysīr 1:132)."),
  at("qunbul", "notation", "13:11:34", "وَالِ", [794], "As hādin."),
  at("qunbul", "notation", "13:34:13 13:37:19", "وَاقِ", [794], "As hādin."),
  at("qunbul", "notation", "16:96:6", "بَاقِ", [794], "As hādin."),
];
