import { describe, expect, it } from "vitest";
import { inclination, type InclinationInput } from "../src/riwayat/abu-amr/inclination.js";
const input = (changes: Partial<InclinationInput> = {}): InclinationInput => ({
  transmitter: "susi", lexicalCase: "feminine-fula", connected: true,
  following: "moving", alifAfterRa: false, alifIsTanwinReplacement: false, followingIsJalala: false, ...changes,
});
describe("Abu Amr: selected inclination contexts", () => {
  it("gives suwa and suda taqlil at a stop as qualifying verse heads", () => {
    for (const transmitter of ["duri", "susi"] as const) {
      const stop = input({ transmitter, lexicalCase: "eleven-surah-verse-end", connected: false, alifFollowedByTanwin: true });
      expect(inclination(stop)).toMatchObject({ kind: "reading", options: [{ alif: "present", quality: "taqlil" }] });
    }
  });
  it("elides an original alif before tanwin in continuation and restores its quality at a stop", () => {
    const hudan = input({ lexicalCase: "eleven-surah-verse-end", alifFollowedByTanwin: true, following: "moving" });
    expect(inclination(hudan)).toMatchObject({ options: [{ alif: "elided", quality: "not-applicable" }] });
    expect(inclination({ ...hudan, connected: false })).toMatchObject({ options: [{ alif: "present", quality: "taqlil" }] });
    const afterRa = input({ lexicalCase: "eligible-final-alif-after-ra", alifFollowedByTanwin: true });
    expect(inclination(afterRa)).toMatchObject({ options: [{ alif: "elided", ra: "fath" }] });
    expect(inclination({ ...afterRa, connected: false })).toMatchObject({ options: [{ alif: "present", quality: "imala", ra: "imala" }] });
    expect(inclination({ ...hudan, alifFollowedByAttachedPronoun: true }).kind).toBe("undecided");
  });
  it("records the disputed stop on tatra with fath preferred", () => {
    const stop = inclination(input({ lexicalCase: "tatra", connected: false, alifIsTanwinReplacement: true }));
    expect(stop).toMatchObject({ kind: "reading", options: [{ alif: "present", quality: "fath" }, { alif: "present", quality: "imala", ra: "imala" }] });
    expect(stop.kind === "reading" && stop.disagreements[0]?.sources).toContain("al-Nashr vol. 2 pp. 79–80");
    expect(inclination(input({ lexicalCase: "tatra" }))).toMatchObject({ options: [{ alif: "elided" }] });
  });
  it("keeps the feminine-pattern alif before an attached pronoun", () => {
    for (const transmitter of ["duri", "susi"] as const) {
      const suqyaha = input({ transmitter, lexicalCase: "feminine-fula", alifFollowedByAttachedPronoun: true, following: "sakin" });
      expect(inclination(suqyaha)).toMatchObject({ options: [{ alif: "present", quality: "taqlil" }], lines: [306, 307, 308, 316, 317] });
      expect(inclination({ ...suqyaha, connected: false })).toMatchObject({ options: [{ alif: "present", quality: "taqlil" }] });
    }
  });
  it("preserves the two sourced analyses of kilta, with fath first at a stop", () => {
    const stop = inclination(input({ lexicalCase: "kilta", connected: false }));
    expect(stop).toMatchObject({ kind: "reading", options: [{ alif: "present", quality: "fath" }, { alif: "present", quality: "taqlil" }] });
    expect(stop.kind === "reading" && stop.disagreements[0]?.sources).toContain("al-Nashr vol. 2 p. 79");
    expect(inclination(input({ lexicalCase: "kilta", following: "sakin" }))).toMatchObject({ options: [{ alif: "elided", quality: "not-applicable" }] });
  });
  it("flags the poem and al-Wafi's disagreement about Susi naa", () => {
    const susi = inclination(input({ lexicalCase: "naa" }));
    expect(susi).toMatchObject({ kind: "reading", options: [{ quality: "fath", hamza: "fath" }] });
    expect(susi.kind === "reading" && susi.disagreements[0]?.sources).toEqual(["al-Shatibiyyah 312", "al-Wafi on 312–313"]);
    expect(inclination(input({ lexicalCase: "naa", transmitter: "duri" }))).toMatchObject({ options: [{ quality: "fath", hamza: "fath" }], disagreements: [] });
  });
  it("inclines the alif of al-tawrat in both transmissions", () => {
    for (const transmitter of ["duri", "susi"] as const)
      expect(inclination(input({ transmitter, lexicalCase: "tawrat" }))).toMatchObject({ kind: "reading", lines: [546], options: [{ alif: "present", quality: "imala", ra: "imala" }] });
  });
  it("distinguishes taqlil, alif after ra, and the genitive al-nas", () => {
    expect(inclination(input())).toMatchObject({ options: [{ alif: "present", quality: "taqlil" }] });
    expect(inclination(input({ lexicalCase: "eligible-final-alif-after-ra" }))).toMatchObject({ options: [{ quality: "imala", ra: "imala" }] });
    expect(inclination(input({ lexicalCase: "genitive-al-nas", transmitter: "duri" }))).toMatchObject({ options: [{ quality: "imala" }] });
    expect(inclination(input({ lexicalCase: "genitive-al-nas" }))).toMatchObject({ options: [{ quality: "fath" }] });
  });
  it("deletes the alif before a sakin and restores its quality at a stop", () => {
    const context = { lexicalCase: "eligible-final-alif-after-ra" as const, following: "sakin" as const };
    expect(inclination(input(context))).toMatchObject({ options: [{ alif: "elided", ra: "imala" }, { alif: "elided", ra: "fath" }] });
    expect(inclination(input({ ...context, connected: false }))).toMatchObject({ options: [{ alif: "present", quality: "imala" }] });
    expect(inclination(input({ ...context, transmitter: "duri" }))).toMatchObject({ options: [{ alif: "elided", ra: "fath" }] });
    expect(inclination(input({ ...context, followingIsJalala: true }))).toMatchObject({ options: [{ ra: "imala", jalala: "tafkhim" }, { ra: "imala", jalala: "tarqiq" }, { ra: "fath", jalala: "tafkhim" }] });
  });
  it("does not infer a following sound or incline tanwin replacement", () => {
    expect(inclination(input({ following: "unknown" })).kind).toBe("undecided");
    expect(inclination(input({ alifIsTanwinReplacement: true })).kind).toBe("not-covered");
    expect(inclination(input({ lexicalCase: "alif-before-final-kasra-ra", alifAfterRa: true }))).toMatchObject({ options: [{ quality: "imala", ra: "imala" }] });
  });
  it("does not restore an alif that was removed by the jussive", () => {
    expect(inclination(input({ lexicalCase: "jussive-ra-deleted-alif", following: "sakin" }))).toMatchObject({ options: [{ alif: "elided", ra: "fath" }] });
    expect(inclination(input({ lexicalCase: "jussive-ra-deleted-alif", connected: false }))).toMatchObject({ options: [{ alif: "elided", ra: "sukun" }] });
  });
  it("distinguishes the two aʿma occurrences and the preferred reading of ya bushraya", () => {
    for (const transmitter of ["duri","susi"] as const) for (const connected of [true,false]) {
      const read=(lexicalCase: InclinationInput["lexicalCase"]) => inclination(input({transmitter,connected,lexicalCase}));
      expect(read("ama-isra-first")).toMatchObject({options:[{quality:"imala"}]});
      expect(read("ama-isra-second")).toMatchObject({options:[{quality:"fath"}]});
      expect(read("bushraya")).toMatchObject({options:[{quality:"fath"},{quality:"imala"},{quality:"taqlil"}]});
    }
  });
  it("retains the imala of raa before an attached pronoun, even when the next word starts with wasl", () => {
    for (const transmitter of ["duri","susi"] as const)
      expect(inclination(input({transmitter, lexicalCase:"raa", alifFollowedByAttachedPronoun:true, following:"sakin"})))
        .toMatchObject({options:[{alif:"present",ra:"fath",hamza:"imala"}]});
  });
  it("keeps raa separate and exposes the poem-commentary disagreement", () => {
    const moving = inclination(input({ lexicalCase: "raa" }));
    expect(moving).toMatchObject({ options: [{ alif: "present", ra: "fath", hamza: "imala" }] });
    expect(moving.kind === "reading" && moving.disagreements).toHaveLength(1);
    expect(inclination(input({ lexicalCase: "raa", following: "sakin" }))).toMatchObject({ options: [{ alif: "elided", ra: "fath", hamza: "fath" }] });
    expect(inclination(input({ lexicalCase: "raa", following: "sakin", connected: false }))).toMatchObject({ options: [{ alif: "present", hamza: "imala" }] });
  });
});
