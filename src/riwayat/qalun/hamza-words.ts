import { ALEF, ALEF_HAMZA_ABOVE, BEH, DAGGER_ALIF, FEH, HAMZA, HAMZAT_WASL, HEH, LAM, MEEM, NOON, REH, TEH, TEH_MARBUTA, WAW, YEH, YEH_HAMZA } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { FarshEntry } from "../common/farsh.js";
import type { LexicalChoice, MaddOverride, ReadingItem } from "../common/phonology.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { resolveWord } from "../common/resolve-word.js";
import { QALUN_READING_EXCEPTIONS } from "./reading-exceptions.js";

/* Words whose hamzah has a treatment of its own. */

/** Al-Wāfī on Shāṭibiyyah 638: Nāfiʿ softens the medial hamzah in
 * interrogative araʾayta and its inflections, not ordinary raʾayta. */
export function qalunAraayta(positions: readonly ReadingPosition[], start: boolean, stop: boolean):
  { items: ReadingItem[]; choice: LexicalChoice } | undefined {
  const prefix = positions[0] && [WAW, FEH].includes(positions[0]!.base) ? 1 : 0;
  const interveningFa = positions[prefix + 1]?.base === FEH ? 1 : 0;
  const hamzaIndex = prefix + interveningFa + 2;
  if (positions[prefix]?.base !== ALEF_HAMZA_ABOVE || positions[prefix + interveningFa + 1]?.base !== REH ||
      positions[hamzaIndex]?.base !== DAGGER_ALIF || positions[hamzaIndex + 1]?.base !== YEH || positions[hamzaIndex + 2]?.base !== TEH) return undefined;
  const normalized = positions.map((p, i) => i === hamzaIndex ? { ...p, base: HAMZA, vowel: "fatha" as const, sukun: false, silent: null } : p);
  const items = resolveWord(normalized, { start, stop })
    .map((item): ReadingItem => item.kind === "hamzah" && item.origin.letter === hamzaIndex ? { ...item, state: "softened" } : item);
  const h = positions[hamzaIndex]!;
  return { items, choice: { origin: { word: h.word, letter: h.letter, range: h.range }, rule: "hamzatayn-kalima",
    name: { arabic: "همز أرأيت", transliteration: "hamz araʾayta", english: "the hamzah of araʾayta" },
    selected: "tashil", options: ["tashil"], description: "Nāfiʿ softens the medial hamzah of interrogative araʾayta", poemLines: [638] } };
}

/** Al-Wāfī on Shāṭibiyyah 559–560: retain the alif and soften the hamzah. */
export const QALUN_HA_ANTUM: FarshEntry<"tashil"> = {
  everywhere: JSON.stringify([[HEH, "fatha", null, false], [DAGGER_ALIF, null, null, false], [ALEF, null, null, false],
    [NOON, null, null, false], [TEH, "damma", null, false], [MEEM, null, null, false]]),
  parameter: "fixed", readings: [{ name: "tashīl with alif", option: "tashil" }], poemLines: [559, 560],
};

