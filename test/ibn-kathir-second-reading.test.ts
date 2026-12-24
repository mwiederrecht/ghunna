import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { annotateVerse, BAZZI, loadRiwayahCorpus, QUNBUL, type Annotation, type RiwayahCorpus, type RiwayahParams } from "../src/index.js";

/* A second reading of Ibn Kathīr. The rule was written down from the books
 * first and the library asked afterwards, over the whole text, from the
 * letters and vowels alone. `it.fails` marks what is still wrong; the title
 * gives the places and the source. Places are surah:verse:word, Meccan count,
 * words from 0. Pages of al-Nashr, al-Taysīr and Ghayth are volume:page. */

// Many of these ask at every word of the text.
vi.setConfig({ testTimeout: 120_000 });
type Reader = "bazzi" | "qunbul";
type Options = Partial<RiwayahParams>;
const FILES: Record<Reader, URL> = {
  bazzi: new URL("../vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", import.meta.url),
  qunbul: new URL("../vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", import.meta.url),
};
const present = Object.values(FILES).every((file) => existsSync(file));
const READERS: readonly Reader[] = ["bazzi", "qunbul"];
const PARAMS: Record<Reader, RiwayahParams> = { bazzi: BAZZI, qunbul: QUNBUL };
const cache: Partial<Record<Reader, RiwayahCorpus>> = {};
const corpus = (reader: Reader) => cache[reader] ??= loadRiwayahCorpus(readFileSync(FILES[reader], "utf8"));

interface Word { readonly surah: number; readonly ayah: number; readonly index: number; readonly text: string; readonly start: number; readonly end: number; readonly place: string }
function wordsOf(reader: Reader, surah: number, ayah: number): Word[] {
  const found: Word[] = [];
  let at = 0;
  for (const part of (corpus(reader).get(surah, ayah) ?? "").split(" ")) {
    const end = at + [...part].length;
    if (part) found.push({ surah, ayah, index: found.length, text: part, start: at, end, place: `${surah}:${ayah}:${found.length}` });
    at = end + 1;
  }
  return found;
}
/** Every word with the word after it, also across the end of a verse. */
function* everyWord(reader: Reader): Generator<{ word: Word; next: Word | undefined }> {
  for (let surah = 1; surah <= 114; surah++) for (let ayah = 1; corpus(reader).get(surah, ayah) !== undefined; ayah++) {
    const words = wordsOf(reader, surah, ayah);
    for (const word of words) yield { word, next: words[word.index + 1] ?? wordsOf(reader, surah, ayah + 1)[0] };
  }
}
function at(reader: Reader, place: string | Word, state: "joined" | "stop" | "start" = "joined", options: Options = {}): Annotation[] {
  const word = typeof place === "string" ? (([s, a, w]) => wordsOf(reader, s!, a!)[w!]!)(place.split(":").map(Number)) : place;
  const { annotations } = annotateVerse(word.surah, word.ayah, { corpus: corpus(reader), riwayah: { ...PARAMS[reader], ...options },
    ...(state === "stop" ? { stopAt: word.index } : state === "start" ? word.index ? { stopAt: word.index - 1 } : { startFresh: true } : {}) });
  return annotations.filter((entry) => entry.range[0] >= word.start && entry.range[0] < word.end);
}
const ways = (entries: readonly Annotation[], rule: Annotation["rule"]) => entries.find((entry) => entry.rule === rule)?.wajh?.options;
const counts = (entries: readonly Annotation[]) => entries.filter((entry) => entry.rule.startsWith("madd-")).map((entry) => entry.counts);
const bare = (text: string) => text.replace(/[\u06d6-\u06db\u06de\u06e9\u00a0\u06e2\u06ed]/gu, "");
const [DAMMA, KASRA] = ["\u064f", "\u0650"];
const beforeWasl = (next: Word | undefined) => next !== undefined && bare(next.text).startsWith("\u0671");

