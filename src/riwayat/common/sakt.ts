import type { Annotation } from "../../annotation.js";
import type { Reading, SoundOrigin } from "./phonology.js";
import { emitRule } from "./reading-rules.js";

function saktEntry(reading: Reading, origin: SoundOrigin): Annotation {
  const entry = emitRule(reading, "sakt", origin, origin.range[1]);
  const choice = reading.mergerChoices?.find((c) => c.selected === "sakt" && c.first.word === origin.word && c.first.letter === origin.letter);
  return choice ? { ...entry, derivation: "a short pause without breath keeps this hāʾ clear before the next one; merging the two is also transmitted",
    citation: { text: "shatibiyyah", lines: [...choice.poemLines] }, wajh: { selected: choice.selected, options: [...choice.options] } } : entry;
}

/** Sakt is a cited boundary, not a printed mark or a full stop. */
export function saktRules(reading: Reading): Annotation[] {
  const out: Annotation[] = [];
  let last: SoundOrigin | undefined;
  for (const item of reading.items) {
    if (item.kind === "word-boundary") {
      if (!item.stop && last && last.word === item.afterWord && reading.saktAfterWord?.has(item.afterWord))
        out.push(saktEntry(reading, last));
      last = undefined;
    } else if ("origin" in item && item.kind !== "omitted" && item.kind !== "unresolved") {
      last = item.origin;
    }
  }
  return out;
}
