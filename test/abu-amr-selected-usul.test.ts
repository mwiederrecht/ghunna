import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SELECTED_YA_IDAFA_BEFORE_KASRA_HAMZA, YA_IDAFA_BEFORE_ARTICLE, YA_IDAFA_BEFORE_BARE_WASL } from "../src/riwayat/abu-amr/selected-ya-idafa.js";
import { DISPUTED_YA_ZAIDA, SELECTED_YA_ZAIDA } from "../src/riwayat/abu-amr/selected-ya-zaida.js";
import { selectedFarshAt, SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";
import { ALLAI_YAISNA, INCLINED_VERSE_END_SURAHS, SELECTED_USUL } from "../src/riwayat/abu-amr/selected-usul.js";

describe("selected Abu Amr usul", () => {
  it("retains transmitter-specific alternatives and citations", () => {
    expect(SELECTED_USUL.find(e => e.id === "munfasil")).toMatchObject({ duri: ["2", "4"], susi: ["2"], lines: [168, 169, 170] });
    expect(SELECTED_USUL.find(e => e.id === "yardahu")).toMatchObject({ duri: ["ha-sukun", "ha-damma-with-sila"], susi: ["ha-sukun"] });
    expect(SELECTED_USUL.find(e => e.id === "nara-allah-combinations")?.susi).toHaveLength(3);
    expect(SELECTED_USUL.find(e => e.id === "raa-before-sakin")).toMatchObject({ duri: ["ra-fath-hamza-fath"], susi: ["ra-fath-hamza-fath"] });
    expect(SELECTED_USUL.find(e => e.id === "inclined-alif-after-ra-before-sakin")).toMatchObject({ susi: ["ra-fath", "ra-imala"] });
    expect(SELECTED_USUL.find(e => e.id === "surah-join")).toMatchObject({ duri: ["sakt-without-basmala", "wasl-without-basmala", "basmala-three-forms"] });
    expect(SELECTED_USUL.find(e => e.id === "mim-jam-him-before-sakin")).toMatchObject({ duri: ["mim-kasra-without-sila"], susi: ["mim-kasra-without-sila"] });
    expect(SELECTED_USUL.find(e => e.id === "yunazzil-present-exceptions")).toMatchObject({ duri: ["nun-fatha-zay-shaddah"], susi: ["nun-fatha-zay-shaddah"] });
    expect(SELECTED_USUL.find(e => e.id === "barikum")).toMatchObject({ duri: ["hamza-sukun", "hamza-kasra-ikhtilas"], susi: ["hamza-sukun"] });
    expect(SELECTED_USUL.find(e => e.id === "arina-arini")).toMatchObject({ duri: ["ra-kasra-ikhtilas"], susi: ["ra-sukun"] });
    expect(SELECTED_USUL.find(e => e.id === "yatihi")).toMatchObject({ duri: ["ha-kasra-with-sila"], susi: ["ha-sukun"] });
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
});

describe("selected added yas", () => {
  it("distinguishes the general stop rule from the cited exceptions", () => {
    expect(DISPUTED_YA_ZAIDA).toMatchObject({ line: 439, poem: { continuation: "retain-open" }, wafi: { continuation: "omit" } });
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
  });
});
