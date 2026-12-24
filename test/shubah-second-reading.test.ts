/** Shuʿbah, read a second time from the books. Every expectation was written
 * from al-Shāṭibiyyah (with al-Wāfī), al-Taysīr, al-Nashr or Ghayth al-Nafʿ
 * before the library was asked. `it.fails` marks a class that it still gets
 * wrong; the mark goes when the class is mended.
 *
 * Places are sūrah:āyah:word, Kūfan count, words from 0. */
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse, loadRiwayahCorpus, SHUBAH, type Annotation, type AnnotateVerseOptions, type RiwayahCorpus, type RiwayahParams } from "../src/index.js";

const PATH = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
const present = existsSync(PATH);
const corpus: RiwayahCorpus | undefined = present ? loadRiwayahCorpus(readFileSync(PATH, "utf8")) : undefined;

interface Word { readonly surah: number; readonly ayah: number; readonly index: number; readonly text: string; readonly start: number; readonly end: number; readonly at: string }
/** The recited words with their codepoint ranges. Ornaments are not words. */
function wordsOf(surah: number, ayah: number): Word[] {
  const points = [...corpus!.get(surah, ayah)!], out: Word[] = [];
  for (let i = 0; i < points.length;) {
    if (/[ \u00a0]/u.test(points[i]!)) { i++; continue; }
    let end = i;
    while (end < points.length && !/[ \u00a0]/u.test(points[end]!)) end++;
    const text = points.slice(i, end).join("");
    if (/[\u0621-\u064a]/u.test(text)) out.push({ surah, ayah, index: out.length, text, start: i, end, at: `${surah}:${ayah}:${out.length}` });
    i = end;
  }
  return out;
}
const TEXT: Word[][] = [];
if (corpus) for (let s = 1; s <= 114; s++) for (let a = 1; corpus.get(s, a) !== undefined; a++) TEXT.push(wordsOf(s, a));
const WORDS = TEXT.flat();
const byPlace = new Map(WORDS.map((w) => [w.at, w]));
const verse = (w: Word) => wordsOf(w.surah, w.ayah);

type Ask = Omit<AnnotateVerseOptions, "corpus" | "riwayah">;
const cache = new Map<string, Annotation[]>();
function ask(w: Word, how: Ask = {}, params: Partial<RiwayahParams> = {}): Annotation[] {
  const key = `${w.surah}:${w.ayah} ${JSON.stringify(how)} ${JSON.stringify(params)}`;
  let all = cache.get(key);
  if (!all) cache.set(key, all = annotateVerse(w.surah, w.ayah, { corpus: corpus!, riwayah: { ...SHUBAH, ...params }, ...how }).annotations);
  return all.filter((a) => a.range[0] >= w.start && a.range[0] < w.end);
}
/** The entries of a word when the reader stops on it. */
const stopped = (w: Word, params: Partial<RiwayahParams> = {}) => ask(w, { mode: "stop", stopAt: w.index }, params);
const at = (place: string): Word => byPlace.get(place)!;
const rules = (annotations: Annotation[]) => annotations.map((a) => a.rule);
const lacks = (places: Record<string, readonly string[]>, how: (w: Word) => Annotation[]) =>
  Object.entries(places).filter(([place, wanted]) => { const got = rules(how(at(place))); return !wanted.every((rule) => (got as string[]).includes(rule)); }).map(([place]) => place);

/** Letters alone, and the word without pause marks and the signs of junctions. */
const letters = (text: string) => text.replace(/[^\u0621-\u064a]/gu, "");
const vowelled = (text: string) => text.replace(/[\u06d6-\u06e0\u06e2-\u06ed]/gu, "");
const beforeWasl = (w: Word) => verse(w)[w.index + 1]?.text.startsWith("ٱ") ?? false;
/** The ways of stopping offered beside the plain sukūn. */
const signs = (w: Word) => stopped(w).filter((a) => a.rule === "waqf-vowel").flatMap((a) => a.wajh?.options ?? []).filter((o) => o !== "sukun");

