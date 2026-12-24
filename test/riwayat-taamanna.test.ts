import { describe, expect, it } from "vitest";
import { HAFS_SHATIBIYYAH } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";

describe("shared taʾmannā options", () => {
  it("names both readings and selects ishmām by default", () => {
    for (const text of ["تَأْمَ۫نَّا", "تَأْمَنَّا", "لَا تَأْمَنَّا"]) {
      const result = annotateShared(tokenize(text));
      expect(result).toContainEqual(expect.objectContaining({ rule: "taamanna", wajh: { selected: "ishmam", options: ["ishmam", "ikhtilas"] } }));
      expect(annotateShared(tokenize(text), { mode: "stop" }).some((a) => a.rule === "taamanna")).toBe(true);
    }
  });
  it("selects ikhtilās explicitly and does not match a different word", () => {
    const params = { ...HAFS_SHATIBIYYAH, taamanna: "ikhtilas" as const };
    expect(annotateShared(tokenize("تَأْمَنَّا"), { riwayah: params })).toContainEqual(expect.objectContaining({ rule: "taamanna", wajh: { selected: "ikhtilas", options: ["ishmam", "ikhtilas"] } }));
    expect(annotateShared(tokenize("تَأْمَنُ"), { riwayah: params }).some((a) => a.rule === "taamanna")).toBe(false);
  });
});
