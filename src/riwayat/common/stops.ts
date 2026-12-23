import type { Annotation } from "../../annotation.js";
import { HEH, TEH_MARBUTA } from "../../chars.js";
import type { Reading } from "./phonology.js";
import { emitRule } from "./reading-rules.js";
import { isJalalahHeh } from "./article.js";

/** Stop alternatives on ordinary final consonants; special pronominal-hāʾ
 * policies require additional lexical data. */
export function stopRules(reading: Reading): Annotation[] {
  const out: Annotation[] = [];
  const chars = [...reading.text];
  for (let index = 0; index < reading.items.length; index++) {
    const item = reading.items[index]!;
    if ((item.kind !== "consonant" && item.kind !== "hamzah") || !item.stopTail) continue;
    const origin = item.origin;
    if (item.kind === "consonant" && item.sourceBase === TEH_MARBUTA) {
      const name = { arabic: "الوقف على هاء التأنيث", transliteration: "waqf ʿalā hāʾ al-taʾnīth", english: "stop on feminine hāʾ" };
      out.push({ rule: "waqf-ta-marbuta", name, range: [origin.range[0], origin.range[1]],
        trigger: { letters: chars.slice(...origin.range).join(""), description: name.english },
        derivation: "at a stop the feminine tāʾ marbūṭah is pronounced as hāʾ",
        citation: { text: "shatibiyyah", lines: [376, 377, 378] }, waqfDependent: true, confidence: "certain" });
    }
    // Shāṭibiyyah 373 excludes feminine hāʾ and plural mīm. Hāʾ al-kināyah
    // needs separate lexical restrictions; do not infer its alternatives.
    if (item.kind === "consonant" && ((item.sourceBase === HEH && item.haKinayahStop !== "allow" && !isJalalahHeh(reading, index)) || item.sourceBase === TEH_MARBUTA || item.mimJam === "stop")) continue;
    if (item.sourceVowel === "damma" || item.sourceTanwin === "damm") {
      const rawm = emitRule(reading, "rawm", origin, origin.range[1]), ishmam = emitRule(reading, "ishmam", origin, origin.range[1]);
      if (item.kind === "consonant" && item.haKinayahStop) {
        rawm.otherCitations = [{ text: "shatibiyyah", lines: [374, 375] }];
        ishmam.otherCitations = [{ text: "shatibiyyah", lines: [374, 375] }];
      }
      out.push(rawm, ishmam);
    } else if (item.sourceVowel === "kasra" || item.sourceTanwin === "kasr") {
      const rawm = emitRule(reading, "rawm", origin, origin.range[1]);
      if (item.kind === "consonant" && item.haKinayahStop) rawm.otherCitations = [{ text: "shatibiyyah", lines: [374, 375] }];
      out.push(rawm);
    }
  }
  return out;
}
