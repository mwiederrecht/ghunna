/** Ten points settled for Ḥafṣ, each answered for Warsh from its own source.
 * Every test goes over the whole text; the Ḥafṣ words serve as an outside view. */
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Annotation } from "../src/annotation.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotateVerse, type AnnotateVerseOptions } from "../src/verse.js";
import { tokenize, type Word } from "../src/tokenizer.js";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { tanwinSkeleton as skeleton } from "../src/riwayat/common/tanwin-key.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const rows: { sura_no: number; aya_no: number }[] = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
const corpus = rows.length ? loadRiwayahCorpus(rows as never) : undefined;
const [ALEF, WASL, LAM, WAW, HEH, MAKSURA, MARBUTA] = [0x0627, 0x0671, 0x0644, 0x0648, 0x0647, 0x0649, 0x0629];
const YEHS = [0x064a, 0x06d2, MAKSURA, 0x06e6], SILAH = [0x06e5, 0x06e6], HAMZAHS = [0x0621, 0x0623, 0x0624, 0x0625, 0x0626];

type Site = { ref: string; s: number; a: number; words: Word[]; word: Word; source?: Word };
const all: Site[] = [];
if (corpus) {
  const tanzil = new Map(CORPUS_LINES.split("\n").map(line => { const [s, a, text] = line.split("|"); return [`${s}|${a}`, text!] as const; }));
  for (const { sura_no: s, aya_no: a } of rows) {
    const words = tokenize(corpus.get(s, a)!, { profile: "kfgqpc" }).words, source = alignedTanzilWords(corpus, tanzil, s, a);
    for (const word of words) all.push({ ref: `${s}:${a}:${word.index}`, s, a, words, word, ...(source?.[word.index] ? { source: source[word.index]! } : {}) });
  }
}
const run = (x: Site, opts: AnnotateVerseOptions = {}) => annotateVerse(x.s, x.a, { corpus: corpus!, riwayah: WARSH_AZRAQ, ...opts }).annotations;
const within = (x: Site, found: Annotation[]) => found.filter(n => n.range[0] < x.word.end && n.range[1] > x.word.start && n.range[0] >= x.word.start);
const joined = (x: Site) => within(x, run(x));
const stopped = (x: Site) => within(x, run(x, { stopAt: x.word.index }));
const started = (x: Site) => within(x, run(x, x.word.index ? { stopAt: x.word.index - 1 } : { startFresh: true }));
const bad = (sites: Site[], ok: (x: Site) => boolean) => sites.filter(x => !ok(x)).map(x => x.ref);
const covers = (n: Annotation, at: number) => n.range[0] <= at && at < n.range[1];

