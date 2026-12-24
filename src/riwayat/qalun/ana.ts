import type { Annotation } from "../../annotation.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { AnaReading, Reading, ReadingItem } from "../common/phonology.js";
import { nextConsonant } from "../common/reading-rules.js";

/** Shāṭibiyyah 521: retain the alif before fatḥ/ḍamm hamzah, with an
 * additional qaṣr alternative before kasr hamzah. */
export function qalunAnaReading(reading: Reading, params: RiwayahParams): Reading {
  const choice = params.anaKasra ?? "madd";
  if (choice !== "madd" && choice !== "qasr") throw new RangeError("anaKasra must be madd or qasr");
  if (params.maddMunfasil !== 2 && params.maddMunfasil !== 4) throw new RangeError("Qālūn munfaṣil must be 2 or 4 counts");
  const choices: AnaReading[] = [], items: ReadingItem[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind !== "omitted" || item.lexeme !== "ana") { items.push(item); return; }
    const next = nextConsonant(reading, index);
    if (!next || next.crossedWasl || next.crossedSakt || next.sound.kind !== "hamzah" || (!next.external && next.sound.origin.word === item.origin.word) || !next.sound.vowel) {
      items.push(item); return;
    }
    const optional = next.sound.vowel === "kasra", selected = optional ? choice : "madd";
    choices.push({ origin: item.origin, followingHamza: next.sound.origin, selected,
      options: optional ? ["madd", "qasr"] : ["madd"], counts: params.maddMunfasil });
    items.push(selected === "madd" ? { kind: "vowel", origin: item.origin, vowel: "fatha", length: "long", lexeme: "ana" } :
      { ...item, reason: "qalun-ana-qasr" });
  });
  return { ...reading, items, anaReadings: choices };
}

export function qalunAnaRules(reading: Reading): Annotation[] {
  const chars = [...reading.text];
  return (reading.anaReadings ?? []).map((choice): Annotation => {
    const name = { arabic: "ألف أنا", transliteration: "alif anā", english: "alif of anā" };
    const sounded = choice.selected === "madd";
    return { rule: sounded ? "madd-munfasil" : "silent", name,
      range: [choice.origin.range[0], sounded && choice.followingHamza.source !== "following" ? choice.followingHamza.range[1] : choice.origin.range[1]],
      trigger: { letters: chars.slice(...choice.origin.range).join(""), description: name.english },
      derivation: sounded ? "the final alif of anā is retained before this hamzah" : "the final alif of anā is omitted before this kasrah hamzah",
      citation: { text: "shatibiyyah", lines: [521] }, waqfDependent: true, confidence: "certain",
      ...(sounded ? { counts: choice.counts } : {}), wajh: { selected: choice.selected, options: [...choice.options] } };
  });
}
