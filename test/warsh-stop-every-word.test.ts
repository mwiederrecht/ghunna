/** Stops on every word of the text, judged by the aligned Ḥafṣ words and by
 * the forms found in the text itself, not by a list of places. */
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { tokenize, type Letter, type Word } from "../src/tokenizer.js";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const rows: { sura_no: number; aya_no: number }[] = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
const corpus = rows.length ? loadRiwayahCorpus(rows as never) : undefined;
const [MEEM, HEH, TEH, MARBUTA, KAF, ALEF, WASL, DAGGER] = [0x0645, 0x0647, 0x062a, 0x0629, 0x0643, 0x0627, 0x0671, 0x0670];

type Site = { ref: string; s: number; a: number; word: Word; last: Letter; next?: Word; source?: Word; sourceNext?: Word };
function* sites(): Generator<Site> {
  const tanzil = new Map(CORPUS_LINES.split("\n").map(line => { const [s, a, text] = line.split("|"); return [`${s}|${a}`, text!] as const; }));
  for (const { sura_no: s, aya_no: a } of rows) {
    const words = tokenize(corpus!.get(s, a)!, { profile: "kfgqpc" }).words, source = alignedTanzilWords(corpus!, tanzil, s, a);
    for (const word of words) yield { ref: `${s}:${a}:${word.index}`, s, a, word, last: word.letters.at(-1)!,
      ...(words[word.index + 1] ? { next: words[word.index + 1]! } : {}), ...(source?.[word.index] ? { source: source[word.index]! } : {}),
      ...(source?.[word.index + 1] ? { sourceNext: source[word.index + 1]! } : {}) };
  }
}
const at = (x: Site) => annotateVerse(x.s, x.a, { corpus: corpus!, riwayah: WARSH_AZRAQ, stopAt: x.word.index }).annotations
  .filter(n => n.range[0] < x.word.end && n.range[1] > x.word.start);
const options = (x: Site) => at(x).find(n => n.rule === "waqf-vowel")?.wajh?.options ?? [];

