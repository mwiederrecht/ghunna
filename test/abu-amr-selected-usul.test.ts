import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SELECTED_YA_IDAFA_BEFORE_KASRA_HAMZA, NAMED_YA_IDAFA_BEFORE_FATHA_HAMZA_OPEN, YA_IDAFA_BEFORE_ARTICLE, YA_IDAFA_BEFORE_BARE_WASL, YA_IDAFA_BEFORE_DAMMA_HAMZA, YA_IDAFA_BEFORE_FATHA_HAMZA_SAKIN, YA_IDAFA_BEFORE_OTHER_SOUND, yaIdafaReading } from "../src/riwayat/abu-amr/selected-ya-idafa.js";
import { addedYa, DISPUTED_YA_ZAIDA, MUHTADI_SOURCE_DISAGREEMENT, SELECTED_YA_ZAIDA } from "../src/riwayat/abu-amr/selected-ya-zaida.js";
import { selectedFarshAt, SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";
import { ALLAI_YAISNA, FEMININE_FULA_SOURCE_LIST, INCLINED_VERSE_END_SURAHS, REPEATED_INTERROGATION_PASSAGES, SELECTED_USUL, VERSE_HEAD_COUNT_DIFFERENCES } from "../src/riwayat/abu-amr/selected-usul.js";
import { sakinHamza, SAKIN_HAMZA_EXCEPTION_FAMILIES } from "../src/riwayat/abu-amr/sakin-hamza.js";

describe("selected Abu Amr usul", () => {
  it("keeps source identifiers unique and each table entry attributed", () => {
    for (const entries of [SELECTED_USUL, SELECTED_FARSH]) {
      expect(new Set(entries.map(entry => entry.id)).size).toBe(entries.length);
      expect(entries.every(entry => entry.lines.length > 0 && entry.lines.every(line => Number.isInteger(line) && line > 0))).toBe(true);
    }
  });
  it("retains transmitter-specific alternatives and citations", () => {
    expect(SELECTED_USUL.find(e => e.id === "munfasil")).toMatchObject({ duri: ["2", "4"], susi: ["2"], lines: [168, 169, 170] });
    expect(SELECTED_USUL.find(e => e.id === "yardahu")).toMatchObject({ duri: ["ha-sukun", "ha-damma-with-sila"], susi: ["ha-sukun"] });
    expect(SELECTED_USUL.find(e => e.id === "nara-allah-combinations")?.susi).toEqual(["ra-fath-jalala-tafkhim", "ra-imala-jalala-tafkhim", "ra-imala-jalala-tarqiq"]);
    expect(SELECTED_USUL.find(e => e.id === "raa-before-sakin")).toMatchObject({ duri: ["ra-fath-hamza-fath"], susi: ["ra-fath-hamza-fath"] });
    expect(SELECTED_USUL.find(e => e.id === "inclined-alif-after-ra-before-sakin")).toMatchObject({ susi: ["ra-fath", "ra-imala"] });
    expect(SELECTED_USUL.find(e => e.id === "suwa-suda-stop")).toMatchObject({ duri: ["stop-taqlil"], susi: ["stop-taqlil"], lines: expect.arrayContaining([306, 308, 309, 316, 875]) });
    expect(SELECTED_USUL.find(e => e.id === "surah-join")).toMatchObject({ duri: ["sakt-without-basmala", "wasl-without-basmala", "basmala-three-forms"] });
    expect(SELECTED_USUL.find(e => e.id === "mim-jam-him-before-sakin")).toMatchObject({ duri: ["mim-kasra-without-sila"], susi: ["mim-kasra-without-sila"] });
    expect(SELECTED_USUL.find(e => e.id === "yunazzil-present-exceptions")).toMatchObject({ duri: ["nun-fatha-zay-shaddah"], susi: ["nun-fatha-zay-shaddah"] });
    expect(SELECTED_USUL.find(e => e.id === "barikum")).toMatchObject({ duri: ["hamza-sukun", "hamza-kasra-ikhtilas"], susi: ["hamza-sukun"] });
    expect(SELECTED_USUL.find(e => e.id === "arina-arini")).toMatchObject({ duri: ["ra-kasra-ikhtilas"], susi: ["ra-sukun"] });
    expect(SELECTED_USUL.find(e => e.id === "yatihi")).toMatchObject({ duri: ["ha-kasra-with-sila"], susi: ["ha-sukun"] });
    expect(SELECTED_USUL.find(e => e.id === "huwa-hiya-after-conjunction-or-lam")).toMatchObject({ lines: [449, 450], duri: ["ha-sukun"], susi: ["ha-sukun"] });
    expect(SELECTED_USUL.find(e => e.id === "sabiun-sabiin")).toMatchObject({ lines: [460, 461], duri: ["moving-hamza-retained"], susi: ["moving-hamza-retained"] });
    expect(SELECTED_USUL.find(e => e.id === "niimma")).toMatchObject({ lines: [536], duri: ["nun-kasra-ayn-kasra-ikhtilas", "nun-kasra-ayn-sukun"], susi: ["nun-kasra-ayn-kasra-ikhtilas", "nun-kasra-ayn-sukun"] });
    expect(SELECTED_USUL.find(e => e.id === "repeated-interrogations")).toMatchObject({ duri: ["both-interrogative-second-hamza-tashil-with-separating-alif"], susi: ["both-interrogative-second-hamza-tashil-with-separating-alif"] });
    expect(SELECTED_USUL.find(e => e.id === "interrogative-before-article-wasl")).toMatchObject({ lines: [192, 193, 194], duri: ["wasl-ibdal-alif-six", "wasl-tashil-no-separator"], susi: ["wasl-ibdal-alif-six", "wasl-tashil-no-separator"] });
    expect(REPEATED_INTERROGATION_PASSAGES).toHaveLength(11);
    expect(REPEATED_INTERROGATION_PASSAGES.filter(site => site.crossVerse).map(site => site.surah)).toEqual([29, 79]);
    expect([FEMININE_FULA_SOURCE_LIST.damma.length, FEMININE_FULA_SOURCE_LIST.fatha.length, FEMININE_FULA_SOURCE_LIST.kasra.length]).toEqual([20, 11, 4]);
    expect(FEMININE_FULA_SOURCE_LIST.damma).toContain("suqyaha");
    expect(FEMININE_FULA_SOURCE_LIST.damma).toContain("al-dunya");
    expect(VERSE_HEAD_COUNT_DIFFERENCES.filter(site => site.basri).map(site => site.id)).toEqual(["minni-hudan", "zahrata-al-hayati-al-dunya", "lam-yurid-illa-al-hayata-al-dunya", "fa-amma-man-tagha", "araayta-alladhi-yanha"]);
    expect(VERSE_HEAD_COUNT_DIFFERENCES.find(site => site.id === "wa-ilaha-musa")).toMatchObject({ basri: false, madaniFirst: true, madaniLast: false, makki: true });
  });
  it("keeps both junction readings on the replaced-ya form of al-lai yaisna", () => {
    expect(ALLAI_YAISNA.transmitters).toEqual(["duri", "susi"]);
    expect(ALLAI_YAISNA.readings[1].junction).toEqual(["izhar", "idgham"]);
  });
  it("names the eleven verse-head surahs and distinguishes genitive al-nas", () => {
    expect(INCLINED_VERSE_END_SURAHS).toEqual([20, 53, 91, 87, 92, 93, 96, 79, 80, 75, 70]);
    expect(SELECTED_USUL.find(e => e.id === "genitive-al-nas")).toMatchObject({ duri: ["imala"], susi: ["fath"] });
  });
});

describe("selected farsh", () => {
  it("retains edition-specific references for the same phrase", () => {
    expect(SELECTED_FARSH.find(e => e.id === "yalitkum")).toMatchObject({ lines: [223], reference: { duri: [49, 14], susi: [49, 14], hafs: [49, 14] }, reading: { duri: ["insert-sakin-hamza"], susi: ["insert-hamza-then-replace-by-alif"], hafs: ["no-inserted-hamza"] } });
    expect(SELECTED_FARSH.find(e => e.id === "aw-nansaha")).toMatchObject({ lines: [216, 217, 475], reference: { duri: [2, 105], susi: [2, 105], hafs: [2, 106] }, reading: { duri: ["nun-fatha-sin-fatha-sakin-hamza"], susi: ["nun-fatha-sin-fatha-sakin-hamza"], hafs: ["nun-damma-sin-kasra-no-hamza"] } });
    expect(SAKIN_HAMZA_EXCEPTION_FAMILIES.find(e => e.family === "nansaha")?.classification).toBe("jussive-final-sukun");
    expect(sakinHamza({ transmitter: "susi", hamzaIsSakin: true, precedingVowel: "a", classification: "jussive-final-sukun", secondOfTwoHamzasInOneWord: false }).treatment).toBe("retain");
    expect(SELECTED_FARSH.find(e => e.id === "qul-al-afw")).toMatchObject({ lines: [509], reference: { duri: [2, 218], susi: [2, 218], hafs: [2, 219] }, reading: { duri: ["waw-damma"], susi: ["waw-damma"], hafs: ["waw-fatha"] } });
    expect(SELECTED_FARSH.find(e => e.id === "tafdohum")).toMatchObject({ lines: [466], reference: { duri: [2, 84], susi: [2, 84], hafs: [2, 85] } });
    expect(selectedFarshAt(6, 64, "duri").map(e => e.id)).toContain("lainn-anjaytana");
    expect(selectedFarshAt(6, 63, "hafs").map(e => e.id)).toContain("lainn-anjaytana");
    expect(SELECTED_FARSH.find(e => e.id === "wa-ma-yukhadiun")).toMatchObject({ lines: [445], occurrence: 2, reference: { duri: [2, 8], susi: [2, 8], hafs: [2, 9] } });
    expect(SELECTED_FARSH.find(e => e.id === "lainn-anjaytana")).toMatchObject({ lines: [644, 645], reference: { duri: [6, 64], susi: [6, 64], hafs: [6, 63] }, reading: { duri: ["anjaytana"], susi: ["anjaytana"], hafs: ["anjana"] } });
  });
});

describe("selected farsh against the supplied editions", () => {
  const paths = ["vendor/riwayat/kfgqpc/doori/DooriData_v09.json", "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  it.skipIf(paths.some(path => !existsSync(path)))("checks anjaytana at the edition-specific references", () => {
    const expected = ["انجيتنا", "انجيتنا", "انجينا"];
    for (const [i, path] of paths.entries()) {
      const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no?: number; sora?: number; aya_no: number; aya_text: string }[];
      const row = rows.find(r => (r.sura_no ?? r.sora) === 6 && r.aya_no === (i === 2 ? 63 : 64));
      expect(row).toBeDefined();
      const words = row!.aya_text.split(/\s+/u).map(word => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ى/gu, "ي"));
      expect(words).toContain(expected[i]);
    }
  });
  it.skipIf(paths.some(path => !existsSync(path)))("checks the five person changes on line 825 in each edition", () => {
    const forms = [
      { ayah: 68, abu: ["نخسف", "نرسل"], hafs: ["يخسف", "يرسل"] },
      { ayah: 69, abu: ["نعيدكم", "فنرسل", "فنغرقكم"], hafs: ["يعيدكم", "فيرسل", "فيغرقكم"] },
    ];
    for (const [i, path] of paths.entries()) {
      const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no?: number; sora?: number; aya_no: number; aya_text: string }[];
      for (const { ayah, abu, hafs } of forms) {
        const row = rows.find(r => (r.sura_no ?? r.sora) === 17 && r.aya_no === ayah);
        expect(row).toBeDefined();
        const words = row!.aya_text.split(/\s+/u).map(word => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ى/gu, "ي"));
        for (const spelling of i === 2 ? hafs : abu) expect(words).toContain(spelling);
      }
    }
    expect(SELECTED_FARSH.filter(e => e.lines.includes(825))).toHaveLength(5);
  });
  it.skipIf(paths.some(path => !existsSync(path)))("checks the retained jussive hamza of nansaha in both Abu Amr texts", () => {
    for (const [i, path] of paths.entries()) {
      const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no?: number; sora?: number; aya_no: number; aya_text: string }[];
      const row = rows.find(r => (r.sura_no ?? r.sora) === 2 && r.aya_no === (i === 2 ? 106 : 105));
      expect(row).toBeDefined();
      expect(row!.aya_text).toContain(i === 2 ? "نُنسِهَا" : "نَنسَـٔۡهَا");
    }
  });
  it.skipIf(paths.some(path => !existsSync(path)))("checks the three line-540–541 readings in the supplied texts", () => {
    for (const [i, path] of paths.entries()) {
      const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no?: number; sora?: number; aya_no: number; aya_text: string }[];
      const wordAt = (hafsAyah: number, skeleton: string) => {
        const row = rows.find(r => (r.sura_no ?? r.sora) === 2 && r.aya_no === hafsAyah - (i === 2 ? 0 : 1));
        expect(row).toBeDefined();
        const word = row!.aya_text.split(/\s+/u).find(w => w.normalize("NFD").replace(/\p{M}/gu, "").replace(/ى/gu, "ي") === skeleton);
        expect(word).toBeDefined();
        return word!;
      };
      const tasaddaqu = wordAt(280, "تصدقوا");
      expect(/ص[\p{M}]*\u0651/u.test(tasaddaqu)).toBe(i !== 2);
      const turjauna = wordAt(281, "ترجعون");
      expect(turjauna).toContain(i === 2 ? "تُ" : "تَ");
      expect(turjauna).toContain(i === 2 ? "جَ" : "جِ");
      const fatudhakkira = wordAt(282, "فتذكر");
      expect(/ك[\p{M}]*\u0651/u.test(fatudhakkira)).toBe(i === 2);
    }
  });
  it.skipIf(paths.some(path => !existsSync(path)))("checks the ruhan reading and its verse reference", () => {
    for (const [i, path] of paths.entries()) {
      const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no?: number; sora?: number; aya_no: number; aya_text: string }[];
      const row = rows.find(r => (r.sura_no ?? r.sora) === 2 && r.aya_no === (i === 2 ? 283 : 282));
      expect(row).toBeDefined();
      const word = row!.aya_text.split(/\s+/u).find(w => w.normalize("NFD").replace(/\p{M}/gu, "").replace(/ى/gu, "ي") === "فرهن");
      expect(word).toBeDefined();
      expect(word).toContain(i === 2 ? "رِ" : "رُ");
      expect(word).toContain(i === 2 ? "هَ" : "هُ");
      const next = rows.find(r => (r.sura_no ?? r.sora) === 2 && r.aya_no === (i === 2 ? 284 : 283));
      expect(next).toBeDefined();
      const keys = next!.aya_text.split(/\s+/u).map(w => w.normalize("NFD").replace(/\p{M}/gu, "").replace(/ى/gu, "ي"));
      expect(keys).toContain("فيغفر");
      expect(keys).toContain("ويعذب");
    }
  });
  it.skipIf(paths.some(path => !existsSync(path)))("checks the two raised nouns on line 542", () => {
    for (const [i, path] of paths.entries()) {
      const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no?: number; sora?: number; aya_no: number; aya_text: string }[];
      const row = rows.find(r => (r.sura_no ?? r.sora) === 2 && r.aya_no === (i === 2 ? 282 : 281));
      expect(row).toBeDefined();
      const words = row!.aya_text.split(/\s+/u);
      for (const pattern of [/^تج[ا]?رة$/u, /^ح[ا]?ضرة$/u]) {
        const word = words.find(w => pattern.test(w.normalize("NFD").replace(/\p{M}/gu, "")));
        expect(word).toBeDefined();
        const afterTa = word!.slice(word!.lastIndexOf("ة") + 1);
        expect(i === 2 ? /[\u064b\u0657]/u.test(afterTa) : /[\u064c\u065e]/u.test(afterTa)).toBe(true);
      }
    }
  });
  it.skipIf(paths.some(path => !existsSync(path)))("checks all seven line-519–520 forms against printed vowel evidence", () => {
    for (const [i, path] of paths.entries()) {
      const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no?: number; sora?: number; aya_no: number; aya_text: string }[];
      const groups = [
        { surah: 2, ayah: i === 2 ? 254 : 252, indices: [12, 15, 17] },
        { surah: 14, ayah: i === 2 ? 31 : 33, indices: [17, 20] },
        { surah: 52, ayah: i === 2 ? 23 : 21, indices: [4, 7] },
      ];
      for (const group of groups) {
        const row = rows.find(r => (r.sura_no ?? r.sora) === group.surah && r.aya_no === group.ayah);
        expect(row).toBeDefined();
        const words = row!.aya_text.trim().split(/\s+/u);
        for (const index of group.indices) {
          const chars = [...words[index]!];
          let lastLetter = -1;
          chars.forEach((ch, j) => { if (/[\u0621-\u064a]/u.test(ch)) lastLetter = j; });
          expect(lastLetter).toBeGreaterThanOrEqual(0);
          const marks = chars.slice(lastLetter + 1).join("");
          expect(i === 2 ? /[\u064c\u065e]/u.test(marks) : marks.includes("\u064e")).toBe(true);
        }
      }
    }
    expect(SELECTED_FARSH.filter(entry => entry.lines.includes(519))).toHaveLength(7);
  });
  it.skipIf(paths.some(path => !existsSync(path)))("anchors the two niimma forms and the person difference in nukaffiru", () => {
    for (const [i, path] of paths.entries()) {
      const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no?: number; sora?: number; aya_no: number; aya_text: string }[];
      for (const [surah, ayah, index] of [[2, i === 2 ? 271 : 270, 3], [4, i === 2 ? 58 : 57, 18]] as const) {
        const row = rows.find(r => (r.sura_no ?? r.sora) === surah && r.aya_no === ayah);
        expect(row).toBeDefined();
        const key = row!.aya_text.trim().split(/\s+/u)[index]!.normalize("NFD").replace(/\p{M}/gu, "");
        expect(key).toContain("نعما");
      }
      const row = rows.find(r => (r.sura_no ?? r.sora) === 2 && r.aya_no === (i === 2 ? 271 : 270));
      const word = row!.aya_text.trim().split(/\s+/u)[12]!.normalize("NFD").replace(/\p{M}/gu, "");
      expect(word).toContain(i === 2 ? "يكفر" : "نكفر");
    }
  });
  it.skipIf(paths.some(path => !existsSync(path)))("locates both adh-dhakarayn questions in each verse count", () => {
    for (const [i, path] of paths.entries()) {
      const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no?: number; sora?: number; aya_no: number; aya_text: string }[];
      for (const hafsAyah of [143, 144]) {
        const row = rows.find(r => (r.sura_no ?? r.sora) === 6 && r.aya_no === hafsAyah + (i === 2 ? 0 : 1));
        expect(row).toBeDefined();
        const keys = row!.aya_text.split(/\s+/u).map(w => w.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي"));
        expect(keys).toContain("ءالذكرين");
      }
    }
  });
});

