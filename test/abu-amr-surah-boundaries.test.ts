import { expect, it } from "vitest";
import { surahJoin, surahStart } from "../src/riwayat/abu-amr/surah-boundaries.js";

it("allows sakt, wasl and exactly the three paired basmala forms in forward order", () => {
  const result = surahJoin(2, 3);
  expect(result.kind).toBe("reading");
  if (result.kind !== "reading") return;
  expect(result.options).toEqual([
    { kind: "sakt", basmala: false }, { kind: "wasl", basmala: false },
    { kind: "basmala", beforeBasmala: "stop", afterBasmala: "stop" },
    { kind: "basmala", beforeBasmala: "stop", afterBasmala: "wasl" },
    { kind: "basmala", beforeBasmala: "wasl", afterBasmala: "wasl" },
  ]);
});
it("requires basmala for repetition, reverse order and the Nas–Fatiha join", () => {
  for (const [from, to] of [[112,112], [21,11], [114,1]] as const) {
    const result = surahJoin(from, to);
    expect(result.kind === "reading" && result.options.every(option => option.kind === "basmala")).toBe(true);
  }
});
it("uses the three unbasmaled ways for Baraa after another surah", () => {
  expect(surahJoin(8, 9)).toMatchObject({ kind: "reading", options: [
    { kind: "stop", basmala: false }, { kind: "sakt", basmala: false }, { kind: "wasl", basmala: false },
  ] });
  expect(surahJoin(7, 9)).toMatchObject({ kind: "reading", options: [
    { kind: "stop", basmala: false }, { kind: "sakt", basmala: false }, { kind: "wasl", basmala: false },
  ], note: expect.stringContaining("Ghayth") });
  expect(surahJoin(9, 9)).toMatchObject({ kind: "partial", options: [{ kind: "stop", basmala: false }], unresolved: ["sakt", "wasl"] });
});
it("applies starts and records the minority view on the interior of Baraa", () => {
  expect(surahStart(1, true).readings).toEqual(["basmala"]);
  expect(surahStart(9, true).readings).toEqual(["without-basmala"]);
  expect(surahStart(9, false)).toMatchObject({ readings: ["basmala", "without-basmala"], note: expect.stringContaining("minority") });
  expect(() => surahJoin(0, 3)).toThrow();
});
it("reports the older four-Zahra qualification without changing the preferred rule", () => {
  expect(surahJoin(74, 75)).toMatchObject({ kind: "reading", note: expect.stringContaining("ordinary rule") });
});