describe.skipIf(!present)("Shuʿbah, second reading: words without a reading", () => {
  // Each stands beside a word that 742, 816 or 891 changes, or is itself
  // changed (664); at 18:1 he does not pause (830), so the tanwīn meets the
  // next qāf.
  it("reads every word, joined", () => {
    expect(lacks({
      "6:55:2": ["hamzat-wasl", "lam-qamariyyah", "madd-badal", "madd-tabii"],
      "10:5:20": ["hamzat-wasl", "lam-qamariyyah", "madd-badal", "madd-tabii"],
      "17:7:10": ["hamzat-wasl", "lam-qamariyyah", "madd-badal", "tafkhim-istila", "ra-tafkhim"],
      "21:88:7": ["hamzat-wasl", "lam-qamariyyah"],
      "6:124:17": ["ra-tarqiq", "madd-tabii", "sila-ha-kinayah"],
      "18:1:10": ["ikhfa-haqiqi"],
    }, (w) => ask(w))).toEqual([]);
  });
  it("reads every word, stopped", () => {
    expect(lacks({
      "6:55:2": ["madd-arid-lissukun", "waqf-vowel"], "10:5:20": ["madd-arid-lissukun", "waqf-vowel"],
      "17:7:10": ["waqf-ta-marbuta"], "21:88:7": ["madd-arid-lissukun"], "6:124:17": ["ra-tarqiq", "waqf-vowel"], "18:1:10": ["madd-iwad"],
    }, stopped)).toEqual([]);
  });
  // jīʾa is written with an alif that is not read. Its long yāʾ stands before
  // a hamzah in one word (168; Tuḥfah 42, 43).
  it("lengthens jīʾa", () => {
    expect(["39:69:6", "89:23:0"].filter((p) => !ask(at(p)).some((a) => a.rule === "madd-muttasil" && a.counts === 4))).toEqual([]);
  });
  // The hamzah of masʾūlūn has no seat here. The wāw after it is its long ū
  // and not a silent letter.
  it("sounds the first long ū of masʾūlūn in 37:24", () => {
    const got = rules(ask(at("37:24:2")));
    expect(got.includes("madd-badal") && !got.includes("silent")).toBe(true);
  });
  // 1040: wa-yabluwa has an open wāw. A vowelled wāw is no madd letter, and
  // the alif after it is only written.
  it("does not lengthen wa-yabluwa before akhbārakum (47:31)", () => {
    expect(rules(ask(at("47:31:6"))).filter((r) => r.startsWith("madd-"))).toEqual([]);
  });
});