describe("selected added yas", () => {
  it("keeps the route correction on 439 separate from the alternative transmission", () => {
    expect(addedYa("fa-bashshir-ibadi","susi")).toMatchObject({
      readings:[{continuation:"omit",stop:"omit"}],disagreement:{poem:{continuation:"retain-open",stop:"retain-sakin"}},
    });
    expect(addedYa("fa-bashshir-ibadi","duri")).not.toHaveProperty("disagreement");
    for (const entry of SELECTED_YA_ZAIDA) for (const t of entry.transmitters) {
      const { readings } = addedYa(entry.id,t);
      expect(readings[0]).toEqual({continuation:entry.continuation[0],stop:entry.stop[0]});
      expect(readings).toHaveLength([428,429].includes(entry.line) ? 2 : 1);
    }
  });
  it("distinguishes the general stop rule from the cited exceptions", () => {
    expect(SELECTED_YA_ZAIDA).toHaveLength(36);
    expect(MUHTADI_SOURCE_DISAGREEMENT).toMatchObject({ line: 430, poem: { surahs: [17, 18] }, wafi: { surahs: [7, 18] } });
    expect(DISPUTED_YA_ZAIDA).toMatchObject({ line: 439, poem: { continuation: "retain-open" }, taysir: { continuation: "retain-open" }, nashr: { continuation: ["retain-open", "omit"] }, wafi: { continuation: "omit" } });
    expect(SELECTED_YA_ZAIDA.find(e => e.id === "idha-yasri")).toMatchObject({ line: 423, transmitters: ["duri", "susi"], continuation: ["retain"], stop: ["omit"] });
    expect(SELECTED_YA_ZAIDA.find(e => e.id === "rabbi-akramani")).toMatchObject({ line: 428, continuation: ["omit", "retain"], stop: ["omit"] });
    expect(SELECTED_YA_ZAIDA.find(e => e.id === "fa-ma-ataniya-allah")).toMatchObject({ line: 429, continuation: ["retain-open"], stop: ["retain", "omit"] });
  });
});

