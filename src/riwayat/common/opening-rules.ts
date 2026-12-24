import type { Annotation } from "../../annotation.js";
import { AIN, ALEF, BEH, DAL, HAH, HEH, IKHFA_LETTERS, KAF, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, TAH, THAL, WAW, YANMU, YEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Reading, SoundOrigin } from "./phonology.js";
import { consonantBase, emitRule, localEnd, nextConsonant } from "./reading-rules.js";

const TWO = new Set([REH, HEH, YEH, TAH, HAH]);
const SIX = new Set([LAM, MEEM, SAD, KAF, SEEN, QAF, NOON]);
const FINAL = new Map([[LAM, MEEM], [MEEM, MEEM], [SAD, DAL], [KAF, 0x0641], [SEEN, NOON], [QAF, 0x0641], [NOON, NOON], [AIN, NOON]]);

export function openingRules(reading: Reading, params: RiwayahParams): Annotation[] {
  const out: Annotation[] = [], chars = [...reading.text];
  const names: { origin: SoundOrigin; base: number; lastIndex: number }[] = [];
  reading.items.forEach((item, i) => {
    if (item.kind !== "consonant" || !item.opening) return;
    const last = names.at(-1);
    if (last && last.origin.word === item.origin.word && last.origin.letter === item.origin.letter) last.lastIndex = i;
    else names.push({ origin: item.origin, base: chars[item.origin.range[0]]!.codePointAt(0)!, lastIndex: i });
  });
  names.forEach((name, i) => {
    if (name.base === ALEF) return;
    const nextName = names[i + 1]?.origin.word === name.origin.word ? names[i + 1] : undefined;
    const final = FINAL.get(name.base);
    // 281: the nūn of yā-sīn and nūn before the wāw of the next word.
    const afterNun = final === NOON && !nextName ? nextConsonant(reading, name.lastIndex) : undefined;
    const beforeWaw = afterNun?.sound.kind === "consonant" && afterNun.sound.base === WAW && !afterNun.crossedSakt;
    const treatment = (reading.verseRef?.surah === 68 ? params.noonQalam : params.noonYasin) ?? "izhar";
    // Tuḥfah 52: heavy wherever the end of the name merges, light elsewhere.
    const merged = beforeWaw && treatment === "idgham" ||
      !!nextName && (final === MEEM && nextName.base === MEEM || final === NOON && YANMU.has(nextName.base));
    if (TWO.has(name.base) || SIX.has(name.base) || name.base === AIN) {
      const rule = TWO.has(name.base) ? "madd-tabii" : merged ? "madd-lazim-harfi-muthaqqal" : "madd-lazim-harfi-mukhaffaf";
      const annotation = emitRule(reading, rule, name.origin, name.origin.range[1]);
      annotation.counts = TWO.has(name.base) ? 2 : name.base === AIN ? (params.fawatihAyn ?? 6) : params.maddLazim;
      if (name.base === AIN) annotation.wajh = { selected: String(annotation.counts), options: ["6", "4"] };
      if (name.base === AIN && annotation.counts === 4) annotation.derivation = annotation.derivation.replace("six counts", "four counts, the second of the two ways of ʿayn");
      const junction = reading.openingJunctions?.find((choice) => choice.origin.word === name.origin.word && choice.origin.letter === name.origin.letter);
      if (junction) {
        annotation.counts = junction.selected;
        annotation.wajh = { selected: String(junction.selected), options: junction.options.map(String) };
        annotation.derivation = "the final mīm takes a helping fatḥah before the divine name; its preceding vowel may be lengthened or shortened";
        annotation.citation = { text: "shatibiyyah", lines: [176, 177] };
      }
      out.push(annotation);
    }
    // 276. The mīm of lām merges into mīm. Sīn's nūn before it is named below.
    if (nextName?.base === MEEM && final === MEEM) {
      const annotation = emitRule(reading, "idgham-shafawi", name.origin, nextName.origin.range[1], MEEM);
      annotation.citation = { text: "shatibiyyah", lines: [276] };
      out.push(annotation);
    }
    if (final === DAL && !nextName && params.saadDhikr === "idgham") {
      const next = nextConsonant(reading, name.lastIndex);
      if (next?.sound.kind === "consonant" && next.sound.base === THAL && !next.crossedSakt) {
        const annotation = emitRule(reading, "idgham-mutajanisayn", name.origin, localEnd(name.origin, next), THAL);
        annotation.citation = { text: "shatibiyyah", lines: [282] };
        out.push(annotation);
      }
    }
    if (final !== NOON) return;
    if (nextName && YANMU.has(nextName.base)) {
      out.push(emitRule(reading, "idgham-bighunnah", name.origin, nextName.origin.range[1], nextName.base));
    } else if (nextName && IKHFA_LETTERS.has(nextName.base)) {
      out.push(emitRule(reading, "ikhfa-haqiqi", name.origin, nextName.origin.range[1], nextName.base));
    } else if (!nextName) {
      const next = afterNun;
      if (next && beforeWaw) {
        const annotation = emitRule(reading, treatment === "idgham" ? "idgham-bighunnah" : "izhar-mutlaq",
          name.origin, treatment === "idgham" ? localEnd(name.origin, next) : name.origin.range[1], WAW);
        annotation.citation = { text: "shatibiyyah", lines: [281] };
        out.push(annotation);
      }
      else if (next?.sound.kind === "consonant" && IKHFA_LETTERS.has(next.sound.base) && !next.crossedSakt)
        out.push(emitRule(reading, "ikhfa-haqiqi", name.origin, localEnd(name.origin, next), next.sound.base));
    }
  });
  return out;
}

/** The clear mīm at the end of a letter's name (Tuḥfah 22): alif-lām-mīm-rā,
 * and an opening joined to the next verse. For a recitation that names it. */
export function openingMimRules(reading: Reading): Annotation[] {
  return reading.items.flatMap((item, index): Annotation[] => {
    if (item.kind !== "consonant" || !item.opening || item.base !== MEEM || !item.sakin) return [];
    const next = nextConsonant(reading, index);
    if (!next || next.crossedSakt || next.crossedWasl) return [];
    const base = consonantBase(next.sound);
    return base === MEEM || base === BEH ? [] : [emitRule(reading, "izhar-shafawi", item.origin, localEnd(item.origin, next), base)];
  });
}
