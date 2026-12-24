import type { Annotation } from "../../annotation.js";
import { QALQALAH_LETTERS } from "../../chars.js";
import type { Reading } from "./phonology.js";
import { emitRule, nextConsonant } from "./reading-rules.js";

export function qalqalah(reading: Reading, consumed: ReadonlySet<string>): Annotation[] {
  const out: Annotation[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind !== "consonant" || !QALQALAH_LETTERS.has(item.base)) return;
    const emit = (rule: "qalqalah-kubra" | "qalqalah-sughra") => {
      const annotation = emitRule(reading, rule, item.origin, item.origin.range[1]);
      // The written letter is ṣād; what echoes is the end of its name.
      if (item.opening) annotation.derivation = `the dāl that ends the name ṣād is one of quṭb jad and sākin ${rule === "qalqalah-kubra" ? "at this stop → strong" : "in connection → light"} qalqalah bounce`;
      out.push(annotation);
    };
    // The dāl that ends the name ṣād, inside the openings and at a stop.
    if (item.opening) {
      const boundary = reading.items[index + 1];
      // The qāf and ṭāʾ that begin a name move; a merged dāl is not heard (282).
      if (!item.sakin || item.mergedInto) return;
      emit(boundary?.kind === "word-boundary" && boundary.stop ? "qalqalah-kubra" : "qalqalah-sughra");
    }
    else if (item.stopTail && item.stopMethod !== "rawm") emit("qalqalah-kubra");
    else if (item.sakin && !item.geminated && !consumed.has(`${item.origin.word}:${item.origin.letter}`) && nextConsonant(reading, index))
      emit("qalqalah-sughra");
  });
  return out;
}
