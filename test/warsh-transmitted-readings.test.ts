import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import type { Annotation } from "../src/annotation.js";
import type { TransmittedReading } from "../src/riwayat/warsh/transmitted-readings.js";

const allReadings = (a: Annotation | undefined) => (a as (Annotation & { transmittedReadings?: TransmittedReading[] }) | undefined)?.transmittedReadings;

describe("transmitted readings alongside choices valid under current settings", () => {
  it("names all three ordinary badal lengths even when taḥrīrāt filters wajh", () => {
    const a = annotate("إِيمَٰنٞ", { riwayah: { ...WARSH_AZRAQ, maddBadal: 6, dhawatAlYa: "taqlil" } }).find(x => x.rule === "madd-badal")!;
    expect(a.wajh?.options).not.toContain("2 ḥarakāt");
    expect(allReadings(a)?.map(x => x.reading)).toEqual(["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"]);
    expect(allReadings(a)?.every(x => x.source.lines?.includes(171))).toBe(true);
    const exception = annotate("إِسْرَآءِيلَ", { riwayah: WARSH_AZRAQ }).find(x => x.rule === "madd-badal")!;
    expect(allReadings(exception)).toBeUndefined();
  });
  it("names both ordinary līn lengths even when taḥrīrāt filters wajh", () => {
    const a = annotate("شَيْءٖ", { riwayah: { ...WARSH_AZRAQ, maddBadal: 4, dhawatAlYa: "taqlil", maddLinMahmuz: 4 } }).find(x => x.rule === "madd-lin-mahmuz")!;
    expect(allReadings(a)?.map(x => x.reading)).toEqual(["4 ḥarakāt", "6 ḥarakāt"]);
    expect(allReadings(a)?.every(x => x.source.lines?.includes(179))).toBe(true);
  });
  it("names the coupled kitābiyah and māliyah readings with their source", () => {
    const a = annotate("كِتَٰبِيَهْ إِنِّي", { riwayah: WARSH_AZRAQ }).find(x => x.rule === "izhar-riwayah" && x.citation.lines.includes(234))!;
    expect(allReadings(a)?.map(x => x.reading)).toEqual(["sukun", "naql"]);
    expect(allReadings(a)?.every(x => x.source.lines?.includes(234) && x.conditions)).toBe(true);
  });
  it("preserves the five jāʾa āli treatments even when badal choices are filtered", () => {
    const a = annotate("جَآءَ اَ۟لِ لُوطٖ", { riwayah: WARSH_AZRAQ }).find(x => x.rule === "hamzatayn-kalimatayn" && x.derivation.includes("jāʾa āli"))!;
    expect(allReadings(a)?.map(x => x.reading)).toEqual(["tashil-2", "tashil-4", "tashil-6", "ibdal-2", "ibdal-6"]);
  });
  it("lists the al-Budūr pairs and the separate Gháyth analysis for āl-āna", () => {
    const annotations = annotate("ءَالَٰنَ", { riwayah: WARSH_AZRAQ });
    const pair = annotations.find(x => x.rule === "hamzatayn-kalima" && x.citation.lines.includes(193))!;
    expect(allReadings(pair)?.filter(x => x.source.work === "al-Budūr al-Zāhirah")).toHaveLength(7);
    expect(allReadings(pair)?.filter(x => x.source.work === "Ghayth al-Nafʿ").map(x => x.reading)).toEqual(["ibdal-4 / 2 ḥarakāt", "ibdal-4 / 4 ḥarakāt"]);
    const second = annotations.find(x => x.rule === "madd-badal" && x.citation.lines.includes(193))!;
    expect(allReadings(second)?.map(x => x.reading)).toEqual(["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"]);
    const stopped = annotate("ءَالَٰنَ", { riwayah: WARSH_AZRAQ, mode: "stop" }).find(x => x.rule === "hamzatayn-kalima" && x.citation.lines.includes(193))!;
    expect(allReadings(stopped)?.filter(x => x.source.work === "al-Budūr al-Zāhirah")).toHaveLength(9);
  });
  it("lists sakt and idghām with their coupled kitābiyah readings", () => {
    const a = annotate("مَالِيَه هَّلَكَ", { riwayah: WARSH_AZRAQ }).find(x => x.rule === "sakt")!;
    expect(allReadings(a)?.map(x => x.reading)).toEqual(["sakt", "idgham"]);
    expect(allReadings(a)?.every(x => x.conditions?.includes("kitābiyah"))).toBe(true);
  });

  it("distinguishes the two sawʾāt readings from ordinary līn", () => {
    const a = annotate("سَوْءَٰتِ", { riwayah: WARSH_AZRAQ }).find(x => x.rule === "madd-lin-mahmuz" && x.citation.lines.includes(182))!;
    expect(allReadings(a)?.map(x => x.reading)).toEqual(["qasr", "tawassut"]);
    expect(allReadings(a)?.[1]?.conditions).toContain("badal tawassuṭ");
  });
  it("names the two al-lāʾī lengths on the madd annotation as well as the hamzah", () => {
    const annotations = annotate("اُ۬ل۪ےْ", { riwayah: WARSH_AZRAQ });
    const madd = annotations.find(x => x.rule === "madd-muttasil" && x.citation.lines.includes(965));
    expect(allReadings(madd)?.map(x => x.reading)).toEqual(["tashil-6", "tashil-2"]);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("names the variable lām and tarāʾā inclinations without changing their current choices", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    const lam = annotateVerse(17, 18, { riwayah: WARSH_AZRAQ, corpus }).annotations.find(x => x.rule === "lam-tarqiq" && x.citation.lines.includes(362))!;
    expect(allReadings(lam)?.map(x => x.reading)).toEqual(["taghliz", "tarqiq"]);
    const tarā = annotateVerse(26, 61, { riwayah: WARSH_AZRAQ, corpus, stopAt: 1 }).annotations.find(x => x.rule === "dhawat-al-ya" && x.derivation.includes("tarāʾā"))!;
    expect(allReadings(tarā)?.map(x => x.reading)).toEqual(["fath", "taqlil"]);
    expect(allReadings(tarā)?.[0]?.conditions).toContain("2 or 6");
  });

  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("names both hā-antum treatments from the farsh source", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    const a = annotateVerse(3, 65, { riwayah: WARSH_AZRAQ, corpus }).annotations.find(x => x.rule === "hamzatayn-kalima" && x.citation.lines.includes(559))!;
    expect(allReadings(a)?.map(x => x.reading)).toEqual(["ibdal", "tashil"]);
    expect(a.transmittedReadings?.every(x => x.source.lines?.includes(559))).toBe(true);
  });

  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("names both readings of interrogative āl-dhakarayn", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    const a = annotateVerse(6, 144, { riwayah: WARSH_AZRAQ, corpus }).annotations.find(x => x.rule === "hamzatayn-kalima" && x.citation.lines.includes(192))!;
    expect(allReadings(a)?.map(x => x.reading)).toEqual(["ibdal", "tashil"]);
    expect(allReadings(a)?.every(x => x.source.lines?.includes(192))).toBe(true);
  });

});
