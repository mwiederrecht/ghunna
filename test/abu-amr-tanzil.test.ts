import { describe, expect, it } from "vitest";
import { tanzilReading } from "../src/riwayat/abu-amr/tanzil.js";

describe("n-z-l source pattern on lines 468–470", () => {
  it("lightens damma-initial imperfects, including the two in al-Isra", () => {
    for (const surah of [2, 3, 4, 17]) expect(tanzilReading({ form: "damma-initial-imperfect", surah, anamAlaAnYunazzilaAya: false })).toMatchObject({
      kind: "reading", duri: ["nun-sukun-zay-unshaddened"], susi: ["nun-sukun-zay-unshaddened"], hafs: ["nun-fatha-zay-shaddah"],
    });
  });
  it("keeps the two al-Hijr forms and the specific al-Anam exception heavy", () => {
    for (const input of [{ surah: 15, anamAlaAnYunazzilaAya: false }, { surah: 6, anamAlaAnYunazzilaAya: true }])
      expect(tanzilReading({ ...input, form: "damma-initial-imperfect" })).toMatchObject({ kind: "reading", duri: ["nun-fatha-zay-shaddah"], susi: ["nun-fatha-zay-shaddah"] });
    expect(tanzilReading({ form: "damma-initial-imperfect", surah: 6, anamAlaAnYunazzilaAya: false })).toMatchObject({ duri: ["nun-sukun-zay-unshaddened"] });
  });
  it("includes the three separately named forms and excludes an unrelated imperfect", () => {
    for (const [form, surah] of [["munazziluha-maida", 5], ["yunazzilu-al-ghayth-shura-or-luqman", 31], ["yunazzilu-al-ghayth-shura-or-luqman", 42]] as const)
      expect(tanzilReading({ form, surah, anamAlaAnYunazzilaAya: false })).toMatchObject({ duri: ["nun-sukun-zay-unshaddened"], hafs: ["nun-fatha-zay-shaddah"], lines: [470] });
    expect(tanzilReading({ form: "other", surah: 2, anamAlaAnYunazzilaAya: false }).kind).toBe("outside-rule");
    expect(() => tanzilReading({ form: "damma-initial-imperfect", surah: 2, anamAlaAnYunazzilaAya: true })).toThrow();
  });
});
