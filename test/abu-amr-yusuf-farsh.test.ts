import { expect, it } from "vitest";
import { laTamanna, yaBushraya } from "../src/riwayat/abu-amr/yusuf-farsh.js";

it("pairs the two nun performances with each transmitter's hamza reading", () => {
  expect(laTamanna("duri")).toMatchObject({ hamza: "retain", nunReadings: ["idgham-with-ishmam", "separate-with-ikhtilas"] });
  expect(laTamanna("susi")).toMatchObject({ hamza: "replace-with-alif", nunReadings: ["idgham-with-ishmam", "separate-with-ikhtilas"] });
});
it("keeps all three bushraya qualities and changes the final ya at a stop", () => {
  expect(yaBushraya(true)).toMatchObject({ duri: ["fath", "imala", "taqlil"], susi: ["fath", "imala", "taqlil"], finalYa: "fatha", stopLengths: null });
  expect(yaBushraya(false)).toMatchObject({ finalYa: "sukun", stopLengths: [6, 4, 2], hafs: "no-possessive-ya-fath", lines: [176, 775, 776] });
});
