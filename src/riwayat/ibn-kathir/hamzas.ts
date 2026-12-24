import { WAW } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Vowel } from "../../tokenizer.js";
import type { CrossHamzaDecision, CrossHamzaPolicy, HamzaAction } from "../common/cross-hamza.js";
import type { InWordHamzaPolicy } from "../common/inword-hamza.js";
import type { Reading, ReadingItem, ReadingPass } from "../common/phonology.js";
import { nextConsonant } from "../common/reading-rules.js";
import { JOINED_WAW } from "./hamzas-in-word.js";
import { crossHamzaWays, SUI_SITES, SUI_WAYS, type CrossHamzaWay, type Following, type Vowel as PairVowel } from "./hamzas-across.js";
import type { Transmitter } from "./lexical.js";
import { chosen } from "./options.js";
import { kufanSite } from "./verses.js";

/** 183–201: the second hamzah is softened, with no alif between the two. */
export const inWordPolicy: InWordHamzaPolicy = (first, second, reading) => {
  if (!reading.verseRef || first.vowel !== "fatha" || first.origin.letter !== 0) return undefined;
  const vowel = second.vowel ?? second.sourceVowel;
  if (!vowel) return undefined;
  const at = reading.items.indexOf(second), after = reading.items.slice(at + 1).find((item) => item.kind !== "vowel" || item.length === "long");
  const third = vowel === "fatha" && after?.kind === "vowel" && after.origin.word === second.origin.word;
  const imam = nextConsonant(reading, at)?.sound;
  const aimmah = vowel === "kasra" && imam?.kind === "consonant" && imam.geminated && String.fromCodePoint(imam.base) === "م";
  return { action: vowel === "fatha" ? "soften-alif" : vowel === "kasra" ? "soften-ya" : "soften-waw", insertAlif: false,
    selected: "tashil-no-fasl", options: ["tashil-no-fasl"], poemLines: third ? [189, 1026] : aimmah ? [199] : [183, 184, 195, 196] };
};

/** 189–191 and 1076. Qunbul joins Firʿawnu and al-nushūru to a wāw with
 * fatḥah in place of the first hamzah. The second stays softened. */
export const joinedWaw = (reader: Transmitter): ReadingPass => (reading) => {
  const { surah, ayah } = reading.verseRef ?? {};
  if (reader !== "qunbul" || !surah || !ayah || ayah < 1) return reading;
  const lines = (word: number) => JOINED_WAW.get(kufanSite(reader, surah, ayah, word).site);
  const at = reading.items.findIndex((item) => item.kind === "hamzah" && item.origin.letter === 0 && item.state === "realized" && !!lines(item.origin.word));
  const first = reading.items[at];
  if (first?.kind !== "hamzah" || !joinedBefore(reading, at)) return reading;
  const items: ReadingItem[] = [...reading.items];
  items.splice(at, 1, { ...first, state: "replaced" }, { kind: "consonant", origin: first.origin, base: WAW, geminated: false, article: false, sakin: false, sourceVowel: "fatha" });
  return { ...reading, items, inWordHamzas: (reading.inWordHamzas ?? []).map((pair) => pair.first.word !== first.origin.word ? pair :
    { ...pair, selected: "ibdal-waw-tashil", options: ["ibdal-waw-tashil"], poemLines: lines(first.origin.word)!, action: "joined-waw" }) };
};
function joinedBefore(reading: Reading, at: number): boolean {
  const before = reading.items.slice(0, at).reverse().find((item) => item.kind !== "verse-boundary");
  if (before?.kind === "word-boundary") return !before.stop;
  const edge = [...reading.preceding?.items ?? []].reverse().find((item) => item.kind === "word-boundary");
  return edge?.kind === "word-boundary" && !edge.stop && !!reading.preceding;
}

const PAIR: Readonly<Record<Vowel, PairVowel>> = { fatha: "fath", kasra: "kasr", damma: "damm" };
const FIRST: Readonly<Record<CrossHamzaWay["first"], HamzaAction>> = { realised: "keep", dropped: "omit", softened: "soften-ya", "waw-merged": "keep" };
const softenTo = (vowel: Vowel): HamzaAction => vowel === "fatha" ? "soften-alif" : vowel === "kasra" ? "soften-ya" : "soften-waw";