describe("disputed possessive yas before wasl", () => {
  it("lists the fourteen article cases and seven without the article", () => {
    expect(YA_IDAFA_BEFORE_ARTICLE).toHaveLength(14);
    expect(YA_IDAFA_BEFORE_BARE_WASL).toHaveLength(7);
    expect(YA_IDAFA_BEFORE_ARTICLE.filter(e => e.continuation === "sakin-elided-before-sakin").map(e => e.surah)).toEqual([29, 39]);
    expect(YA_IDAFA_BEFORE_BARE_WASL.every(e => e.continuation === "open" && e.stop === "retained-sakin")).toBe(true);
  });
});

describe("selected possessive yas before kasra hamza", () => {
  it("keeps the source's open and sakin contexts distinct", () => {
    expect(SELECTED_YA_IDAFA_BEFORE_KASRA_HAMZA.find(e => e.id === "banati-in-kuntum")).toMatchObject({ surah: 15, lines: [401], continuation: "sakin" });
    expect(SELECTED_YA_IDAFA_BEFORE_KASRA_HAMZA.find(e => e.id === "yadi-ilayka")).toMatchObject({ surah: 5, lines: [402], continuation: "open" });
    expect(SELECTED_YA_IDAFA_BEFORE_KASRA_HAMZA.filter(e => e.id.startsWith("ajri-illa-shuara-")).map(e => e.occurrence)).toEqual([1, 2, 3, 4, 5]);
    expect(SELECTED_YA_IDAFA_BEFORE_KASRA_HAMZA.filter(e => e.id.startsWith("ajri-illa-hud-")).map(e => e.occurrence)).toEqual([1, 2]);
  });
  it("keeps a source-classified general reading distinct from a named exception", () => {
    expect(yaIdafaReading({ kind: "general-kasra-hamza", connected: true })).toEqual({ reading: "open", lines: [400] });
    expect(yaIdafaReading({ kind: "general-fatha-hamza", connected: false })).toEqual({ reading: "retained-sakin", lines: [390, 391] });
    const entry = SELECTED_YA_IDAFA_BEFORE_KASRA_HAMZA.find(e => e.id === "banati-in-kuntum")!;
    expect(yaIdafaReading({ kind: "named", entry, connected: true })).toEqual({ reading: "sakin", lines: [401] });
  });
});

