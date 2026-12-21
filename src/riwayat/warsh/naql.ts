import type { RuleName, SourceRef } from "../../annotation.js";

/** The standalone particle alā has the same initial alif–lām–alif shape. */
export const ARTICLE_NAQL_EXCEPTIONS: ReadonlySet<string> = new Set(["الا"]);

export const NAQL_META: { name: RuleName; citation: SourceRef } = {
  name: { arabic: "نقل حركة الهمزة", transliteration: "naql ḥarakat al-hamzah", english: "transfer of hamzah vowel" },
  citation: { text: "shatibiyyah", lines: [226] },
};
