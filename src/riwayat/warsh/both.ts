import type { Annotation } from "../../annotation.js";

/** Combine complete, independently derived readings without losing duplicates. */
export function mergeWarshModes(wasl: Annotation[], waqf: Annotation[]): Annotation[] {
  const remaining = new Set(waqf.map((_, index) => index));
  const result: Annotation[] = [];
  // Reserve equal readings first, even when several share a rule and span.
  const exact = new Map<number, number>();
  for (let j = 0; j < wasl.length; j++) {
    const same = [...remaining].find(i => JSON.stringify(wasl[j]) === JSON.stringify(waqf[i]));
    if (same !== undefined) { exact.set(j, same); remaining.delete(same); }
  }
  for (let j = 0; j < wasl.length; j++) {
    const connected = wasl[j]!;
    if (exact.has(j)) { result.push(connected); continue; }
    const related = [...remaining].find(i => {
      const stopped = waqf[i]!;
      return connected.rule === stopped.rule && connected.range[0] === stopped.range[0] && connected.range[1] === stopped.range[1];
    });
    if (related === undefined) {
      result.push({ ...connected, appliesIn: "wasl" });
      continue;
    }
    const stopped = waqf[related]!;
    remaining.delete(related);
    const { counts: _counts, wajh: _wajh, ...base } = connected;
    result.push({ ...base,
      derivation: `In connection: ${connected.derivation}; at a stop: ${stopped.derivation}`,
      waqfDependent: true,
      confidence: connected.confidence === "certain" && stopped.confidence === "certain" ? "certain" : "flagged",
      ...(connected.counts !== undefined && connected.counts === stopped.counts ? { counts: connected.counts } : {}),
      ...(connected.wajh && JSON.stringify(connected.wajh) === JSON.stringify(stopped.wajh) ? { wajh: connected.wajh } : {}),
      contexts: { wasl: connected, waqf: stopped },
    });
  }
  for (const i of remaining) result.push({ ...waqf[i]!, appliesIn: "waqf" });
  return result.sort((a, b) => a.range[0] - b.range[0]);
}