describe.skipIf(!present)("Shuʿbah, second reading: stopping on a final vowel", () => {
  // 373: neither rawm nor ishmām enters the tāʾ of femininity, the plural mīm
  // or a passing vowel. Al-Nashr II 122 gives the plural mīm also for those
  // who move it only before a still letter.
  const ROOT_MIM = /^[فل]?[أيتن](?:حكم|كتم)$/u;
  const pluralMim = WORDS.filter((w) => /[هكت]\u064f?\u0650?مُ$/u.test(vowelled(w.text)) && !ROOT_MIM.test(letters(w.text)) && beforeWasl(w));
  it("finds the plural mīm before a connecting hamzah", () => expect(pluralMim.length).toBeGreaterThan(500));
  it("offers no rawm or ishmām on the plural mīm", () => {
    expect(pluralMim.filter((w) => signs(w).length).map((w) => w.at)).toEqual([]);
  });
  // Al-Nashr II 122 to 123 and 125: the dhāl of yawmaʾidhin and ḥīnaʾidhin is
  // still by origin; its kasra came with the tanwīn and goes with it.
  const idhin = WORDS.filter((w) => /(?:يوم|حين)ئذ$/u.test(letters(w.text)));
  it("finds yawmaʾidhin and ḥīnaʾidhin", () => expect(idhin).toHaveLength(71));
  it("offers no rawm on yawmaʾidhin and ḥīnaʾidhin", () => {
    expect(idhin.filter((w) => signs(w).length).map((w) => w.at)).toEqual([]);
  });
  // The same page: a letter still by origin that takes a vowel only for the
  // still letter after it. His own examples: qum(i) l-layla, andhir(i) l-nāsa, lam yakun(i)
  // lladhīna, ishtaraw(u) l-ḍalālata, ʿaṣaw(u) l-rasūla.
  const HELPED = new Set(("فقد قد يجد يرد تطرد يحادد جهد تعبد فاعبد تزد وإذ إذ يتخذ خذ وبشر بشر واستغفر يستغفر وذر يذكر أنذر وأنذر فليحذر واذكر فلينظر " +
    "يوفق يشاقق واترك نهلك يتبدل وليملل فليتوكل بل تدخل يضلل فسل يرسل وسل يجعل ادخل فليعمل يدخل هل ورتل نجعل فمهل أم يعلم وأقم أقم قم " +
    "لمن ولئن لئن عن وعن أفمن يكن يلعن ممن يهن يسكن ولمن بمن بدت فصلت اجتمعت وعنت خلت اقتربت انشقت وانشقت وقعت رجت وبست والتفت دكت " +
    "لو ولو وألو يطع تطع وحرض حرض يشإ فاقصص واصنع اصنع ونتبع نتبع تتبع فاصفح وليستعفف يفتح يفسح يرفع فارجع ارجع يستمع سبح فليتنافس يايس طرفي يصحبي يدي ثلثي").split(" "));
  const helped = WORDS.filter((w) => beforeWasl(w) && (/[^\u0651]ِ$/u.test(vowelled(w.text)) && HELPED.has(letters(w.text.replace(/ٱ/gu, "ا"))) || /َوُاْ$/u.test(vowelled(w.text))));
  it("finds the helping vowels", () => expect(helped.length).toBeGreaterThan(300));
  it("offers no rawm or ishmām on a helping vowel", () => {
    expect(helped.filter((w) => signs(w).length).map((w) => w.at)).toEqual([]);
  });
  // 370: a ḍammah takes rawm and ishmām, a kasra rawm. The dispute of 374 and
  // 375 is about the pronoun; here the hāʾ belongs to the root.
  it("treats the root hāʾ of wujūh, fawākih and tukrihu as any letter", () => {
    const wanted = { "20:111:1": "rawm ishmam", "67:27:4": "rawm ishmam", "23:19:9": "rawm ishmam", "37:42:0": "rawm ishmam", "10:99:10": "rawm ishmam", "22:72:7": "rawm" };
    expect(Object.entries(wanted).filter(([place, ways]) => signs(at(place)).join(" ") !== ways).map(([place]) => place)).toEqual([]);
  });
  // Al-Nashr I 352: at a stop huwa and hiya have a madd letter again.
  const openWaw = WORDS.filter((w) => /ُوَ(?:اْ)?$/u.test(vowelled(w.text)) && w.at !== "47:31:6");
  it("finds the open wāw after ḍammah", () => expect(openWaw).toHaveLength(488));
  it("lengthens hiya at a stop", () => {
    const hiya = WORDS.filter((w) => /^[وفل]?هي$/u.test(letters(w.text)));
    expect(hiya.length).toBeGreaterThan(50);
    expect(hiya.filter((w) => !rules(stopped(w)).includes("madd-tabii")).map((w) => w.at)).toEqual([]);
  });
  it("lengthens huwa and its like at a stop", () => {
    expect(openWaw.filter((w) => !stopped(w).some((a) => a.rule === "madd-tabii" && a.range[1] >= w.end - 4)).map((w) => w.at)).toEqual([]);
  });
});

