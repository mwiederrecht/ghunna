/** Public annotation types (API sketch in README / project brief). */

export type RuleId =
  // nūn sākinah & tanwīn family
  | "izhar-halqi"
  | "idgham-bighunnah"
  | "izhar-mutlaq"
  | "idgham-bila-ghunnah"
  | "iqlab"
  | "ikhfa-haqiqi"
  // ghunnah
  | "ghunnah-mushaddadah"
  // mīm sākinah family
  | "ikhfa-shafawi"
  | "idgham-shafawi"
  | "izhar-shafawi"
  // lām rules
  | "lam-qamariyyah"
  | "lam-shamsiyyah"
  | "lam-jalalah-tafkhim"
  | "lam-jalalah-tarqiq"
  // tafkhīm & tarqīq
  | "tafkhim-istila"
  | "ra-tafkhim"
  | "ra-tarqiq"
  | "ra-takrir"
  // articulation care
  | "bayan-dad-zha"
  // waqf performance options
  | "rawm"
  | "ishmam"
  | "waqf-ta-maftuha"
  | "waqf-ta-marbuta"
  // adjacent-consonant idghām
  | "idgham-mithlayn"
  | "idgham-mutajanisayn"
  | "idgham-mutaqaribayn"
  // qalqalah
  | "qalqalah-sughra"
  | "qalqalah-kubra"
  // madd
  | "madd-tabii"
  | "madd-badal"
  | "madd-muttasil"
  | "madd-munfasil"
  | "madd-arid-lissukun"
  | "madd-lin"
  | "madd-lin-mahmuz"
  | "madd-lazim-kalimi-muthaqqal"
  | "madd-lazim-kalimi-mukhaffaf"
  | "madd-lazim-harfi-muthaqqal"
  | "madd-lazim-harfi-mukhaffaf"
  | "madd-iwad"
  // structural
  | "naql"
  | "taqlil"
  | "lam-taghliz"
  | "lam-tarqiq"
  | "izhar-mutajanisayn"
  | "ibdal-hamzah"
  | "hadhf-hamzah"
  | "tashil-hamzah"
  // A hamzah kept where another transmitted way changes or drops it.
  | "tahqiq-hamzah"
  | "hamzatayn-kalima"
  | "hamzatayn-kalimatayn"
  | "dhawat-al-ya"
  | "sila-mim-jam"
  | "sila-ha-kinayah"
  | "qasr-ha-kinayah"
  | "fath-ra"
  | "surah-boundary"
  | "ya-idafah"
  | "ya-zaidah"
  | "ishmam-vowel"
  | "taamanna"
  | "imala-kubra"
  | "waqf-vowel"
  | "idgham-riwayah"
  | "ikhtilas"
  | "waqf-rasm"
  | "izhar-riwayah"
  | "farsh"
  | "hamzat-qat"
  | "hamzat-wasl"
  | "silent"
  | "sakt";

/** Rule catalog used by the original Ḥafṣ engine and site. */
export type HafsRuleId = Exclude<RuleId, "madd-lin-mahmuz" | "naql" | "taqlil" | "lam-taghliz" | "lam-tarqiq" | "izhar-mutajanisayn" | "ibdal-hamzah" | "tashil-hamzah" | "tahqiq-hamzah" | "hamzatayn-kalima" | "hamzatayn-kalimatayn" | "dhawat-al-ya" | "sila-mim-jam" | "sila-ha-kinayah" | "qasr-ha-kinayah" | "fath-ra" | "surah-boundary" | "ya-idafah" | "ya-zaidah" | "ishmam-vowel" | "taamanna" | "imala-kubra" | "waqf-vowel" | "waqf-ta-marbuta" | "idgham-riwayah" | "ikhtilas" | "waqf-rasm" | "izhar-riwayah" | "farsh" | "hamzat-qat" | "hadhf-hamzah">;

/** A transmitted reading, independent of choices currently selected. */
export interface TransmittedReading {
  reading: string;
  source: { work: string; lines?: number[]; location?: string };
  conditions?: string;
}

export interface SourceRef {
  /** Which classical text; durār is Ibn Barrī's al-Durar al-Lawāmiʿ. */
  text: "tuhfah" | "jazariyyah" | "shatibiyyah" | "durar";
  /** Line number(s) in the numbered source file. */
  lines: number[];
}

export interface RuleName {
  arabic: string;
  transliteration: string;
  english: string;
}

export interface Annotation {
  rule: RuleId;
  /** Canonical rule name: Arabic, transliteration, English. */
  name: RuleName;
  /** Codepoint range [start, end) into the annotated verse text. */
  range: [start: number, end: number];
  trigger: {
    /** The exact triggering characters, as written. */
    letters: string;
    description: string;
  };
  /** Human-readable why: "nūn sākinah followed by ب → iqlāb". */
  derivation: string;
  citation: SourceRef;
  /** Additional primary-source references, when a rule combines topics. */
  otherCitations?: SourceRef[];
  waqfDependent: boolean;
  confidence: "certain" | "flagged";
  /** Selected madd duration in ḥarakāt, when a riwāyah pass supplies it. */
  counts?: number;
  /** Explicit transmitted alternatives where a choice is applicable. */
  wajh?: { selected: string; options: string[] };
  /** Source-bound alternatives attached by a rule take precedence over
   * generic metadata added by a later pass. A fallback may list only the
   * alternatives available with the current options. */
  transmittedReadings?: TransmittedReading[];
  /** Source for any cross-rule restrictions applied to the listed options. */
  tahrirat?: string;
  /** Articulatory family of a riwāyah-specific consonant merger. */
  idghamFamily?: "mithlayn" | "mutajanisayn" | "mutaqaribayn";
  /** Performance of the basmalah between two sūrahs. Each pair describes
   * the end of the first sūrah and then the end of the basmalah. */
  boundaryWays?: {
    allowed: readonly { afterSurah: "stop" | "join"; afterBasmalah: "stop" | "join" }[];
    forbidden: readonly { afterSurah: "stop" | "join"; afterBasmalah: "stop" | "join" }[];
  };
  /** In 'both' mode: which recitation mode this annotation belongs to.
   *  Absent = applies in both waṣl and waqf. */
  appliesIn?: "wasl" | "waqf";
  /** In Warsh 'both' mode, a single rule and span may have different
   * explanations or selections in connection and at a stop. When present,
   * each entry is the complete annotation for its respective mode. */
  contexts?: { wasl: Annotation; waqf: Annotation };
}