export function qalunHaAntum(positions: readonly ReadingPosition[], start: boolean, stop: boolean, params: RiwayahParams):
  { items: ReadingItem[]; choice: LexicalChoice; madd: MaddOverride } | undefined {
  const bases = [HEH, DAGGER_ALIF, ALEF, NOON, TEH, MEEM];
  if (positions.length !== bases.length || positions.some((p, i) => p.base !== bases[i])) return undefined;
  if (params.maddMunfasil !== 2 && params.maddMunfasil !== 4) throw new RangeError("Qālūn munfaṣil must be 2 or 4");
  // Ghayth on Āl ʿImrān 66 and 119, al-Nashr on hāntum hāʾulāʾi: with a
  // separated madd of 4 this alif may be 2 or 4, because the hamzah after it
  // is softened. With a separated madd of 2 it is 2; it is never the longer.
  const length = params.haAntum ?? params.maddMunfasil;
  if (length !== 2 && length !== 4) throw new RangeError("Invalid length for hā antum");
  const normalized = positions.map((p, i) => i === 0 ? { ...p, vowel: "fatha" as const } :
    i === 2 ? { ...p, base: ALEF_HAMZA_ABOVE, vowel: "fatha" as const, sukun: false, silent: null } : p);
  const items = resolveWord(normalized, { start, stop })
    .map((item): ReadingItem => item.kind === "hamzah" && item.origin.letter === 2 ? { ...item, state: "softened" } : item);
  if (length > params.maddMunfasil) throw new RangeError("Hā antum cannot be longer than the separated madd");
  const h = positions[2]!, a = positions[1]!;
  return { items, choice: { origin: { word: h.word, letter: h.letter, range: h.range }, rule: "hamzatayn-kalima",
    name: { arabic: "همز هأنتم", transliteration: "hamz ha-antum", english: "the hamzah of hā antum" },
    selected: "tashil", options: ["tashil"], description: "the hamzah of hā antum is softened after the retained alif", poemLines: [559, 560] },
    madd: { origin: { word: a.word, letter: a.letter, range: a.range }, end: h.range[1], rule: "madd-munfasil", selected: length,
      options: [2, 4], poemLines: [559, 560], description: "the alif of hā antum is kept before the softened hamzah. Three sets are transmitted: both this and the separated madd 2; this 2 and the separated madd 4; both 4" } };
}

/** Al-Wāfī on Shāṭibiyyah 965–966: Qālūn realizes the hamzah and does
 * not pronounce the yāʾ written after it, in connection or at a stop. */
type Site = Extract<FarshEntry<"hamza-only">, { readonly surah: number }>;
export const QALUN_ALLAI: readonly Site[] = [
  { surah: 33, ayah: 4, word: 11, parameter: "fixed", readings: [{ name: "realized hamzah without final yāʾ", option: "hamza-only" }], poemLines: [965, 966] },
  { surah: 58, ayah: 2, word: 11, parameter: "fixed", readings: [{ name: "realized hamzah without final yāʾ", option: "hamza-only" }], poemLines: [965, 966] },
  ...[0, 11].map((word): Site => ({ surah: 65, ayah: 4, word, parameter: "fixed", readings: [{ name: "realized hamzah without final yāʾ", option: "hamza-only" }], poemLines: [965, 966] })),
];

export function qalunAllai(positions: readonly ReadingPosition[], start: boolean, stop: boolean):
  { items: ReadingItem[]; choice: LexicalChoice } | undefined {
  const offset = positions[0] && [WAW, FEH].includes(positions[0]!.base) ? 1 : 0;
  const bases = [ALEF, LAM, DAGGER_ALIF, YEH_HAMZA, YEH];
  if (positions.length !== offset + bases.length || bases.some((base, i) => positions[offset + i]?.base !== base)) return undefined;
  const normalized = positions.map((p, i) => i === offset ? { ...p, base: HAMZAT_WASL, vowel: null, shadda: false, silent: null } :
    i === offset + 1 ? { ...p, vowel: "fatha" as const, shadda: true, silent: null } :
    i === offset + 3 ? { ...p, vowel: "kasra" as const, shadda: false, silent: null } :
    i === offset + 4 ? { ...p, vowel: null, tanwin: null, shadda: false, sukun: false, silent: "always" as const } : p);
  const items = resolveWord(normalized, { start, stop });
  const y = positions[offset + 4]!;
  return { items, choice: { origin: { word: y.word, letter: y.letter, range: y.range }, rule: "silent",
    name: { arabic: "اللائي", transliteration: "al-lāʾī", english: "al-lāʾī" }, selected: "hamza-only", options: ["hamza-only"],
    description: "the hamzah is realized and the following written yāʾ is omitted", poemLines: [965, 966] } };
}

/** Al-Wāfī on 458–459: these two instances have yāʾ replacement only in
 * connection; on stopping Qālūn restores the hamzah. */
