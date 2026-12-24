import { readFileSync } from "node:fs";
import { annotateVerse, BAZZI, loadRiwayahCorpus, QUNBUL, tokenize, type Annotation, type RiwayahParams } from "../src/index.js";
import type { Reading, ReadingItem, RulePass } from "../src/riwayat/common/phonology.js";
import { BAZZI_PROFILE, QUNBUL_PROFILE } from "../src/riwayat/ibn-kathir/engine.js";
import type { Transmitter } from "../src/riwayat/ibn-kathir/lexical.js";

/** The output of the engine beside the printed signs, class by class. The
 * print is evidence only: the engine has not looked at these signs. */
const FILES = { bazzi: "vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", qunbul: "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json" };
export const corpus = (reader: Transmitter) => loadRiwayahCorpus(readFileSync(FILES[reader], "utf8"));
export const PARAMS: Record<Transmitter, RiwayahParams> = { bazzi: BAZZI, qunbul: QUNBUL };

/** Let the test runner breathe between two sūrahs. */
export const rest = () => new Promise<void>((resolve) => { setImmediate(resolve); });
/** Run `use` with a pass that shows the sounds behind the annotations. */
export async function withSounds(reader: Transmitter, use: (sounds: () => Reading) => Promise<void>): Promise<void> {
  let current: Reading | undefined;
  const passes = (reader === "bazzi" ? BAZZI_PROFILE : QUNBUL_PROFILE).passes as RulePass[];
  const watch: RulePass = (reading) => { current = reading; return []; };
  passes.push(watch);
  try { await use(() => current!); } finally { passes.splice(passes.indexOf(watch), 1); }
}

const has = (raw: readonly number[], ...signs: number[]) => signs.some((sign) => raw.includes(sign));
const NASAL = /^(izhar-(halqi|shafawi|mutlaq)|idgham|iqlab|ikhfa)/u;
type Item<K extends ReadingItem["kind"]> = Extract<ReadingItem, { kind: K }>;

/** Every disagreement as `class surah:ayah:word`, in the Meccan count. */
export async function disagreements(reader: Transmitter): Promise<{ found: string[]; agreed: Record<string, number> }> {
  const text = corpus(reader), found: string[] = [], agreed: Record<string, number> = {};
  const say = (name: string, same: boolean, at: string) => { if (same) agreed[name] = (agreed[name] ?? 0) + 1; else found.push(`${name} ${at}`); };
  await withSounds(reader, async (sounds) => {
    for (let surah = 1; surah <= 114; surah++) for (let ayah = (await rest(), 1); text.get(surah, ayah) !== undefined; ayah++) {
      const result = annotateVerse(surah, ayah, { corpus: text, riwayah: PARAMS[reader] }), chars = [...result.text].map((ch) => ch.codePointAt(0)!);
      const { items } = sounds(), end = text.get(surah, ayah + 1) === undefined, words = tokenize(result.text, { profile: "kfgqpc" }).words;
      const first = (start: number, test: (entry: Annotation) => boolean) => result.annotations.find((entry) => entry.range[0] === start && test(entry));
      for (const word of words) word.letters.forEach((letter, i) => {
        const at = `${surah}:${ayah}:${word.index}`, raw = chars.slice(letter.start, letter.end), last = i === word.letters.length - 1;
        // The last word of a sūrah is stopped on, the print joins it.
        const stopped = end && word.index === words.length - 1;
        const mine = items.filter((item): item is Extract<ReadingItem, { origin: unknown }> => "origin" in item && item.origin.word === word.index && item.origin.range[0] === letter.start);
        const long = mine.some((item) => item.kind === "vowel" && item.length === "long"), opening = mine.some((item) => "opening" in item && item.opening);
        const consonant = mine.find((item): item is Item<"consonant"> => item.kind === "consonant");
        const vowel = mine.filter((item): item is Item<"vowel"> => item.kind === "vowel" && item.length === "short").at(-1)?.vowel ?? null;
        const tanwin = mine.find((item): item is Item<"tanwin"> => item.kind === "tanwin")?.vowel ?? null;
        // One printed letter can stand for a hamzah and what follows it: the
        // alif with maddah of al-ākhirah, or a second hamzah without a letter.
        // A changed hamzah is printed without its vowel.
        const shared = mine.filter((item) => item.kind === "hamzah").length > 0 && (long || mine.filter((item) => item.kind === "hamzah" || item.kind === "consonant").length > 1);
        const changed = mine.some((item) => item.kind === "hamzah" && (item.state === "softened" || item.state === "replaced"));
        const rule = first(letter.start, (entry) => NASAL.test(entry.rule))?.rule ?? "none";
        // The text shown has no letter that the reading replaces by another.
        if (!/[اوىيٱلۥۦٰ]/u.test(String.fromCodePoint(letter.base))) say("letter", mine.some((item) => item.kind !== "omitted"), at);
        // 168–178: the maddah where a madd is longer than two counts.
        const longer = first(letter.start, (entry) => /^madd-/u.test(entry.rule) && (entry.counts ?? 0) > 2);
        if (longer?.rule !== "madd-arid-lissukun" && !(stopped && longer?.rule === "madd-lin")) say("maddah", has(raw, 0x0653) === !!longer || shared && long, at);
        if (opening) return;
        const small = letter.base === 0x06e5 || letter.base === 0x06e6;
        if (small && last && !stopped) say("link", long, at);
        if (stopped && last || stopped && i >= word.letters.length - 2) return;
        // The vowel of every letter.
        if (!mine.some((item) => item.kind === "wasl")) say("vowel", (letter.vowel ?? null) === vowel || has(raw, 0x06e2, 0x06ed) && !!tanwin || shared || changed, at);
        if (letter.tanwin || tanwin) {
          const iqlab = has(raw, 0x06e2, 0x06ed), open = has(raw, 0x0656, 0x0657, 0x065e);
          say("tanwin", iqlab ? rule === "iqlab" : open ? /^(idgham|ikhfa)/u.test(rule) : /^(izhar|none)/u.test(rule), at);
        }
        if (consonant && vowel === null && !tanwin && !long && !consonant.geminated) {
          const sukun = has(raw, 0x06e1, 0x0652);
          if (letter.base === 0x0646) say("nun", sukun ? /^izhar/u.test(rule) : has(raw, 0x06e2) ? rule === "iqlab" : /^(idgham|ikhfa)/u.test(rule), at);
          else if (letter.base === 0x0645) say("mim", sukun ? rule === "izhar-shafawi" : /^(idgham|ikhfa)/u.test(rule), at);
          else say("sakin", sukun === !consonant.mergedInto, at);
        }
        if (consonant && i === 0) say("first shaddah", letter.shadda === consonant.geminated, at);
        say("changed hamzah", has(raw, 0x06ec, 0x06ea, 0x06df) === changed, at);
      });
    }
  });
  return { found, agreed };
}

/** What the list of explained places leaves over, on either side. */
export async function unexplained(reader: Transmitter, explained: Readonly<Record<string, readonly string[]>>) {
  const { found, agreed } = await disagreements(reader), known = new Set(Object.values(explained).flat());
  return { agreed, left: [...new Set(found)].filter((entry) => !known.has(entry)), stale: [...known].filter((entry) => !found.includes(entry)) };
}
