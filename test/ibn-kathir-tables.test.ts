import { describe, expect, it } from "vitest";
import { ALLAI, ALLAI_YAISNA } from "../src/riwayat/ibn-kathir/allai.js";
import { DISPUTED_TA, DOUBLED_TA, doubledTa } from "../src/riwayat/ibn-kathir/doubled-ta.js";
import { FARSH } from "../src/riwayat/ibn-kathir/farsh-table.js";
import { farshReading } from "../src/riwayat/ibn-kathir/farsh.js";
import { crossHamzas, crossHamzaWays } from "../src/riwayat/ibn-kathir/hamzas-across.js";
import { inWordHamzas } from "../src/riwayat/ibn-kathir/hamzas-in-word.js";
import { joinsWithDamma } from "../src/riwayat/ibn-kathir/joined-sakins.js";
import { LENGTHS, PAIRINGS, stoppedLengths } from "../src/riwayat/ibn-kathir/lengths.js";
import { consonants, lexicalForm, TRANSMITTERS } from "../src/riwayat/ibn-kathir/lexical.js";
import { haVowel, linkAtBoundary, linkingSuffix } from "../src/riwayat/ibn-kathir/pronouns.js";
import { lexicalStop, STOP_FORMS, STOPS } from "../src/riwayat/ibn-kathir/stops.js";
import { TAKBIR } from "../src/riwayat/ibn-kathir/takbir.js";
import { USUL } from "../src/riwayat/ibn-kathir/usul.js";
import { IDAFA_RECAPS } from "../src/riwayat/ibn-kathir/ya-idafa.js";

const reads = (site: string, hafs: string) => TRANSMITTERS.map(reader => farshReading(reader, site, lexicalForm(hafs)).forms.map(form => form.normalize("NFC")));
const forms = (...texts: string[]) => texts.map(text => lexicalForm(text));

describe("lexical forms", () => {
  it("drops every sign a print adds and keeps the reading", () => {
    expect(lexicalForm("عَلَيۡهِمُۥ")).toBe(lexicalForm("عَلَيۡهِمۡ"));
    expect(lexicalForm("فِيهِۦۚ")).toBe(lexicalForm("فِيهِ"));
    expect(lexicalForm("مَّآءٗ")).toBe(lexicalForm("مَاءٗ"));
    expect(lexicalForm("وَسۡـَٔلۡ")).toBe(lexicalForm("وَسۡءَلۡ"));
    expect(consonants("ٱلصَّلَوٰةَ")).toBe("ٱلصلوة");
    for (const ruling of FARSH) for (const word of ruling.words) for (const form of [word.hafs, ...word.bazzi, ...word.qunbul])
      for (const part of form.split(" ")) expect(lexicalForm(part)).toBe(part);
  });
});

