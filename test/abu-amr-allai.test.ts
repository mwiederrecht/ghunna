import { expect, it } from "vitest";
import { allaiReading } from "../src/riwayat/abu-amr/allai.js";

it("pairs the four and two counts with tashil and six with substituted ya", () => {
  expect(allaiReading({ connected: true, followedByYaisna: false }).options).toEqual([
    { hamza: "tashil", precedingLength: 4, indication: "ordinary-continuation", junction: "none" },
    { hamza: "tashil", precedingLength: 2, indication: "ordinary-continuation", junction: "none" },
    { hamza: "sakin-ya", precedingLength: 6, indication: "ordinary-continuation", junction: "none" },
  ]);
});
it("preserves the source disagreement for the small merger in al-Talaq", () => {
  const result = allaiReading({ connected: true, followedByYaisna: true });
  expect(result.options.slice(2).map(option => option.junction)).toEqual(["izhar", "idgham"]);
  expect(result.disagreements[0]!.sources).toEqual(["al-Wafi on 131", "al-Budur al-Zahira vol. 1 p. 322"]);
});
it("uses rawm with tashil and sukun with substituted ya at a stop", () => {
  expect(allaiReading({ connected: false, followedByYaisna: true }).options).toEqual([
    { hamza: "tashil", precedingLength: 4, indication: "rawm-at-stop", junction: "none" },
    { hamza: "tashil", precedingLength: 2, indication: "rawm-at-stop", junction: "none" },
    { hamza: "sakin-ya", precedingLength: 6, indication: "sukun-at-stop", junction: "none" },
  ]);
});
