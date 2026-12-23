/** Al-Shāṭibiyyah 468–470 with al-Wāfī: the recurrent forms of
 * n-z-l. The caller supplies morphology and lexical identity from the
 * underlying reading, not a printed shaddah. */
export type TanzilForm = "damma-initial-imperfect" | "munazziluha-maida" | "yunazzilu-al-ghayth-shura-or-luqman" | "other";
export interface TanzilInput {
  form: TanzilForm;
  surah: number;
  /** The specifically excepted ʿalā an yunazzila āyatan in al-Anʿām. */
  anamAlaAnYunazzilaAya: boolean;
}
export type TanzilResult =
  | { kind: "outside-rule"; lines: readonly number[] }
  | { kind: "reading"; duri: readonly string[]; susi: readonly string[]; hafs: readonly string[]; lines: readonly number[] };

export function tanzilReading(input: TanzilInput): TanzilResult {
  if (input.anamAlaAnYunazzilaAya && (input.form !== "damma-initial-imperfect" || input.surah !== 6))
    throw new Error("the al-Anam exception requires its own imperfect and surah");
  if (input.form === "munazziluha-maida" && input.surah !== 5)
    throw new Error("munazziluha-maida requires al-Maida");
  if (input.form === "yunazzilu-al-ghayth-shura-or-luqman" && input.surah !== 31 && input.surah !== 42)
    throw new Error("the named ghayth forms require Luqman or al-Shura");
  if (input.form === "other") return { kind: "outside-rule", lines: [468, 469, 470] };
  if (input.form === "damma-initial-imperfect") {
    const heavy = input.surah === 15 || input.anamAlaAnYunazzilaAya;
    const quality = heavy ? "nun-fatha-zay-shaddah" : "nun-sukun-zay-unshaddened";
    return { kind: "reading", duri: [quality], susi: [quality], hafs: ["nun-fatha-zay-shaddah"],
      lines: input.surah === 15 ? [468] : input.anamAlaAnYunazzilaAya ? [469] : input.surah === 17 ? [468, 469] : [468] };
  }
  return { kind: "reading", duri: ["nun-sukun-zay-unshaddened"], susi: ["nun-sukun-zay-unshaddened"],
    hafs: ["nun-fatha-zay-shaddah"], lines: [470] };
}
