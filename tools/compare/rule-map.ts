/**
 * Mapping between ghunna's rule identifiers and the categories of the cpfair
 * quran-tajweed annotation set (the reference). Rules with no counterpart in
 * the reference are absent from the map and take no part in the comparison.
 */
import type { RuleId } from "../../src/annotation.ts";

/** ghunna rule → reference category (continuation mode). */
export const TO_REFERENCE: Partial<Record<RuleId, string>> = {
  "idgham-bighunnah": "idghaam_ghunnah",
  "idgham-bila-ghunnah": "idghaam_no_ghunnah",
  iqlab: "iqlab",
  "ikhfa-haqiqi": "ikhfa",
  "ghunnah-mushaddadah": "ghunnah",
  "ikhfa-shafawi": "ikhfa_shafawi",
  "idgham-shafawi": "idghaam_shafawi",
  "idgham-mutajanisayn": "idghaam_mutajanisayn",
  "idgham-mutaqaribayn": "idghaam_mutaqaribayn",
  "lam-shamsiyyah": "lam_shamsiyyah",
  "qalqalah-sughra": "qalqalah",
  "hamzat-wasl": "hamzat_wasl",
  silent: "silent",
  "madd-tabii": "madd_2",
  "madd-badal": "madd_2",
  "madd-muttasil": "madd_muttasil",
  "madd-munfasil": "madd_munfasil",
  "madd-lazim-kalimi-muthaqqal": "madd_6",
  "madd-lazim-kalimi-mukhaffaf": "madd_6",
  "madd-lazim-harfi-muthaqqal": "madd_6",
  "madd-lazim-harfi-mukhaffaf": "madd_6",
};

/** Reference categories that exist only under its assumption of a stop at
 *  each verse end; compared only with --stop. */
export const REFERENCE_STOP_ONLY: ReadonlySet<string> = new Set(["madd_246"]);

/** Additional mappings when the engine is run as the reference assumes
 *  (--stop): a stop at each verse end and a fresh start at each beginning. */
export const TO_REFERENCE_STOP: Partial<Record<RuleId, string>> = {
  ...TO_REFERENCE,
  "madd-arid-lissukun": "madd_246",
  "madd-lin": "madd_246",
  "qalqalah-kubra": "qalqalah",
};