export const QALUN_NABI_JUNCTIONS: readonly Extract<FarshEntry<"ibdal-idgham" | "hamzah">, { readonly surah: number }>[] = [
  { surah: 33, ayah: 50, word: 32, parameter: "connection", readings: [{ name: "replacement and merger", option: "ibdal-idgham" }], poemLines: [458, 459] },
  { surah: 33, ayah: 53, word: 6, parameter: "connection", readings: [{ name: "replacement and merger", option: "ibdal-idgham" }], poemLines: [458, 459] },
];

export const QALUN_NABI: FarshEntry<"hamzah"> = { everywhere: "nabi-hamzah-family", parameter: "fixed",
  readings: [{ name: "realized hamzah", option: "hamzah" }], poemLines: [458, 459] };

/** The singular and plural lexical family has a sounded hamzah in Nāfiʿ's
 * ordinary reading. Identify its consonants and vowels, not the maddah. */
export function qalunNabi(positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  const root = positions.findIndex((p, i) => p.base === NOON && (p.vowel === "fatha" || (!p.vowel && !p.shadda)) &&
    positions[i + 1]?.base === BEH && positions[i + 1]?.vowel === "kasra" &&
    ((positions[i + 2]?.base === YEH && positions[i + 3]?.base === HAMZA) ||
      (positions[i + 2]?.base === HAMZA && positions[i + 3]?.base === ALEF && positions[i + 4]?.base === HAMZA)));
  const nubuwwa = positions.some((p, i) => p.base === NOON && p.vowel === "damma" && p.shadda &&
    positions[i + 1]?.base === BEH && positions[i + 1]?.vowel === "damma" && positions[i + 2]?.base === WAW &&
    positions[i + 3]?.base === HAMZA && positions[i + 4]?.base === TEH_MARBUTA);
  if (root < 0 && !nubuwwa) return undefined;
  const prefix = positions[0] && [WAW, FEH, BEH].includes(positions[0]!.base) ? 1 : 0;
  const final = positions.at(-1), penultimate = positions.at(-2);
  const shiftedTanwin = final?.base === ALEF && final.tanwin === "fath" && penultimate?.base === HAMZA && !penultimate.tanwin;
  const normalized = positions.map((p, i) => {
    if (i === prefix && p.base === ALEF && positions[i + 1]?.base === LAM)
      return { ...p, base: HAMZAT_WASL, vowel: null, silent: null };
    if (shiftedTanwin && i === positions.length - 2) return { ...p, tanwin: "fath" as const };
    if (shiftedTanwin && i === positions.length - 1) return { ...p, tanwin: null };
    // A word-initial shaddah on nūn is supplied by a preceding merger, not
    // by the prophet lexeme; the shared merger pass reconstructs it.
    if (i === 0 && p.base === NOON) return { ...p, shadda: false };
    return p;
  });
  return resolveWord(normalized, { start, stop });
}

export function qalunNabiJunction(positions: readonly ReadingPosition[], start: boolean, stop: boolean):
  { items: ReadingItem[]; choice?: LexicalChoice } | undefined {
  if (positions.length !== 5 || ![ALEF, LAM].includes(positions[0]?.base ?? -1) ||
      [LAM, NOON, BEH, YEH].some((base, i) => positions[i + 1]?.base !== base)) return undefined;
  const normalized = positions.map((p, i) => i === 0 && p.base === ALEF ? { ...p, base: HAMZAT_WASL, vowel: null } :
    i === 4 && stop ? { ...p, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null } : p);
  const items: ReadingItem[] = [];
  for (const item of resolveWord(normalized, { start, stop })) {
    if ("origin" in item && item.origin.letter === 4 && !stop && item.kind === "consonant")
      items.push({ kind: "hamzah", origin: item.origin, base: HAMZA, state: "replaced", vowel: null });
    items.push(item);
    if ("origin" in item && item.origin.letter === 4 && stop && item.kind === "vowel" && item.length === "long")
      items.push({ kind: "hamzah", origin: item.origin, base: HAMZA, state: "realized", vowel: null,
        sourceVowel: "kasra", sourceTanwin: null, stopTail: true });
  }
  const y = positions[4]!;
  return { items, ...(!stop ? { choice: { origin: { word: y.word, letter: y.letter, range: y.range }, rule: "hamzatayn-kalimatayn" as const,
    name: { arabic: "النبيء", transliteration: "al-nabīʾ", english: "the hamzah of al-nabīʾ" },
    selected: "ibdal-idgham", options: ["ibdal-idgham"], description: "the hamzah is replaced by yāʾ and merged in connection",
    poemLines: [458, 459] } } : {}) };
}

