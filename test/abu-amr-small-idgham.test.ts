import { describe, expect, it } from "vitest";
import { smallIdgham, type SmallIdghamInput } from "../src/riwayat/abu-amr/small-idgham.js";
const input = (overrides: Partial<SmallIdghamInput> = {}): SmallIdghamInput => ({
  transmitter: "susi", case: "idh", first: "ذ", second: "ز", firstIsSakin: true,
  boundary: "between-words", connected: true, isHalTara: false, ...overrides,
});
describe("Abu Amr: selected small mergers", () => {
  it("covers idh, qad and the feminine ta, with near misses", () => {
    for (const b of "تزصدسجذظ") expect(smallIdgham(input({ second: b })).kind).toBe("reading");
    expect(smallIdgham(input({ second: "و" })).kind).toBe("none");
    expect(smallIdgham(input({ case: "qad", first: "د", second: "ش" }))).toMatchObject({ readings: ["idgham"], lines: [262, 263, 264, 265] });
    expect(smallIdgham(input({ case: "feminine-ta", first: "ت", second: "ط" }))).toMatchObject({ readings: ["idgham"], lines: [274, 275, 276] });
  });
  it("limits hal-tara to the cited words and respects a stop", () => {
    const hal = { case: "hal" as const, first: "ل", second: "ت" };
    expect(smallIdgham(input(hal)).kind).toBe("none");
    expect(smallIdgham(input({ ...hal, isHalTara: true })).kind).toBe("reading");
    expect(smallIdgham(input({ ...hal, isHalTara: true, connected: false })).kind).toBe("none");
    expect(smallIdgham(input({ firstIsSakin: false })).kind).toBe("none");
  });
  it("retains the transmitter options for jussive ra before lam", () => {
    const pair = { case: "jussive-or-imperative-ra" as const, first: "ر", second: "ل" };
    expect(smallIdgham(input({ ...pair, transmitter: "duri" }))).toMatchObject({ readings: ["idgham", "izhar"], lines: [279, 280] });
    expect(smallIdgham(input({ ...pair, transmitter: "susi" }))).toMatchObject({ readings: ["idgham"] });
    expect(smallIdgham(input({ case: "jussive-or-imperative-ba", first: "ب", second: "ف" })).kind).toBe("reading");
  });
  it("includes the specific labith, irkab and maliyah junctions", () => {
    expect(smallIdgham(input({ case: "yasin-wal-quran", first: "ن", second: "و" }))).toMatchObject({ readings: ["izhar"] });
    expect(smallIdgham(input({ case: "ta-sin-mim", first: "ن", second: "م" }))).toMatchObject({ readings: ["idgham"] });
    expect(smallIdgham(input({ case: "labith-tu", first: "ث", second: "ت" })).kind).toBe("reading");
    expect(smallIdgham(input({ case: "irkab-maana", first: "ب", second: "م" })).kind).toBe("reading");
    expect(smallIdgham(input({ case: "maliyah-halak", first: "ه", second: "ه" }))).toMatchObject({ readings: ["idgham", "sakt"] });
  });
});