describe("word readings", () => {
  it("separates the transmitters where the poem does", () => {
    for (const [line, site, hafs, bazzi, qunbul] of [
      [108, "1:6:1", "ٱلصِّرَٰطَ", ["ٱلصِّرَٰطَ"], ["ٱلسِّرَٰطَ"]],
      [190, "20:71:1", "ءَامَنتُمۡ", ["ءَأَامَنتُم"], ["ءَامَنتُم"]],
      [494, "2:168:10", "خُطُوَٰتِ", ["خُطۡوَٰتِ"], ["خُطُوَٰتِ"]],
      [514, "2:245:13", "وَيَبۡصُطُ", ["وَيَبۡصُطُ"], ["وَيَبۡسُطُ"]],
      [559, "3:66:0", "هَٰٓأَنتُمۡ", ["هَٰأَنتُمۡ"], ["هَأَنتُمۡ"]],
      [686, "7:44:23", "أَن", ["أَنَّ"], ["أَن"]],
      [719, "8:42:28", "حَيَّ", ["حَيِيَ"], ["حَيَّ"]],
      [742, "10:5:4", "ضِيَآءٗ", ["ضِيَاءٗ"], ["ضِئَاءٗ"]],
      [744, "10:16:7", "وَلَآ", ["وَلَ", "وَلَا"], ["وَلَ"]],
      [758, "31:17:0", "يَٰبُنَيَّ", ["يَٰبُنَيَّ"], ["يَٰبُنَيۡ"]],
      [782, "12:80:1", "ٱسۡتَيۡـَٔسُواْ", ["ٱسۡتَايَسُوا", "ٱسۡتَيۡءَسُوا"], ["ٱسۡتَيۡءَسُوا"]],
      [894, "22:29:1", "لۡيَقۡضُواْ", ["لۡيَقۡضُوا"], ["لِيَقۡضُوا"]],
      [917, "24:40:12", "سَحَابٞۚ", ["سَحَابُ"], ["سَحَابٞ"]],
      [933, "27:22:11", "سَبَإِۭ", ["سَبَأَ"], ["سَبَأۡ"]],
      [938, "38:33:4", "بِٱلسُّوقِ", ["بِٱلسُّوقِ"], ["بِٱلسُّؤۡقِ", "بِٱلسُّؤُوقِ"]],
      [958, "30:41:9", "لِيُذِيقَهُم", ["لِيُذِيقَهُم"], ["لِنُذِيقَهُم"]],
      [992, "46:12:11", "لِّيُنذِرَ", ["لِتُنذِرَ"], ["لِيُنذِرَ"]],
      [1048, "52:37:6", "ٱلۡمُصَۜيۡطِرُونَ", ["ٱلۡمُصَيۡطِرُونَ"], ["ٱلۡمُسَيۡطِرُونَ"]],
      [1072, "63:4:9", "خُشُبٞ", ["خُشُبٞ"], ["خُشۡبٞ"]],
      [1115, "96:7:1", "رَّءَاهُ", ["رَءَاهُ"], ["رَأَهُ", "رَءَاهُ"]],
    ] as const) expect(reads(site, hafs), String(line)).toEqual([forms(...bazzi), forms(...qunbul)]);
  });
  it("reads the case endings hidden before a waṣl hamzah (1029, 1100)", () => {
    expect(reads("44:7:0", "رَبِّ")).toEqual([forms("رَبُّ"), forms("رَبُّ")]);
    expect(reads("78:37:0", "رَّبِّ")).toEqual([forms("رَبُّ"), forms("رَبُّ")]);
  });
  it("applies a general ruling to its word and spares its neighbours", () => {
    const [bazzi] = reads("0:0:0", "وَقُرۡءَانَ");
    expect(bazzi).toEqual(forms("وَقُرَانَ"));
    for (const word of ["كُفُورٗا", "حَسِبَ", "مُبَيِّنٖ", "كِتَٰبٗا", "سَأَلَ"]) expect(reads("0:0:0", word)[0]).toEqual(forms(word));
    expect(reads("0:0:0", "أَيَحۡسَبُ")[0]).toEqual(forms("أَيَحۡسِبُ"));
    expect(reads("0:0:0", "فَسۡـَٔلۡهُمۡ")[0]).toEqual(forms("فَسَلۡهُمۡ"));
  });
  it("covers the farsh chapters line by line", () => {
    const lines = new Set<number>([...FARSH, ...DOUBLED_TA, ...DISPUTED_TA, ...USUL, ...Object.values(STOPS), ...STOP_FORMS].flatMap(entry => [...entry.poemLines]));
    const recaps = new Set<number>(IDAFA_RECAPS.flatMap(recap => recap.poemLines));
    const missing: number[] = [];
    for (let line = 445; line <= 1120; line++) if (!lines.has(line) && !recaps.has(line)) missing.push(line);
    // 495–497 are the joined sākins.
    expect(missing).toEqual([495, 496, 497]);
  });
  it("gives every ruling an identity, a line and a reading", () => {
    expect(new Set(FARSH.map(ruling => ruling.id)).size).toBe(FARSH.length);
    for (const ruling of FARSH) {
      expect(ruling.words.length > 0 || !!ruling.everywhere, ruling.id).toBe(true);
      for (const line of ruling.poemLines) expect(line).toBeLessThanOrEqual(1120);
    }
  });
});

