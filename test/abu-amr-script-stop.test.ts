import { describe, expect, it } from "vitest";
import { OPEN_TA_STOP_CASES, scriptStop } from "../src/riwayat/abu-amr/script-stop.js";
describe("Abu Amr: selected stops and script", () => {
  it("stops on yaqdi al-haqq without the final ya in the script", () => {
    expect(scriptStop({ case: "yaqdi-al-haqq", atStop: true })).toMatchObject({ kind: "stop", readings: ["without-final-ya"], lines: [641, 642, 643] });
  });
  it("restores a final alif elided before a following wasl when stopping", () => {
    expect(scriptStop({ case: "final-alif-elided-before-wasl", atStop: true })).toMatchObject({ kind: "stop", readings: ["restored-final-alif"], lines: [335, 336] });
    expect(scriptStop({ case: "final-alif-elided-before-wasl", atStop: false }).kind).toBe("none");
  });
  it("distinguishes the feminine ta from the expressly cited open-ta exceptions", () => {
    expect(OPEN_TA_STOP_CASES.map(entry => entry.id)).toEqual(["al-lat", "mardat", "dhata-bahja", "walata-hina-manas", "hayhata"]);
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
  it("keeps the testing stops for the joined alla yasjudu reading", () => {
    expect(scriptStop({ case: "alla-yasjudu-naml", atStop: true })).toMatchObject({
      readings: ["alla", "yasjudu"], lines: [934, 935, 936], restriction: "testing-or-necessity",
    });
    expect(scriptStop({ case: "alla-yasjudu-naml", atStop: false }).kind).toBe("none");
  });
});
