import { describe, expect, it } from "vitest";
import { hasPrints } from "./ibn-kathir-prints.js";
import { idleDivisions, idleRows } from "./ibn-kathir-rows.js";

describe.skipIf(!hasPrints)("every row that names a place, for al-Bazzī", () => {
  it("changes the output at its word when it is taken away, or replaced where it records an agreement", async () => {
    const { idle, proven } = await idleRows("bazzi");
    expect(idle).toEqual([]);
    // Rows proven, by table and by the way of proving them.
    expect(proven).toEqual({
      "farsh, replaced": 891, "farsh, removed": 683,
      "unpaired, removed": 3, "possessive yāʾ, removed": 215, "added yāʾ, removed": 26, "added yāʾ, replaced": 36, "stop forms, replaced": 10, "open tāʾ, removed": 6, "stopped rāʾ, removed": 5, "al-ismu, removed": 1,
      "doubled tāʾ, removed": 31, "hayhāt, removed": 2, "bi-s-sūʾi, removed": 1, "allāʾī yaʾisna, removed": 1, "special mergers, removed": 2,
    });
  }, 120_000);
  it("moves the words of its sūrah when a verse end or a divided word is taken away", () => {
    expect(idleDivisions()).toEqual([]);
  });
});