describe("links and joins", () => {
  it("knows the pronoun from a root letter", () => {
    for (const word of ["عَلَيۡهِمۡ", "رِيحُكُمۡ", "أَشۡرَكۡتُمُ", "لَكُم", "أَرَدتُّمۡ"]) expect(linkingSuffix(word), word).toBe("mim");
    for (const word of ["يَحۡكُمُ", "يَكۡتُمُ", "نَكۡتُمُ", "وَجۡهُ", "ٱللَّهُ", "لِلَّهِ", "إِلَٰهُ", "نَفۡقَهُ", "يَنتَهِ"]) expect(linkingSuffix(word), word).toBeUndefined();
    for (const word of ["عَنۡهُ", "فِيهِ", "فِتۡنَتَهُۥ", "وَجۡهَهُ", "يُوَجِّههُّ"]) expect(linkingSuffix(word), word).toBe("ha");
    expect(linkingSuffix("هَٰذِهِۦ")).toBe("demonstrative");
  });
  it("links before a moving sound only (111, 158–159)", () => {
    expect(linkAtBoundary("عَنۡهُ", "moving")).toMatchObject({ carrier: "waw", counts: 2, cause: "sila" });
    expect(linkAtBoundary("فِيهِ", "hamza")).toMatchObject({ carrier: "ya", counts: 2, cause: "munfasil" });
    expect(linkAtBoundary("عَنۡهُ", "bazzi-ta")).toMatchObject({ carrier: "waw", counts: 6, cause: "lazim" });
    expect(linkAtBoundary("عَلَيۡهِمۡ", "moving")).toMatchObject({ carrier: "waw", vowel: "damma" });
    expect(linkAtBoundary("عَلَيۡهِمۡ", "sakin")).toEqual({ suffix: "mim", poemLines: [111, 112, 113, 114, 115], vowel: "damma", counts: 0 });
    expect(linkAtBoundary("عَلَيۡهِمۡ", "stop")).toMatchObject({ vowel: "sukun", counts: 0 });
    expect(linkAtBoundary("ٱللَّهُ", "moving")).toBeUndefined();
    expect(haVowel("عَلَيۡهُ")).toBe("kasra");
    expect(haVowel("أَرۡجِئۡهُ")).toBe("damma");
  });
  it("joins with ḍammah in the six examples of 496 and spares the exceptions of al-Wāfī", () => {
    for (const [word, next] of [["قُلِ", "ٱدۡعُواْ"], ["أَوِ", "ٱنقُصۡ"], ["قَالَتِ", "ٱخۡرُجۡ"], ["أَنِ", "ٱعۡبُدُواْ"], ["مَحۡظُورًا", "ٱنظُرۡ"], ["وَلَقَدِ", "ٱسۡتُهۡزِئَ"], ["فَمَنِ", "ٱضۡطُرَّ"]])
      expect(joinsWithDamma(lexicalForm(word!), lexicalForm(next!)), next).toBe(true);
    for (const [word, next] of [["إِنِ", "ٱلۡحُكۡمُ"], ["قُلِ", "ٱلرُّوحُ"], ["إِنِ", "ٱمۡرُؤٌاْ"], ["أَنِ", "ٱمۡشُواْ"], ["بِغُلَٰمٍ", "ٱسۡمُهُۥ"], ["أَنِ", "ٱتَّقُواْ"], ["يَٰقَوۡمِ", "ٱعۡبُدُواْ"], ["قُلِ", "ٱللَّهُمَّ"]])
      expect(joinsWithDamma(lexicalForm(word!), lexicalForm(next!)), next).toBe(false);
  });
});

