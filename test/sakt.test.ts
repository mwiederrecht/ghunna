import { expect, it } from "vitest";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { annotateVerse } from "../src/verse.js";

const LINES = CORPUS_LINES.split("\n");
it("the four silences of Ḥafṣ, joined only (shatibiyyah:830–831)", () => {
  const sakt = (s: number, a: number, o: object) => annotateVerse(s, a, o).annotations.filter((x) => x.rule === "sakt").length;
  for (const [s, a, w] of [[18, 1, 14], [36, 52, 5], [75, 27, 1], [83, 14, 1]] as const) {
    expect(sakt(s, a, { mode: "continue" }), `${s}:${a}`).toBe(1);
    expect(sakt(s, a, { stopAt: w }), `${s}:${a} stopped`).toBe(0);
  }
  let all = 0;
  for (const l of LINES) { const [s, a] = l.split("|").map(Number); all += sakt(s!, a!, { mode: "continue" }); }
  expect(all).toBe(4);
}, 60000);
