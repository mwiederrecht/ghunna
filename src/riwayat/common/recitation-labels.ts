import type { Annotation, RuleId } from "../../annotation.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Reading, RulePass } from "./phonology.js";
import { isJalalahLam } from "./article.js";
import { emitRule, nextConsonant } from "./reading-rules.js";

/* What every recitation other than Ḥafṣ names, and how. One phenomenon has
 * one label and one form of its options in all of them; the finished Ḥafṣ
 * engine keeps its own catalogue. Passes that add a label for a sound the
 * Ḥafṣ catalogue leaves out come first, the renaming of labels last. */

/** A long vowel dropped before a connecting hamzah (fī l-arḍ). The letter
 * is written and not heard, so the entry says so. */
export function droppedMaddRules(reading: Reading): Annotation[] {
  return reading.items.flatMap((item): Annotation[] => {
    if (item.kind !== "omitted" || item.reason !== "madd-before-wasl") return [];
    const annotation = emitRule(reading, "silent", item.origin, item.origin.range[1]);
    annotation.derivation = "this long vowel is dropped in connection before the sākin after the connecting hamzah, and returns at a stop";
    annotation.waqfDependent = true;
    return [annotation];
  });
}

/** The unwritten alif of the divine Name: natural madd in connection, and
 * open to two, four and six counts at a stop. */
export function divineNameMaddRules(reading: Reading, params: RiwayahParams): Annotation[] {
  return reading.items.flatMap((item, index): Annotation[] => {
    if (item.kind !== "consonant" || !isJalalahLam(reading, index)) return [];
    // An edition that writes the alif has it as a vowel of its own already.
    if (reading.items.some((other) => other.kind === "vowel" && other.length === "long" && other.origin.word === item.origin.word &&
        other.origin.letter === item.origin.letter + 1 && other.vowel === "fatha")) return [];
    const heh = nextConsonant(reading, index)?.sound;
    if (!heh) return [];
    const stopped = heh.kind === "consonant" && heh.stopTail && heh.stopMethod !== "rawm";
    const annotation = emitRule(reading, stopped ? "madd-arid-lissukun" : "madd-tabii", item.origin, stopped ? heh.origin.range[1] : item.origin.range[1]);
    annotation.derivation = `the Name has a long alif after its lām, which is not written${stopped ? "; the hāʾ after it is sākin at this stop" : ""}`;
    annotation.waqfDependent = true;
    annotation.counts = stopped ? params.maddArid ?? 2 : 2;
    if (stopped) annotation.wajh = { selected: String(annotation.counts), options: ["6", "4", "2"] };
    return [annotation];
  });
}

/** The first letter of a verse that carries a merger from the end of the
 * verse before it. Mergers alone are reported there: in ikhfāʾ, iqlāb and
 * iẓhār the first letter itself does not change. */
export function incomingMergerRules(reading: Reading): Annotation[] {
  const first = reading.items.findIndex((item) => item.kind === "consonant" || item.kind === "hamzah");
  const target = reading.items[first];
  if (target?.kind !== "consonant" || target.origin.word !== 0) return [];
  const merger = reading.preceding?.mergers?.find((m) => m.second.source === "following" && m.second.word === 0 && m.second.letter === target.origin.letter);
  if (!merger) return [];
  const annotation = emitRule(reading, merger.rule, target.origin, target.origin.range[1], target.base);
  annotation.derivation = "the end of the preceding verse merges into this first letter when the two verses are joined";
  annotation.waqfDependent = true;
  return [annotation];
}

export const RECITATION_PASSES: readonly RulePass[] = [droppedMaddRules, divineNameMaddRules, incomingMergerRules];

const WAQF = { arabic: "أوجه الوقف", transliteration: "awjuh al-waqf", english: "ways of stopping on the final vowel" };
const FAMILY: Partial<Record<RuleId, NonNullable<Annotation["idghamFamily"]>>> = {
  "idgham-mutajanisayn": "mutajanisayn", "idgham-mutaqaribayn": "mutaqaribayn" };

/** Madd texts speak of the lengths this entry has, not of every recitation. */
function withLengths(a: Annotation): Annotation {
  if (!a.rule.startsWith("madd-") || a.counts === undefined) return a;
  const plain = (text: string) => text.replace(/ \((?:4–5|6) counts\)$/u, "");
  const others = (a.wajh?.options ?? []).filter((option) => /^\d$/u.test(option) && option !== String(a.counts));
  const lengths = `${a.counts} counts${others.length ? `, also transmitted with ${others.join(" and ")}` : ""}`;
  const ranged = a.rule === "madd-muttasil" || a.rule === "madd-munfasil", choice = a.rule.startsWith("madd-lazim") && others.length > 0;
  if (!ranged && !choice) return a;
  return { ...a, name: { ...a.name, english: plain(a.name.english) }, trigger: { ...a.trigger, description: plain(a.trigger.description) },
    derivation: a.derivation.includes("(4–5 counts)") ? a.derivation.replace("(4–5 counts)", `of ${lengths}`) : `${a.derivation}; here ${lengths}` };
}

/** Give shared annotations the recitations' common names: the three ways of
 * stopping on one letter in one entry, mergers of different letters under
 * `idgham-riwayah` with their family, and lengths written with their unit. */
export function recitationLabels(annotations: readonly Annotation[], params: RiwayahParams): Annotation[] {
  const out: Annotation[] = [], stops = new Map<string, Annotation>();
  for (const given of annotations) {
    const a = withLengths(given);
    if (a.rule === "rawm" || a.rule === "ishmam") {
      const key = a.range.join(":"), known = stops.get(key);
      if (known) { known.wajh!.options.push(a.rule); continue; }
      const wanted = params.stopVowel ?? "sukun";
      const entry: Annotation = { rule: "waqf-vowel", name: WAQF, range: a.range, trigger: { ...a.trigger, description: WAQF.english },
        derivation: "the vowel this letter has in connection allows these ways of stopping on it",
        citation: { text: "shatibiyyah", lines: [367, 368, 369, 370, 372, 373] }, ...(a.otherCitations ? { otherCitations: a.otherCitations } : {}),
        waqfDependent: true, confidence: a.confidence, wajh: { selected: wanted, options: ["sukun", a.rule] } };
      stops.set(key, entry); out.push(entry);
      continue;
    }
    const family = FAMILY[a.rule], length = a.counts !== undefined && a.wajh && a.wajh.options.every((option) => /^\d$/u.test(option));
    out.push({ ...a, ...(family ? { rule: "idgham-riwayah" as const, idghamFamily: family } : {}),
      ...(length ? { wajh: { selected: `${a.wajh!.selected} ḥarakāt`, options: a.wajh!.options.map((option) => `${option} ḥarakāt`) } } : {}) });
  }
  // A selected way that this letter does not have falls back to sukūn.
  for (const entry of stops.values()) if (!entry.wajh!.options.includes(entry.wajh!.selected)) entry.wajh!.selected = "sukun";
  return out;
}
