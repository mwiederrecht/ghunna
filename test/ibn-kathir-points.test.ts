import { describe, expect, it } from "vitest";
import { annotateVerse, tokenize, type Annotation, type RiwayahParams } from "../src/index.js";
import type { Transmitter } from "../src/riwayat/ibn-kathir/lexical.js";
import { hasPrints } from "./ibn-kathir-prints.js";
import { corpus, PARAMS } from "./ibn-kathir-signs.js";

/** The points mended in the frozen Ḥafṣ baseline, each asked again for Ibn
 * Kathīr. Places are surah:verse:word in the Meccan count, and lines are
 * al-Shāṭibiyyah's unless another book is named. */
type State = "joined" | "stop" | "fresh";
const texts = hasPrints ? { bazzi: corpus("bazzi"), qunbul: corpus("qunbul") } : undefined!;
function on(reader: Transmitter, place: string, state: State = "joined", options: Partial<RiwayahParams> = {}): Annotation[] {
  const [surah, ayah, index] = place.split(":").map(Number) as [number, number, number];
  const result = annotateVerse(surah, ayah, { corpus: texts[reader], riwayah: { ...PARAMS[reader], ...options }, ...(state === "stop" ? { stopAt: index } : state === "fresh" ? index ? { stopAt: index - 1 } : { startFresh: true } : {}) });
  const { start, end } = tokenize(result.text, { profile: "kfgqpc" }).words[index]!;
  return result.annotations.filter((entry) => entry.range[0] >= start && entry.range[0] < end);
}
const rules = (...args: Parameters<typeof on>) => on(...args).map((entry) => entry.rule);
const ways = (...args: Parameters<typeof on>) => on(...args).find((entry) => entry.rule === "waqf-vowel")?.wajh?.options.join(" ");
const both = (places: string, check: (reader: Transmitter, place: string) => void) => (["bazzi", "qunbul"] as const).forEach((reader) => places.split(" ").forEach((place) => check(reader, place)));

