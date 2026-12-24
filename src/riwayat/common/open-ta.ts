import { AIN, BEH, FEH, HAH, HEH, JEEM, KAF, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, TAH, TEH, YEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Reading, ReadingItem } from "./phonology.js";

/** Feminine lexical families written with open tāʾ, identified from their
 * sounds and vowels (Jazariyyah 93–99; al-Wāfī on Shāṭibiyyah 378). */
export function isKnownFeminineOpenTa(reading: Reading, word: number, letter: number): boolean {
  const consonants = reading.items.filter((item): item is Extract<ReadingItem, { kind: "consonant" }> =>
    item.kind === "consonant" && item.origin.word === word && item.origin.letter <= letter);
  const end = consonants.at(-1), a = consonants.at(-4), b = consonants.at(-3), c = consonants.at(-2);
  if (end?.base !== TEH || end.origin.letter !== letter) return false;
  if (a && b && c && a.origin.letter + 1 === b.origin.letter && b.origin.letter + 1 === c.origin.letter && c.origin.letter + 1 === letter &&
    ((a.base === REH && a.sourceVowel === "fatha" && b.base === HAH && !b.sourceVowel && c.base === MEEM && c.sourceVowel === "fatha") ||
    (a.base === NOON && a.sourceVowel === "kasra" && b.base === AIN && !b.sourceVowel && c.base === MEEM && c.sourceVowel === "fatha") ||
    (a.base === BEH && a.sourceVowel === "fatha" && b.base === QAF && b.sourceVowel === "kasra" && c.base === YEH && c.sourceVowel === "fatha" && c.geminated))) return true;
  const roots: readonly (readonly [number, string | null, boolean?])[][] = [
    [[SEEN, "damma"], [NOON, "fatha", true]], // sunnat
    [[LAM, "fatha"], [AIN, null], [NOON, "fatha"]], // laʿnat
    [[KAF, "fatha"], [LAM, "kasra"], [MEEM, "fatha"]], // kalimat
    [[MEEM, "fatha"], [AIN, null], [SAD, "kasra"], [YEH, "fatha"]], // maʿṣiyat
    [[QAF, "damma"], [REH, "fatha", true]], // qurrat
    [[FEH, "kasra"], [TAH, null], [REH, "fatha"]], // fiṭrat
    [[SHEEN, "fatha"], [JEEM, "fatha"], [REH, "fatha"]], // shajarat
    [[JEEM, "fatha"], [NOON, "fatha", true]], // jannat
    [[BEH, null], [NOON, "fatha"]], // ibnat, with initial waṣl
  ];
  const initialWasl = reading.items.some((item) => item.kind === "wasl" && item.origin.word === word && item.origin.letter < letter);
  return roots.some((root) => {
    const preceding = consonants.slice(-(root.length + 1), -1);
    if (preceding.length !== root.length || preceding.at(-1)!.origin.letter + 1 !== letter) return false;
    if (root[0]?.[0] === BEH && !initialWasl) return false;
    return root.every(([base, vowel, doubled], i) => {
      const sound = preceding[i]!;
      return sound.base === base && sound.sourceVowel === vowel && (doubled === undefined || !!sound.geminated === doubled) &&
        (i === 0 || preceding[i - 1]!.origin.letter + 1 === sound.origin.letter);
    });
  }) || (() => {
    // Imraʾat includes a sounded hamzah, which is not a consonant item.
    const sounds = reading.items.filter((item) => "origin" in item && item.origin.word === word &&
      (item.kind === "consonant" || item.kind === "hamzah"));
    const tail = sounds.slice(-4);
    return initialWasl && tail.length === 4 && tail[0]?.kind === "consonant" && tail[0].base === MEEM && !tail[0].sourceVowel &&
      tail[1]?.kind === "consonant" && tail[1].base === REH && tail[1].sourceVowel === "fatha" &&
      tail[2]?.kind === "hamzah" && tail[2].sourceVowel === "fatha" && tail[3]?.kind === "consonant" &&
      tail[3].base === TEH && tail[3].origin.letter === letter;
  })();
}

/** Ibn Kathīr, Abū ʿAmr and al-Kisāʾī stop with hāʾ on these feminine
 * words; the other readers retain the written tāʾ (al-Wāfī on 378). */
export function withFeminineOpenTaStop(reading: Reading, params: RiwayahParams): Reading {
  const selected = params.feminineOpenTaStop ?? "ta";
  if (selected !== "ta" && selected !== "ha") throw new RangeError("Unsupported open-tāʾ stop reading");
  if (selected === "ta") return reading;
  return { ...reading, items: reading.items.map((item): ReadingItem => item.kind === "consonant" && item.stopTail &&
    isKnownFeminineOpenTa(reading, item.origin.word, item.origin.letter) ? { ...item, base: HEH, feminineOpenTaStop: "ha" } : item) };
}