/** Al-Wāfī on Shāṭibiyyah 866: replace the hamzah by yāʾ and merge it. */
export const QALUN_RIYAN: FarshEntry<"ibdal-idgham"> = { surah: 19, ayah: 74, word: 8, parameter: "fixed",
  readings: [{ name: "yāʾ replacement and merger", option: "ibdal-idgham" }], poemLines: [866] };

export function qalunRiyan(positions: readonly ReadingPosition[], start: boolean, stop: boolean):
  { items: ReadingItem[]; choice: LexicalChoice } | undefined {
  if (positions.length !== 4 || positions.some((p, i) => p.base !== [WAW, REH, YEH, ALEF][i])) return undefined;
  const normalized = positions.map((p, i) => i === 2 ? { ...p, vowel: null, tanwin: "fath" as const, shadda: true, silent: null } :
    i === 3 ? { ...p, vowel: null, tanwin: null, shadda: false, silent: null, sukun: false } : p);
  const items: ReadingItem[] = [];
  for (const item of resolveWord(normalized, { start, stop })) {
    if (item.kind === "consonant" && item.origin.letter === 2) items.push({ kind: "hamzah", origin: item.origin, base: YEH_HAMZA, state: "replaced", vowel: null });
    items.push(item);
  }
  const y = positions[2]!;
  return { items, choice: { origin: { word: y.word, letter: y.letter, range: y.range }, rule: "ibdal-hamzah",
    name: { arabic: "إبدال الهمز", transliteration: "ibdāl al-hamz", english: "hamzah replacement" },
    selected: "ibdal-idgham", options: ["ibdal-idgham"], description: "the hamzah is replaced with yāʾ and merged into the following yāʾ", poemLines: [866] } };
}

export type AhabaReading = "ya" | "hamza";
/** 862 gives Qālūn both. The hamzah stands first: al-Taysīr has the yāʾ from
 * al-Ḥulwānī, and al-Nashr says it names only the hamzah for Abū Nashīṭ, with
 * which al-Dānī read (Jāmiʿ al-bayān). */
export const QALUN_AHABA: FarshEntry<AhabaReading> = {
  surah: 19, ayah: 18, word: 5, parameter: "liAhaba",
  readings: [{ name: "li-ʾahaba", option: "hamza" }, { name: "li-yahaba", option: "ya" }], poemLines: [862],
};

export function qalunAhaba(positions: readonly ReadingPosition[], start: boolean, stop: boolean, selected: AhabaReading): ReadingItem[] | undefined {
  if (selected !== "ya" && selected !== "hamza") throw new RangeError("Unsupported li-ahaba reading");
  if (positions.length !== 4 || ![LAM, ALEF_HAMZA_ABOVE, HEH, BEH].every((base, i) => positions[i]?.base === base)) return undefined;
  const normalized = positions.map((p, i) => ({ ...p, base: i === 1 && selected === "ya" ? YEH : p.base,
    vowel: i === 0 ? "kasra" as const : "fatha" as const, tanwin: null, shadda: false, silent: null }));
  return resolveWord(normalized, { start, stop }, QALUN_READING_EXCEPTIONS);
}

export function qalunAhabaChoice(positions: readonly ReadingPosition[], selected: AhabaReading): LexicalChoice {
  const { word, letter, range } = positions[1]!;
  return { origin: { word, letter, range }, rule: "ibdal-hamzah",
    name: { arabic: "إبدال همز لأهب", transliteration: "ibdāl hamz li-ahaba", english: "substitution in li-ahaba" },
    selected, options: ["hamza", "ya"], description: selected === "ya" ? "the hamzah of li-ahaba is read as a moving yāʾ" : "li-ahaba is read with its hamzah", poemLines: [862] };
}