describe.skipIf(!hasPrints)("the Ḥafṣ baseline's points in Ibn Kathīr's reading", () => {
  it("1 holds: the Name is light after a kasrah, also a dropped ī or a tanwīn (363–364)", () => {
    both("2:138:3 7:164:7", (reader, place) => expect(rules(reader, place), place).toContain("lam-jalalah-tarqiq"));
    both("2:258:13 3:26:1", (reader, place) => expect(rules(reader, place), place).toContain("lam-jalalah-tarqiq"));
    both("3:78:5 3:1:1", (reader, place) => expect(rules(reader, place), place).toContain("lam-jalalah-tafkhim"));
    both("7:164:7", (reader, place) => expect(rules(reader, place, "fresh")).toContain("lam-jalalah-tafkhim"));
  });
  it("2 holds: a passing ḍammah on the third letter starts with kasrah (495, Abū Shāmah 1:352–353)", () => {
    const start = (reader: Transmitter, place: string) => on(reader, place, "fresh").find((entry) => entry.rule === "hamzat-wasl")?.derivation;
    both("2:277:3 38:5:4 10:71:29 20:63:3 45:24:11 18:21:18 2:165:6", (reader, place) => expect(start(reader, place), place).toContain("kasrah"));
    both("2:165:3", (reader, place) => expect(start(reader, place)).toContain("ḍammah"));
  });
  it("3 holds: yuḍlilhu has no article (6:40)", () => {
    for (const state of ["joined", "stop", "fresh"] as const) both("6:40:10", (reader, place) => expect(rules(reader, place, state).filter((rule) => /^(lam-(sham|qam)|hamzat-wasl)/u.test(rule))).toEqual([]));
  });
  it("4 holds: what a stop does to the last sound", () => {
    // The link falls (Abū Shāmah 1:105), also after a sākin letter (159).
    both("6:40:10 7:110:1", (reader, place) => { expect(rules(reader, place)).toContain("sila-ha-kinayah"); expect(rules(reader, place, "stop")).not.toContain("sila-ha-kinayah"); });
    both("2:4:1 2:28:10 2:28:0 2:67:7", (reader, place) => expect(rules(reader, place, "stop"), place).toContain("madd-tabii"));
    // 179–181: joined, his līn has no added length; stopped it has the three.
    both("2:19:23", (reader, place) => { expect(rules(reader, place)).not.toContain("madd-lin"); expect(on(reader, place, "stop").find((entry) => entry.rule === "madd-lin")?.wajh?.options.map((way) => parseInt(way))).toEqual([6, 4, 2]); });
    both("2:21:6", (reader, place) => expect(on(reader, place, "stop").map((entry) => [entry.rule, entry.counts])).toEqual([["madd-muttasil", 4], ["madd-iwad", 2]]));
    // The opening letters meet the next word only in connection.
    both("2:1:0", (reader, place) => { expect(rules(reader, place)).toContain("izhar-shafawi"); expect(rules(reader, place, "stop")).not.toContain("izhar-shafawi"); });
    both("19:1:0", (reader, place) => { expect(rules(reader, place)).toContain("qalqalah-sughra"); expect(rules(reader, place, "stop")).toContain("qalqalah-kubra"); });
  });
  it("5 holds: ʿaṣaw wa-kānū merges (274–276)", () => {
    both("2:60:56 3:112:32 5:80:14", (reader, place) => { expect(rules(reader, place)).toContain("idgham-mithlayn"); expect(rules(reader, place, "stop")).not.toContain("idgham-mithlayn"); });
  });
  it("6 does not hold: mujrāhā without imālah, and his own softening in 41:43 (185)", () => {
    both("11:41:5", (reader, place) => { expect(rules(reader, place).filter((rule) => /imala|taqlil/u.test(rule))).toEqual([]); expect(rules(reader, place)).toContain("ra-tafkhim"); });
    both("41:43:8", (reader, place) => { expect(rules(reader, place)).not.toContain("tashil-hamzah"); expect(on(reader, place)).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalima", wajh: expect.objectContaining({ selected: "tashil-no-fasl" }) })); });
  });
  it("7 holds: where a stop has neither rawm nor ishmām (373–375)", () => {
    both("3:14:18 2:43:3", (reader, place) => expect(ways(reader, place, "stop"), place).toBeUndefined());
    // His plural mīm, linked or before a connecting hamzah (al-Nashr 2:122).
    both("2:2:6 3:19:14 69:18:6", (reader, place) => expect(ways(reader, place, "stop"), place).toBeUndefined());
    both("3:26:0 3:35:1 2:15:2 3:167:19", (reader, place) => expect(ways(reader, place, "stop"), place).toBeUndefined());
    // The pronoun has two approaches after ḍammah, kasrah, wāw and yāʾ; after
    // any other sākin both agree, as in his arjiʾhu (al-Nashr 2:124).
    both("2:19:8 3:45:9 3:144:7", (reader, place) => expect(ways(reader, place, "stop"), place).toBe("restricted allow-all"));
    both("7:110:1 6:40:10", (reader, place) => expect(ways(reader, place, "stop"), place).toBe("sukun rawm ishmam"));
  });
  it("8 holds: the open tāʾ of a noun is a hāʾ at his stop, a verb's tāʾ has no note (378–380)", () => {
    both("2:216:11 2:229:26 3:60:21 3:35:2 8:38:14 11:85:0 28:26:2 7:136:12", (reader, place) => { expect(rules(reader, place, "stop"), place).toContain("waqf-ta-maftuha"); expect(ways(reader, place, "stop"), place).toBeUndefined(); });
    both("1:7:2 2:39:5 7:36:16 2:93:2 3:36:2", (reader, place) => expect(rules(reader, place, "stop"), place).not.toContain("waqf-ta-maftuha"));
  });
  it("9 does not hold: the four silences are Ḥafṣ's alone (830–831)", () => {
    both("18:1:10 36:51:5 75:26:1 83:14:1", (reader, place) => expect(rules(reader, place), place).not.toContain("sakt"));
    both("75:26:1", (reader, place) => expect(rules(reader, place)).toContain("idgham-bila-ghunnah"));
    both("83:14:1", (reader, place) => expect(rules(reader, place)).toContain("idgham-riwayah"));
    both("18:1:10", (reader, place) => expect(rules(reader, place)).toContain("ikhfa-haqiqi"));
  });
  it("10 holds: a kasrah of joining has no rawm, a hāʾ of the root has it, hādhihi goes with the pronoun", () => {
    both("3:20:6 7:88:0 6:40:8 8:13:6 4:114:1", (reader, place) => expect(ways(reader, place, "stop"), place).toBeUndefined());
    both("23:19:9 2:114:6", (reader, place) => expect(ways(reader, place, "stop"), place).toBe("sukun rawm ishmam"));
    both("76:9:2 33:60:2", (reader, place) => expect(ways(reader, place, "stop"), place).toBe("sukun rawm"));
    // Abū Shāmah 1:105 lets it follow the pronoun.
    both("2:34:13 2:57:3", (reader, place) => {
      const entry = on(reader, place, "stop").find((one) => one.rule === "waqf-vowel")!;
      expect(entry.wajh, place).toEqual({ selected: "restricted", options: ["restricted", "allow-all"] });
      expect(entry.name.english).toContain("hādhihi");
      expect(ways(reader, place, "stop", { stopHaKinayah: "allow-all" })).toBe("sukun rawm");
      expect(rules(reader, place)).not.toContain("waqf-vowel");
    });
  });
  it("gives the qāf of yushāqqi rawm and no ishmām, for its sākin is of the same word (Abū Shāmah 1:271, al-Nashr 2:122–123)", () => {
    both("59:4:6", (reader, place) => {
      expect(ways(reader, place, "stop")).toBe("sukun rawm");
      expect(rules(reader, place, "stop")).toContain("qalqalah-kubra");
      expect(rules(reader, place, "stop", { stopVowel: "rawm" })).not.toContain("qalqalah-kubra");
      expect(ways(reader, place)).toBeUndefined();
    });
  });
});
