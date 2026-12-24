import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse, loadRiwayahCorpus, WARSH_AZRAQ, type Annotation } from "../src/index.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const doc = readFileSync("docs/warsh-safe-rules.md", "utf8");
const list = JSON.parse(doc.split("```json")[1]!.split("```")[0]!) as {
  modes: string[]; projectContextsFirst: boolean; requireConfidence: string; safe: string[];
};

describe.skipIf(!existsSync(path))("docs/warsh-safe-rules.md matches the engine", () => {
  const rows = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) as { sura_no: number; aya_no: number }[] : [];
  const corpus = rows.length ? loadRiwayahCorpus(rows as never) : undefined;
  const labels = (ref: string, mode: "continue" | "stop"): Annotation[] => {
    const [s, a] = ref.split(":").map(Number);
    return annotateVerse(s!, a!, { riwayah: WARSH_AZRAQ, corpus: corpus!, mode }).annotations;
  };

  it("lists exactly the rules which the default verse performances mark certain", () => {
    const emitted = new Set<string>();
    for (const row of rows) for (const mode of ["continue", "stop"] as const)
      for (const a of labels(`${row.sura_no}:${row.aya_no}`, mode)) if (a.confidence === list.requireConfidence) emitted.add(a.rule);
    expect([...list.safe].sort()).toEqual([...emitted].sort());
    expect(new Set(list.safe).size).toBe(list.safe.length);
  }, 300_000);
  it("keeps the hamzah of kitabiyah inni by default and names naql beside it (234)", () => {
    const label = labels("69:18", "continue").find((x) => x.citation.lines.includes(234))!;
    expect(label.rule).toBe("izhar-riwayah");
    expect(label.wajh?.selected).toBe("sukun");
    expect(label.wajh?.options.some((o) => o.startsWith("naql"))).toBe(true);
  });
  it("gives a'amantum the softened hamzah only, with the badal lengths after it (189-191)", () => {
    for (const ref of ["7:122", "20:70", "26:48"]) for (const mode of ["continue", "stop"] as const) {
      const at = labels(ref, mode), hamzah = at.filter((x) => x.rule === "hamzatayn-kalima");
      expect(hamzah.map((x) => x.wajh)).toEqual([{ selected: "tashil", options: ["tashil"] }]);
      expect(at.some((x) => x.rule === "madd-badal" && x.citation.lines.includes(189))).toBe(true);
    }
  });
  it("offers only the reader's own rule at a stop on tanwin (337-338)", () => {
    // Al-Wafi on these lines: the difference is among grammarians.
    for (const ref of ["20:9", "20:57", "20:58", "20:120", "20:127", "75:35"])
      expect(labels(ref, "stop").filter((x) => x.rule === "taqlil" && x.citation.lines.includes(337)).map((x) => x.wajh?.options), ref).toEqual([["taqlil"]]);
  });
  it("names both transmissions where the poem gives two (171-172, 179-180, 314)", () => {
    const readings = (ref: string, rule: string) => labels(ref, "continue").find((x) => x.rule === rule && x.wajh)?.transmittedReadings?.map((x) => x.reading);
    expect(readings("2:12", "madd-badal")).toEqual(["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"]);
    expect(readings("2:19", "madd-lin-mahmuz")).toEqual(["4 ḥarakāt", "6 ḥarakāt"]);
    expect(readings("8:44", "taqlil")).toEqual(["fath", "taqlil"]);
  });
  it("says at yuʾākhidh that line 174 reports a disagreement", () => {
    for (const ref of ["2:223", "2:285", "5:91", "16:61", "18:57", "18:72", "35:46"]) {
      const fixed = labels(ref, "continue").filter((x) => x.rule === "madd-badal" && x.counts === 2 && x.citation.lines.includes(174));
      expect(fixed.length, ref).toBeGreaterThan(0);
      for (const a of fixed) expect(a.derivation, ref).toContain("consensus for qaṣr");
    }
  });
});
