import { describe, expect, it } from "vitest";
import { REPEATED_INTERROGATIONS } from "../src/riwayat/ibn-kathir/repeated-interrogation.js";
import { ALLAI, ALLAI_YAISNA } from "../src/riwayat/ibn-kathir/allai.js";
import { SELECTED_FARSH, LIN_LENGTH_DISAGREEMENT } from "../src/riwayat/ibn-kathir/selected-farsh.js";
import { BAZZI_DOUBLED_TA, BAZZI_DISPUTED_TA, BEFORE_DOUBLED_TA } from "../src/riwayat/ibn-kathir/bazzi-doubled-ta.js";
import { CROSS_HAMZAS, CROSS_HAMZA_SPECIALS, BAZZI_LENGTH_PAIRS } from "../src/riwayat/ibn-kathir/cross-hamzas.js";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";

const entry = (id: string) => {
  const item = SELECTED_USUL.find(x => x.id === id);
  if (!item) throw new Error(`missing ${id}`);
  return item;
};

describe("selected Ibn Kathir readings", () => {
  it("records the unnamed remaining readers in the opening farsh", () => {
    for (const [id, lines, reading] of [
      ["bima-kanu-yukadhdhibun", [446], "ya-damma-kaf-fath-dhal-shadda"],
      ["qila-and-related-pure-kasra", [447, 448], "pure-kasra"],
      ["huwa-hiya-prefixed", [449, 450], "huwa-ha-damma-hiya-ha-kasra"],
      ["faazallahuma", [451], "lam-shadda-no-preceding-alif"],
    ] as const) {
      const item = SELECTED_FARSH.find(x => x.id === id)!;
      expect(item.lines).toEqual(lines);
      expect(item.bazzi).toEqual([reading]);
      expect(item.qunbul).toEqual([reading]);
    }
  });
  it("keeps mim sila in connection but not before a sakin or at a stop", () => {
    for (const transmitter of ["bazzi", "qunbul"] as const) {
      expect(entry("mim-jam-moving")[transmitter]).toEqual(["mim-damma-with-waw"]);
      expect(entry("mim-jam-sakin")[transmitter]).toEqual(["mim-damma-without-waw"]);
      expect(entry("mim-jam-stop")[transmitter]).toEqual(["mim-sukun"]);
      expect(entry("ha-kinaya-before-sakin")[transmitter]).toEqual(["short-ha"]);
      expect(entry("ha-kinaya-before-moving")[transmitter]).toEqual(["ha-with-sila"]);
    }
  });
  it("retains transmitter-specific sirat and irkab alternatives", () => {
    expect(entry("sirat").bazzi).toEqual(["sad"]);
    expect(entry("sirat").qunbul).toEqual(["sin"]);
    expect(entry("irkab-maana").bazzi).toEqual(["izhar", "idgham"]);
    expect(entry("irkab-maana").qunbul).toEqual(["idgham"]);
    expect(entry("yuadhdhib-man-baqara").bazzi).toEqual(["izhar"]);
  });
  it("keeps the two-word hamza cases and constrained lengths distinct", () => {
    expect(new Set(CROSS_HAMZAS.map(x => `${x.first}-${x.second}`)).size).toBe(8);
    const same = CROSS_HAMZAS.find(x => x.id === "same-fath")!;
    expect(same.bazzi[0]).toMatchObject({ first: "dropped", second: "realized", precedingCounts: [2, 4] });
    expect(same.qunbul.map(x => x.second)).toEqual(["softened", "alif", "alif"]);
    for (const id of ["same-fath", "same-kasr", "same-damm"]) {
      expect(CROSS_HAMZAS.find(x => x.id === id)!.qunbul.every(x => x.precedingCounts?.[0] === 4)).toBe(true);
    }
    expect(BAZZI_LENGTH_PAIRS.every(x => x.munfasil === 2)).toBe(true);
    expect(CROSS_HAMZA_SPECIALS.find(x => x.id === "jaa-ala")!.ways).toHaveLength(3);
  });
  it("distinguishes the open-ta and hayhat stops and the optional ha", () => {
    expect(entry("feminine-open-ta-stop").bazzi).toEqual(["ha"]);
    expect(entry("feminine-open-ta-stop").qunbul).toEqual(["ha"]);
    expect(entry("hayhat-stop").bazzi).toEqual(["ha"]);
    expect(entry("hayhat-stop").qunbul).toEqual(["ta"]);
    expect(entry("interrogative-ma-stop").bazzi).toEqual(["added-ha", "no-added-ha"]);
    expect(entry("interrogative-ma-stop").qunbul).toEqual(["no-added-ha"]);
  });
  it("keeps the differing stops on salasila and the two qawarir separate", () => {
    const salasila = SELECTED_FARSH.find(x => x.id === "salasila")!;
    expect(salasila.lines).toEqual([1093, 1094, 1095]);
    expect(salasila.bazzi).toEqual(["connected-no-tanwin-stop-no-alif", "connected-no-tanwin-stop-alif"]);
    expect(salasila.qunbul).toEqual(["connected-no-tanwin-stop-no-alif"]);
    const qawarir = SELECTED_FARSH.find(x => x.id === "qawarira-first-second")!;
    expect(qawarir.bazzi).toEqual(["first-tanwin-stop-alif-second-no-tanwin-stop-no-alif"]);
    expect(qawarir.qunbul).toEqual(qawarir.bazzi);
  });
  it("records the repeated-interrogation exception in al-Ankabut", () => {
    expect(REPEATED_INTERROGATIONS).toHaveLength(11);
    expect(REPEATED_INTERROGATIONS.filter(x => x.first === "statement").map(x => x.surah)).toEqual([29]);
    expect(REPEATED_INTERROGATIONS.every(x => x.second === "interrogative")).toBe(true);
  });
  it("keeps al-lai performance, lengths and the merger disagreement paired", () => {
    expect(ALLAI.bazzi.connected).toEqual([
      { hamza: "sakin-ya", precedingCounts: [6] },
      { hamza: "tashil", precedingCounts: [4, 2] },
    ]);
    expect(ALLAI.bazzi.stopped[0]).toMatchObject({ hamza: "sakin-ya", performance: "sukun", precedingCounts: [6] });
    expect(ALLAI.bazzi.stopped[1]).toMatchObject({ hamza: "tashil", performance: "rawm", precedingCounts: [4, 2] });
    expect(ALLAI.qunbul.connected).toEqual([{ hamza: "realized", precedingCounts: [4] }]);
    expect(ALLAI.qunbul.stopped).toEqual([
      { hamza: "realized", performance: "sukun", precedingCounts: [4, 6] },
      { hamza: "realized", performance: "rawm", precedingCounts: [4] },
    ]);
    expect(ALLAI_YAISNA.status).toBe("route-disagreement-unresolved");
    expect(ALLAI_YAISNA.disagreement).toHaveLength(2);
  });
  it("keeps the documented lin-length disagreement visible", () => {
    expect(LIN_LENGTH_DISAGREEMENT.selected.counts).toEqual([6, 4]);
    expect(LIN_LENGTH_DISAGREEMENT.additional.counts).toEqual([2]);
    for (const id of LIN_LENGTH_DISAGREEMENT.entries) {
      const reading = SELECTED_FARSH.find(x => x.id === id)!;
      expect(reading.bazzi).toEqual(["lin-6", "lin-4"]);
      expect(reading.qunbul).toEqual(reading.bazzi);
    }
    expect(entry("fawatih-ayn").bazzi).toEqual(["6", "4"]);
    expect(entry("fawatih-mim-allah").qunbul).toEqual(["6", "2"]);
  });
  it("records the Quran naql and transmitter split in khutuwat", () => {
    const quran = SELECTED_FARSH.find(x => x.id === "quran")!;
    expect(quran.lines).toEqual([502]);
    expect(quran.bazzi).toEqual(["ra-naql-no-hamza"]);
    expect(quran.qunbul).toEqual(quran.bazzi);
    const khutuwat = SELECTED_FARSH.find(x => x.id === "khutuwat")!;
    expect(khutuwat.bazzi).toEqual(["ta-sukun"]);
    expect(khutuwat.qunbul).toEqual(["ta-damma"]);
  });
  it("records the thirty-one doubled ta sites separately from disputed route exclusions", () => {
    expect(BAZZI_DOUBLED_TA).toHaveLength(31);
    expect(new Set(BAZZI_DOUBLED_TA.map(x => `${x.surah}:${x.phrase}`)).size).toBe(31);
    expect(BAZZI_DOUBLED_TA.every(x => x.bazzi === "doubled-in-connection" && x.qunbul === "single")).toBe(true);
    expect(BAZZI_DISPUTED_TA.map(x => x.selected)).toEqual(["single", "single"]);
    expect(BEFORE_DOUBLED_TA.longVowel.selected).toBe("retain-and-lengthen-to-6");
    expect(BEFORE_DOUBLED_TA.consonantalSakinOrTanwin.selected).toBe("retain-sukun");
    expect(BEFORE_DOUBLED_TA.consonantalSakinOrTanwin.disagreement).toContain("al-Jabari");
  });
  it("carries poem locations and nonempty transmitter readings", () => {
    expect(new Set(SELECTED_USUL.map(x => x.id)).size).toBe(SELECTED_USUL.length);
    for (const item of SELECTED_USUL) {
      expect(item.lines.length).toBeGreaterThan(0);
      expect(item.bazzi.length).toBeGreaterThan(0);
      expect(item.qunbul.length).toBeGreaterThan(0);
    }
    expect(new Set(SELECTED_FARSH.map(x => x.id)).size).toBe(SELECTED_FARSH.length);
    for (const item of SELECTED_FARSH) {
      expect(item.lines.length).toBeGreaterThan(0);
      expect(item.bazzi.length).toBeGreaterThan(0);
      expect(item.qunbul.length).toBeGreaterThan(0);
    }
  });
});
