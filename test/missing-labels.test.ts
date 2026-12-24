/**
 * Two labels the Ḥafṣ engine lacked: the article of al-aykah where the text
 * writes no alif (26:176, 38:13; tuhfah:24–25, jazariyyah:101), and the echo of
 * the dāl that ends the name ṣād (7:1, 19:1, 38:1; jazariyyah:23, 38).
 */
import { describe, expect, it } from "vitest";
import { annotateVerse, getVerseText } from "../src/verse.js";

const labels = (s: number, a: number, at: number, options = {}) =>
  annotateVerse(s, a, options).annotations.filter((x) => x.range[0] === at);

describe("al-aykah without its alif", () => {
  it.each([[26, 176], [38, 13]])("%i:%i", (s, a) => {
    const text = getVerseText(s, a), at = text.indexOf(" لْ") + 1;
    expect(at).toBeGreaterThan(0);
    expect(labels(s, a, at).map((x) => x.rule)).toEqual(["lam-qamariyyah"]);
    const before = text.slice(0, at).trim().split(" ").length - 1;
    const start = labels(s, a, at, { stopAt: before });
    expect(start.map((x) => x.rule).sort()).toEqual(["hamzat-wasl", "lam-qamariyyah"]);
    expect(start.find((x) => x.rule === "hamzat-wasl")!.derivation).toContain("with fatḥah");
  });
  it.each([[15, 78], [50, 14]])("%i:%i, written with its alif, keeps one label of the lām", (s, a) => {
    const lams = annotateVerse(s, a).annotations.filter((x) => x.rule === "lam-qamariyyah" && getVerseText(s, a).slice(x.range[1]).startsWith("أَيْكَةِ"));
    expect(lams).toHaveLength(1);
  });
});

describe("the dāl that ends the name ṣād", () => {
  it.each([[7, 1, "صٓ"], [19, 1, "صٓ"], [38, 1, "صٓ"]])("%i:%i", (s, a, sad) => {
    const at = getVerseText(s, a).lastIndexOf(sad);
    const echo = (options: object) => labels(s, a, at, options).map((x) => x.rule).filter((x) => x.startsWith("qalqalah"));
    expect(echo({})).toEqual(["qalqalah-sughra"]);
    const word = getVerseText(s, a).slice(0, at).split(" ").length - 1;
    expect(echo({ stopAt: word })).toEqual(["qalqalah-kubra"]);
  });
  it("no other opening letter echoes", () => {
    for (const [s, a] of [[2, 1], [42, 1], [42, 2], [50, 1]] as const)
      for (const x of annotateVerse(s, a, { mode: "stop" }).annotations.filter((x) => x.rule.startsWith("qalqalah")))
        expect(getVerseText(s, a).slice(...x.range)).not.toMatch(/ٓ/);
  });
});
