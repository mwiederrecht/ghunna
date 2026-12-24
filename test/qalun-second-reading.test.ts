/** Where an independent derivation of Qālūn from the sources differs from the
 * core. One test for each class. `it.fails` marks a class the core still has;
 * take the mark away when the reading is right. Places are surah:ayah:word in
 * the Madani count of the Qālūn text, counted from one; titles use the usual
 * Kufan verse. */
import { existsSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import type * as Tool from "./qalun-word-proof-reading.js";
import { ALEF } from "../src/chars.js";
import { QALUN_FILE } from "./qalun-word-proof-text.js";

type More = { mode?: "continue" | "stop"; stop?: boolean; start?: boolean };
let tool: typeof Tool;
function at(place: string, { mode = "continue", stop, start }: More = {}) {
  const [surah, ayah, word] = place.split(":").map(Number) as [number, number, number];
  // A stop on one word is also the fresh start of the next.
  const stopAt = stop ? word - 1 : start ? word - 2 : undefined;
  const verse = tool.coreVerse(surah, ayah, mode, stopAt === undefined ? {} : { stopAt });
  const { start: from, end } = verse.tokens.words[word - 1]!;
  return {
    sounds: tool.coreWords(verse.reading, verse.tokens.words.length)[word - 1]!,
    items: verse.reading.items.filter((i) => "origin" in i && i.origin.word === word - 1 && !i.origin.source),
    labels: verse.annotations.filter((a) => a.range[0] < end && a.range[1] > from),
    text: [...verse.tokens.text],
  };
}
const options = (place: string, rule: RegExp, more?: More): string[][] =>
  at(place, more).labels.filter((a) => rule.test(a.rule)).map((a) => [...(a.wajh?.options ?? [])]);

describe.skipIf(!existsSync(QALUN_FILE))("Qālūn, read a second time from the sources", () => {
  beforeAll(async () => { tool = await import("./qalun-word-proof-reading.js"); });

  // al-Shāṭibiyyah 862 gives both. al-Taysīr, Maryam: the yāʾ "wa-kadhālika rawā
  // al-Ḥulwānī ʿan Qālūn", the others the hamzah. al-Nashr on the same words:
  // al-Taysīr names nothing but the hamzah for Abū Nashīṭ.
  it.fails("19:19 li-ʾahaba: the hamzah comes first on the way of Abū Nashīṭ", () => {
    expect(at("19:18:6").sounds).toBe("لiءaهaبa");
  });
  it.fails("19:19 li-ʾahaba: the output names both ways", () => {
    expect(at("19:18:6").labels.some((a) => a.wajh?.options.length === 2)).toBe(true);
  });

  // 574 rules on muttum, mitnā, mitta, the simple verb. Amattanā is the fourth
  // form, "You made us die". No reader is named for a kasrah in it.
  it.fails("40:11 amattanā keeps its fatḥah", () => {
    expect(at("40:10:3").sounds).toMatch(/^ءaمaتتaنa/u);
  });

  // 839: only Ibn ʿĀmir reads lākinnā with its last alif when joined. All have
  // the alif at a stop.
  it.fails("18:38 lākinna huwa is short when joined", () => {
    expect(at("18:37:1", { stop: true }).sounds).toMatch(/ننA$/u);
    expect(at("18:37:1").sounds).toMatch(/ننa$/u);
  });

  // Masʾūlūn, a passive participle: the wāw after the hamzah is a long vowel, as
  // in masʾūlā at 17:34. The core calls it silent. Line 171: Qālūn gives the
  // madd after a hamzah its natural length.
  it.fails("37:24 masʾūlūn has its first long vowel", () => {
    const word = at("37:24:3");
    expect(word.sounds).toMatch(/سءUل/u);
    expect(word.labels.some((a) => a.rule === "silent")).toBe(false);
  });

  // Iltaqā is an eighth-form verb from l-q-y. Its lām is a root letter, not the
  // article, so a fresh start has kasrah: the third letter has no ḍammah.
  it.fails("3:13, 3:155, 3:166, 8:41, 8:45 iltaqā starts with kasrah", () => {
    for (const place of ["3:13:7", "3:155:6", "3:166:4", "8:41:27", "8:45:4"])
      expect(at(place, { start: true }).items.find((i) => i.kind === "wasl"), place).toMatchObject({ state: "realized", vowel: "kasra" });
  });

  // The yāʾ of afa-in and nabaʾi is written only: ʾafaʾin, nabaʾi. The finished
  // Ḥafṣ engine names it silent, and the core does so in malaʾihi (7:102).
  it.fails("3:144, 21:34, 6:34 the written yāʾ after the hamzah has no sound", () => {
    expect(["3:144:10", "21:34:7", "6:35:21"].map((p) => at(p).sounds.replace(/^نن/u, "ن"))).toEqual(["ءaفaءiن", "ءaفaءiن", "نaبaءi"]);
    for (const place of ["3:144:10", "21:34:7", "6:35:21"]) expect(at(place).labels.some((l) => l.rule === "silent"), place).toBe(true);
  });
  // 365, 368, 370: a stop on nabaʾi rests on the hamzah, with sukūn or rawm.
  it.fails("6:34 a stop on nabaʾi is on the hamzah", () => {
    expect(options("6:35:21", /^waqf-vowel$/u, { stop: true })).toEqual([["sukun", "rawm"]]);
  });

  // An alif that is only written: miʾah (with its dual), tayʾasū, yayʾas, li-shayʾ,
  // la-adhbaḥannahu and the verbs in -uwa. The finished Ḥafṣ engine names it
  // silent. The core makes it a still consonant, joined and stopped, unlabelled.
  it.fails("the written alif has no sound in 21 words", () => {
    const places = ["2:258:19", "2:258:35", "2:260:16", "8:66:13", "8:66:17", "8:67:12", "8:67:15", "18:25:5", "24:2:7", "37:147:3",
      "12:87:8", "12:87:14", "13:32:20", "18:24:3", "27:21:5", "2:235:18", "13:31:10", "18:14:12", "27:94:2", "47:5:8", "47:32:7"];
    for (const place of places) {
      const { items, labels, text } = at(place);
      expect(items.filter((i) => i.kind === "consonant" && (i.sourceBase ?? i.base) === ALEF), place).toEqual([]);
      expect(labels.filter((l) => l.rule === "silent").map((l) => text.slice(...l.range).join("")).join(""), place).toContain("ا");
    }
  });

  // 179–180: for all readers a līn letter before the sukūn of a stop has the
  // three lengths. Li-shayʾin has a written alif, bi-aydin a second yāʾ; the
  // core gives the lengths to shayʾin everywhere else.
  it.fails("18:23 li-shayʾin and 51:47 bi-aydin have the three lengths of līn at a stop", () => {
    for (const place of ["18:24:3", "51:47:3"]) expect(options(place, /^madd-lin$/u, { stop: true }).map((o) => o.length), place).toEqual([3]);
  });

  // 365–370: a hāʾ of the root is like any other last letter. Fawākihu, wujūhu
  // have three ways, wujūhi two; 374–375 speak of the pronoun alone.
  it.fails("37:42, 20:111, 67:27, 22:72 a stop on a root hāʾ names its ways", () => {
    for (const place of ["37:42:1", "20:108:2", "67:28:5"]) expect(options(place, /^waqf-vowel$/u, { stop: true }), place).toEqual([["sukun", "rawm", "ishmam"]]);
    expect(options("22:70:8", /^waqf-vowel$/u, { stop: true })).toEqual([["sukun", "rawm"]]);
  });

  // 741 and al-Taysīr ("wa-Nāfiʿ al-hāʾ wa-l-yāʾ bayna bayna") state taqlīl for
  // both transmitters. al-Nashr and al-Wāfī 741: al-Dānī read fatḥ on the way of
  // al-Taysīr, so fatḥ comes first. The core treats 435 (at-talāqi) the same way.
  it.fails("19:1 the hāʾ and yāʾ of the opening name fatḥ and taqlīl", () => {
    expect(options("19:1:1", /taqlil|imala/u)).toEqual([["fath", "taqlil"], ["fath", "taqlil"]]);
  });

  // The label of a tanwīn at the end of a verse stands on the letter before it
  // and leaves out the sign; inside a verse the same label covers it.
  it.fails("4:1, 17:42, 17:19 the label of a last fatḥah tanwīn covers the tanwīn", () => {
    for (const place of ["4:1:28", "17:42:13", "17:19:12"]) {
      const { labels, text } = at(place);
      const nasal = labels.filter((a) => /^(?:idgham-bi|ikhfa-haqiqi|izhar-halqi|iqlab)/u.test(a.rule)).at(-1)!;
      expect(text.slice(...nasal.range).join(""), place).toMatch(/[ًٗ]/u);
    }
  });
});
