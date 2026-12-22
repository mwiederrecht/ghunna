import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse, loadRiwayahCorpus, WARSH_AZRAQ, type Annotation } from "../src/index.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const doc = readFileSync("docs/warsh-safe-rules.md", "utf8");
type Also = { rule: string; verses: string[] | "all"; modes: ("continue" | "stop")[]; labelledAs?: string; line: number };
const list = JSON.parse(doc.split("```json")[1]!.split("```")[0]!) as {
  safe: string[]; exceptVerses: Record<string, string[]>; alsoAllowed: Also[];
  onlyReading: { rule: string; verses: string[]; reading: string }[];
};

describe.skipIf(!existsSync(path))("docs/warsh-safe-rules.md matches the engine", () => {
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8")));
  const labels = (ref: string, mode: "continue" | "stop"): Annotation[] => {
    const [s, a] = ref.split(":").map(Number);
    return annotateVerse(s!, a!, { riwayah: WARSH_AZRAQ, corpus, mode }).annotations;
  };

  it("names a real label in every exception", () => {
    for (const [rule, refs] of Object.entries(list.exceptVerses)) for (const ref of refs) {
      expect(list.safe).toContain(rule);
      expect([...labels(ref, "continue"), ...labels(ref, "stop")].some((x) => x.rule === rule), `${rule} ${ref}`).toBe(true);
    }
  });
  it("names a real label for every second reading", () => {
    for (const e of list.alsoAllowed) if (e.verses !== "all") for (const ref of e.verses) for (const mode of e.modes)
      expect(labels(ref, mode).some((x) => x.rule === (e.labelledAs ?? e.rule)), `${e.rule} ${ref} ${mode}`).toBe(true);
  });
  it("keeps the hamzah of kitabiyah inni by default and allows naql (234)", () => {
    const entry = list.alsoAllowed.find((e) => e.rule === "naql")!;
    expect(entry.verses).toEqual(["69:18"]);
    const label = labels("69:18", "continue").find((x) => x.citation.lines.includes(234))!;
    expect(label.wajh?.selected).toBe("sukun");
    expect(label.wajh?.options.some((o) => o.startsWith("naql"))).toBe(true);
  });
  it("gives a'amantum the softened hamzah only, with the badal lengths after it (189-191)", () => {
    expect(list.onlyReading.flatMap((e) => e.verses)).toEqual(["7:122", "20:70", "26:48"]);
    for (const e of list.onlyReading) for (const ref of e.verses) for (const mode of ["continue", "stop"] as const) {
      const at = labels(ref, mode), hamzah = at.filter((x) => x.rule === e.rule);
      expect(hamzah.map((x) => x.wajh)).toEqual([{ selected: e.reading, options: [e.reading] }]);
      expect(at.some((x) => x.rule === "madd-badal" && x.citation.lines.includes(189))).toBe(true);
    }
  });
  it("does not offer the open vowel at a stop on tanwin (337-338)", () => {
    expect(list.alsoAllowed.some((e) => e.line === 337)).toBe(false);
  });
  it("excludes every fixed-length badal for which line 174 names another transmission", () => {
    for (const ref of ["2:223", "2:285", "5:91", "16:61", "18:57", "18:72", "35:46"])
      expect(list.exceptVerses["madd-badal"]).toContain(ref);
  });
});
