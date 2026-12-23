import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { anaPronoun, ukulReading, rusulReading } from "../src/riwayat/abu-amr/recurring-farsh.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Ref = { surah: number; ayah: number; index: number };
function letters(word: string): Letter[] {
  const out: Letter[] = [];
  for (const c of word.normalize("NFD")) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) out.push({ base: c, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += c;
  }
  return out;
}
function find(rows: Row[], edition: keyof typeof paths) {
  const ana: Ref[] = [], ukulFeminine: Ref[] = [], rabwa: Ref[] = [], rusulPlural: Ref[] = [], subulana: Ref[] = [], suht: Ref[] = [];
  for (const row of rows) {
    const surah = row.sura_no ?? row.sora!;
    const words = row.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length);
    words.forEach((word, index) => {
      const key = word.map(letter => letter.base).join("").replace(/ٱ/gu, "ا");
      const ref = { surah, ayah: row.aya_no, index };
      if (["انا", "وانا", "فانا"].includes(key)) {
        const nun = word.find(letter => letter.base === "ن")!;
        if (nun.marks.includes("\u064e") && !nun.marks.includes("\u0651")) ana.push(ref);
      }
      if (key.endsWith("اكلها")) {
        const kaf = word.find(letter => letter.base === "ك")!;
        if (edition === "hafs") expect(kaf.marks.includes("\u064f"), `ukul/${edition}/${surah}:${row.aya_no}`).toBe(true);
        else expect(/[\u0652\u06e1]/u.test(kaf.marks), `ukul/${edition}/${surah}:${row.aya_no}`).toBe(true);
        ukulFeminine.push(ref);
      }
      if ((surah === 2 || surah === 23) && key.endsWith("ربوة")) {
        const ra = word.find(letter => letter.base === "ر")!;
        expect(ra.marks.includes(edition === "hafs" ? "\u064e" : "\u064f"), `rabwa/${edition}/${surah}:${row.aya_no}`).toBe(true);
        rabwa.push(ref);
      }
      if (/رسل(?:نا|كم|هم)$/u.test(key)) {
        // Distinguish plural rusul from the spelling-compatible verb
        // arsalna: the root ra's intrinsic vowel identifies the noun.
        const ra = word.find(letter => letter.base === "ر")!;
        if (!ra.marks.includes("\u064f")) return;
        const sin = word.find(letter => letter.base === "س")!;
        expect(edition === "hafs" ? sin.marks.includes("\u064f") : /[\u0652\u06e1]/u.test(sin.marks), `rusul/${edition}/${surah}:${row.aya_no}`).toBe(true);
        rusulPlural.push(ref);
      }
      if ((surah === 14 || surah === 29) && key.endsWith("سبلنا")) {
        const ba = word.find(letter => letter.base === "ب")!;
        expect(edition === "hafs" ? ba.marks.includes("\u064f") : /[\u0652\u06e1]/u.test(ba.marks), `subulana/${edition}/${surah}:${row.aya_no}`).toBe(true);
        subulana.push(ref);
      }
      if (key.endsWith("السحت") || key.endsWith("للسحت")) {
        const ha = word.find(letter => letter.base === "ح")!;
        expect(edition === "hafs" ? /[\u0652\u06e1]/u.test(ha.marks) : ha.marks.includes("\u064f"), `suht/${edition}/${surah}:${row.aya_no}`).toBe(true);
        suht.push(ref);
      }
    });
  }
  return { ana, ukulFeminine, rabwa, rusulPlural, subulana, suht };
}
it.skipIf(Object.values(paths).some(path => !existsSync(path)))("locates recurring ana, feminine ukul and the two rabwa forms", () => {
  expect(anaPronoun(true).duri).toEqual(["short-final-a"]);
  expect(anaPronoun(false).susi).toEqual(["long-final-alif"]);
  expect(ukulReading(true).duri).toEqual(["kaf-sukun"]);
  expect(rusulReading("plural-pronoun").duri).toEqual(["sin-sukun"]);
  const result = Object.fromEntries((Object.keys(paths) as (keyof typeof paths)[]).map(edition => [edition, find(JSON.parse(readFileSync(paths[edition], "utf8")) as Row[], edition)])) as Record<keyof typeof paths, ReturnType<typeof find>>;
  for (const edition of Object.keys(paths) as (keyof typeof paths)[]) {
    expect(result[edition].ana.length).toBeGreaterThan(0);
    expect(result[edition].ukulFeminine.length).toBeGreaterThan(0);
    expect(result[edition].rabwa).toHaveLength(2);
    expect(result[edition].rusulPlural.length).toBeGreaterThan(0);
    expect(result[edition].subulana).toHaveLength(2);
    expect(result[edition].suht.length).toBeGreaterThan(0);
    expect(result[edition].ana.map(ref => ref.surah)).toEqual(result.duri.ana.map(ref => ref.surah));
    expect(result[edition].ukulFeminine.map(ref => ref.surah)).toEqual(result.duri.ukulFeminine.map(ref => ref.surah));
  }
  if (process.env.ABU_AMR_WRITE_RECURRING_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/recurring-farsh-audit.json", JSON.stringify({
    status: "Source-named forms selected by lexical spelling and grammar; generic recognizers still need independent exhaustiveness review.",
    source: "al-Shatibiyyah 521, 524, 525, 616 and 617 with al-Wafi", editions: result,
  }) + "\n");
});
