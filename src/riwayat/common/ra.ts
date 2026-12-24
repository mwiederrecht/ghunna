import type { Annotation, HafsRuleId } from "../../annotation.js";
import { ISTILA_LETTERS, QAF, REH, SEEN, YEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Reading, ReadingItem } from "./phonology.js";
import { emitRule, nextConsonant } from "./reading-rules.js";

function sameOrigin(a: { word: number; letter: number }, b: { word: number; letter: number }): boolean {
  return a.word === b.word && a.letter === b.letter;
}
function vowelAfter(reading: Reading, index: number): "fatha" | "damma" | "kasra" | undefined {
  const item = reading.items[index];
  if (!item || !("origin" in item)) return undefined;
  for (let i = index + 1; i < reading.items.length; i++) {
    const x = reading.items[i]!;
    if (!("origin" in x) || !sameOrigin(item.origin, x.origin)) break;
    if (x.kind === "vowel" && x.length === "short") return x.quality === "imala" || x.quality === "taqlil" ? "kasra" : x.vowel;
    if (x.kind === "tanwin") return x.vowel === "fath" ? "fatha" : x.vowel === "damm" ? "damma" : "kasra";
  }
  return undefined;
}
function previousSound(reading: Reading, from: number, word: number): { item: ReadingItem; index: number } | undefined {
  for (let i = from - 1; i >= 0; i--) {
    const item = reading.items[i]!;
    if (item.kind === "word-boundary" || item.kind === "verse-boundary") return undefined;
    if ("origin" in item && item.origin.word !== word) return undefined;
    if (item.kind !== "omitted") return { item, index: i };
  }
  return undefined;
}

const VOWEL = { fatha: "fatḥah", damma: "ḍammah", kasra: "kasrah" } as const;
const LONG = { fatha: "a long ā", damma: "a long ū", kasra: "a long ī" } as const;

/** What this rāʾ stands on, as the ear meets it here. */
function cause(reading: Reading, index: number, own: "fatha" | "damma" | "kasra" | undefined, heavyLetterAfter: boolean): string {
  const item = reading.items[index]!;
  if (item.kind !== "consonant") return "";
  if (own) {
    const vowel = reading.items.slice(index + 1).find((x) => x.kind === "vowel" && sameOrigin(item.origin, x.origin));
    if (vowel?.kind === "vowel" && (vowel.quality === "imala" || vowel.quality === "taqlil")) return "its vowel inclines";
    return `it has ${VOWEL[own]}`;
  }
  const still = item.stopTail ? "sākin at this stop" : "sākin", previous = previousSound(reading, index, item.origin.word);
  if (!previous) return still;
  if (previous.item.kind === "wasl") return `${still} after a connecting hamzah, whose kasrah is not the word's own`;
  if (previous.item.kind === "vowel") {
    const { vowel, length, quality } = previous.item;
    return `${still} after ${quality === "imala" || quality === "taqlil" ? "an inclined alif" : length === "long" ? LONG[vowel] : VOWEL[vowel]}${heavyLetterAfter ? ", but before a heavy letter" : ""}`;
  }
  if (previous.item.kind === "consonant" && previous.item.base === YEH) return `${still} after a still yāʾ`;
  const before = previousSound(reading, previous.index, item.origin.word)?.item;
  return `${still} after a still letter${before?.kind === "vowel" ? ` with ${VOWEL[before.vowel]} before it` : before?.kind === "wasl" ? " at the head of the word" : ""}`;
}

/** Asri, fa-sri, yasri: the yāʾ after this rāʾ is gone and its kasrah stays. */
function lostYa(reading: Reading, ra: Extract<ReadingItem, { kind: "consonant" }>): "yasri" | "fa-sri" | "sri" | undefined {
  if (ra.sourceVowel !== "kasra") return undefined;
  const key = reading.items.flatMap((x) => !("origin" in x) || x.origin.word !== ra.origin.word ? [] : x.kind === "wasl" ? ["ٱ"] :
    x.kind === "hamzah" ? ["ء"] : x.kind === "consonant" ? [String.fromCodePoint(x.base)] : []).join("");
  if (key === "يسر") return "yasri";
  return /^ف[ٱء]سر$/u.test(key) || key === "ءسر" ? "fa-sri" : key === "ٱسر" ? "sri" : undefined;
}

