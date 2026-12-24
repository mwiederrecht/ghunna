import type { Annotation } from "../../annotation.js";
import { HEH, WAW, YEH } from "../../chars.js";
import type { Reading, ReadingItem, SoundOrigin } from "./phonology.js";
import { nextConsonant } from "./reading-rules.js";
import { isHadihiHa } from "./demonstrative-ha.js";

/** The recitation supplies lexical membership and any sourced exceptions. */
export interface HaKinayahPolicy {
  readonly isKinayah: (origin: SoundOrigin, reading: Reading) => boolean;
  readonly isRootHa?: (origin: SoundOrigin, reading: Reading) => boolean;
  /** Ibn Kathīr also links after a still letter (Shāṭibiyyah 159). */
  readonly linkAfterSakin?: boolean;
  readonly treatment?: (origin: SoundOrigin, reading: Reading) => "regular" | "sila" | "qasr";
  readonly choice?: (origin: SoundOrigin, reading: Reading) => { readonly selected: "sila" | "qasr"; readonly options: readonly ("sila" | "qasr")[] } | undefined;
  readonly poemLines?: (origin: SoundOrigin, reading: Reading) => readonly number[] | undefined;
  readonly stopApproach?: "restricted" | "allow-all";
}

/** Add or remove the link based on sounds and the supplied lexical table.
 * Unknown following context is left unchanged. */
export function withHaKinayah(reading: Reading, policy: HaKinayahPolicy): Reading {
  const replacements = new Map<number, ReadingItem>(), insertions = new Map<number, ReadingItem>();
  reading.items.forEach((item, index) => {
    // The hāʾ of hādhihi is treated like the pronoun (Abū Shāma on 158), so a
    // stop on it is under 374–375 too. `withHadihiSila` gives it its link.
    if (item.kind !== "consonant" || item.base !== HEH || (item.sourceVowel !== "damma" && item.sourceVowel !== "kasra") ||
        !policy.isKinayah(item.origin, reading) && !(item.stopTail && isHadihiHa(reading, index))) return;
    let previous: ReadingItem | undefined;
    for (let j = index - 1; j >= 0; j--) {
      const candidate = reading.items[j]!;
      if (candidate.kind === "word-boundary" || candidate.kind === "verse-boundary") break;
      if (candidate.kind !== "omitted") { previous = candidate; break; }
    }
    if (!previous || !("origin" in previous) || previous.origin.word !== item.origin.word) return;
    if (item.stopTail) {
      const restricted = previous.kind === "vowel" ? previous.vowel === "damma" || previous.vowel === "kasra" :
        previous.kind === "consonant" && !!previous.sakin && (previous.base === WAW || previous.base === YEH);
      const approach = policy.stopApproach ?? "restricted";
      replacements.set(index, { ...item, haKinayahStop: !restricted || approach === "allow-all" ? "allow" : "restricted",
        haKinayahStopDispute: restricted, haKinayahStopApproach: approach });
      return;
    }
    const beforeMoving = previous.kind === "vowel" && previous.length === "short";
    let nextIndex = index + 1, existing = -1;
    while (nextIndex < reading.items.length) {
      const candidate = reading.items[nextIndex]!;
      if ("origin" in candidate && candidate.origin.word === item.origin.word && candidate.origin.letter === item.origin.letter) { nextIndex++; continue; }
      if (candidate.kind === "vowel" && candidate.length === "long" && candidate.origin.word === item.origin.word && candidate.origin.letter === item.origin.letter + 1) {
        existing = nextIndex; nextIndex++; continue;
      }
      if (candidate.kind === "omitted" && candidate.reason === "written-ha-link" && candidate.origin.word === item.origin.word) {
        existing = nextIndex; nextIndex++; continue;
      }
      if (candidate.kind === "omitted" && candidate.origin.word === item.origin.word) { nextIndex++; continue; }
      break;
    }
    const boundary = reading.items[nextIndex];
    if (!boundary || boundary.kind !== "word-boundary" || boundary.stop) return;
    const next = nextConsonant(reading, nextIndex);
    if (!next || next.crossedSakt) return;
    const afterMoving = !next.crossedWasl && (next.sound.kind === "hamzah" ? next.sound.vowel !== null : !next.sound.sakin && !next.sound.geminated);
    const choice = policy.choice?.(item.origin, reading);
    if (choice && !choice.options.includes(choice.selected)) throw new RangeError("Selected hāʾ reading is not among its options");
    const override = choice?.selected ?? policy.treatment?.(item.origin, reading) ?? "regular";
    // Al-Bazzī links ʿanhu before his doubled tāʾ in ʿAbasa (533).
    const beforeDoubled = !next.crossedWasl && next.sound.kind === "consonant" && next.sound.geminated && !next.sound.sakin;
    const state = (afterMoving || override === "sila" && beforeDoubled) && (override === "sila" || (override === "regular" && (beforeMoving || policy.linkAfterSakin))) ? "sila" : "qasr";
    if (choice && state !== choice.selected) throw new RangeError("Selected hāʾ reading is incompatible with the following sound");
    const lines = policy.poemLines?.(item.origin, reading);
    replacements.set(index, { ...item, haKinayah: state, ...(choice ? { haKinayahOptions: choice.options } : {}), ...(lines ? { haKinayahLines: lines } : {}) });
    if (existing >= 0) {
      const original = reading.items[existing]!;
      if (state === "qasr" && "origin" in original) replacements.set(existing, { kind: "omitted", origin: original.origin, reason: "kinayah-qasr" });
      else if (original.kind === "vowel") replacements.set(existing, { ...original, cause: "sila-ha" });
      else if (state === "sila" && original.kind === "omitted") replacements.set(existing, { kind: "vowel", origin: original.origin,
        vowel: item.sourceVowel, length: "long", carrier: item.sourceVowel === "damma" ? "waw" : "ya", cause: "sila-ha" });
    } else if (state === "sila") {
      insertions.set(nextIndex, { kind: "vowel", origin: item.origin, vowel: item.sourceVowel, length: "long",
        carrier: item.sourceVowel === "damma" ? "waw" : "ya", cause: "sila-ha" });
    }
  });
  const items: ReadingItem[] = [];
  reading.items.forEach((item, index) => {
    const insertion = insertions.get(index);
    if (insertion) items.push(insertion);
    items.push(replacements.get(index) ?? item);
  });
  return { ...reading, items };
}

