import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ALEF, HAMZAT_WASL, MEEM } from "../src/chars.js";
import type { Annotation } from "../src/annotation.js";
import { QALUN, type RiwayahParams } from "../src/riwayah.js";
import { tokenize, type Word } from "../src/tokenizer.js";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { annotateVerse } from "../src/verse.js";
import { annotateShared } from "../src/riwayat/common/core.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

/** The nine points mended in the frozen Ḥafṣ baseline, each asked again for
 * Qālūn. Verse numbers are his own count (KFGQPC). Lines are al-Shāṭibiyyah's
 * unless another book is named. */
const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")));
const bare = (text: string) => text.replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED\u08D0-\u08FF]/g, "");
const LEXICAL = new Map(CORPUS_LINES.split("\n").map(line => { const [surah, ayah, text] = line.split("|"); return [`${surah}:${ayah}`, text!]; }));
const lexicalVerse = (surah: number, ayah: number) => LEXICAL.get(`${surah}:${ayah}`);
type Boundary = "joined" | "stop" | "start";
/** The entries that touch the nth word of a verse with this undotted spelling. */
function on(surah: number, ayah: number, spelling: string, boundary: Boundary = "joined", params: Partial<RiwayahParams> = {}, nth = 0): Annotation[] {
  const text = corpus.get(surah, ayah)!, words = tokenize(text, { profile: "kfgqpc" }).words, chars = [...text];
  const word = words.filter(w => bare(chars.slice(w.start, w.end).join("")) === spelling)[nth];
  if (!word) throw new Error(`${surah}:${ayah} has no ${spelling}`);
  const at = words.indexOf(word), riwayah = { ...QALUN, ...params } as typeof QALUN;
  const boundaries = boundary === "stop" ? { stopAt: at } : boundary === "start" ? (at ? { stopAt: at - 1 } : { startFresh: true }) : {};
  return annotateVerse(surah, ayah, { riwayah, corpus, ...boundaries }).annotations.filter(a => a.range[0] < word.end && a.range[1] > word.start);
}
const rules = (entries: readonly Annotation[]) => entries.map(a => a.rule);
const ways = (entries: readonly Annotation[]) => entries.find(a => a.rule === "waqf-vowel")?.wajh?.options;

