import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import * as ghunna from "../src/index.js";
import * as core from "../src/core.js";
import { requireOwnText } from "../src/riwayat/common/corpus-check.js";

const DIR = "vendor/riwayat/kfgqpc/";
const TEXTS = {
  WARSH_AZRAQ: "warsh/warshData_v10.json", QALUN: "qaloon/QaloonData_v10.json", BAZZI: "bazzi/BazziData_v07.json", QUNBUL: "qumbul/QumbulData_v07.json",
  DURI_ABU_AMR: "doori/DooriData_v09.json", SUSI: "soosi/SoosiData09.json", SHUBAH: "shouba/ShoubaData08.json",
} as const;
type Name = keyof typeof TEXTS;
const names = Object.keys(TEXTS) as Name[];
type Row = { sura_no: number; aya_no: number; aya_text: string };
const rows = (name: Name): Row[] => JSON.parse(readFileSync(DIR + TEXTS[name], "utf8"));
const present = names.every((name) => existsSync(DIR + TEXTS[name]));

describe.skipIf(!present)("the text a recitation is given", () => {
  const texts = present ? Object.fromEntries(names.map((name) => [name, ghunna.loadRiwayahCorpus(rows(name))])) as Record<Name, ghunna.RiwayahCorpus> : undefined;
  it("takes the recitation's own text and refuses the six others by name", () => {
    for (const own of names) for (const given of names) {
      const ask = () => ghunna.annotateVerse(112, 1, { riwayah: ghunna[own], corpus: texts![given] });
      if (own === given) expect(ask().annotations.length, own).toBeGreaterThan(0);
      else expect(ask, `${own} with ${given}`).toThrow(/needs the (complete )?text of his/);
    }
    expect(() => ghunna.annotateVerse(1, 1, { riwayah: ghunna.QUNBUL, corpus: texts!.BAZZI })).toThrow(/text of al-Bazzī; Qunbul/);
  });
  it("refuses the text of Ḥafṣ for Shuʿbah, though the verses are as many", () => {
    const hafs = { size: 6236, get: (surah: number, ayah: number) => { try { return ghunna.getVerseText(surah, ayah); } catch { return undefined; } } };
    expect(() => ghunna.annotateVerse(1, 1, { riwayah: ghunna.SHUBAH, corpus: hafs })).toThrow(/text of Ḥafṣ; Shuʿbah/);
  });
  it("refuses part of a text instead of answering with nothing", () => {
    for (const name of names) {
      const all = rows(name);
      for (const part of [all.filter((r) => r.sura_no === 1), all.slice(0, -1), all.filter((r) => !(r.sura_no === 50 && r.aya_no === 7))])
        expect(() => ghunna.annotateVerse(1, 1, { riwayah: ghunna[name], corpus: ghunna.loadRiwayahCorpus(part) }), name).toThrow(/complete text/);
    }
  });
  it("still knows a text in which one of the marks is spelled otherwise", () => {
    const changed = ghunna.loadRiwayahCorpus(rows("QALUN").map((r) => r.sura_no === 2 && r.aya_no === 3 ? { ...r, aya_text: "ب ٣" } : r));
    expect(() => requireOwnText(changed, ghunna.QALUN.id)).not.toThrow();
  });
});

describe("ghunna/core", () => {
  it("says where the other recitations are", () => {
    expect(Object.keys(core).filter((key) => names.includes(key as Name))).toEqual([]);
    expect(Object.keys(core).every((key) => key in ghunna)).toBe(true);
  });
  it("reaches no module of another recitation and no text of the Qurʾan", () => {
    const seen = new Set<string>();
    const walk = (file: string): void => {
      if (seen.has(file)) return;
      seen.add(file);
      for (const [statement, path] of readFileSync(file, "utf8").matchAll(/^(?:import|export)[^;]*?from "(\.[^"]+)\.js"/gmu))
        if (!/^(?:import|export) type/u.test(statement)) walk(join(dirname(file), `${path}.ts`));
    };
    walk(join("src", "core.ts"));
    expect(seen.size).toBeGreaterThan(5);
    expect([...seen].map((f) => relative("src", f)).filter((f) => /riwayat|corpus/u.test(f)).map((f) => f.split(/[\\/]/u).at(-1))).toEqual(["kfgqpc-tokenizer.ts"]);
  });
});
