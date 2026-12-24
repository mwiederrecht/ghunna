import type { Annotation, HafsRuleId } from "../../annotation.js";
import { BEH, HAMZA_FAMILY, IKHFA_LETTERS, LAM_REH, MEEM, NOON, THROAT_LETTERS, YANMU } from "../../chars.js";
import type { Merger, Reading } from "./phonology.js";
import { consonantBase, emitRule, localEnd, nextConsonant } from "./reading-rules.js";

/** Rules for nūn sākinah, tanwīn and mīm sākinah on a resolved stream. */
export function nasalAnalysis(reading: Reading): { annotations: Annotation[]; mergedTargets: ReadonlySet<string>; mergers: readonly Merger[] } {
  const out: Annotation[] = [];
  const mergedTargets = new Set<string>();
  const mergers: Merger[] = [];
  reading.items.forEach((item, index) => {
    const tanwin = item.kind === "tanwin";
    const noon = item.kind === "consonant" && item.base === NOON && item.sakin && !item.geminated && !item.opening;
    const mim = item.kind === "consonant" && !item.greatMerger && item.base === MEEM && item.sakin && !item.geminated && !item.opening;
    if (!tanwin && !noon && !mim) return;
    if (!("origin" in item)) return;
    const next = nextConsonant(reading, index);
    if (!next) return;
    const target = next.sound, base = consonantBase(target);
    // The junction before a connecting hamzah gives the nasal a helping
    // vowel, so it is not a sākin nasal at that boundary.
    if (next.crossedWasl && (tanwin || noon)) return;
    if (next.crossedSakt) return;
    let rule: HafsRuleId | undefined;
    if (mim) rule = base === BEH ? "ikhfa-shafawi" : base === MEEM ? "idgham-shafawi" : "izhar-shafawi";
    else if (THROAT_LETTERS.has(base) || HAMZA_FAMILY.has(base)) rule = "izhar-halqi";
    else if (YANMU.has(base)) rule = !next.external && target.origin.word === item.origin.word ? "izhar-mutlaq" : "idgham-bighunnah";
    else if (LAM_REH.has(base)) rule = "idgham-bila-ghunnah";
    else if (base === BEH) rule = "iqlab";
    else if (IKHFA_LETTERS.has(base)) rule = "ikhfa-haqiqi";
    if (rule) {
      // At a verse end the entry still covers the seat that bears the tanwīn.
      const seat = reading.items[index + 1], bearing = tanwin && next.external && seat?.kind === "omitted" && seat.reason === "tanwin-seat" ? seat.origin.range[1] : undefined;
      out.push(emitRule(reading, rule, item.origin, bearing ?? localEnd(item.origin, next), base));
      if (rule === "idgham-bighunnah" || rule === "idgham-bila-ghunnah" || rule === "idgham-shafawi") {
        if (!next.external) mergedTargets.add(`${target.origin.word}:${target.origin.letter}`);
        mergers.push({ first: item.origin, second: target.origin, rule });
      }
    }
  });
  return { annotations: out, mergedTargets, mergers };
}

export function nasalRules(reading: Reading): Annotation[] { return nasalAnalysis(reading).annotations; }
