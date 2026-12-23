/** Al-Shāṭibiyyah 116–157, with al-Wāfī's commentary on those lines.
 *
 * This is a sound-level rule, not a tokenizer. In particular, `first` and
 * `second` are the underlying sounds before any assimilation, not the signs
 * printed in a muṣḥaf. A caller must resolve word identity and morphology,
 * and apply earlier sound-changing treatments before invoking this function.
 */
export type Transmitter = "duri" | "susi";
export type Vowel = "a" | "i" | "u" | "sukun";
export type Before = "moving" | "consonant-sukun" | "long-vowel" | "lin" | "none";

/** An explicit lexical analysis. `ordinary` asserts that none of the named
 * exceptional cases applies; it is not a default for unidentified words. */
export type LexicalCase =
  | "ordinary" | "manasikakum" | "salakakum" | "qaf-kaf-plural-mim"
  | "tallaqakunna" | "yahzunka-kufruhu" | "deleted-root-letter"
  | "jiti-shayan" | "lam-yuta-satan" | "after-tawrat-thumma"
  | "zakat-thumma" | "ati-dha" | "tati-taifatun"
  | "zuhziha-an" | "maarij-taruj" | "akhraja-shatahu"
  | "arsh-sabilan" | "bad-shanihim" | "nufus-zuwwijat" | "ras-shayban"
  | "harth-dhalika" | "hadith-dayf" | "ittakhadha-sabilahu"
  | "ittakhadha-sahibatan" | "qala-ra" | "nahnu-lam"
  | "yuadhdhibu-man-yasha";

export interface GreatIdghamInput {
  transmitter: Transmitter;
  boundary: "within-word" | "between-words";
  /** False at a stop; cross-verse junctions must be supplied explicitly. */
  connected: boolean;
  first: string;
  second: string;
  firstVowel: Vowel;
  secondVowel: Vowel;
  before: Before;
  firstHasTanwin: boolean;
  firstHasShaddah: boolean;
  /** First-person or second-person verbal tāʾ. */
  firstIsPersonalTa: boolean;
  lexicalCase: LexicalCase;
}

export type GreatIdghamResult =
  | { kind: "none"; reason: string; lines: readonly number[] }
  | { kind: "reading"; readings: readonly ("idgham" | "ikhfa" | "izhar")[]; lines: readonly number[];
      /** Descriptive possibilities only; do not form a Cartesian product with lengths. */
      articulation: readonly ("complete" | "rawm" | "ishmam" | "ikhtilas" | "ikhfa")[];
      precedingLength: readonly (2 | 4 | 6)[] | null };

const none = (reason: string, ...lines: number[]): GreatIdghamResult => ({ kind: "none", reason, lines });
const isOneOf = (value: string, values: string): boolean => [...values].includes(value);