describe.skipIf(!present)("second reading of Ibn Kathīr: stops", () => {
  // Al-Shāṭibiyyah 373 with al-Wāfī: neither enters the plural mīm of a reader
  // who links it with a wāw. Al-Nashr 2:122 calls the other view wrong.
  it("gives no rawm or ishmām on a plural mīm before a connecting hamzah; open at 4:77:2, yudrikkumu (373)", () => {
    for (const reader of READERS) {
      const wrong: string[] = [];
      let seen = 0;
      for (const { word, next } of everyWord(reader)) {
        if (!beforeWasl(next) || !/(?:[\u0643\u062a\u0647][\u064f\u0651]+|\u0647\u0650)\u0645\u064f$/u.test(bare(word.text))) continue;
        seen++;
        if (ways(at(reader, word, "stop"), "waqf-vowel")) wrong.push(word.place);
      }
      expect(seen).toBeGreaterThan(600);
      expect(wrong).toEqual([]);
    }
  });

  // 373: "and a passing vowel". Al-Wāfī and al-Nashr 2:122: qul-i llāhumma, lam
  // yakun-i lladhīna, fal-yanẓur-i l-insān, and yawmaʾidhin and ḥīnaʾidhin.
  it("gives no rawm or ishmām on a vowel that only joins two sākins (373)", () => {
    for (const reader of READERS) {
      // The same word stands elsewhere with its own sukūn, written or merged.
      const still = new Set<string>(), stem = (text: string) => text.replace(/^[\u0648\u0641]\u064e/u, "");
      for (const { word } of everyWord(reader)) {
        const text = bare(word.text), last = text.at(-1)!;
        if (last === "\u06e1") still.add(stem(text.slice(0, -1)));
        else if (/[\u0628-\u063a\u0641-\u0647]/u.test(last)) still.add(stem(text));
      }
      const wrong: string[] = [];
      let seen = 0;
      for (const { word, next } of everyWord(reader)) {
        const text = bare(word.text), last = text.at(-1)!;
        const passing = beforeWasl(next) && last === KASRA && still.has(stem(text.slice(0, -1))), idhin = /\u0626\u0650\u0630[\u0650\u064d\u0656]$/u.test(text);
        if (!passing && !idhin) continue;
        seen++;
        if (ways(at(reader, word, "stop"), "waqf-vowel")) wrong.push(word.place);
      }
      expect(seen).toBeGreaterThan(300);
      expect(wrong).toEqual([]);
    }
  });
  it("gives none on verbs whose sukūn or lost letter is their mark before a connecting hamzah (373)", () => {
    // yuhini, yuṭiʿi, yarfaʿi, fal-yaḥdhari, waqaʿati, bussati
    for (const reader of READERS) for (const [first, second] of [["\u064a\u064f\u0647\u0650\u0646\u0650", 1], ["\u064a\u064f\u0637\u0650\u0639\u0650", 1], ["\u064a\u064e\u0631\u06e1\u0641\u064e\u0639\u0650", 1], ["\u0641\u064e\u0644\u06e1\u064a\u064e\u062d\u06e1\u0630\u064e\u0631\u0650", 1], ["\u0648\u064e\u0642\u064e\u0639\u064e\u062a\u0650", 1], ["\u0648\u064e\u0628\u064f\u0633\u0651\u064e\u062a\u0650", 1]] as const) {
      const places = [...everyWord(reader)].filter(({ word, next }) => bare(word.text) === first && beforeWasl(next)).map(({ word }) => word);
      expect(places.length).toBeGreaterThanOrEqual(second);
      for (const word of places) expect(ways(at(reader, word, "stop"), "waqf-vowel"), word.place).toBeUndefined();
    }
  });

  // The hāʾ of the root is no pronoun (al-Wāfī on 158: nafqahu, yantahi), so
  // 370 holds for it and the dispute of 374 does not.
  it("treats a hāʾ of the root as any last letter at a stop: 23:19, 20:108, 22:70, 67:28, 10:99 (158, 370)", () => {
    for (const reader of READERS) {
      for (const place of ["23:19:9", "20:108:1", "67:28:4", "10:99:10"]) expect(ways(at(reader, place, "stop"), "waqf-vowel"), place).toEqual(["sukun", "rawm", "ishmam"]);
      expect(ways(at(reader, "22:70:7", "stop"), "waqf-vowel")).toEqual(["sukun", "rawm"]);
    }
  });

  // 378, 380: Ibn Kathīr stops with a hāʾ on yā abati wherever it stands, also
  // before a connecting hamzah, and on what he reads in the singular (985).
  it("stops with a hāʾ on yā abati and on bayyinatin: 28:26, 37:102, 35:40 (378, 380, 985)", () => {
    for (const reader of READERS) for (const place of ["28:26:2", "37:102:16", "35:40:23", "12:4:4", "41:46:7"]) {
      const found = at(reader, place, "stop");
      expect(found.some((entry) => entry.rule === "waqf-ta-maftuha" && entry.derivation.includes("hāʾ")), place).toBe(true);
      expect(ways(found, "waqf-vowel"), place).toBeUndefined();
    }
  });

  // Al-Nashr 2:110: the stop with sukūn on an-i sri, for who joins and gives the
  // nūn kasrah, is light on either view of the passing sukūn.
  it("stops on an-i sri with a light rāʾ: 20:76, 26:52 (al-Nashr 2:110)", () => {
    for (const reader of READERS) for (const place of ["20:76:5", "26:52:4"]) {
      const found = at(reader, place, "stop").filter((entry) => entry.rule.startsWith("ra-ta"));
      expect(found.map((entry) => entry.wajh?.selected ?? entry.rule.slice(3)), place).toEqual(["tarqiq"]);
    }
  });
  // Al-Nashr 2:111: fa-sri may be heavy for the passing sukūn or light for the
  // dropped yāʾ of the verb; both ways are named, none is refused.
  it("names both weights at a stop on fa-sri: 11:80, 15:65, 44:22 (al-Nashr 2:111)", () => {
    for (const reader of READERS) for (const place of ["11:80:8", "15:65:0", "44:22:0"]) {
      const found = at(reader, place, "stop").find((entry) => entry.rule.startsWith("ra-ta"));
      expect([...found?.wajh?.options ?? []].sort(), place).toEqual(["tafkhim", "tarqiq"]);
    }
  });

  // Al-Wāfī on 168: a wāw or yāʾ is a madd letter when it is sākin after its own
  // vowel. At a stop huwa ends in ū and niʿmatiya, yajziya in ī. The library
  // says so for inniya (5:30), and is silent for the rest.
  it("gives two counts at a stop on huwa, hiya, niʿmatiya and verbs like yajziya, some 720 places (168)", () => {
    for (const reader of READERS) {
      const wrong: string[] = [];
      let seen = 0;
      for (const { word } of everyWord(reader)) {
        if (!/\u064f\u0648\u064e$|\u0650\u064a\u064e$/u.test(bare(word.text))) continue;
        seen++;
        if (!at(reader, word, "stop").some((entry) => entry.counts === 2 && entry.range[1] === word.start + [...bare(word.text)].length + (word.text.startsWith("\u06de") ? 2 : 0))) wrong.push(word.place);
      }
      expect(seen).toBeGreaterThan(700);
      expect(wrong).toEqual([]);
    }
  });
  it("gives two counts at a stop on inniya (5:30)", () => {
    for (const reader of READERS) expect(counts(at(reader, "5:30:11", "stop"))).toContain(2);
  });
});