describe.skipIf(!present)("Shuʿbah, second reading: names and explanations", () => {
  // Tuḥfah 52: the lengthened opening letter is heavy when it merges, light
  // when it does not. 281: he merges both nūns into the wāw.
  it("calls yā-sīn and nūn heavy where their nūn merges", () => {
    expect(["36:1:0", "68:1:0"].filter((p) => !rules(ask(at(p))).includes("madd-lazim-harfi-muthaqqal"))).toEqual([]);
  });
  it("calls them light at a stop, where it does not", () => {
    expect(["36:1:0", "68:1:0"].filter((p) => !rules(stopped(at(p))).includes("madd-lazim-harfi-mukhaffaf"))).toEqual([]);
  });
  // 356: a rāʾ is light after kasra or after an inclined sound. The entry
  // must not explain it by a kasra that nobody hears.
  const inclinedRa = WORDS.flatMap((w) => [ask(w)]).flatMap((entries, i) => entries.filter((a) => a.rule === "ra-tarqiq" &&
    entries.some((b) => b.rule === "imala-kubra" && b.range[0] >= a.range[0] && b.range[0] <= a.range[1] + 1)).map((a) => ({ a, w: WORDS[i]! })))
    .filter(({ w }) => w.at !== "9:109:16");
  it("finds the rāʾ that is light by inclination", () => expect(inclinedRa).toHaveLength(43));
  it("explains a rāʾ that is light by inclination by the inclination", () => {
    expect(inclinedRa.filter(({ a }) => !/im[āa]l|inclin/iu.test(a.derivation)).map(({ w }) => w.at)).toEqual([]);
  });
  // 309 and 875: what he inclines at the stop is the word's own alif, from a
  // yāʾ. An alif that only replaces the tanwīn is not inclined.
  it("does not call the inclined alif of suwan and sudan a substitute for the tanwīn", () => {
    expect(["20:58:13", "75:36:4"].filter((p) => rules(stopped(at(p))).includes("madd-iwad"))).toEqual([]);
  });
  // 177 gives ʿayn six or four; al-Nashr I 361 gives a final hamzah six at a
  // stop. The words of the entry must not name another length than its number.
  it("does not say six counts of an ʿayn of four", () => {
    expect(["19:1:0", "42:2:0"].filter((p) => ask(at(p), {}, { fawatihAyn: 4 }).some((a) => a.counts === 4 && a.derivation.includes("six counts")))).toEqual([]);
  });
  it("does not say four to five counts of a final hamzah stopped on with six", () => {
    expect(["2:19:3", "2:142:1"].filter((p) => stopped(at(p), { maddMuttasilStop: 6 }).some((a) => a.rule === "madd-muttasil" && a.counts === 6 && a.derivation.includes("4–5")))).toEqual([]);
  });
  // Not only after a plural wāw: also in miʾah, li-shayʾin, afaʾin, taʾyʾasū
  // and after the open wāw of yaʿfuwa.
  const SILENT = /[\u0627\u064a]\u0652/u;
  const unread = WORDS.filter((w) => SILENT.test(w.text));
  it("names every letter that is written and not read", () => {
    const missing = unread.filter((w) => {
      const points = [...w.text], silent = points.flatMap((c, i) => /[\u0627\u064a]/u.test(c) && points[i + 1] === "\u0652" ? [w.start + i] : []);
      const got = ask(w).filter((a) => a.rule === "silent").map((a) => a.range[0]);
      return silent.some((p) => !got.includes(p));
    });
    expect(missing.map((w) => w.at)).toEqual([]);
  });
  // Tuḥfah 22, 23: a still mīm is clear before every letter but bāʾ and mīm.
  // At the end of a verse the library says so of every mīm but the openings'.
  it("names the clear mīm of the openings joined to the next verse", () => {
    const openings = [2, 7, 13, 26, 28, 29, 30, 31, 32, 40, 41, 42, 43, 44, 45, 46].map((s) => at(`${s}:1:0`)).filter((w) => /م\u0653?$/u.test(vowelled(w.text)));
    expect(openings.length).toBeGreaterThan(10);
    expect(openings.filter((w) => !rules(ask(w)).includes("izhar-shafawi")).map((w) => w.at)).toEqual([]);
  });
  // 928: in al-Shuʿarāʾ and Ṣād he reads al-aykati with a still lām and a
  // hamzah, as in the two other sūrahs; only the spelling is short.
  it("names the article of al-aykah where its alif is not written", () => {
    expect(["26:176:2", "38:13:4"].filter((p) => !rules(ask(at(p))).includes("lam-qamariyyah"))).toEqual([]);
  });
  // Ghayth al-Nafʿ on the same word: a connecting hamzah stands before the
  // still lām. A reader who starts here says al-aykati; no entry tells him.
  it.fails("names the vowel of a fresh start on al-aykah where its alif is not written", () => {
    const start = (p: string) => ask(at(p), { mode: "stop", stopAt: at(p).index - 1 });
    expect(["26:176:2", "38:13:4"].filter((p) => !start(p).some((a) => a.rule === "hamzat-wasl" && a.derivation.includes("fatha")))).toEqual([]);
  });
});

describe.skipIf(!present)("Shuʿbah, second reading: what goes together", () => {
  // Al-Nashr I 361: who does not count the passing sukūn stops on al-samāʾ as
  // he joins it, and on al-kitāb with two; who counts it lengthens both.
  it("refuses six on a final hamzah beside two before other letters", () => {
    expect(() => stopped(at("2:19:3"), { maddMuttasilStop: 6, maddArid: 2 })).toThrow();
  });
  it("accepts the two consistent ways", () => {
    expect(() => stopped(at("2:19:3"), { maddMuttasilStop: 4, maddArid: 2 })).not.toThrow();
    expect(() => stopped(at("2:19:3"), { maddMuttasilStop: 6, maddArid: 6 })).not.toThrow();
  });
});
