import type { Transmitter } from "./great-idgham.js";

/** Al-Shāṭibiyyah 773–774 with al-Wāfī: the two performances of the
 * first nūn in lā taʾmannā. Al-Wāfī prefers ishmām; the medial silent
 * hamza follows the transmitter's rule on 216–217. */
export function laTamanna(transmitter: Transmitter): {
  hamza: "retain" | "replace-with-alif";
  nunReadings: readonly ["idgham-with-ishmam", "separate-with-ikhtilas"];
  lines: readonly number[];
} {
  return { hamza: transmitter === "susi" ? "replace-with-alif" : "retain",
    nunReadings: ["idgham-with-ishmam", "separate-with-ikhtilas"], lines: [216, 217, 773, 774] };
}

/** Al-Shāṭibiyyah 775–776 with al-Wāfī: Abū ʿAmr keeps the possessive
 * yāʾ and has three alif qualities, with fatḥ preferred. The yāʾ is moving
 * in continuation and sākin at a stop. Al-Wāfī on 176 gives six, four and
 * two counts before a consonant made sākin by stopping. */
export function yaBushraya(connected: boolean): {
  duri: readonly ["fath", "imala", "taqlil"];
  susi: readonly ["fath", "imala", "taqlil"];
  finalYa: "fatha" | "sukun";
  stopLengths: readonly [6, 4, 2] | null;
  hafs: "no-possessive-ya-fath";
  lines: readonly number[];
} {
  return { duri: ["fath", "imala", "taqlil"], susi: ["fath", "imala", "taqlil"],
    finalYa: connected ? "fatha" : "sukun", stopLengths: connected ? null : [6, 4, 2],
    hafs: "no-possessive-ya-fath", lines: [176, 775, 776] };
}
