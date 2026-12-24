import type { Transmitter } from "./great-idgham.js";

/** Named analyses are supplied by the caller; no printed outcome sign is a
 * rule input. The named forms include only the contexts described by al-Wāfī. */
export type SmallIdghamCase =
  | "idh" | "qad" | "feminine-ta" | "hal" | "bal" | "qul"
  | "jussive-or-imperative-ba" | "jussive-or-imperative-ra" | "udh-tu" | "nabadh-tu" | "urithtumuha"
  | "yurid-thawab" | "labith-tu" | "akhadh-tu" | "irkab-maana"
  | "yalhath-dhalika" | "yuadhdhib-man-baqara" | "maliyah-halak"
  | "sad-dhikr" | "yasin-wal-quran" | "nun-wal-qalam" | "ta-sin-mim";
export interface SmallIdghamInput {
  transmitter: Transmitter;
  case: SmallIdghamCase;
  first: string;
  second: string;
  firstIsSakin: boolean;
  boundary: "within-word" | "between-words";
  connected: boolean;
  /** The two specific hal-tarā junctions in al-Mulk and al-Ḥāqqah. */
  isHalTara: boolean;
}
export type SmallIdghamResult =
  | { kind: "none"; lines: readonly number[] }
  | { kind: "reading"; readings: readonly ("idgham" | "izhar" | "sakt")[]; lines: readonly number[] };
const has = (letter: string, alphabet: string) => [...alphabet].includes(letter);
const none = (...lines: number[]): SmallIdghamResult => ({ kind: "none", lines });
const reading = (lines: readonly number[], readings: readonly ("idgham" | "izhar" | "sakt")[] = ["idgham"]): SmallIdghamResult => ({ kind: "reading", readings, lines });

/** Selected small mergers, not the general idghām rules for every letter. */
export function smallIdgham(x: SmallIdghamInput): SmallIdghamResult {
  if (!x.firstIsSakin || (x.boundary === "between-words" && !x.connected)) return none(255, 256, 257, 258);
  const { first: a, second: b } = x;
  switch (x.case) {
    case "idh":
      if (a !== "ذ") return none(259, 260, 261);
      if (has(b, "تزصدسج")) return reading([259, 260, 261]);
      if (has(b, "ذظ")) return reading([274, 275, 276]);
      return none(259, 260, 261);
    case "qad":
      if (a !== "د") return none(262, 263, 264, 265);
      if (has(b, "سذضظزجصش")) return reading([262, 263, 264, 265]);
      if (has(b, "تد")) return reading([274, 275, 276]);
      return none(262, 263, 264, 265);
    case "feminine-ta":
      if (a !== "ت") return none(266, 267, 268, 269);
      if (has(b, "سثصزظج")) return reading([266, 267, 268, 269]);
      if (has(b, "تدط")) return reading([274, 275, 276]);
      return none(266, 267, 268, 269);
    case "hal": case "bal": case "qul":
      if (a !== "ل") return none(270, 271, 272, 273);
      if (has(b, "لر")) return reading([274, 275, 276]);
      if (x.case === "hal" && b === "ت" && x.isHalTara) return reading([270, 271, 272, 273]);
      return none(270, 271, 272, 273);
    case "jussive-or-imperative-ba": return a === "ب" && b === "ف" ? reading([277, 278]) : none(277, 278);
    case "jussive-or-imperative-ra":
      if (a !== "ر" || b !== "ل") return none(279, 280);
      return reading([279, 280], x.transmitter === "duri" ? ["idgham", "izhar"] : ["idgham"]);
    case "udh-tu": case "nabadh-tu": return a === "ذ" && b === "ت" ? reading([279, 280]) : none(279, 280);
    case "urithtumuha": return a === "ث" && b === "ت" ? reading([279, 280]) : none(279, 280);
    case "yurid-thawab": return a === "د" && b === "ث" ? reading([281, 282, 283, 284, 285]) : none(281, 282, 283, 284, 285);
    case "labith-tu": return a === "ث" && b === "ت" ? reading([281, 282, 283, 284, 285]) : none(281, 282, 283, 284, 285);
    case "akhadh-tu": return a === "ذ" && b === "ت" ? reading([281, 282, 283, 284, 285]) : none(281, 282, 283, 284, 285);
    case "irkab-maana": case "yuadhdhib-man-baqara": return a === "ب" && b === "م" ? reading([281, 282, 283, 284, 285]) : none(281, 282, 283, 284, 285);
    case "yalhath-dhalika": return a === "ث" && b === "ذ" ? reading([281, 282, 283, 284, 285]) : none(281, 282, 283, 284, 285);
    // The letter sad that ends the opening of Maryam, before dhikru rahmati (282).
    case "sad-dhikr": return a === "د" && b === "ذ" ? reading([282]) : none(282);
    case "yasin-wal-quran": case "nun-wal-qalam":
      return a === "ن" && b === "و" ? reading([281, 282, 283, 284, 285], ["izhar"]) : none(281, 282, 283, 284, 285);
    case "ta-sin-mim": return a === "ن" && b === "م" ? reading([281, 282, 283, 284, 285]) : none(281, 282, 283, 284, 285);
    case "maliyah-halak": return a === "ه" && b === "ه" ? reading([274, 275, 276], ["idgham", "sakt"]) : none(274, 275, 276);
  }
}
