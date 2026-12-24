import { describe, expect, it } from "vitest";
import { greatIdgham, greatIdghamCombinations, type GreatIdghamInput } from "../src/riwayat/abu-amr/great-idgham.js";
import { NAMED_IDENTICAL_CASES, OPTIONAL_TA_NEAR_SCOPES } from "../src/riwayat/abu-amr/great-idgham-sites.js";

const input = (overrides: Partial<GreatIdghamInput> = {}): GreatIdghamInput => ({
  transmitter: "susi", boundary: "between-words", connected: true,
  first: "م", second: "م", firstVowel: "u", secondVowel: "a",
  before: "moving", firstHasTanwin: false, firstHasShaddah: false,
  firstIsPersonalTa: false, lexicalCase: "ordinary", ...overrides,
});

describe("Abu Amr: great idgham on underlying sounds", () => {
  it("distinguishes the two transmitters, a stop, and underlying sukun", () => {
    expect(greatIdgham(input())).toMatchObject({ kind: "reading", readings: ["idgham"], lines: [118, 119] });
    expect(greatIdgham(input({ transmitter: "duri" }))).toMatchObject({ kind: "none", lines: [116] });
    expect(greatIdgham(input({ connected: false })).kind).toBe("none");
    expect(greatIdgham(input({ firstVowel: "sukun" })).kind).toBe("none");
  });
  it("requires contact in the written form and excludes the double hamza chapter", () => {
    expect(greatIdgham(input({first:"ن",second:"ن",adjacentInScript:false}))).toMatchObject({kind:"none",lines:[116]});
    expect(greatIdgham(input({first:"ء",second:"ء"})).kind).toBe("none");
    expect(greatIdgham(input({first:"ت",second:"ش",firstIsPersonalTa:true,firstVowel:"a",lexicalCase:"jiti-shayan"})).kind).toBe("none");
    for (const [first,targets] of [["ث","تسذشض"],["ذ","صس"]] as const)
      for (const second of targets) expect(greatIdgham(input({first,second}))).toMatchObject({kind:"reading",lines:[149]});
  });
  it("gives both transmitters the named bayyata taifatun junction", () => {
    const site = input({ transmitter: "duri", first: "ت", second: "ط", firstVowel: "a", secondVowel: "a", lexicalCase: "bayyata-taifatun" });
    expect(greatIdgham(site)).toMatchObject({ kind: "reading", readings: ["idgham"], lines: [146, 147, 148, 602] });
    expect(greatIdghamCombinations(site)).toMatchObject({ kind: "reading", options: [{ outcome: "idgham", ishmam: false }], lines: [602] });
    expect(greatIdgham({ ...site, connected: false }).kind).toBe("none");
    expect(greatIdgham({ ...site, lexicalCase: "ordinary" }).kind).toBe("none");
    expect(greatIdgham({ ...site, transmitter: "susi" })).toMatchObject({ kind: "reading", readings: ["idgham"] });
  });
  it("respects the preventers and the explicitly cited exceptions", () => {
    for (const overrides of [{ firstHasTanwin: true }, { firstHasShaddah: true }, { firstIsPersonalTa: true }, { lexicalCase: "yahzunka-kufruhu" as const }])
      expect(greatIdgham(input(overrides)).kind).toBe("none");
    expect(greatIdgham(input({ first: "غ", second: "غ", lexicalCase: "deleted-root-letter" }))).toMatchObject({ readings: ["idgham", "izhar"], lines: [123, 124] });
    expect(greatIdgham(input({ first: "ت", second: "ش", firstVowel: "i", firstIsPersonalTa: true, lexicalCase: "jiti-shayan" }))).toMatchObject({ readings: ["idgham", "izhar"] });
  });
  it("covers named junctions through their underlying sound analysis", () => {
    // Āl Lūṭ, huwa wa-, and yā-qawmi mā: the normal rule applies.
    for (const [first, second, before] of [["ل", "ل", "long-vowel"], ["و", "و", "moving"], ["م", "م", "lin"]] as const)
      expect(greatIdgham(input({ first, second, before }))).toMatchObject({ readings: ["idgham"] });
    for (const [first, second] of [["غ", "غ"], ["ك", "ك"], ["ل", "ل"]] as const)
      expect(greatIdgham(input({ first, second, lexicalCase: "deleted-root-letter" }))).toMatchObject({ readings: ["idgham", "izhar"] });
    expect(greatIdgham(input({ first: "س", second: "ش", lexicalCase: "ras-shayban" }))).toMatchObject({ readings: ["idgham", "izhar"] });
  });
  it("retains the source-named exceptions and their transmitter readings", () => {
    expect(NAMED_IDENTICAL_CASES.filter(site => site.lexicalCase === "deleted-root-letter").map(site => site.id)).toEqual(["yabtaghi-ghayra", "yaku-kadhiban", "yakhlu-lakum"]);
    expect(NAMED_IDENTICAL_CASES.find(site => site.id === "huwa-sakin-ha-before-waw")?.surahs).toEqual([6, 16, 42]);
    for (const site of NAMED_IDENTICAL_CASES) {
      const decision = greatIdgham(input({ first: site.first, second: site.second, lexicalCase: site.lexicalCase }));
      if (site.id === "yahzunka-kufruhu") expect(decision.kind).toBe("none");
      else expect(decision).toMatchObject({ kind: "reading", readings: site.susi });
      expect(site.duri).toEqual(["izhar"]);
    }
  });
  it("limits same-word cases and checks the preceding sound for qaf-kaf", () => {
    const same = { boundary: "within-word" as const, first: "ك", second: "ك" };
    expect(greatIdgham(input(same)).kind).toBe("none");
    expect(greatIdgham(input({ ...same, lexicalCase: "manasikakum" })).kind).toBe("reading");
    expect(greatIdgham(input({ ...same, first: "ق", lexicalCase: "qaf-kaf-plural-mim", before: "long-vowel" })).kind).toBe("none");
    expect(greatIdgham(input({ ...same, first: "ق", lexicalCase: "tallaqakunna" }))).toMatchObject({ readings: ["idgham", "izhar"] });
  });
  it("restricts isolated near-letter examples and permits the stated general pairs", () => {
    expect(greatIdgham(input({ first: "ح", second: "ع" })).kind).toBe("none");
    expect(greatIdgham(input({ first: "ح", second: "ع", lexicalCase: "zuhziha-an" }))).toMatchObject({ lines: [139] });
    expect(greatIdgham(input({ first: "د", second: "س", firstVowel: "a", before: "long-vowel" })).kind).toBe("none");
    expect(greatIdgham(input({ first: "د", second: "ت", firstVowel: "a", before: "consonant-sukun" })).kind).toBe("reading");
    expect(greatIdgham(input({ first: "ن", second: "ل", before: "consonant-sukun", lexicalCase: "nahnu-lam" })).kind).toBe("reading");
    expect(greatIdgham(input({ first: "م", second: "ب" }))).toMatchObject({ readings: ["ikhfa"], lines: [152] });
  });
  it("keeps both transmitted outcomes for all six source-named ta junctions", () => {
    expect(OPTIONAL_TA_NEAR_SCOPES.reduce((total, site) => total + site.count, 0)).toBe(6);
    for (const site of OPTIONAL_TA_NEAR_SCOPES) expect(greatIdgham(input({
      first: site.first, second: site.second, firstVowel: site.vowel, before: "long-vowel",
      firstIsPersonalTa: site.lexicalCase === "jiti-shayan", lexicalCase: site.lexicalCase,
    }))).toMatchObject({ kind: "reading", readings: ["idgham", "izhar"] });
  });
  it("records length and articulation possibilities without printed signs", () => {
    expect(greatIdgham(input({ first: "ل", second: "ل", before: "long-vowel" }))).toMatchObject({ precedingLength: [2, 4, 6], articulation: ["complete", "rawm", "ishmam"] });
    expect(greatIdgham(input({ first: "م", second: "م" }))).toMatchObject({ articulation: ["complete"] });
    expect(greatIdgham(input({ first: "و", second: "و", before: "consonant-sukun", firstVowel: "a" }))).toMatchObject({ articulation: ["ikhtilas", "complete"] });
  });
});