/** What the second hamzah is followed by, read from the sounds. */
function following(reading: Reading, external: boolean, word: number, letter: number): Following {
  const items = (external ? reading.following : reading)!.items, at = items.findIndex((item) => item.kind === "hamzah" && item.origin.word === word && item.origin.letter === letter);
  const next = items.slice(at + 1).find((item) => !(item.kind === "vowel" && item.length === "short" && item.origin.letter === letter) && item.kind !== "omitted");
  if (next?.kind === "vowel" && next.length === "long") return next.carrier === "alif" ? "long-alif" : "moving";
  if (next?.kind !== "consonant") return "moving";
  // The nūn of ini-ttaqaytunna only takes a helping kasrah.
  return next.sakin || next.geminated ? "sakin" : next.originalSakin ? "incidental" : "moving";
}

/** 202–212. The table of hamzas-across.ts in the names of the shared core. */
export const crossPolicy = (reader: Transmitter): CrossHamzaPolicy => (first, second, reading, params): CrossHamzaDecision | undefined => {
  if (!reading.verseRef || !first.vowel || !second.vowel) return undefined;
  const external = second.origin.word === 0 && first.origin.word !== -1 && !reading.items.includes(second);
  const after = following(reading, external, second.origin.word, second.origin.letter);
  const { poemLines } = crossHamzaWays(reader, { first: PAIR[first.vowel], second: PAIR[second.vowel], following: after, afterLongWaw: false });
  if (first.vowel !== second.vowel) {
    if (second.vowel === "fatha") {
      const waw = first.vowel === "damma";
      return { first: "keep", second: waw ? "replace-waw" : "replace-ya", selected: waw ? "ibdal-waw" : "ibdal-ya", options: [waw ? "ibdal-waw" : "ibdal-ya"], poemLines };
    }
    if (first.vowel === "damma") {
      const waw = chosen(reader, params, "differentHamzaDammKasr") === "ibdal";
      return { first: "keep", second: waw ? "replace-waw" : "soften-ya", selected: waw ? "ibdal-waw" : "tashil", options: ["ibdal-waw", "tashil"], poemLines };
    }
    return { first: "keep", second: softenTo(second.vowel), selected: "tashil", options: ["tashil"], poemLines };
  }
  if (reader === "bazzi") {
    const dropped = first.vowel === "fatha", selected = params.maddBeforeChangedHamza ?? (dropped ? 2 : 4);
    const sui = !dropped && SUI_SITES.has(kufanSite(reader, reading.verseRef.surah, reading.verseRef.ayah, first.origin.word).site);
    return { first: dropped ? FIRST.dropped : softenTo(first.vowel), second: "keep", selected: dropped ? "isqat" : sui ? `tashil-${selected}` : "tashil",
      options: dropped ? ["isqat"] : sui ? SUI_WAYS : ["tashil"], poemLines: sui ? [203, 204, 205, 208] : poemLines,
      precedingMadd: { rule: dropped ? "madd-munfasil" : "madd-muttasil", selected, options: dropped ? [2, 4] : [4, 2], through: dropped ? "second" : "first" } };
  }
  return qunbulSame(params, after, poemLines, second.vowel);
};

/** 206–207. Softening first, then a long vowel in place of the hamzah. */
function qunbulSame(params: RiwayahParams, after: Following, poemLines: readonly number[], vowel: Vowel): CrossHamzaDecision {
  // Each way is named with the length it gives: six before a sākin, two
  // before a letter with a vowel, both where the sākin takes a passing vowel.
  const way = after === "long-alif" ? chosen("qunbul", params, "jaaAlHamza") : chosen("qunbul", params, "doubleHamzaWords");
  const lengths = after === "long-alif" ? [2, 6] : after === "incidental" ? [6, 2] : after === "sakin" ? [6] : [2];
  const options = ["tashil", ...lengths.map((n) => `ibdal-${n}`)];
  const selected = way === "tashil" ? way : after === "incidental" ? `ibdal-${chosen("qunbul", params, "sameHamzaMovingSakin")}` : after === "long-alif" ? way : options[1]!;
  if (selected === "tashil") return { first: "keep", second: softenTo(vowel), selected, options, poemLines };
  return { first: "keep", second: "replace-long", selected, options, poemLines,
    ...(lengths.length > 1 ? { replacementMadd: { selected: Number(selected.at(-1)), options: lengths } } : {}) };
}
