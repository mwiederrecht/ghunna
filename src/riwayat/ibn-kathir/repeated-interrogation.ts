/** Paired interrogations in Shatibiyyah 789–793 with al-Wafi. Both
 * transmitters soften the second hamza of an interrogative without an
 * inserted alif. Occurrence counts distinguish pairs in the same surah;
 * they are not yet edition-specific word coordinates. */
export const REPEATED_INTERROGATIONS = [
  { surah: 13, occurrence: 1 },
  { surah: 17, occurrence: 1 }, { surah: 17, occurrence: 2 },
  { surah: 23, occurrence: 1 }, { surah: 27, occurrence: 1 },
  { surah: 29, occurrence: 1 }, { surah: 32, occurrence: 1 },
  { surah: 37, occurrence: 1 }, { surah: 37, occurrence: 2 },
  { surah: 56, occurrence: 1 }, { surah: 79, occurrence: 1 },
].map(site => ({
  ...site, lines: [789, 790, 791, 792, 793],
  first: site.surah === 29 ? "statement" : "interrogative",
  second: "interrogative",
  bazzi: "same-as-described", qunbul: "same-as-described",
}));