describe.skipIf(!present)("second reading of Ibn Kathīr: joins between sūrahs", () => {
  // Al-Wāfī on 100–102: all read the basmalah between the end of al-Nās and the
  // beginning of al-Fātiḥah. Every other sūrah's end says so and stops.
  it("ends al-Nās as every sūrah ends, with a stop before the basmalah: 114:7 (100–102)", () => {
    for (const reader of READERS) {
      const last = at(reader, "114:7:2");
      expect(ways(last, "surah-boundary")).toEqual(["basmalah"]);
      expect(last.some((entry) => entry.rule === "madd-arid-lissukun")).toBe(true);
    }
  });
});

describe.skipIf(!present)("second reading of Ibn Kathīr: starts", () => {
  // The lām of iltaqā belongs to the verb, which begins like iʿtadā. Only the
  // lām of the article takes fatḥah (al-Jazariyyah 101–102). The shared rule
  // looks at the letter lām alone.
  it("starts iltaqā with kasrah, not as an article: 3:13, 3:155, 3:166, 8:41, 8:45 (al-Jazariyyah 101–102)", () => {
    for (const reader of READERS) for (const place of ["3:13:6", "3:155:5", "3:166:3", "8:41:26", "8:45:3"]) {
      const start = at(reader, place, "start").find((entry) => entry.rule === "hamzat-wasl");
      expect(start?.derivation, place).toMatch(/kasra/u);
    }
  });
  // Al-Nashr 1:416 on biʾsa l-ismu: a start with the hamzah comes first, and a
  // start on the lām with its kasrah is allowed. Both are named or the entry
  // hides a transmitted way.
  it("names both starts on al-ismu: 49:11 (al-Nashr 1:416)", () => {
    for (const reader of READERS) {
      const start = at(reader, "49:11:29", "start").find((entry) => entry.rule === "hamzat-wasl");
      expect(start?.wajh?.options).toHaveLength(2);
    }
  });
  it("starts imshū, iqḍū, iʾtū, ibnū with kasrah, and udʿū, ūtumina, uḍṭurra with ḍammah", () => {
    const wanted: Record<string, RegExp> = { "\u0671\u0645\u06e1\u0634": /kasra/u, "\u0671\u0642\u06e1\u0636": /kasra/u, "\u0671\u0626\u06e1\u062a": /kasra/u, "\u0671\u0628\u06e1\u0646\u064f\u0648": /kasra/u, "\u0671\u062f\u06e1\u0639": /damma|ḍamm/u, "\u0671\u0624\u06e1\u062a": /damma|ḍamm/u, "\u0671\u0636\u06e1\u0637\u064f\u0631": /damma|ḍamm/u };
    for (const reader of READERS) for (const [first, vowel] of Object.entries(wanted)) {
      const places = [...everyWord(reader)].filter(({ word }) => bare(word.text).startsWith(first)).map(({ word }) => word);
      expect(places.length, first).toBeGreaterThan(0);
      for (const word of places) expect(at(reader, word, "start").find((entry) => entry.rule === "hamzat-wasl")?.derivation, word.place).toMatch(vowel);
    }
  });
});

