import { describe, expect, it } from "vitest";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { ALEF, DAGGER_ALIF, FEH, HAMZAT_WASL, HAMZA_FAMILY, HEH, KAF, MEEM, TEH, WAW } from "../src/chars.js";
import { tokenize, type Word } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { stopRules } from "../src/riwayat/common/stops.js";

/** Every mīm with a vowel before a connecting hamzah, in the whole text. The
 * text itself tells the two kinds apart: the mīm of -hum, -kum, -tum and hāʾum
 * has a vowel nowhere but there, while a mīm of the word's own (yaḥkumu,
 * al-ʿalīmu) has it before any letter. */
const verses = CORPUS_LINES.split("\n").filter(Boolean).map(line => {
  const [surah, ayah, ...text] = line.split("|");
  return { place: `${surah}:${ayah}`, verse: tokenize(text.join("|")) };
});
const spelling = (word: Word) => word.letters.map((l, i) => `${l.base}${l.vowel ?? ""}${l.shadda && i ? "*" : ""}`).join(" ");
const moving = new Set<string>(), before: { place: string; index: number; verse: (typeof verses)[number]["verse"]; word: Word }[] = [];
for (const { place, verse } of verses) verse.words.forEach((word, index) => {
  const mim = word.letters.at(-1)!, next = verse.words[index + 1];
  if (mim.base !== MEEM || !mim.vowel || mim.vowel === "fatha" || !next) return;
  if (next.letters[0]!.base === HAMZAT_WASL) before.push({ place, index, verse, word }); else moving.add(spelling(word));
});
const hasSuffix = (word: Word) => {
  const mim = word.letters.at(-1)!, suffix = word.letters.at(-2)!, prior = word.letters.at(-3);
  if (mim.shadda) return false;
  if (suffix.base === HEH) return suffix.vowel === "damma" || suffix.vowel === "kasra";
  if (suffix.vowel !== "damma" || mim.vowel !== "damma" || !prior) return false;
  return suffix.base === KAF || suffix.base === TEH || HAMZA_FAMILY.has(suffix.base) && [ALEF, DAGGER_ALIF].includes(prior.base) && word.letters.at(-4)?.base === HEH;
};
const ways = ({ verse, index }: (typeof before)[number]) => {
  const reading = resolveReading(verse.text, readingInput(verse, boundariesFor(verse, { stopAt: index }, "continue"))), word = verse.words[index]!;
  return stopRules(reading).filter(a => (a.rule === "rawm" || a.rule === "ishmam") && a.range[0] >= word.start && a.range[0] < word.end).map(a => a.rule).join(" ");
};

describe("a stop on a mīm with a vowel before hamzat al-waṣl (373)", () => {
  const plural = before.filter(({ word }) => hasSuffix(word) && !moving.has(spelling(word)));
  const own = before.filter(entry => !plural.includes(entry));
  it("offers neither rawm nor ishmām on any plural mīm", () => {
    expect(plural.length).toBeGreaterThan(600);
    expect(plural.filter(entry => ways(entry) !== "").map(({ place, word }) => `${place} ${spelling(word)}`)).toEqual([]);
    // Among them the doubled kāf and the hamzah before the mīm.
    expect(plural.some(({ word }) => word.letters.at(-2)!.base === KAF && word.letters.at(-2)!.shadda)).toBe(true);
    expect(plural.some(({ word }) => HAMZA_FAMILY.has(word.letters.at(-2)!.base))).toBe(true);
  }, 60_000);
  it("keeps both on a mīm of the word's own", () => {
    // Wa-, fa- aside, a command or particle whose mīm is still elsewhere in the
    // text (am, qum, fa-aqim wajhaka) only borrows its kasrah to join.
    const stem = (word: Word) => {
      const from = [WAW, FEH].includes(word.letters[0]!.base) && word.letters[0]!.vowel === "fatha" && word.letters.length > 3 ? 1 : 0;
      return spelling({ ...word, letters: word.letters.slice(from, -1) });
    };
    const still = new Set(verses.flatMap(({ verse }) => verse.words.filter(({ letters }) => {
      const last = letters.at(-1)!;
      return last.base === MEEM && !last.vowel && !last.tanwin && !last.shadda && letters.length > 1;
    }).map(stem)));
    const borrowed = own.filter(({ word }) => word.letters.at(-1)!.vowel === "kasra" && !word.letters.at(-1)!.shadda && still.has(stem(word)) && !moving.has(spelling(word)));
    expect(borrowed.filter(entry => ways(entry) !== "")).toEqual([]);
    const real = own.filter(entry => !borrowed.includes(entry));
    expect(real.length).toBeGreaterThan(100);
    expect(real.filter(entry => ways(entry) !== (entry.word.letters.at(-1)!.vowel === "damma" ? "rawm ishmam" : "rawm"))
      .map(({ place, word }) => `${place} ${String.fromCodePoint(...word.letters.map(l => l.base))}`)).toEqual([]);
  }, 60_000);
});
