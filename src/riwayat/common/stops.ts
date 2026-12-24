import type { Annotation } from "../../annotation.js";
import { HEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";
import type { Reading, ReadingItem } from "./phonology.js";
import { emitRule } from "./reading-rules.js";
import { isJalalahHeh } from "./article.js";
import { isKnownFeminineOpenTa } from "./open-ta.js";
import { isHadihiHa } from "./demonstrative-ha.js";

/** The restricted approach to pronominal hāʾ excludes rawm/ishmām only
 * after u/i and their wāw/yāʾ. In the other contexts it is available even
 * before a complete pronominal lexicon is supplied. */
export function haStopAvailable(reading: Reading, index: number): boolean {
  const current = reading.items[index];
  if (!current || !("origin" in current)) return false;
  // Tanwīn cannot attach to the suffixed pronoun: this hāʾ is a noun's
  // original final consonant and is outside the pronominal restriction.
  if (current.kind === "consonant" && (current.sourceTanwin || current.rootHa)) return true;
  const earlier: ReadingItem[] = [];
  for (let i = index - 1; i >= 0; i--) {
    const item = reading.items[i]!;
    if (item.kind === "word-boundary" || item.kind === "verse-boundary") break;
    if (item.kind !== "omitted") earlier.push(item);
  }
  // Hādhihi is a demonstrative, not the pronominal hāʾ governed by the
  // disputed restriction. Its final kasrah admits rawm.
  if (isHadihiHa(reading, index)) return true;
  const previous = earlier[0];
  if (previous?.kind === "vowel") return previous.vowel === "fatha";
  if (previous?.kind === "consonant" && previous.sakin) return previous.base !== WAW && previous.base !== YEH;
  return false;
}

/** Stop alternatives on ordinary final consonants; special pronominal-hāʾ
 * policies require additional lexical data. */
export function stopRules(reading: Reading): Annotation[] {
  const out: Annotation[] = [];
  const chars = [...reading.text];
  for (let index = 0; index < reading.items.length; index++) {
    const item = reading.items[index]!;
    if ((item.kind !== "consonant" && item.kind !== "hamzah") || !item.stopTail) continue;
    const origin = item.origin;
    // A recitation can add words of its own to the shared list, and marks them.
    if (item.kind === "consonant" && item.feminineOpenTaStop !== "ha" && isKnownFeminineOpenTa(reading, origin.word, origin.letter)) {
      const annotation = emitRule(reading, "waqf-ta-maftuha", origin, origin.range[1]);
      annotation.citation = { text: "shatibiyyah", lines: [376, 378] };
      if (item.feminineOpenTaStop === "ha") {
        annotation.name = { arabic: "الوقف بالهاء على التاء المرسومة مفتوحة", transliteration: "al-waqf bi-l-hāʾ ʿalā al-tāʾ al-maftūḥah", english: "stop with hāʾ on a tāʾ written open" };
        annotation.trigger = { ...annotation.trigger, description: annotation.name.english };
        annotation.derivation = `this feminine tāʾ is written open (${annotation.trigger.letters}): stopping here reads it as a sākin hāʾ`;
      }
      out.push(annotation);
    }
    if (item.kind === "consonant" && item.feminineOpenTaStop === "ha") {
      const name = { arabic: "الوقف على التاء المفتوحة بالهاء", transliteration: "al-waqf bi-l-hāʾ", english: "stop with hāʾ on an open tāʾ" };
      out.push({ rule: "waqf-ta-maftuha", name, range: [origin.range[0], origin.range[1]],
        trigger: { letters: chars.slice(...origin.range).join(""), description: name.english },
        derivation: "this feminine tāʾ is written open, and this reader still stops on it with hāʾ",
        citation: { text: "shatibiyyah", lines: [378] }, waqfDependent: true, confidence: "certain", wajh: { selected: "ha", options: ["ha"] } });
    }
    if (item.kind === "consonant" && item.sourceBase === TEH_MARBUTA) {
      const name = { arabic: "الوقف على هاء التأنيث", transliteration: "waqf ʿalā hāʾ al-taʾnīth", english: "stop on feminine hāʾ" };
      out.push({ rule: "waqf-ta-marbuta", name, range: [origin.range[0], origin.range[1]],
        trigger: { letters: chars.slice(...origin.range).join(""), description: name.english },
        derivation: "at a stop the feminine tāʾ marbūṭah is pronounced as hāʾ",
        citation: { text: "shatibiyyah", lines: [376, 377, 378] }, waqfDependent: true, confidence: "certain" });
    }
    // Shāṭibiyyah 373 excludes feminine hāʾ and plural mīm. Hāʾ al-kināyah
    // needs separate lexical restrictions; do not infer its alternatives.
    if (item.kind === "consonant" && ((item.sourceBase === HEH && item.haKinayahStop !== "allow" &&
        (item.haKinayahStop === "restricted" || (!isJalalahHeh(reading, index) && !haStopAvailable(reading, index)))) ||
        item.sourceBase === TEH_MARBUTA || item.feminineOpenTaStop === "ha" || item.mimJam === "stop")) continue;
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
