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

/** Yasri (89:4) and asri in the readings that never sound their yāʾ: its loss
 * still shows in the kasrah, so al-Nashr II, 110–111 allows a light rāʾ at the
 * stop beside the heavy one, and prefers it in yasri. */
function lostYa(reading: Reading, ra: { readonly origin: { readonly word: number }; readonly sourceVowel?: string | null }): boolean {
  if (ra.sourceVowel !== "kasra") return false;
  const word = reading.items.filter((x) => "origin" in x && x.origin.word === ra.origin.word && (x.kind === "consonant" || x.kind === "hamzah"));
  const key = word.map((x) => x.kind === "consonant" ? String.fromCodePoint(x.base) : x.kind === "hamzah" && x.state === "realized" ? "ء" : "").join("");
  return key === "يسر" && word[0]?.kind === "consonant" && word[0].sourceVowel === "fatha" || /^ف?ءسر$/u.test(key);
}

/** Why a rāʾ is light where neither its own kasrah nor one directly before it
 * is the reason (al-Shāṭibiyyah 356, 357). */
function lightBecause(reading: Reading, index: number): string | undefined {
  const item = reading.items[index]!;
  if (item.kind !== "consonant") return undefined;
  const own = reading.items.slice(index + 1).find((x) => x.kind === "vowel" || x.kind === "consonant" || x.kind === "hamzah" || x.kind === "tanwin");
  if (own?.kind === "vowel" && sameOrigin(own.origin, item.origin))
    return own.quality === "imala" || own.quality === "taqlil" ? "the vowel after it is inclined towards kasrah" : undefined;
  if (own?.kind === "tanwin" && sameOrigin(own.origin, item.origin)) return undefined;
  const previous = previousSound(reading, index, item.origin.word);
  if (previous?.item.kind === "vowel") return previous.item.quality === "imala" ? "sākinah at the stop after an inclined alif" : undefined;
  if (previous?.item.kind === "consonant" && previous.item.base === YEH) return "sākinah at the stop after a still yāʾ";
  return "sākinah at the stop, with only a still letter between it and a kasrah";
}

/** Basic rāʾ weight; recitation-specific options can replace this pass. */
export function raRules(reading: Reading, params?: RiwayahParams): Annotation[] {
  const out: Annotation[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind !== "consonant" || item.base !== REH) return;
    // Merged into another letter (yaghfir lakum) the rāʾ is not heard.
    const target = item.mergedInto && nextConsonant(reading, index)?.sound;
    if (target && (target.kind !== "consonant" || target.base !== REH)) return;
    if (item.geminated) out.push(emitRule(reading, "ra-takrir", item.origin, item.origin.range[1]));
    const ownVowel = vowelAfter(reading, index);
    let rule: HafsRuleId = ownVowel === "kasra" ? "ra-tarqiq" : "ra-tafkhim";
    let flagged = false;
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
            else rule = "ra-tafkhim";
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
      const yasr = !!reading.lexicalChoices?.some(c => c.rule === "ya-zaidah" && c.origin.word === item.origin.word &&
        c.selected === "hadhf") && previous?.item.kind === "consonant" && previous.item.base === SEEN ||
        !reading.lexicalChoices?.some(c => c.rule === "ya-zaidah" && c.origin.word === item.origin.word) && lostYa(reading, item);
      if (misr || qitr || yasr) {
        const preferred = misr ? params.raMisrStop : qitr ? params.raQitrStop : params.raZaidahStop;
        const normal = misr ? "tafkhim" : "tarqiq";
        const rawm = item.stopMethod === "rawm";
        const selected = rawm ? item.sourceVowel === "kasra" ? "tarqiq" : "tafkhim" : preferred ?? normal;
        const result = emitRule(reading, selected === "tarqiq" ? "ra-tarqiq" : "ra-tafkhim", item.origin, item.origin.range[1]);
        result.wajh = {selected, options: rawm ? [selected] : normal === "tarqiq" ? ["tarqiq","tafkhim"] : ["tafkhim","tarqiq"]};
        result.derivation = rawm ? "Rawm preserves the connected vowel and its weight." :
          yasr ? "Both weights are transmitted when the final yāʾ is omitted at a stop (al-Nashr II, 109–110)." :
          "Both weights are transmitted when a still emphatic intervenes between kasrah and the stopped rāʾ (al-Nashr, chapter on rāʾ).";
        out.push(result);
        return;
      }
    }
    const annotation = emitRule(reading, rule, item.origin, item.origin.range[1]);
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
    const why = params?.inputProfile === "kfgqpc" && rule === "ra-tarqiq" && !firqChoice && lightBecause(reading, index);
    if (why) annotation.derivation = `rāʾ ${annotation.trigger.letters}: ${why} → tarqīq`;
    out.push(annotation);
  });
  return out;
}