describe.skipIf(!corpus)("stops on every word", () => {
  // 373 excepts the mīm of the plural. Ḥafṣ reads that mīm with sukūn before
  // a sounded letter, so a mīm which keeps its vowel there is the word's own.
  it("offers rawm and ishmām on every mīm which belongs to the word (370–373)", () => {
    const refused: string[] = [], own: string[] = [], plural: string[] = [];
    for (const x of sites()) {
      const before = x.word.letters.at(-2), end = x.source?.letters.at(-1), onset = x.sourceNext?.letters[0]?.base;
      if (x.last.base !== MEEM || !x.last.vowel || !before || before.vowel !== "damma" || ![KAF, TEH, HEH].includes(before.base) || end?.base !== MEEM) continue;
      if (onset === WASL) { if (options(x).length) plural.push(x.ref); continue; }
      if (end.vowel !== "damma") continue;
      own.push(x.ref);
      if (options(x).join() !== "sukun,rawm,ishmam") refused.push(x.ref);
    }
    expect(refused).toEqual([]);
    expect(plural).toEqual([]);
    expect(own.length).toBeGreaterThan(0);
  }, 60_000);

  // 372: the vowel must be lasting. Where the same form stands before a
  // sounded letter with the same kasrah, the kasrah before waṣl is not new.
  it("offers rawm on a hāʾ of the word's own whose kasrah is lasting (370, 372)", () => {
    const lasting = new Set<string>(), before: Site[] = [], refused: string[] = [];
    for (const x of sites()) {
      if (x.last.base !== HEH || x.last.vowel !== "kasra" || x.word.letters.at(-2)?.vowel !== "fatha") continue;
      if (x.next && ![ALEF, WASL].includes(x.next.letters[0]!.base) || !x.next) { lasting.add(tanwinSkeleton(x.word)); }
      else before.push(x);
    }
    const compared = before.filter(x => lasting.has(tanwinSkeleton(x.word)));
    for (const x of compared) if (!options(x).includes("rawm")) refused.push(x.ref);
    expect(refused).toEqual([]);
    expect(compared.length).toBeGreaterThan(0);
  }, 60_000);

  // 378: a feminine noun written with open tāʾ. It is a noun when the same
  // letters and vowels also occur with closed tāʾ.
  it("notes every feminine noun written with open tāʾ (376–378)", () => {
    const shape = (letters: readonly Letter[]) => letters.map(l => `${l.base}${l.vowel ?? ""}${l.shadda ? "+" : ""}`).join(" ");
    const strip = (word: Word) => { // wa-, fa-, bi-, ka- and li-, one or two of them
      const out = [word.letters.slice(0, -1)];
      for (let n = 1; n <= 2 && word.letters.length - 1 - n >= 2; n++)
        if (word.letters.slice(0, n).every(l => [0x0648, 0x0641, 0x0628, 0x0643, 0x0644].includes(l.base) && l.vowel)) out.push(word.letters.slice(n, -1));
      return out.map(letters => shape(letters.map((l, i) => i ? l : { ...l, shadda: false })));
    };
    const closed = new Set<string>(), open: Site[] = [], missing: string[] = [];
    for (const x of sites()) {
      if (x.last.base === MARBUTA) for (const key of strip(x.word)) closed.add(key);
      if (x.last.base === TEH && !x.word.letters.some(l => [DAGGER, ALEF].includes(l.base) && l !== x.word.letters[0])) open.push(x);
    }
    const nouns = open.filter(x => x.last.vowel && strip(x.word).some(key => closed.has(key)));
    for (const x of nouns) {
      const notes = at(x).filter(n => n.rule === "waqf-ta-maftuha");
      if (notes.length !== 1) missing.push(`${x.ref} ${tanwinSkeleton(x.word)}`);
    }
    expect(missing).toEqual([]);
    expect(nouns.length).toBeGreaterThan(20);
  }, 60_000);

  // 370–372: a noun's tanwīn is its own vowel. Al-Taysīr p. 111 leaves arjihi out.
  it("refuses a final ḍammah or kasrah only where it is no vowel of the word", () => {
    const refused: string[] = [];
    for (const x of sites()) if ((x.last.tanwin === "damm" || x.last.tanwin === "kasr") && x.last.base !== MARBUTA &&
        !/(?:يوماذ|حيناذ)$/u.test(tanwinSkeleton(x.word)) && !options(x).includes("rawm")) refused.push(x.ref);
    expect(refused).toEqual([]);
    const noun = [...sites()].find(x => x.s === 24 && x.a === 7 && tanwinSkeleton(x.word) === "لعنت")!;
    expect(options(noun)).toEqual(["sukun", "rawm", "ishmam"]);
  }, 90_000);

  it("names both stops on kalimah at 7:136, whose spelling is disputed", () => {
    const x = [...sites()].find(y => y.s === 7 && y.a === 136 && tanwinSkeleton(y.word) === "كلمة")!;
    const note = at(x).find(n => n.rule === "waqf-ta-marbuta")!;
    expect(note.transmittedReadings?.map(r => r.reading)).toEqual(["ha", "ta"]);
  });

  // Abū Shāmah, p. 105 joins hādhihi to the pronoun, so 374 leaves it sukūn.
  it("treats the hāʾ of hādhihi like the pronoun after kasrah everywhere (374–375)", () => {
    const wrong: string[] = [];
    let count = 0;
    for (const x of sites()) if (/^[وفبلك]?هذه$/u.test(tanwinSkeleton(x.word))) {
      count++;
      if (options(x).join() !== "sukun,rawm (allow-all)") wrong.push(x.ref);
    }
    expect(wrong).toEqual([]);
    expect(count).toBeGreaterThan(40);
    const here = tokenize(corpus!.get(2, 34)!, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === "هذه")!;
    const ask = (stopHaKinayah: "restricted" | "allow-all") => annotateVerse(2, 34, { corpus: corpus!, stopAt: here.index, riwayah: { ...WARSH_AZRAQ, stopVowel: "rawm", stopHaKinayah } });
    expect(() => ask("restricted")).toThrow(RangeError);
    expect(ask("allow-all").annotations.some(n => n.rule === "rawm")).toBe(true);
  }, 60_000);

  // Abū Shāmah, p. 271: the second qāf stays at the stop, and so does the need for a vowel.
  it("offers rawm on yushāqqi (59:4), not on yushāqiqi (8:13)", () => {
    const found = [...sites()].filter(x => /^يشاقق?$/u.test(tanwinSkeleton(x.word)) && x.last.vowel === "kasra");
    expect(found.map(x => [x.last.shadda, options(x).includes("rawm")])).toEqual(found.map(x => [x.last.shadda, x.last.shadda]));
    expect(found.some(x => x.last.shadda)).toBe(true);
  }, 60_000);

  // Al-Nashr II, p. 122: a vowel which meets a sākin of its own word lasts,
  // since that sākin is still there at the stop. Only one which meets the next
  // word's sākin, takes its hamzah's vowel, or meets the tanwīn of idhin passes.
  it("refuses a kasrah only for a sākin outside the word, never for a doubled last letter (373)", () => {
    const doubled: string[] = [], inside: string[] = [];
    const OPENINGS = new Set([2, 3, 7, 10, 11, 12, 13, 14, 15, 19, 20, 26, 27, 28, 29, 30, 31, 32, 36, 38, 40, 41, 42, 43, 44, 45, 46, 50, 68]);
    let seen = 0;
    for (const x of sites()) {
      const vowel = x.last.vowel ?? (x.last.tanwin === "kasr" ? "kasra" : x.last.tanwin === "damm" ? "damma" : null);
      const opening = x.word.index === 0 && (x.a === 1 && OPENINGS.has(x.s) || x.s === 42 && x.a <= 2);
      if (!vowel || vowel === "fatha" || x.last.base === MARBUTA || opening) continue;
      if (x.last.shadda) { seen++; if (!options(x).includes("rawm")) doubled.push(x.ref); }
      const nextVowelled = !!x.next?.letters[0]?.vowel && ![ALEF, WASL].includes(x.next.letters[0].base);
      if (vowel === "kasra" && nextVowelled && !options(x).some(o => o.startsWith("rawm")) &&
          !/(?:يوماذ|حيناذ)$/u.test(tanwinSkeleton(x.word))) inside.push(`${x.ref} ${tanwinSkeleton(x.word)}`);
    }
    expect(doubled).toEqual([]);
    expect(inside).toEqual([]);
    expect(seen).toBeGreaterThan(1000);
  }, 120_000);
});