describe("great idgham: combined lengths and articulations", () => {
  it("limits rawm to qasr while allowing all three lengths with complete idgham and ishmam", () => {
    const result = greatIdghamCombinations(input({ first: "ل", second: "ل", before: "long-vowel", firstVowel: "u" }));
    expect(result.kind).toBe("reading");
    if (result.kind !== "reading") return;
    expect(result.options).toEqual([
      { outcome: "idgham", ishmam: false, precedingLength: 6 },
      { outcome: "idgham", ishmam: false, precedingLength: 4 },
      { outcome: "idgham", ishmam: false, precedingLength: 2 },
      { outcome: "idgham", ishmam: true, precedingLength: 6 },
      { outcome: "idgham", ishmam: true, precedingLength: 4 },
      { outcome: "idgham", ishmam: true, precedingLength: 2 },
      { outcome: "rawm", ishmam: false, precedingLength: 2 },
    ]);
  });
  it("does not silently apply the contradictory labial example", () => {
    const result = greatIdghamCombinations(input({ first: "ب", second: "ب", before: "long-vowel", firstVowel: "u" }));
    expect(result.kind).toBe("reading");
    if (result.kind !== "reading") return;
    expect(result.options).toHaveLength(3);
    expect(result.options.every(option => option.outcome === "idgham" && !option.ishmam)).toBe(true);
    expect(result.disagreements.map(issue => issue.code)).toContain("labial-example");
  });
  it("keeps the unassimilated option at its ordinary length", () => {
    const result = greatIdghamCombinations(input({ first: "س", second: "ش", firstVowel: "u", before: "long-vowel", lexicalCase: "ras-shayban" }));
    expect(result.kind).toBe("reading");
    if (result.kind !== "reading") return;
    expect(result.options).toContainEqual({ outcome: "izhar", ishmam: false, precedingLength: 2 });
    expect(result.options.filter(option => option.outcome === "idgham").map(option => option.precedingLength)).toEqual([6, 4, 2, 6, 4, 2]);
  });
  it("keeps older complete idgham and later ikhtilas distinct after a consonantal sakin", () => {
    const result = greatIdghamCombinations(input({ first: "م", second: "م", before: "consonant-sukun", firstVowel: "i" }));
    expect(result.kind).toBe("reading");
    if (result.kind !== "reading") return;
    expect(result.options.map(option => option.outcome)).toEqual(["ikhtilas", "idgham"]);
    expect(result.disagreements.map(issue => issue.code)).toContain("labial-after-consonant");
    const openVowel = greatIdghamCombinations(input({ first: "و", second: "و", before: "consonant-sukun", firstVowel: "a" }));
    expect(openVowel.kind === "reading" && openVowel.disagreements.some(issue => issue.code === "fatha-after-consonant")).toBe(true);
  });
});