describe.skipIf(!corpus)("ten points shared with Ḥafṣ", { timeout: 120_000 }, () => {
  it("1. reads the Name light after a dropped long ī and after tanwīn (363, 495)", () => {
    const names = all.filter(x => {
      const before = x.words[x.word.index - 1]?.letters, last = before?.at(-1);
      return /^الله$/u.test(skeleton(x.word)) && !!last && (before!.slice(-2).some(l => l.tanwin) ||
        YEHS.includes(last.base) && !last.vowel && before!.at(-2)?.vowel === "kasra");
    });
    expect(bad(names, x => joined(x).some(n => n.rule === "lam-jalalah-tarqiq") && !joined(x).some(n => n.rule === "lam-jalalah-tafkhim"))).toEqual([]);
    expect(names.length).toBeGreaterThan(20);
    // A stop on the word before it starts the Name afresh, with fatḥah and heavy lām (364).
    expect(bad(names, x => started(x).some(n => n.rule === "lam-jalalah-tafkhim"))).toEqual([]);
  });

  it("2. starts ittaqū, imshū, iqḍū, ibnū and iʾtū with kasrah and uttubiʿū with ḍammah (al-Jazariyyah 100–101)", () => {
    const starts = (pattern: RegExp) => all.filter(x => pattern.test(skeleton(x.word)) && x.word.letters[0]!.base === ALEF && x.source?.letters[0]?.base === WASL);
    const vowel = (x: Site) => started(x).find(n => n.rule === "hamzat-wasl" && n.range[0] === x.word.start)?.derivation.match(/(fatḥah|kasrah|ḍammah)/u)?.[1];
    const weak = starts(/^(?:اتقوا|امشوا|اقضوا|امضوا|ابنوا|ايتوا|ايتوني)$/u);
    expect(bad(weak, x => vowel(x) === "kasrah")).toEqual([]);
    expect(weak.length).toBeGreaterThan(30);
    const follow = starts(/^اتبع/u);
    expect(bad(follow, x => vowel(x) === (x.word.letters[1]!.vowel === "damma" ? "ḍammah" : "kasrah"))).toEqual([]);
    expect(follow.filter(x => x.word.letters[1]!.vowel === "damma").length).toBe(1); // 2:165
  });

  it("3. gives the article's labels only to an article, not to yuḍlilhu (6:39) (Tuḥfah 24)", () => {
    // In the Ḥafṣ words the article is written with waṣl, or as a second lām after li- and la-.
    const plain = all.filter(x => x.source && x.word.letters.some(l => l.base === LAM && !l.vowel) &&
      !/^[وفبكتءأل]*(?:ٱل|لل|ءال|آل|لءي)/u.test(x.source.letters.map(l => String.fromCodePoint(l.base)).join("")));
    expect(bad(plain, x => !joined(x).some(n => /^lam-(?:qamariyyah|shamsiyyah)$/u.test(n.rule)))).toEqual([]);
    expect(plain.some(x => /يضلله$/u.test(skeleton(x.word)))).toBe(true);
  });

  it("4. drops the link of the pronoun, and lengthens ilā, ʿalā, huwa and hiya at a stop (158–159, 168; al-Nashr I, p. 352)", () => {
    const linked = all.filter(x => SILAH.includes(x.word.letters.at(-1)!.base) && x.word.letters.at(-2)?.base === HEH);
    expect(bad(linked, x => {
      const link = x.word.letters.at(-1)!.start, found = stopped(x);
      return !found.some(n => n.counts !== undefined && covers(n, link)) && found.some(n => n.rule === "silent" && covers(n, link));
    })).toEqual([]);
    const long = all.filter(x => /^(?:الي|علي|هو|هي)$/u.test(skeleton(x.word)) && (x.word.letters.at(-1)!.base === MAKSURA || x.word.letters.at(-1)!.vowel === "fatha") && !x.word.letters.at(-1)!.shadda);
    expect(bad(long, x => stopped(x).filter(n => n.rule === "madd-tabii" && n.counts === 2 && n.range[1] >= x.word.letters.at(-1)!.start).length === 1)).toEqual([]);
    expect(long.length).toBeGreaterThan(500);
  }, 60_000);

  it("4. keeps four or six counts on shayʾ and sawʾ at a stop: for Warsh the hamzah lengthens the līn (179–181)", () => {
    const lin = all.filter(x => { const l = x.word.letters; return HAMZAHS.includes(l.at(-1)!.base) && !!l.at(-2) && [WAW, 0x064a, 0x06d2].includes(l.at(-2)!.base) && !l.at(-2)!.vowel && l.at(-3)?.vowel === "fatha"; });
    expect(bad(lin, x => stopped(x).filter(n => n.rule === "madd-lin-mahmuz" && n.counts === 4).length === 1 && !stopped(x).some(n => n.rule === "madd-lin"))).toEqual([]);
    expect(lin.length).toBeGreaterThan(100);
  }, 60_000);

  it("4. turns fatḥah tanwīn on a final hamzah into an alif at a stop, and cuts the opening letters off (177)", () => {
    const iwad = all.filter(x => HAMZAHS.includes(x.word.letters.at(-1)!.base) && x.word.letters.at(-1)!.tanwin === "fath");
    expect(bad(iwad, x => stopped(x).filter(n => n.rule === "madd-iwad").length === 1)).toEqual([]);
    expect(iwad.length).toBeGreaterThan(50);
    const NAMED = new Set([2, 3, 7, 10, 11, 12, 13, 14, 15, 19, 20, 26, 27, 28, 29, 30, 31, 32, 36, 38, 40, 41, 42, 43, 44, 45, 46, 50, 68]);
    const openings = all.filter(x => x.word.index === 0 && x.a === 1 && x.words.length > 1 && NAMED.has(x.s));
    expect(bad(openings, x => !run(x, { stopAt: 0 }).some(n => n.range[0] < x.word.end && n.range[1] > x.word.end))).toEqual([]);
    expect(openings.length).toBeGreaterThan(2);
  }, 60_000);

  it("5. merges the wāw of ʿaṣaw into wa-kānū and its like (276)", () => {
    const pairs = all.filter(x => {
      const next = x.words[x.word.index + 1], l = x.word.letters, waw = l.at(-1)!.base === ALEF && !l.at(-1)!.vowel ? l.at(-2) : l.at(-1);
      return next?.letters[0]?.base === WAW && waw?.base === WAW && !waw.vowel && l[l.indexOf(waw) - 1]?.vowel === "fatha";
    });
    expect(bad(pairs, x => run(x).some(n => n.rule === "idgham-mithlayn" && n.range[0] < x.word.end && n.range[1] > x.word.start))).toEqual([]);
    expect(pairs.length).toBeGreaterThan(20);
  });

  it("6. reads mujrāhā (11:41) with ḍammah and taqlīl, and aʿjamiyyun (41:43) with ibdāl or tashīl (314, 757; Ghayth, Fuṣṣilat)", () => {
    const mujraha = all.find(x => x.s === 11 && x.a === 41 && skeleton(x.word).startsWith("مجر"))!;
    expect(mujraha.word.letters[0]!.vowel).toBe("damma");
    expect(joined(mujraha).map(n => n.rule)).toContain("taqlil");
    // The only full inclination of Warsh is the hāʾ of Ṭā-Hā (739).
    expect(rows.filter(r => annotateVerse(r.sura_no, r.aya_no, { corpus: corpus!, riwayah: WARSH_AZRAQ }).annotations.some(n => n.rule === "imala-kubra")).map(r => `${r.sura_no}:${r.aya_no}`)).toEqual(["20:1"]);
    const ajami = all.find(x => x.s === 41 && x.a === 43 && /عجمي$/u.test(skeleton(x.word)))!;
    expect(joined(ajami).find(n => n.rule === "hamzatayn-kalima")?.wajh?.options).toEqual(["ibdal", "tashil"]);
  }, 60_000);

  it("7. offers neither rawm nor ishmām on tāʾ marbūṭah, the plural mīm or a passing vowel (373)", () => {
    const hinted = (x: Site) => stopped(x).some(n => n.rule === "waqf-vowel");
    const marbuta = all.filter(x => x.word.letters.at(-1)!.base === MARBUTA);
    expect(bad(marbuta, x => !hinted(x))).toEqual([]);
    // Ḥafṣ ends these words in sukūn, so Warsh's vowel comes from the next word.
    const passing = all.filter(x => { const l = x.word.letters.at(-1)!, h = x.source?.letters.at(-1); return !!l.vowel && !!h && h.base === l.base && h.sukun && skeleton(x.source!) === skeleton(x.word) && l.base !== HEH &&
      !(x.s === 12 && x.a === 12 && skeleton(x.word) === "يرتع"); }); // Nāfiʿ reads yartaʿi, whose yāʾ is dropped (775)
    expect(bad(passing, x => !hinted(x))).toEqual([]);
    expect(passing.length).toBeGreaterThan(100);
  }, 90_000);

  it("7. leaves the pronoun after ḍammah, kasrah, wāw or yāʾ to the wider opinion (374–375)", () => {
    const heavy = all.filter(x => {
      const l = x.word.letters.filter((c, i, w) => !(i === w.length - 1 && SILAH.includes(c.base))), ha = l.at(-1)!, before = l.at(-2);
      return ha.base === HEH && !!ha.vowel && ha.vowel !== "fatha" && !!before && !/(?:فوكه|وجوه|تكره)$/u.test(skeleton(x.word)) &&
        (before.vowel === "damma" || before.vowel === "kasra" || [WAW, 0x064a, 0x06d2].includes(before.base) && !before.vowel);
    });
    expect(bad(heavy, x => !stopped(x).some(n => n.wajh?.options.some(o => o === "rawm" || o === "ishmam")))).toEqual([]);
    expect(heavy.length).toBeGreaterThan(1000);
  }, 60_000);

  it("8. stops with tāʾ on every open tāʾ and keeps the note off verbs (376, 378)", () => {
    const noted = all.filter(x => x.word.letters.at(-1)!.base === 0x062a).filter(x => stopped(x).some(n => n.rule === "waqf-ta-maftuha"));
    expect(bad(noted, x => !x.word.letters.at(-1)!.sukun && /(?:رحمت|نعمت|امرات|سنت|لعنت|معصيت|كلمت|بقيت|قرت|فطرت|شجرت|جنت|ابنت)$/u.test(skeleton(x.word)))).toEqual([]);
    expect(bad(noted, x => stopped(x).find(n => n.rule === "waqf-ta-maftuha")!.derivation.includes("Nāfiʿ retains"))).toEqual([]);
    expect(bad(noted.filter(x => /^(?:لعنت|رحمت|نعمت)$/u.test(skeleton(x.word))), x => !x.word.letters.at(-3)!.vowel)).toEqual([]);
  }, 60_000);

  it("9. joins ʿiwajan, marqadinā, man rāqin and bal rāna without a silence (al-Wāfī on 830)", () => {
    const rule = (s: number, a: number, word: string, expected: string) => {
      const x = all.find(y => y.s === s && y.a === a && skeleton(y.word) === word)!, found = run(x);
      expect(found.some(n => n.rule === "sakt"), `${s}:${a}`).toBe(false);
      expect(found.some(n => n.rule === expected && covers(n, x.word.letters.at(-1)!.start) || n.rule === expected && n.range[0] >= x.word.start && n.range[0] < x.word.end), `${s}:${a}`).toBe(true);
    };
    rule(18, 1, "عوجا", "ikhfa-haqiqi");
    rule(36, 51, "مرقدنا", "madd-tabii");
    rule(75, 26, "من", "idgham-bila-ghunnah");
    rule(83, 14, "بل", "idgham-riwayah");
  });

  it("10. offers rawm on a hāʾ of the root, with ishmām on ḍammah (370–372)", () => {
    const root = all.filter(x => /(?:فوكه|وجوه|تكره|نتفقه|نفقه|وجه|[يت]نته)$/u.test(skeleton(x.word)) && ["damma", "kasra"].includes(x.word.letters.at(-1)!.vowel ?? "") && x.word.letters.at(-1)!.base === HEH && !/نفقه$/u.test(skeleton(x.word)));
    expect(bad(root, x => stopped(x).find(n => n.rule === "waqf-vowel")?.wajh?.options.join() === (x.word.letters.at(-1)!.vowel === "damma" ? "sukun,rawm,ishmam" : "sukun,rawm"))).toEqual([]);
    expect(root.length).toBeGreaterThan(5);
  });
});
