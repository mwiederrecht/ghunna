import { describe, expect, it } from "vitest";
import { IDAFA_GENERAL, IDAFA_SITES } from "../src/riwayat/ibn-kathir/ya-idafa.js";
import { YA_ZAWAID } from "../src/riwayat/ibn-kathir/ya-zawaid.js";

function idafa(surah: number, phrase: string) {
  const found = IDAFA_SITES.filter(x => x.surah === surah && x.phrase === phrase);
  expect(found).toHaveLength(1);
  return found[0]!;
}
function zaida(surah: number, phrase: string) {
  const found = YA_ZAWAID.filter(x => x.surah === surah && x.phrase === phrase);
  expect(found).toHaveLength(1);
  return found[0]!;
}

describe("Ibn Kathir yāʾ source selections", () => {
  it("distinguishes the hamza-vowel defaults and their source-defined exceptions", () => {
    expect(IDAFA_GENERAL.find(x => x.context === "qat-hamza-fath")?.bazzi).toBe("fath");
    expect(IDAFA_GENERAL.find(x => x.context === "qat-hamza-kasr")?.bazzi).toBe("sukun");
    expect(idafa(7, "arini anzur ilayk").bazzi).toEqual(["sukun"]);
    expect(idafa(12, "millata abai ibrahima").qunbul).toEqual(["fath"]);
    expect(idafa(27, "awzini an ashkur")).toMatchObject({ bazzi: ["fath"], qunbul: ["sukun"] });
    expect(idafa(28, "ala ilmin indi a-walam")).toMatchObject({ bazzi: ["sukun"], qunbul: ["fath"] });
  });
  it("does not multiply a connected ya by an incompatible stop choice", () => {
    const wadi = zaida(89, "jabu al-sakhra bil-wadi");
    expect(wadi.bazzi).toEqual({ connected: ["retained"], stop: ["retained"] });
    expect(wadi.qunbul).toEqual({ connected: ["retained"], stop: ["retained", "omitted"] });
    const dai = zaida(54, "yawma yadu al-dai");
    expect(dai.bazzi.connected).toEqual(["retained"]);
    expect(dai.qunbul.connected).toEqual(["omitted"]);
    expect(zaida(54, "muhtiin ila al-dai").qunbul.connected).toEqual(["retained"]);
  });
  it("documents the disagreement about the Qunbul nartai route", () => {
    const yarta = zaida(12, "nartai wa-nalab");
    expect(yarta.qunbul.stop).toEqual(["omitted"]);
    expect(yarta.lines).toContain(441);
    expect(yarta.note).toContain("outside the route");
  });
  it("provides poem locations and unique phrase-and-surah identifiers", () => {
    for (const table of [IDAFA_SITES, YA_ZAWAID]) {
      expect(new Set(table.map(x => `${x.surah}:${x.phrase}`)).size).toBe(table.length);
      expect(table.every(x => x.lines.length > 0)).toBe(true);
    }
  });
});
