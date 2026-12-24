import type { Annotation } from "../../annotation.js";
import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { boundariesFor, type Boundaries } from "./boundaries.js";

/** Run only concrete readings; retain different details at the same span. */
export function runModes(
  verse: TokenizedVerse,
  opts: Pick<AnnotateOptions, "mode" | "stopAt" | "startFresh">,
  run: (boundaries: Boundaries, mode: "continue" | "stop") => Annotation[],
): Annotation[] {
  const concrete = (mode: "continue" | "stop") => run(boundariesFor(verse, opts, mode), mode);
  if (opts.mode !== "both") return concrete(opts.mode ?? "continue");
  return mergeReadings(concrete("continue"), concrete("stop"));
}

function key(a: Annotation): string { return `${a.rule}:${a.range[0]}:${a.range[1]}`; }

/** Pair identical annotations first, then preserve changed details as contexts. */
export function mergeReadings(wasl: readonly Annotation[], waqf: readonly Annotation[]): Annotation[] {
  const used = new Set<number>();
  const matches = new Map<number, number>();
  const result: Annotation[] = [];
  // Reserve all exact matches before matching merely equal rule/range pairs.
  wasl.forEach((a, n) => {
    const index = waqf.findIndex((b, i) => !used.has(i) && key(a) === key(b) && JSON.stringify(a) === JSON.stringify(b));
    if (index >= 0) { matches.set(n, index); used.add(index); }
  });
  wasl.forEach((a, n) => {
    let index = matches.get(n);
    if (index === undefined) {
      index = waqf.findIndex((b, i) => !used.has(i) && key(a) === key(b));
      if (index >= 0) used.add(index);
    }
    if (index < 0) result.push({ ...a, appliesIn: "wasl" });
    else {
      const b = waqf[index]!;
      result.push(JSON.stringify(a) === JSON.stringify(b) ? a : { ...a, contexts: { wasl: a, waqf: b } });
    }
  });
  waqf.forEach((a, i) => { if (!used.has(i)) result.push({ ...a, appliesIn: "waqf" }); });
  return result.sort((a, b) => a.range[0] - b.range[0] || a.range[1] - b.range[1]);
}
