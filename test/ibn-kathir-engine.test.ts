import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse, BAZZI, loadRiwayahCorpus, QUNBUL, type RiwayahParams } from "../src/index.js";
import { hasPrints } from "./ibn-kathir-prints.js";

describe.skipIf(!hasPrints)("Ibn Kathir through annotateVerse", () => {
  const corpora = hasPrints ? { bazzi: loadRiwayahCorpus(readFileSync("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "utf8")),
    qunbul: loadRiwayahCorpus(readFileSync("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "utf8")) } : undefined!;
  const rules = (reader: "bazzi" | "qunbul", surah: number, ayah: number, options: Partial<RiwayahParams> = {}, more: { mode?: "stop"; stopAt?: number } = {}) => {
    const result = annotateVerse(surah, ayah, { corpus: corpora[reader], riwayah: { ...(reader === "bazzi" ? BAZZI : QUNBUL), ...options }, ...more });
    const chars = [...result.text];
    return result.annotations.map((entry) => ({ rule: entry.rule, at: chars.slice(...entry.range).join(""), counts: entry.counts, way: entry.wajh?.selected, ways: entry.wajh?.options }));
  };
  it("links the plural mīm and the hāʾ after a sākin", () => {
    const found = rules("bazzi", 1, 7);
    expect(found.filter((entry) => entry.rule === "sila-mim-jam")).toHaveLength(2);
    expect(rules("qunbul", 80, 10).some((entry) => entry.rule === "sila-ha-kinayah")).toBe(true);
  });
  it("gives the six counts before al-Bazzī's doubled tāʾ", () => {
    expect(rules("bazzi", 80, 10)).toContainEqual(expect.objectContaining({ rule: "madd-lazim-kalimi-muthaqqal", counts: 6 }));
    expect(rules("qunbul", 80, 10).some((entry) => entry.rule === "madd-lazim-kalimi-muthaqqal")).toBe(false);
  });
  it("refuses a way that the transmitter does not have, and says why", () => {
    expect(() => rules("qunbul", 1, 1, { irkab: "izhar" })).toThrow(/Qunbul merges/u);
    expect(() => rules("bazzi", 1, 1, { maddMunfasil: 4 })).toThrow(/shortens the separated madd/u);
  });
});