/** Determine the cited, underlying-sound rule. This does not enumerate sites. */
export function greatIdgham(input: GreatIdghamInput): GreatIdghamResult {
  const { first: a, second: b, lexicalCase: c, before } = input;
  if (input.transmitter !== "susi") return none("al-Duri reads izhar on this route", 116);
  if (input.boundary === "between-words" && !input.connected) return none("a stop separates the sounds", 118);
  if (input.firstVowel === "sukun" || input.secondVowel === "sukun") return none("both underlying sounds must be moving", 116, 118);

  let lines: number[];
  let optional = false;
  if (input.boundary === "within-word") {
    if (a === "ك" && b === "ك" && (c === "manasikakum" || c === "salakakum")) lines = [117];
    else if (a === "ق" && b === "ك" && before === "moving" && c === "qaf-kaf-plural-mim") lines = [132, 133, 134];
    else if (a === "ق" && b === "ك" && before === "moving" && c === "tallaqakunna") { lines = [135]; optional = true; }
    else return none("no cited within-word case", 117, 132, 133, 134, 135);
  } else {
    if (c === "yahzunka-kufruhu") return none("the kaf in yahzunka is shown", 122);
    // The exceptional feminine address in Maryam has two narrated readings.
    if (input.firstHasTanwin || input.firstHasShaddah || (input.firstIsPersonalTa && c !== "jiti-shayan"))
      return none("tanwin, shaddah, or personal ta prevents assimilation", 120, 121, 138);
    if (c === "lam-yuta-satan") return none("the jussive form is excepted", 138);
    if (a === b) {
      lines = [118, 119];
      if (c === "deleted-root-letter") { lines = [123, 124]; optional = true; }
    } else if ((a === "ق" && b === "ك") || (a === "ك" && b === "ق")) {
      if (before !== "moving") return none("qaf and kaf require a preceding moving sound", 139, 140);
      lines = [139, 140];
    } else if (a === "ح" && b === "ع" && c === "zuhziha-an") lines = [139];
    else if (a === "ج" && ((b === "ت" && c === "maarij-taruj") || (b === "ش" && c === "akhraja-shatahu"))) lines = [141];
    else if ((a === "ش" && b === "س" && c === "arsh-sabilan") || (a === "ض" && b === "ش" && c === "bad-shanihim") || (a === "س" && b === "ز" && c === "nufus-zuwwijat")) lines = [142, 143];
    else if (a === "س" && b === "ش" && c === "ras-shayban") { lines = [142, 143]; optional = true; }
    else if (a === "د" && isOneOf(b, "تسذشضثزصظج")) {
      if (input.firstVowel === "a" && (before === "consonant-sukun" || before === "long-vowel" || before === "lin") && b !== "ت") return none("open dal after a sakin", 144, 145);
      lines = [144, 145];
    } else if (a === "ت" && isOneOf(b, "سذشضثزصظجط")) {
      lines = [146, 147, 148];
      optional = ["after-tawrat-thumma", "zakat-thumma", "ati-dha", "tati-taifatun", "jiti-shayan"].includes(c);
    } else if (a === "ث" && (isOneOf(b, "تسش") || (b === "ذ" && c === "harth-dhalika") || (b === "ض" && c === "hadith-dayf"))) lines = [149];
    else if (a === "ذ" && ((b === "س" && c === "ittakhadha-sabilahu") || (b === "ص" && c === "ittakhadha-sahibatan"))) lines = [149];
    else if ((a === "ر" && b === "ل") || (a === "ل" && b === "ر")) {
      if (input.firstVowel === "a" && (before === "consonant-sukun" || before === "long-vowel" || before === "lin") && c !== "qala-ra") return none("open ra or lam after a sakin", 150, 151);
      lines = [150, 151];
    } else if (a === "ن" && (b === "ر" || b === "ل")) {
      if (before !== "moving" && !(b === "ل" && c === "nahnu-lam")) return none("nun requires a preceding moving sound", 150, 151);
      lines = [150, 151];
    } else if (a === "م" && b === "ب") {
      if (before !== "moving") return none("mim before ba requires a preceding moving sound", 152);
      lines = [152];
    } else if (a === "ب" && b === "م" && c === "yuadhdhibu-man-yasha") lines = [153];
    else return none("the pair is not among the cited cases", 136, 137, 139, 153);
  }
  const articulation: ("complete" | "rawm" | "ishmam" | "ikhtilas" | "ikhfa")[] = a === "م" && b === "ب" ? ["ikhfa"] : ["complete"];
  const labialException = (a === "ب" || a === "م") && (b === "ب" || b === "م");
  if (!labialException && input.firstVowel !== "a") {
    articulation.push("rawm");
    if (input.firstVowel === "u") articulation.push("ishmam");
  }
  if (before === "consonant-sukun") articulation.unshift("ikhtilas");
  return { kind: "reading", readings: a === "م" && b === "ب" ? ["ikhfa"] : optional ? ["idgham", "izhar"] : ["idgham"], lines,
    articulation, precedingLength: before === "long-vowel" || before === "lin" ? [2, 4, 6] : null };
}
