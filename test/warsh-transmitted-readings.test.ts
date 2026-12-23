import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import type { RiwayahParams } from "../src/riwayah.js";
import type { Annotation, TransmittedReading } from "../src/annotation.js";
import { transmittedReadings } from "../src/riwayat/warsh/transmitted-readings.js";
import { tokenize } from "../src/tokenizer.js";

const allReadings = (a: Annotation | undefined) => (a as (Annotation & { transmittedReadings?: TransmittedReading[] }) | undefined)?.transmittedReadings;

describe("transmitted readings alongside choices valid under current settings", () => {
  it("preserves source-bound readings supplied by the rule", () => {
    const verse = tokenize("مُوسَىٰ", { profile: "kfgqpc" });
    const source = [{ reading: "site-specific", source: { work: "site source" } }];
    const annotation = { rule: "dhawat-al-ya", citation: { text: "shatibiyyah", lines: [291, 292] },
      transmittedReadings: source } as Annotation;
    transmittedReadings([annotation], verse, { riwayah: WARSH_AZRAQ });
    expect(annotation.transmittedReadings).toBe(source);
  });
  it("names all three ordinary badal lengths even when taḥrīrāt filters wajh", () => {
    const a = annotate("إِيمَٰنٞ", { riwayah: { ...WARSH_AZRAQ, maddBadal: 6, dhawatAlYa: "taqlil" } }).find(x => x.rule === "madd-badal")!;
    expect(a.wajh?.options).not.toContain("2 ḥarakāt");
    expect(allReadings(a)?.map(x => x.reading)).toEqual(["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"]);
    expect(allReadings(a)?.every(x => x.source.lines?.includes(171))).toBe(true);
    const exception = annotate("إِسْرَآءِيلَ", { riwayah: WARSH_AZRAQ }).find(x => x.rule === "madd-badal")!;
    expect(allReadings(exception)).toBeUndefined();
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("does not advertise unavailable yuʾākhidh lengths", () => {
    // Al-Wāfī on 171–175 rejects the longer report; the rule preserves the
    // disagreement in its derivation while selecting qaṣr in every setting.
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [surah, ayah] of [[2, 223], [2, 285], [5, 91], [16, 61], [18, 57], [18, 72], [35, 46]] as const)
      for (const maddBadal of [2, 4, 6] as const) {
        const annotations = annotateVerse(surah, ayah, { corpus, riwayah: { ...WARSH_AZRAQ, maddBadal, stricterTahrirat: false } }).annotations;
        const a = annotations.find(x => x.rule === "madd-badal" && x.derivation.includes("Ibn Barrī 79"))!;
        expect(a.counts).toBe(2);
        expect(a.transmittedReadings?.map(r => r.reading)).toEqual(["2 ḥarakāt"]);
        expect(a.derivation).toContain("disputes the longer transmission");
      }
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

  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("can select both readings in the newly covered option families", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    type Case = { surah: number; ayah: number; rule: string; mode?: "stop"; choices: { reading: string; params?: Partial<RiwayahParams>; openingMimAllah?: 2 | 6 }[] };
    const cases: Case[] = [
      { surah: 1, ayah: 1, mode: "stop", rule: "madd-arid-lissukun", choices: [2, 4, 6].map(n => ({ reading: `${n} ḥarakāt`, params: { maddArid: n as 2 | 4 | 6 } })) },
      { surah: 1, ayah: 2, mode: "stop", rule: "waqf-vowel", choices: ["sukun", "rawm"].map(n => ({ reading: n, params: { stopVowel: n as "sukun" | "rawm" } })) },
      { surah: 1, ayah: 7, rule: "surah-boundary", choices: ["sakt", "wasl", "basmalah"].map(n => ({ reading: n, params: { surahBoundary: n as "sakt" | "wasl" | "basmalah" } })) },
      { surah: 2, ayah: 199, rule: "ra-tafkhim", choices: ["tafkhim", "tarqiq"].map(n => ({ reading: n, params: { raTanwinFath: n as "tafkhim" | "tarqiq" } })) },
      { surah: 3, ayah: 1, rule: "madd-lazim-harfi-mukhaffaf", choices: [6, 2].map(n => ({ reading: `${n} ḥarakāt`, openingMimAllah: n as 2 | 6 })) },
      { surah: 4, ayah: 36, rule: "taqlil", choices: ["taqlil", "fath"].map(n => ({ reading: n, params: { jarJabbar: n as "taqlil" | "fath" } })) },
      { surah: 6, ayah: 164, rule: "ya-idafah", choices: ["sukun", "fath"].map(n => ({ reading: n, params: { mahyaya: n as "sukun" | "fath" } })) },
      { surah: 8, ayah: 44, rule: "ra-tarqiq", choices: ["taqlil", "fath"].map(n => ({ reading: n, params: { arakahum: n as "taqlil" | "fath" } })) },
      { surah: 55, ayah: 15, mode: "stop", rule: "madd-lin", choices: ["qasr", 4, 6].map(n => ({ reading: n === "qasr" ? "qasr (unextended)" : `${n} ḥarakāt`, params: { maddLinStop: n as "qasr" | 4 | 6 } })) },
      { surah: 68, ayah: 1, rule: "idgham-bighunnah", choices: ["idgham", "izhar"].map(n => ({ reading: n, params: { noonQalam: n as "idgham" | "izhar" } })) },
      { surah: 77, ayah: 20, rule: "idgham-riwayah", choices: ["complete", "partial"].map(n => ({ reading: n, params: { nakhluqkum: n as "complete" | "partial" } })) },
    ];
    for (const c of cases) {
      const base = annotateVerse(c.surah, c.ayah, { corpus, ...(c.mode ? { mode: c.mode } : {}), riwayah: { ...WARSH_AZRAQ, stricterTahrirat: false } });
      const site = base.annotations.find(a => a.rule === c.rule && c.choices.every(choice => a.wajh?.options.includes(choice.reading)));
      expect(site, `${c.surah}:${c.ayah} ${c.rule}`).toBeDefined();
      for (const choice of c.choices) {
        expect(site?.transmittedReadings?.some(r => r.reading === choice.reading), `${c.surah}:${c.ayah} ${choice.reading}`).toBe(true);
        const selected = annotateVerse(c.surah, c.ayah, { corpus, ...(c.mode ? { mode: c.mode } : {}), ...(choice.openingMimAllah ? { openingMimAllah: choice.openingMimAllah } : {}),
          riwayah: { ...WARSH_AZRAQ, stricterTahrirat: false, ...choice.params } });
        expect(selected.annotations.some(a => a.range[0] === site!.range[0] && a.range[1] === site!.range[1] && a.wajh?.selected === choice.reading),
          `${c.surah}:${c.ayah} cannot select ${choice.reading}`).toBe(true);
      }
    }
  });

});
