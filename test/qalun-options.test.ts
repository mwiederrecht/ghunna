import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN, type RiwayahParams } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")));
type Place = readonly [surah: number, ayah: number, stopAt?: number];
/** docs/riwayat/qalun.md: every option, its default first, and a verse it changes. */
const OPTIONS: readonly (readonly [keyof RiwayahParams, readonly unknown[], Place, Partial<RiwayahParams>?])[] = [
  ["maddMunfasil", [2, 4], [2, 3]], ["maddMuttasilStop", [6, 4], [2, 18, 3]], ["maddArid", [6, 4, 2], [1, 1, 3]], ["maddLinStop", [6, 4, "qasr"], [106, 1, 1]],
  ["fawatihAyn", [6, 4], [19, 1]], ["openingMimNaql", [6, 2], [3, 1]], ["mimJam", ["sukun", "sila"], [1, 6]], ["beforeBaraa", ["waqf", "sakt", "wasl"], [8, 76]],
  ["haAntum", [4, 2], [3, 65], { maddMunfasil: 4 }], ["maddBeforeChangedHamza", [4, 2], [2, 30]], ["differentHamzaDammKasr", ["tashil", "ibdal"], [27, 29]],
  ["suiIlla", ["ibdal-idgham", "tashil"], [12, 53]], ["interrogativeWasl", ["ibdal", "tashil"], [6, 144]], ["alanIbdalLength", [6, 2], [10, 51]],
  ["ulaStart", ["original", "wasl-naql", "lam-naql"], [53, 49, 2]], ["ashhaduFasl", ["fasl", "no-fasl"], [43, 18]], ["liAhaba", ["hamza", "ya"], [19, 18]],
  ["anaKasra", ["ithbat", "hadhf"], [7, 188]], ["yatihiHa", ["qasr", "sila"], [20, 74]], ["nimma", ["ikhtilas", "sukun"], [2, 270]], ["taaddu", ["ikhtilas", "sukun"], [4, 153]],
  ["yahiddi", ["ikhtilas", "sukun"], [10, 35]], ["yakhissimun", ["ikhtilas", "sukun"], [36, 48]], ["tawrah", ["fath", "taqlil"], [5, 45]], ["haYaMaryam", ["fath", "taqlil"], [19, 1]],
  ["irkab", ["izhar", "idgham"], [11, 42]], ["yalhath", ["izhar", "idgham"], [7, 176]], ["nakhluqkum", ["complete", "partial"], [77, 20]], ["maliyahHa", ["sakt", "idgham"], [69, 28]],
  ["taamanna", ["ishmam", "ikhtilas"], [12, 11]], ["rabbiFussilat", ["fath", "sukun"], [41, 49]], ["daaiDaani", ["hadhf", "ithbat"], [2, 185]], ["talaqTanad", ["hadhf", "ithbat"], [40, 14]],
  ["ataniStop", ["ithbat", "hadhf"], [27, 37, 7]], ["raFirq", ["tarqiq", "tafkhim"], [26, 63]], ["raMisrStop", ["tafkhim", "tarqiq"], [12, 21, 4]],
  ["raQitrStop", ["tarqiq", "tafkhim"], [34, 12, 9]], ["raZaidahStop", ["tarqiq", "tafkhim"], [89, 4, 2]], ["stopVowel", ["sukun", "rawm", "ishmam"], [2, 6, 1]],
  ["stopHaKinayah", ["restricted", "allow-all"], [2, 18, 4], { stopVowel: "rawm" }],
];
const NEVER = [["surahBoundary", "wasl"], ["noonYasin", "idgham"], ["noonQalam", "idgham"], ["saadDhikr", "idgham"], ["feminineOpenTaStop", "ha"], ["maddMunfasil", 5], ["mimJam", "ishba"], ["tawrah", "imala"]] as const;

describe("Qālūn's options", () => {
  it.each(OPTIONS.map(o => [o[0], o] as const))("%s: the default comes first and every value reads differently", (option, [, values, [s, a, stopAt], change]) => {
    const read = (value?: unknown) => {
      const riwayah = { ...QALUN, ...change, ...(value === undefined ? {} : { [option]: value }) } as RiwayahParams;
      const start = option === "ulaStart" ? [2, 3].map(w => annotateVerse(s, a, { corpus, riwayah, stopAt: w, startFresh: true })) : [];
      return JSON.stringify([annotateVerse(s, a, { corpus, riwayah, ...(stopAt === undefined ? {} : { stopAt }) }), start]);
    };
    expect(read()).toBe(read(values[0]));
    expect(new Set(values.map(read)).size).toBe(values.length);
    // The output itself names every way, whichever is selected.
    const LABEL: Record<string, string> = { "differentHamzaDammKasr:ibdal": "ibdal-waw", "anaKasra:ithbat": "ithbat-2", "ashhaduFasl:fasl": "tashil-fasl", "ashhaduFasl:no-fasl": "tashil-no-fasl" };
    const ways = (value: unknown) => LABEL[`${option}:${value}`] ?? (option === "maddLinStop" && value === "qasr" ? "2 ḥarakāt" : typeof value === "number" ? `${value} ḥarakāt` : String(value));
    for (const value of values) expect(read(value)).toMatch(new RegExp(`"wajh":\\{"selected":"${ways(value)}","options":\\[[^\\]]*"${ways(values.find(other => other !== value))}"`, "u"));
  });
  it("rejects what he does not read", () => {
    expect(() => annotateVerse(2, 18, { corpus, riwayah: { ...QALUN, maddArid: 2, maddMuttasilStop: 6 }, stopAt: 3 })).toThrow(RangeError);
    for (const [option, value] of NEVER) expect(() => annotateVerse(5, 45, { corpus, riwayah: { ...QALUN, [option]: value } as RiwayahParams }), option).toThrow(RangeError);
  });
  it("has every option on its page", () => {
    const page = readFileSync("docs/riwayat/qalun.md", "utf8");
    for (const [option] of OPTIONS) expect(page, option).toContain("`" + option + "`");
  });
});
