import { expect, it } from "vitest";
import { ALLAI_FOUR_OCCURRENCES, allaiReading } from "../src/riwayat/abu-amr/allai.js";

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
it("names all four source occurrences and their general poem lines", () => {
  expect(ALLAI_FOUR_OCCURRENCES.map(item => item.surah)).toEqual([33, 58, 65, 65]);
  expect(allaiReading({ connected: true, followedByYaisna: false }).lines).toEqual([131, 168, 169, 170, 208, 965, 966]);
});
it("uses rawm with tashil and sukun with substituted ya at a stop", () => {
  expect(allaiReading({ connected: false, followedByYaisna: true }).options).toEqual([
    { hamza: "tashil", precedingLength: 4, indication: "rawm-at-stop", junction: "none" },
    { hamza: "tashil", precedingLength: 2, indication: "rawm-at-stop", junction: "none" },
    { hamza: "sakin-ya", precedingLength: 6, indication: "sukun-at-stop", junction: "none" },
  ]);
});

it("applies the pairing of 208 only to the softened hamza", () => {
  const phrase = {connected:true,followedByYaisna:true};
  const lengths = (transmitter:"susi"|"duri", otherMunfasil:2|4) =>
    allaiReading({...phrase,selection:{transmitter,otherMunfasil}}).options.map(x=>x.precedingLength);
  expect(lengths("duri",4)).toEqual([4,6,6]);
  expect(lengths("duri",2)).toEqual([4,2,6,6]);
  expect(lengths("susi",2)).toEqual([4,2,6,6]);
  expect(()=>lengths("susi",4)).toThrow(RangeError);
});
