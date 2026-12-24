import type { Reading } from "./phonology.js";
import type { HaKinayahPolicy } from "./ha-kinayah.js";

/** Normalize written links before the lexical hāʾ policy is applied. */
export function prepareHaLinks(reading: Reading, _policy: HaKinayahPolicy): Reading {
  return reading;
}