export function haKinayahRules(reading: Reading): Annotation[] {
  const chars = [...reading.text], out: Annotation[] = [];
  for (const [index, item] of reading.items.entries()) {
    if (item.kind !== "consonant") continue;
    if (item.haKinayahStopDispute && item.haKinayahStopApproach) {
      const name = { arabic: "الروم والإشمام في هاء الضمير", transliteration: "rawm wa-ishmām fī hāʾ al-ḍamīr", english: "pronominal hāʾ stop approaches" };
      out.push({ rule: "waqf-vowel", name, range: [item.origin.range[0], item.origin.range[1]],
        trigger: { letters: chars.slice(...item.origin.range).join(""), description: name.english },
        derivation: "the restricted approach excludes rawm and ishmām here; the other approach permits them where the vowel allows",
        citation: { text: "shatibiyyah", lines: [374, 375] }, waqfDependent: true, confidence: "certain",
        wajh: { selected: item.haKinayahStopApproach, options: ["restricted", "allow-all"] } });
    }
    if (!item.haKinayah) continue;
    const sila = item.haKinayah === "sila";
    // Ordinary qaṣr remains represented in the reading; report it only when
    // a sourced exception or transmitted alternative makes it informative.
    if (!sila && !item.haKinayahOptions && !item.haKinayahLines) continue;
    const demonstrative = sila && isHadihiHa(reading, index);
    const name = demonstrative ? { arabic: "صلة هاء هذه", transliteration: "ṣilat hāʾ hādhihi", english: "linked demonstrative hāʾ" } : sila ? { arabic: "صلة هاء الكناية", transliteration: "ṣilat hāʾ al-kināyah", english: "linked pronominal hāʾ" } :
      { arabic: "قصر هاء الكناية", transliteration: "qaṣr hāʾ al-kināyah", english: "unlinked pronominal hāʾ" };
    out.push({ rule: sila ? "sila-ha-kinayah" : "qasr-ha-kinayah", name, range: [item.origin.range[0], item.origin.range[1]],
      trigger: { letters: chars.slice(...item.origin.range).join(""), description: name.english },
      derivation: demonstrative ? "the demonstrative hāʾ links before a moving sound, as in Ibn Barrī's al-Durar line 55" : sila ? "the pronominal hāʾ is linked by the vowel selected by its context and recitation" : "the pronominal hāʾ is not linked in this context",
      citation: { text: "shatibiyyah", lines: item.haKinayahLines ? [...item.haKinayahLines] : [158, 159] }, waqfDependent: true, confidence: "certain",
      ...(item.haKinayahOptions ? { wajh: { selected: item.haKinayah, options: [...item.haKinayahOptions] } } : {}) });
  }
  return out;
}
