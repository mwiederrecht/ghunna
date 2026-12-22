import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse, loadRiwayahCorpus, WARSH_AZRAQ } from "../src/index.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
describe.skipIf(!existsSync(path))("nūn and mīm that carry a vowel written on the next seat", () => {
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8")));
  const count = (s: number, a: number, rule: string) =>
    annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.filter((x) => x.rule === rule).length;

  it("does not call the nūn of aghnāhum and ināhu sākin", () => {
    expect(count(9, 75, "izhar-mutlaq")).toBe(1); // al-dunyā remains
    expect(count(33, 53, "izhar-mutlaq")).toBe(0);
  });
  it("does not call the mīm of ʿaman sākin", () => {
    expect(count(41, 43, "izhar-shafawi")).toBe(2); // ādhānihim, ʿalayhim
  });
  it("keeps the real clear nūn before a voweled yāʾ and wāw", () => {
    expect(count(61, 4, "izhar-mutlaq")).toBe(1); // bunyān
    expect(count(6, 100, "izhar-mutlaq")).toBe(1); // qinwān
  });
});