describe("two hamzahs", () => {
  const ways = (reader: "bazzi" | "qunbul", word: string, next: string) => crossHamzaWays(reader, crossHamzas(lexicalForm(word), lexicalForm(next))!).ways;
  it("gives each transmitter his way with equal vowels (202–208)", () => {
    expect(ways("bazzi", "جَآءَ", "أَجَلُهُمۡ")).toEqual([{ first: "dropped", second: "realised", precedingCounts: [2, 4] }]);
    expect(ways("bazzi", "أَوۡلِيَآءُ", "أُوْلَٰٓئِكَ")).toEqual([{ first: "softened", second: "realised", precedingCounts: [4, 2] }]);
    expect(ways("bazzi", "بِٱلسُّوٓءِ", "إِلَّا").map(way => way.first)).toEqual(["waw-merged", "softened"]);
    const second = (word: string, next: string) => ways("qunbul", word, next).map(way => [way.second, way.replacementCounts]);
    expect(second("جَآءَ", "أَجَلُهُمۡ")).toEqual([["softened", undefined], ["alif", 2]]);
    expect(second("جَآءَ", "أَشۡرَاطُهَا")).toEqual([["softened", undefined], ["alif", 6]]);
    expect(second("جَآءَ", "ءَالَ")).toEqual([["softened", undefined], ["alif", 2], ["alif", 6]]);
    expect(second("هَٰٓؤُلَآءِ", "إِن")).toEqual([["softened", undefined], ["ya", 6]]);
    expect(second("ٱلنِّسَآءِ", "إِنِ")).toEqual([["softened", undefined], ["ya", 6], ["ya", 2]]);
    expect(second("أَوۡلِيَآءُ", "أُوْلَٰٓئِكَ")).toEqual([["softened", undefined], ["waw", 6]]);
  });
  it("changes the second of two unequal hamzahs alike for both (209–212)", () => {
    for (const reader of TRANSMITTERS) {
      const second = (word: string, next: string) => ways(reader, word, next).map(way => way.second);
      expect(second("شُهَدَآءَ", "إِذۡ")).toEqual(["softened"]);
      expect(second("جَآءَ", "أُمَّةٗ")).toEqual(["softened"]);
      expect(second("ٱلسُّفَهَآءُ", "أَلَآ")).toEqual(["waw"]);
      expect(second("ٱلسَّمَآءِ", "ءَايَةٗ")).toEqual(["ya"]);
      expect(second("يَشَآءُ", "إِلَىٰ")).toEqual(["waw", "softened"]);
      expect(second("ٱلۡمَلَؤُاْ", "إِنِّيٓ")).toEqual(["waw", "softened"]);
    }
    for (const [word, next] of [["رَءَآ", "أَيۡدِيَهُمۡ"], ["قَالَ", "إِنِّيٓ"], ["جَآءَ", "ٱلۡحَقُّ"]]) expect(crossHamzas(lexicalForm(word!), lexicalForm(next!))).toBeUndefined();
  });
  it("softens the second in one word and replaces the waṣl hamzah of the article", () => {
    for (const reader of TRANSMITTERS) {
      for (const word of ["ءَأَنذَرۡتَهُمۡ", "أَءِذَا", "أَءُنزِلَ", "أَئِمَّةَ", "ءَأَعۡجَمِيّٞ"])
        expect(inWordHamzas(reader, "0:0:0", lexicalForm(word), true), word).toMatchObject({ first: "realised", second: ["softened"], thirdAlif: false });
      for (const word of ["ءَآلذَّكَرَيۡنِ", "ءَآللَّهُ", "ءَآلۡـَٰٔنَ"]) expect(inWordHamzas(reader, "0:0:0", lexicalForm(word), true)?.second, word).toEqual(["alif-6", "softened"]);
      expect(inWordHamzas(reader, "0:0:0", lexicalForm("ءَأَٰلِهَتُنَا"), true)?.thirdAlif).toBe(true);
      for (const word of ["ءَامَنُواْ", "ءَالِهَةٗ", "ءَاسِنٖ", "أَن", "أَنتَ"]) expect(inWordHamzas(reader, "0:0:0", lexicalForm(word), true), word).toBeUndefined();
    }
  });
  it("gives Qunbul the wāw in two places and only when joined (191, 1076)", () => {
    for (const [site, word] of [["7:123:2", "ءَأَامَنتُم"], ["67:16:0", "ءَأَمِنتُم"]] as const) {
      expect(inWordHamzas("qunbul", site, word, false)?.first).toBe("waw");
      expect(inWordHamzas("qunbul", site, word, true)?.first).toBe("realised");
      expect(inWordHamzas("bazzi", site, word, false)?.first).toBe("realised");
    }
    expect(inWordHamzas("qunbul", "20:71:1", "ءَامَنتُم", false)).toBeUndefined();
  });
  it("keeps the ways of al-lāʾī with their own lengths (965–966, 131)", () => {
    expect(ALLAI.bazzi.connected.map(way => [way.hamza, way.precedingCounts])).toEqual([["sakin-ya", [6]], ["softened", [4, 2]]]);
    expect(ALLAI.bazzi.stopped.map(way => [way.performance, way.precedingCounts])).toEqual([["sukun", [6]], ["rawm", [4, 2]]]);
    expect(ALLAI.qunbul.connected.map(way => [way.hamza, way.precedingCounts])).toEqual([["realised", [4]]]);
    expect(ALLAI_YAISNA.ways).toEqual(["izhar", "idgham"]);
  });
});

