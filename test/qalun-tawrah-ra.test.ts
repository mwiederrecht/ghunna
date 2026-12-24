import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withInclinations } from "../src/riwayat/common/inclination.js";
import { raRules } from "../src/riwayat/common/ra.js";
import { qalunInclinationPolicy } from "../src/riwayat/qalun/inclination.js";

describe("the rāʾ of al-tawrāh", () => {
  it("follows the selected fatḥ or taqlīl of its alif", () => {
    for (const text of ["ٱلتَّوْرَاةَ", "بِٱلتَّوْرَاةِ", "وَٱلتَّوْرَاةُ"]) for (const tawrah of ["fath", "taqlil"] as const) {
      const verse = tokenize(text), params = { ...QALUN, tawrah };
      for (const mode of ["continue", "stop"] as const) {
        const raw = resolveReading(text, readingInput(verse, boundariesFor(verse, { startFresh: true }, mode)));
        const reading = withInclinations(raw, qalunInclinationPolicy(params));
        const rule = tawrah === "fath" ? "ra-tafkhim" : "ra-tarqiq";
        expect(raRules(reading), `${text}:${tawrah}:${mode}`).toContainEqual(expect.objectContaining({ rule,
          wajh: { selected: tawrah === "fath" ? "tafkhim" : "tarqiq", options: ["tafkhim", "tarqiq"] } }));
      }
    }
    const text = "نَارٌ", verse = tokenize(text), raw = resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")));
    expect(raRules(withInclinations(raw, qalunInclinationPolicy(QALUN))).some((a) => a.wajh?.options.includes("tarqiq"))).toBe(false);
  });
});