describe("possessive yas before other hamzas", () => {
  it("retains the named sakin exceptions and all twelve damma-hamza cases", () => {
    expect(YA_IDAFA_BEFORE_FATHA_HAMZA_SAKIN).toHaveLength(16);
    expect(YA_IDAFA_BEFORE_FATHA_HAMZA_SAKIN.find(e => e.id === "arini-anzur")).toMatchObject({ surah: 7, lines: [391], continuation: "sakin" });
    expect(NAMED_YA_IDAFA_BEFORE_FATHA_HAMZA_OPEN).toHaveLength(23);
    expect(NAMED_YA_IDAFA_BEFORE_FATHA_HAMZA_OPEN.every(e => e.continuation === "open" && e.stop === "retained-sakin")).toBe(true);
    expect(YA_IDAFA_BEFORE_DAMMA_HAMZA).toHaveLength(12);
    expect(YA_IDAFA_BEFORE_DAMMA_HAMZA.every(e => e.continuation === "sakin" && e.stop === "retained-sakin")).toBe(true);
  });
});

describe("possessive yas before sounds other than hamza", () => {
  it("lists the thirty cited cases and retains both open readings", () => {
    expect(YA_IDAFA_BEFORE_OTHER_SOUND).toHaveLength(30);
    expect(YA_IDAFA_BEFORE_OTHER_SOUND.filter(e => e.continuation === "open").map(e => e.id)).toEqual(["mahyaya-wa-mamati", "maliya-la-abudu"]);
    expect(YA_IDAFA_BEFORE_OTHER_SOUND.filter(e => e.surah === 18 && e.id.startsWith("maiya-sabran")).map(e => e.occurrence)).toEqual([1, 2, 3]);
  });
});