describe("the Ḥafṣ baseline's nine points in Qālūn's reading", () => {
  it("1 holds: the Name is light after a dropped ī and after tanwīn (363–364)", () => {
    for (const [surah, ayah] of [[14, 13], [7, 164], [112, 2]] as const)
      expect(rules(on(surah, ayah, "الله")), `${surah}:${ayah}`).toContain("lam-jalalah-tarqiq");
    expect(rules(on(112, 1, "الله"))).toContain("lam-jalalah-tafkhim");
  });
  it("2 holds: a start takes ḍammah only where the third letter's ḍammah is its own (al-Jazariyyah 100–101)", () => {
    const start = (surah: number, ayah: number, word: string, nth = 0) => on(surah, ayah, word, "start", {}, nth).find(a => a.rule === "hamzat-wasl")?.derivation;
    for (const [surah, ayah, word, nth] of [[2, 210, "اتقوا"], [38, 5, "امشوا"], [10, 71, "اقضوا"], [20, 63, "ايتوا"], [2, 165, "اتبعوا", 1]] as const)
      expect(start(surah, ayah, word, nth), `${surah}:${ayah}`).toContain("kasrah");
    expect(start(2, 165, "اتبعوا")).toContain("ḍammah");
  });
  it("3 holds: yuḍlilhu has no article (6:40)", () => {
    for (const boundary of ["joined", "stop", "start"] as const)
      expect(rules(on(6, 40, "يضلله", boundary)).filter(r => /^(lam-(sham|qam)|hamzat-wasl)/.test(r))).toEqual([]);
  });
  it("4 holds: what a stop does to the last sound (180–181; al-Jazariyyah 103)", () => {
    // The link of the pronoun belongs to connection.
    expect(rules(on(2, 36, "عليه", "stop"))).not.toContain("sila-ha-kinayah");
    for (const [surah, ayah, word] of [[2, 28, "إلى"], [2, 4, "على"], [2, 28, "هو"], [79, 38, "هي"]] as const)
      expect(rules(on(surah, ayah, word, "stop")), word).toContain("madd-tabii");
    for (const [surah, ayah, word] of [[2, 19, "شےء"], [19, 27, "سوء"]] as const)
      expect(on(surah, ayah, word, "stop").find(a => a.rule === "madd-lin")?.wajh?.options.map(option => parseInt(option)), word).toEqual([6, 4, 2]);
    expect(rules(on(2, 21, "بناء", "stop"))).toContain("madd-iwad");
    // The opening letters meet the next word only in connection.
    expect(rules(on(2, 1, "ذلك", "joined"))).toContain("izhar-shafawi");
    expect(rules(on(2, 1, "ذلك", "start"))).not.toContain("izhar-shafawi");
  });
  it("5 holds: ʿaṣaw wa-kānū merges (276)", () => {
    expect(rules(on(2, 60, "عصوا"))).toContain("idgham-mithlayn");
    expect(rules(on(2, 60, "عصوا", "stop"))).not.toContain("idgham-mithlayn");
  });
  it("6 does not hold: fatḥah in mujrāhā, and an alif before the softened hamzah of 41:43 (183, 196)", () => {
    expect(rules(on(11, 41, "مجريها")).filter(r => /^(imalah|taqlil|imala)/.test(r))).toEqual([]);
    const soft = annotateVerse(41, 43, { riwayah: QALUN, corpus }).annotations;
    expect(rules(soft)).not.toContain("tashil-hamzah");
    expect(soft).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalima", wajh: expect.objectContaining({ selected: "tashil-fasl" }) }));
  });
  it("7 holds: no rawm or ishmām on ta marbūṭah, plural mīm, or a passing vowel; both approaches on the pronoun (373–375)", () => {
    for (const mimJam of ["sukun", "sila"] as const) {
      expect(ways(on(2, 5, "عليهم", "stop", { mimJam })), mimJam).toBeUndefined();
    }
    expect(ways(on(2, 2, "الصلوة", "stop"))).toBeUndefined();
    expect(on(2, 36, "عليه", "stop").find(a => a.rule === "waqf-vowel")).toMatchObject({ wajh: { selected: "restricted", options: ["restricted", "allow-all"] } });
  });
  it("hādhihi stops like the pronoun: both approaches, no rawm by the first (374–375; Abū Shāma on 158)", () => {
    const stop = (params: Partial<RiwayahParams>) => on(2, 34, "هذه", "stop", params).find(a => a.rule === "waqf-vowel");
    expect(stop({})).toMatchObject({ wajh: { selected: "restricted", options: ["restricted", "allow-all"] }, citation: { lines: [374, 375] } });
    expect(stop({ stopHaKinayah: "allow-all" })?.wajh?.options).toEqual(["sukun", "rawm"]);
    expect(rules(on(2, 34, "هذه"))).not.toContain("waqf-vowel");
    // The hāʾ of a root is free of the dispute (370).
    expect(ways(on(23, 19, "فوكه", "stop"))).toEqual(["sukun", "rawm", "ishmam"]);
  });
  it("7 holds for every plural mīm before a connecting hamzah in his own text, and only there (373)", () => {
    // Evidence from the text itself: a plural mīm has a vowel only to join, so
    // its word is found with a still mīm or not at all, and never with a moving one
    // before a moving letter. A mīm of the word's own is still only in the jussive.
    const refs = Array.from({ length: 114 * 286 }, (_, n) => [Math.floor(n / 286) + 1, n % 286 + 1] as const).filter(([s, a]) => corpus.get(s, a));
    const all = refs.flatMap(([surah, ayah]) => {
      const words = tokenize(corpus.get(surah, ayah)!, { profile: "kfgqpc" }).words;
      return words.map((word, i) => ({ surah, ayah, word, joins: [ALEF, HAMZAT_WASL].includes(words[i + 1]?.letters[0]?.base ?? 0) }));
    }).filter(({ word }) => word.letters.length > 1 && word.letters.at(-1)!.base === MEEM);
    const stem = (word: Word) => String.fromCodePoint(...word.letters.map(l => l.base)).replace(/^[وف]/u, "");
    const moving = new Set(all.filter(({ word, joins }) => !joins && word.letters.at(-1)!.vowel === "damma").map(({ word }) => stem(word)));
    const rows = all.filter(({ word, joins }) => joins && word.letters.at(-1)!.vowel === "damma" && !word.letters.at(-1)!.shadda);
    const answer = rows.map(({ surah, ayah, word }) => ({ place: `${surah}:${ayah} ${stem(word)}`, own: moving.has(stem(word)),
      ways: ways(annotateVerse(surah, ayah, { riwayah: QALUN, corpus, stopAt: word.index }).annotations.filter(a => a.range[0] >= word.letters.at(-1)!.start && a.range[0] < word.end)) }));
    expect(answer.filter(row => row.own && !row.ways).map(row => row.place)).toEqual([]);
    expect(answer.filter(row => !row.own && !row.ways).length).toBeGreaterThan(600);
    // The rest are verbs and nouns seen nowhere else; where a kāf, hāʾ or tāʾ
    // stands before their mīm, it is of the root: ḥukmu llāh, al-bukmu lladhīna.
    expect([...new Set(answer.filter(row => !row.own && row.ways && /[هكت]م$/u.test(row.place)).map(row => row.place.split(" ")[1]))]).toEqual(["حكم", "البكم"]);
    expect(answer.find(row => row.place.startsWith("56:74"))?.ways).toBeUndefined();
  }, 60_000);
  it("gives a doubled ending before a connecting hamzah its rawm: yushāqqi 59:4 (Abū Shāma on 373; al-Nashr II, 122)", () => {
    // Its kasrah meets a sākin merged inside the word, which is still there at
    // the stop. Every doubled ending is asked, in both texts.
    const doubled = (text: string, profile: "tanzil" | "kfgqpc") => tokenize(text, { profile }).words.filter((word, i, words) => {
      const last = word.letters.at(-1)!;
      return last.shadda && (last.vowel === "kasra" || last.vowel === "damma") && [ALEF, HAMZAT_WASL].includes(words[i + 1]?.letters[0]?.base ?? 0);
    });
    const found = { qalun: 0, core: 0 }, wrong: string[] = [];
    for (let surah = 1; surah <= 114; surah++) for (let ayah = 1; ayah <= 286; ayah++) {
      const own = corpus.get(surah, ayah), lexical = lexicalVerse(surah, ayah);
      for (const word of own ? doubled(own, "kfgqpc") : []) {
        if (surah === 3 && ayah === 1) continue; // the mīm of the opening letters is a name
        found.qalun++;
        const last = word.letters.at(-1)!, got = ways(annotateVerse(surah, ayah, { riwayah: QALUN, corpus, stopAt: word.index }).annotations.filter(a => a.range[0] >= last.start && a.range[0] < word.end));
        if (got?.join() !== (last.vowel === "damma" ? "sukun,rawm,ishmam" : "sukun,rawm")) wrong.push(`Qālūn ${surah}:${ayah}:${word.index}`);
      }
      for (const word of lexical ? doubled(lexical, "tanzil") : []) {
        found.core++;
        const last = word.letters.at(-1)!, got = annotateShared(tokenize(lexical!), { stopAt: word.index }).filter(a => a.range[0] >= last.start && a.range[0] < word.end).map(a => a.rule).filter(r => r === "rawm" || r === "ishmam");
        if (got.sort().join() !== (last.vowel === "damma" ? "ishmam,rawm" : "rawm")) wrong.push(`core ${surah}:${ayah}:${word.index}`);
      }
    }
    expect(wrong).toEqual([]);
    expect(Math.min(found.qalun, found.core)).toBeGreaterThan(40);
    expect(ways(on(59, 4, "يشاق", "stop"))).toEqual(["sukun", "rawm"]);
    // Undoubled, the same verb ends on a sākin of its own (4:115, 8:13).
    expect(ways(on(8, 13, "يشاقق", "stop"))).toBeUndefined();
  }, 60_000);
  it("8 holds: a noun's open tāʾ stays tāʾ and keeps rawm, and a verb's tāʾ has no note (373, 378)", () => {
    const noun = on(11, 72, "رحمت", "stop");
    expect(noun.find(a => a.rule === "waqf-ta-maftuha")?.derivation).toContain("keeps the tāʾ sound");
    expect(ways(noun)).toEqual(["sukun", "rawm", "ishmam"]);
    expect(ways(on(19, 1, "رحمت", "stop"))).toEqual(["sukun", "rawm"]);
    for (const [surah, ayah, word] of [[12, 25, "قالت"], [19, 27, "كانت"]] as const)
      expect(rules(on(surah, ayah, word, "stop")), word).not.toContain("waqf-ta-maftuha");
  });
  it("9 does not hold: the four silences are Ḥafṣ's alone, and Qālūn joins (830–831)", () => {
    const at = (surah: number, ayah: number) => annotateVerse(surah, ayah, { riwayah: QALUN, corpus }).annotations;
    for (const [surah, ayah] of [[18, 1], [36, 51], [75, 26], [83, 14]] as const)
      expect(rules(at(surah, ayah)), `${surah}:${ayah}`).not.toContain("sakt");
    expect(rules(on(75, 26, "من"))).toContain("idgham-bila-ghunnah");
    expect(rules(on(83, 14, "بل"))).toContain("idgham-riwayah");
    expect(rules(on(18, 1, "عوجا"))).toContain("ikhfa-haqiqi");
  });
});