/** 357: a stop with rawm keeps the vowel, and with it the weight in connection. */
function withRawmWeight(annotation: Annotation, item: ReadingItem): Annotation {
  if (item.kind !== "consonant" || !item.stopTail || item.stopMethod === "rawm") return annotation;
  const vowel = item.sourceVowel ?? (item.sourceTanwin === "kasr" ? "kasra" : item.sourceTanwin === "damm" ? "damma" : undefined);
  if (vowel !== "kasra" && vowel !== "damma") return annotation;
  annotation.derivation += `; a stop with rawm keeps its ${VOWEL[vowel]} and its weight in connection, ${vowel === "kasra" ? "light" : "heavy"}`;
  annotation.otherCitations = [...annotation.otherCitations ?? [], { text: "shatibiyyah", lines: [357] }];
  return annotation;
}

/** Basic rāʾ weight; recitation-specific options can replace this pass. */
export function raRules(reading: Reading, params?: RiwayahParams): Annotation[] {
  const out: Annotation[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind !== "consonant" || item.base !== REH) return;
    // Merged into another letter (yaghfir lakum) the rāʾ is not heard.
    const target = item.mergedInto && nextConsonant(reading, index)?.sound;
    if (target && (target.kind !== "consonant" || target.base !== REH)) return;
    // In a full great merger only the second rāʾ sounds, with its own weight
    // (118). With rawm the first keeps part of its vowel and is weighed by it.
    if (item.greatMerger === "merged") return;
    if (item.geminated) out.push(emitRule(reading, "ra-takrir", item.origin, item.origin.range[1]));
    const ownVowel = vowelAfter(reading, index);
    let rule: HafsRuleId = ownVowel === "kasra" ? "ra-tarqiq" : "ra-tafkhim";
    let flagged = false;
    let heavyLetterAfter = false;
    let firqChoice: "tarqiq" | "tafkhim" | undefined;
    if (!ownVowel) {
      const previous = previousSound(reading, index, item.origin.word);
      if (previous?.item.kind === "vowel" && (previous.item.vowel === "kasra" || previous.item.quality === "imala")) {
        rule = "ra-tarqiq";
        if (!item.stopTail) {
          const next = nextConsonant(reading, index);
          if (next && !next.external && next.sound.origin.word === item.origin.word && next.sound.kind === "consonant" && ISTILA_LETTERS.has(next.sound.base)) {
            const nextVowel = vowelAfter(reading, next.index) ?? next.sound.sourceVowel ??
              (next.sound.sourceTanwin === "kasr" ? "kasra" : next.sound.sourceTanwin === "damm" ? "damma" : next.sound.sourceTanwin === "fath" ? "fatha" : undefined);
            if (nextVowel === "kasra" && next.sound.base === QAF) {
              firqChoice = params?.raFirq ?? "tarqiq";
              rule = firqChoice === "tarqiq" ? "ra-tarqiq" : "ra-tafkhim";
            } else if (nextVowel === "kasra") flagged = true;
            else { rule = "ra-tafkhim"; heavyLetterAfter = true; }
          }
        }
      } else if (item.stopTail && previous?.item.kind === "consonant" && previous.item.sakin) {
        const before = previousSound(reading, previous.index, item.origin.word);
        if (previous.item.base === YEH || (before?.item.kind === "vowel" && before.item.vowel === "kasra")) {
          rule = ISTILA_LETTERS.has(previous.item.base) ? "ra-tafkhim" : "ra-tarqiq";
          flagged = ISTILA_LETTERS.has(previous.item.base);
        }
      } else if (item.stopTail && previous?.item.kind === "hamzah" && previous.item.vowel === null &&
          !previous.item.sourceVowel && !previous.item.sourceTanwin) {
        const before = previousSound(reading, previous.index, item.origin.word);
        if (before?.item.kind === "vowel" && before.item.vowel === "kasra") rule = "ra-tarqiq";
      } else if (!previous) flagged = true;
    }
    // Al-Nashr, chapter on rāʾ, cases 1 and 7. A still emphatic can
    // intervene between kasrah and rāʾ. The preferred stop follows waṣl.
    if (item.stopTail && params?.inputProfile === "kfgqpc") {
      const previous = previousSound(reading, index, item.origin.word);
      const emphatic = previous?.item.kind === "consonant" && previous.item.sakin && ISTILA_LETTERS.has(previous.item.base) ? previous : null;
      const vowelBefore = emphatic ? previousSound(reading, emphatic.index, item.origin.word) : null;
      const intervenes = vowelBefore?.item.kind === "vowel" && vowelBefore.item.vowel === "kasra";
      const qitr = intervenes && item.sourceVowel === "kasra", misr = intervenes && !qitr;
      // Al-Nashr II, 109–110, seventh note. Ani sri, read with waṣl, stands
      // between two kasrahs and is light; fa-sri and yasri have both weights.
      const lost = previous?.item.kind === "consonant" && previous.item.base === SEEN && previous.item.sakin ? lostYa(reading, item) : undefined;
      if (lost === "sri") {
        const light = emitRule(reading, "ra-tarqiq", item.origin, item.origin.range[1]);
        light.derivation = "the yāʾ after this rāʾ is dropped by the verb's form; its kasrah and the kasrah of the nūn before keep it light at a stop (al-Nashr II, 109–110)";
        out.push(light);
        return;
      }
      const yasr = !!lost;
      if (misr || qitr || yasr) {
        const preferred = misr ? params.raMisrStop : qitr ? params.raQitrStop : params.raZaidahStop;
        const normal = misr ? "tafkhim" : "tarqiq";
        const rawm = item.stopMethod === "rawm";
        const selected = rawm ? item.sourceVowel === "kasra" ? "tarqiq" : "tafkhim" : preferred ?? normal;
        const result = emitRule(reading, selected === "tarqiq" ? "ra-tarqiq" : "ra-tafkhim", item.origin, item.origin.range[1]);
        result.wajh = {selected, options: rawm ? [selected] : normal === "tarqiq" ? ["tarqiq","tafkhim"] : ["tafkhim","tarqiq"]};
        result.derivation = rawm ? "rawm keeps the vowel of connection and with it the weight (357)" :
          yasr ? "both weights are transmitted where the final yāʾ is left out at a stop (al-Nashr II, 109–110)" :
          "both weights are transmitted where a still heavy letter stands between kasrah and the stopped rāʾ (al-Wāfī on 355–357, al-Nashr on the rāʾ)";
        out.push(withRawmWeight(result, item));
        return;
      }
    }
    const annotation = emitRule(reading, rule, item.origin, item.origin.range[1]);
    annotation.derivation = `rāʾ ${annotation.trigger.letters}: ${cause(reading, index, ownVowel, heavyLetterAfter)} → ${rule === "ra-tarqiq" ? "tarqīq (light)" : "tafkhīm (heavy)"}`;
    const followingInclination = reading.inclinations?.find((choice) => choice.rule === "taqlil" &&
      choice.origin.word === item.origin.word && choice.origin.letter > item.origin.letter &&
      !reading.items.some((x) => (x.kind === "consonant" || x.kind === "hamzah") && x.origin.word === item.origin.word &&
        x.origin.letter > item.origin.letter && x.origin.letter <= choice.origin.letter) &&
      choice.options.includes("fath") && choice.options.includes("taqlil"));
    if (followingInclination) {
      const selected = followingInclination.selected === "taqlil" ? "tarqiq" : "tafkhim";
      const adjusted = emitRule(reading, selected === "tarqiq" ? "ra-tarqiq" : "ra-tafkhim", item.origin, item.origin.range[1]);
      adjusted.wajh = { selected, options: ["tafkhim", "tarqiq"] };
      adjusted.citation = { text: "shatibiyyah", lines: [...followingInclination.poemLines] };
      adjusted.derivation = "the rāʾ follows the selected fatḥ or taqlīl of the adjoining alif";
      out.push(adjusted);
      return;
    }
    if (firqChoice) {
      annotation.wajh = { selected: firqChoice, options: ["tarqiq", "tafkhim"] };
      annotation.citation = { text: "shatibiyyah", lines: [350, 351] };
    }
    if (flagged) annotation.confidence = "flagged";
    out.push(withRawmWeight(annotation, item));
  });
  return out;
}