describe("al-Bazzī's doubled tāʾ", () => {
  it("has thirty-one places, single at a start except after an attached letter", () => {
    expect(new Set(DOUBLED_TA.map(entry => entry.site)).size).toBe(31);
    expect(DOUBLED_TA.filter(entry => doubledTa("bazzi", entry.site, true)).map(entry => entry.site)).toEqual(["6:153:8", "49:13:10"]);
    for (const entry of DOUBLED_TA) {
      expect(doubledTa("qunbul", entry.site, false)).toBeUndefined();
      const joined = doubledTa("bazzi", entry.site, false)!;
      expect(joined.precedingCounts).toBe(["long", "sila"].includes(entry.before) ? 6 : undefined);
      expect(joined.keepsLink).toBe(entry.site === "80:10:2");
    }
    for (const { site, reading } of DISPUTED_TA) {
      expect(doubledTa("bazzi", site, false)).toBeUndefined();
      expect(reading).toBe("single");
    }
  });
});

describe("stops and lengths", () => {
  it("adds the hāʾ for al-Bazzī and restores the four yāʾs for both", () => {
    for (const word of ["فَلِمَ", "فَبِمَ", "لِمَ", "مِمَّ", "عَمَّ", "فِيمَ", "بِمَ"]) {
      expect(lexicalStop("bazzi", word)?.ways, word).toEqual(["added-ha", "no-added-ha"]);
      expect(lexicalStop("qunbul", word)?.ways, word).toEqual(["no-added-ha"]);
    }
    for (const reader of TRANSMITTERS) {
      for (const word of ["هَادٍ", "هَادٖ", "وَالٍ", "وَاقٖ", "بَاقٖ"]) expect(lexicalStop(reader, word)?.ways, word).toEqual(["ya"]);
      expect(lexicalStop(reader, "رَحۡمَتَ", true)?.ways).toEqual(["ha"]);
      expect(lexicalStop(reader, "يَٰٓأَبَتِ")?.ways).toEqual(["ha"]);
      expect(lexicalStop(reader, "مَرۡضَاتِ", true)?.ways).toEqual(["ta"]);
      for (const word of ["لَمۡ", "بِمَا", "فِيمَا", "جَنَّٰتِ", "هَادِيَ"]) expect(lexicalStop(reader, word), word).toBeUndefined();
    }
    expect(lexicalStop("bazzi", "هَيۡهَاتَ")?.ways).toEqual(["ha"]);
    expect(lexicalStop("qunbul", "هَيۡهَاتَ")?.ways).toEqual(["ta"]);
  });
  it("separates the stops on salāsila and the two qawārīr (1093–1095)", () => {
    const [salasila, first, second] = ["76:4:3", "76:15:7", "76:16:0"].map(site => STOP_FORMS.find(entry => entry.sites === site)!);
    expect([salasila!.bazzi, salasila!.qunbul]).toEqual([forms("سَلَٰسِلۡ", "سَلَٰسِلَا"), forms("سَلَٰسِلۡ")]);
    expect([first!.joined, first!.bazzi]).toEqual([lexicalForm("قَوَارِيرٗا"), forms("قَوَارِيرَا")]);
    expect([second!.joined, second!.qunbul]).toEqual([lexicalForm("قَوَارِيرَ"), forms("قَوَارِيرۡ")]);
    for (const entry of STOP_FORMS) for (const reader of TRANSMITTERS) for (const site of entry.sites.split(" ")) {
      const ruling = FARSH.find(candidate => candidate.words.some(word => word.sites.split(" ").includes(site)));
      expect(ruling?.poemLines.some(line => entry.poemLines.includes(line)), site + reader).toBe(true);
    }
  });
  it("keeps the cause of a final hamzah at a stop (370–373)", () => {
    expect(stoppedLengths("muttasil", "damm")).toMatchObject({ sukun: [4, 6], rawm: [4], ishmam: [4, 6] });
    expect(stoppedLengths("muttasil", "fath")).toMatchObject({ sukun: [4, 6], rawm: [], ishmam: [] });
    expect(stoppedLengths("arid", "kasr")).toMatchObject({ sukun: [6, 4, 2], rawm: [2], ishmam: [] });
  });
  it("never lengthens a separate long vowel, whatever stands beside it", () => {
    expect(LENGTHS.munfasil.counts).toEqual([2]);
    expect(LENGTHS.muttasil.counts).toEqual([4]);
    expect(LENGTHS.ayn.counts).toEqual([6, 4]);
    expect(LENGTHS.doubledNunAfterLin.counts).toEqual([6, 4, 2]);
    for (const { rows } of PAIRINGS) for (const row of rows) for (const key of ["munfasil", "ha"]) if (key in row) expect(row[key]).toBe(2);
  });
  it("lists the same lengths in the pairings as the rules give", () => {
    const changed = PAIRINGS.find(pairing => pairing.id === "changed-first-hamza")!.rows;
    const of = (word: string, next: string) => crossHamzaWays("bazzi", crossHamzas(lexicalForm(word), lexicalForm(next))!).ways[0]!;
    expect(changed.filter(row => "dropped" in row).map(row => row["dropped"])).toEqual(of("جَآءَ", "أَحَدٞ").precedingCounts);
    expect(changed.filter(row => "softened" in row).map(row => row["softened"])).toEqual(of("هَٰٓؤُلَآءِ", "إِن").precedingCounts);
  });
});

describe("the remaining chapters", () => {
  const usul = (id: string) => USUL.find(entry => entry.id === id)!;
  it("keeps the small mergers of 277–285", () => {
    expect([usul("irkab-maana").bazzi, usul("irkab-maana").qunbul]).toEqual([["izhar", "idgham"], ["idgham"]]);
    for (const id of ["yalhath-dhalik", "yuadhdhib-man-baqara", "opening-nun-before-waw", "idh", "qad", "feminine-ta", "hal-bal"])
      for (const reader of TRANSMITTERS) expect(usul(id)[reader], id).toEqual(["izhar"]);
    // Al-Nashr 2:21: the pause is right for those who realise kitābiyah innī.
    expect(usul("maliyah-halaka").bazzi).toEqual(["sakt-izhar", "idgham"]);
  });
  it("offers the takbīr as a choice of the session (1126–1133)", () => {
    expect(TAKBIR.sequences).toEqual([{ first: "after-93", last: "after-114" }, { first: "before-93", last: "before-114" }]);
    expect(TAKBIR.qunbul.formulas).toEqual(["allahu akbar"]);
    expect(TAKBIR.joined.pronounHa).toBe("no-sila");
  });
});
