import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";

describe("shared silent positions", () => {
  it("annotates explicit silence and the silent wāw seat", () => {
    for (const text of ["قَالُوا۟", "أَنَا۠", "ٱلصَّلَوٰةَ"])
      expect(annotateShared(tokenize(text)).some((a) => a.rule === "silent")).toBe(true);
    expect(annotateShared(tokenize("قَالَ")).some((a) => a.rule === "silent")).toBe(false);
  });
  it("restores anā's final alif at a stop", () => {
    const result = annotateShared(tokenize("أَنَا۠"), { mode: "stop" });
    expect(result.some((a) => a.rule === "silent")).toBe(false);
    expect(result).toContainEqual(expect.objectContaining({ rule: "madd-tabii", counts: 2 }));
  });
});
