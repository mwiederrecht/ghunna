import { describe, expect, it } from "vitest";
import { scriptStop } from "../src/riwayat/abu-amr/script-stop.js";
describe("Abu Amr: selected stops and script", () => {
  it("distinguishes the feminine ta from the expressly cited open-ta exceptions", () => {
    expect(scriptStop({ case: "feminine-ta", atStop: true })).toMatchObject({ readings: ["ha"], lines: [378] });
    expect(scriptStop({ case: "poem-open-ta-exception", atStop: true })).toMatchObject({ readings: ["ta"], lines: [379] });
    expect(scriptStop({ case: "ya-abati", atStop: true })).toMatchObject({ readings: ["ta"], lines: [380] });
    expect(scriptStop({ case: "feminine-ta", atStop: false }).kind).toBe("none");
  });
  it("preserves Abu Amr's special stops on kaayyin and the three ayyuh forms", () => {
    expect(scriptStop({ case: "interrogative-ma-with-preposition", atStop: true })).toMatchObject({ readings: ["without-sakt-ha"], lines: [386] });
    expect(scriptStop({ case: "kaayyin", atStop: true })).toMatchObject({ readings: ["ya-without-nun"], lines: [380] });
    expect(scriptStop({ case: "three-ayyuh-forms", atStop: true })).toMatchObject({ readings: ["ha-with-alif"], lines: [382, 383] });
  });
  it("exposes rather than silently resolving the poem-commentary differences", () => {
    expect(scriptStop({ case: "separated-ma-li", atStop: true })).toMatchObject({ readings: ["ma", "lam"], restriction: "testing-or-necessity", lines: [381] });
    expect(scriptStop({ case: "waykaanna", atStop: true })).toMatchObject({ readings: ["complete-word", "kaf"], lines: [384] });
    expect(scriptStop({ case: "ayyan-ma", atStop: true })).toMatchObject({ readings: ["ma", "ayyan"], lines: [385] });
  });
});