describe.skipIf(!present)("second reading of Ibn Kathīr: ways that go together", () => {
  // Al-Nashr 1:349–350: the soft letter before the sākin of a stop has six only
  // for who gives the madd letters six there; who gives them four has four or
  // two; who shortens them has two alone.
  const pairs = [[6, 6], [6, 4], [6, "qasr"], [4, 4], [4, "qasr"], [2, "qasr"]] as const;
  it("takes every allowed pair of the passing madd and the soft letter (al-Nashr 1:350)", () => {
    for (const reader of READERS) for (const [maddArid, maddLinStop] of pairs) {
      expect(counts(at(reader, "106:3:3", "stop", { maddArid, maddLinStop }))).toEqual([maddLinStop === "qasr" ? 2 : maddLinStop]);
      expect(counts(at(reader, "1:5:3", "stop", { maddArid, maddLinStop }))).toEqual([maddArid]);
    }
  });
  it.fails("never gives the soft letter more than the passing madd (al-Nashr 1:350)", () => {
    // Refusing the pair and shortening the soft letter are both right.
    const length = (reader: Reader, options: Options): number | "refused" => {
      try { return counts(at(reader, "106:3:3", "stop", options))[0]!; } catch (error) { if (error instanceof RangeError) return "refused"; throw error; }
    };
    for (const reader of READERS) {
      for (const [maddArid, maddLinStop] of [[4, 6], [2, 6], [2, 4]] as const) expect([maddArid === 2 ? 2 : 4, "refused"], `${maddArid} with ${maddLinStop}`).toContain(length(reader, { maddArid, maddLinStop }));
      // Asking for the passing madd alone must not leave the soft letter at six.
      expect(length(reader, { maddArid: 2 })).toBe(2);
      expect(ways(at(reader, "106:3:3", "stop", { maddArid: 2, maddLinStop: "qasr" }), "madd-lin")).not.toContain("6 ḥarakāt");
    }
  });
});

describe.skipIf(!present)("second reading of Ibn Kathīr: joins between words", () => {
  // 495 with al-Wāfī (maḥẓūran-u nẓur): Ibn Kathīr gives a sākin before such a
  // start ḍammah. On other letters the vowel is printed; on a tanwīn nothing
  // shows it, and the output says nothing of it.
  it.fails("says that a tanwīn takes ḍammah before a start with ḍammah, 12 places (495)", () => {
    for (const reader of READERS) for (const place of ["4:48:13", "6:66:20", "6:100:31", "7:48:6", "12:8:14", "14:28:4", "15:45:4", "17:20:11", "17:47:18", "25:8:16", "38:40:10", "50:33:6"]) {
      const word = wordsOf(reader, ...(place.split(":").map(Number) as [number, number, number]).slice(0, 2) as [number, number])[Number(place.split(":")[2])]!;
      const next = wordsOf(reader, word.surah, word.ayah)[word.index + 1] ?? wordsOf(reader, word.surah, word.ayah + 1)[0]!;
      const said = [...at(reader, word), ...at(reader, next)].filter((entry) => /tanw/u.test(entry.derivation) && /ḍamm|damma/u.test(entry.derivation));
      expect(said.length, place).toBeGreaterThan(0);
    }
  });
});
