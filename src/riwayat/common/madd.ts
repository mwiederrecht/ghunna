import type { Annotation, HafsRuleId } from "../../annotation.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Reading } from "./phonology.js";
import { consonantBase, emitRule, localEnd, nextConsonant } from "./reading-rules.js";

/** Resolve competing causes in decreasing strength for ordinary long vowels.
 * Opening-letter names have independent source/range rules. */
export function maddRules(reading: Reading, params: RiwayahParams): Annotation[] {
  const out: Annotation[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind !== "vowel" || item.length !== "long" || item.opening || item.cause === "hamza-fasl") return;
    if (item.lexeme === "ana" && reading.anaReadings?.some((choice) => choice.origin.word === item.origin.word && choice.origin.letter === item.origin.letter)) return;
    const override = reading.maddOverrides?.find((choice) => choice.origin.word === item.origin.word && choice.origin.letter === item.origin.letter);
    if (override) {
      const annotation = emitRule(reading, override.rule, item.origin, override.end);
      annotation.counts = override.selected;
      annotation.wajh = { selected: String(override.selected), options: override.options.map(String) };
      annotation.citation = { text: "shatibiyyah", lines: [...override.poemLines] };
      annotation.derivation = override.description;
      out.push(annotation);
      return;
    }
    // An inclined alif at the end of suwan is the word's own, not the one
    // that stands for tanwīn (335, 337; al-Wāfī there).
    if (item.cause === "iwad" && item.quality) {
      const annotation = emitRule(reading, "madd-tabii", item.origin, item.origin.range[1]);
      annotation.counts = 2;
      annotation.derivation = "at a stop the tanwīn is dropped and the alif of the word returns → natural madd of two counts";
      out.push(annotation);
      return;
    }
    if (item.cause === "iwad") {
      const first = item.governingOrigin ?? item.origin;
      const origin = { ...first, range: [first.range[0], item.origin.range[1]] as const };
      const annotation = emitRule(reading, "madd-iwad", origin, item.origin.range[1]);
      annotation.counts = 2;
      out.push(annotation);
      return;
    }
    const changed = reading.crossHamzas?.find((pair) => pair.precedingMadd?.origin.word === item.origin.word && pair.precedingMadd.origin.letter === item.origin.letter)?.precedingMadd;
    if (changed) {
      const annotation = emitRule(reading, changed.rule, item.origin, changed.end, changed.nextBase);
      annotation.counts = changed.selected;
      annotation.wajh = { selected: String(changed.selected), options: changed.options.map(String) };
      out.push(annotation);
      return;
    }
    const next = nextConsonant(reading, index);
    const inWord = next && !next.external && next.sound.origin.word === item.origin.word;
    let rule: HafsRuleId = "madd-tabii", end = item.origin.range[1], nextBase: number | undefined;
    let counts = 2, stoppedMuttasil = false;
    if (inWord && next) {
      const sound = next.sound;
      nextBase = consonantBase(sound);
      if (sound.kind === "consonant" && sound.greatMerger && sound.greatMerger !== "rawm") {
        // 176 with 155: the sukūn of the great merger passes like a stop's.
        rule = "madd-arid-lissukun"; counts = params.maddArid ?? 2; end = sound.origin.range[1];
      } else if (sound.kind === "consonant" && (sound.geminated || (sound.sakin && (!sound.stopTail || sound.originalSakin)))) {
        rule = sound.geminated ? "madd-lazim-kalimi-muthaqqal" : "madd-lazim-kalimi-mukhaffaf";
        counts = params.maddLazim; end = sound.origin.range[1];
      } else if (sound.kind === "hamzah" && (sound.sourceVowel != null || sound.sourceTanwin != null)) {
        rule = item.particleBoundary ? "madd-munfasil" : "madd-muttasil";
        counts = item.particleBoundary ? params.maddMunfasil : params.maddMuttasil;
        if (rule === "madd-muttasil" && sound.stopTail && sound.stopMethod !== "rawm" && params.maddMuttasilStopOptions) {
          // Al-Nashr (I, 360): who does not count the stop, and stops short on
          // al-kitāb, keeps the connected length; who counts it fills this too.
          const counted = (params.maddArid ?? 2) > 2;
          counts = params.maddMuttasilStop ?? (counted ? Math.max(...params.maddMuttasilStopOptions) : params.maddMuttasil);
          if (!counted && params.maddArid === 2 && counts > params.maddMuttasil) throw new RangeError("The longer stop on a final hamzah does not go with the short stop on al-kitāb");
          if (!params.maddMuttasilStopOptions.includes(counts as 4 | 6)) throw new RangeError("Selected stopped muttaṣil duration is not available");
          stoppedMuttasil = true;
        }
        end = sound.origin.range[1];
      } else if (sound.kind === "consonant" && sound.stopTail && sound.stopMethod !== "rawm" && !sound.originalSakin) {
        rule = "madd-arid-lissukun"; counts = params.maddArid ?? 2; end = sound.origin.range[1];
      }
    } else if (next && !next.crossedSakt && !next.crossedWasl && next.sound.kind === "consonant" && next.sound.geminated && next.sound.origin.letter === 0) {
      // Only a lexically doubled first letter follows a long vowel here, as
      // in al-Bazzī's lā ttayammamū: the madd is full (526; al-Wāfī there).
      rule = "madd-lazim-kalimi-muthaqqal"; counts = params.maddLazim; end = localEnd(item.origin, next); nextBase = consonantBase(next.sound);
    } else if (next && !next.crossedSakt && !next.crossedWasl && next.sound.kind === "hamzah") {
      rule = "madd-munfasil"; counts = params.maddMunfasil; end = localEnd(item.origin, next); nextBase = consonantBase(next.sound);
    }
    if (rule === "madd-tabii") {
      for (let i = index - 1; i >= 0; i--) {
        const prev = reading.items[i]!;
        if (prev.kind === "word-boundary" || prev.kind === "verse-boundary") break;
        // The hamzah this vowel itself replaces is not one before it.
        if (prev.kind === "hamzah" && prev.state === "replaced" && prev.origin.word === item.origin.word && prev.origin.letter === item.origin.letter) continue;
        if (prev.kind === "hamzah" && prev.origin.word === item.origin.word || prev.kind === "wasl" && prev.state === "realized") { rule = "madd-badal"; break; }
        if (prev.kind === "consonant" && prev.origin.word === item.origin.word) break;
      }
    }
    const annotation = emitRule(reading, rule, item.origin, end, nextBase);
    annotation.counts = counts;
    if (rule === "madd-munfasil" && params.maddMunfasilOptions) {
      if (!params.maddMunfasilOptions.includes(counts)) throw new RangeError("Selected munfaṣil duration is not available");
      annotation.wajh = { selected: String(counts), options: params.maddMunfasilOptions.map(String) };
    }
    if (rule === "madd-arid-lissukun") annotation.wajh = { selected: String(counts), options: ["6", "4", "2"] };
    if (stoppedMuttasil) annotation.wajh = { selected: String(counts), options: params.maddMuttasilStopOptions!.map(String) };
    out.push(annotation);
  });
  return out;
}
