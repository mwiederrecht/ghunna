import type { Annotation } from "../../annotation.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { AnaReading, Reading, ReadingItem } from "../common/phonology.js";
import { nextConsonant } from "../common/reading-rules.js";

/** Shāṭibiyyah 521: retain the alif before fatḥ/ḍamm hamzah, with an
 * additional qaṣr alternative before kasr hamzah. */
export function qalunAnaReading(reading: Reading, params: RiwayahParams): Reading {
  const choice = params.anaKasra ?? "ithbat";
  if (choice !== "ithbat" && choice !== "hadhf") throw new RangeError("anaKasra must be ithbat or hadhf");
  if (params.maddMunfasil !== 2 && params.maddMunfasil !== 4) throw new RangeError("Qālūn munfaṣil must be 2 or 4 counts");
  const choices: AnaReading[] = [], items: ReadingItem[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind !== "omitted" || item.lexeme !== "ana") { items.push(item); return; }
    const next = nextConsonant(reading, index);
    if (!next || next.crossedWasl || next.crossedSakt || next.sound.kind !== "hamzah" || (!next.external && next.sound.origin.word === item.origin.word) || !next.sound.vowel) {
      items.push(item); return;
    }
    const optional = next.sound.vowel === "kasra", selected = optional ? choice : "ithbat";
    choices.push({ origin: item.origin, followingHamza: next.sound.origin, selected,
      options: optional ? ["ithbat", "hadhf"] : ["ithbat"], counts: params.maddMunfasil });
    items.push(selected === "ithbat" ? { kind: "vowel", origin: item.origin, vowel: "fatha", length: "long", lexeme: "ana" } :
      { ...item, reason: "ana-alif-omitted" });
  });
  return { ...reading, items, anaReadings: choices };
}

/** The kept alif is a separated madd with that madd's own lengths. Before a
 * hamzah with kasrah the choice is whether it is there at all. */
export function qalunAnaRules(reading: Reading, params: RiwayahParams): Annotation[] {
  const chars = [...reading.text];
  return (reading.anaReadings ?? []).map((choice): Annotation => {
    const name = { arabic: "ألف أنا", transliteration: "alif anā", english: "alif of anā" };
    const sounded = choice.selected === "ithbat", optional = choice.options.length > 1, lengths = params.maddMunfasilOptions;
    return { rule: sounded ? "madd-munfasil" : "silent", name,
      range: [choice.origin.range[0], sounded && choice.followingHamza.source !== "following" ? choice.followingHamza.range[1] : choice.origin.range[1]],
      trigger: { letters: chars.slice(...choice.origin.range).join(""), description: name.english },
      derivation: sounded ? `the final alif of anā is kept in connection before this hamzah, as a separated madd with that madd's length${optional ? "; it is also transmitted without the alif" : ""}` : "the final alif of anā is left out before this hamzah with kasrah",
      citation: { text: "shatibiyyah", lines: [521] }, waqfDependent: true, confidence: "certain", ...(sounded ? { counts: choice.counts } : {}),
      ...(optional ? { wajh: { selected: sounded ? `ithbat-${choice.counts}` : "hadhf", options: [...(lengths ?? [choice.counts]).map((n) => `ithbat-${n}`), "hadhf"] } } : sounded && lengths ? { wajh: { selected: String(choice.counts), options: lengths.map(String) } } : {}) };
  });
}
