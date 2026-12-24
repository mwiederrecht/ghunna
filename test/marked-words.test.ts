/** The one inclined word and the one softened hamzah of Ḥafṣ (shatibiyyah:311, 185). */
import { expect, it } from "vitest";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { annotateVerse } from "../src/verse.js";

it("majrēhā (11:41) is inclined and ʾaʿjamī (41:44) softened, and no other word is", () => {
  const found: string[] = [];
  for (const line of CORPUS_LINES.split("\n")) {
    const [s, a] = line.split("|").map(Number);
    for (const x of annotateVerse(s!, a!).annotations) if (x.rule === "imala-kubra" || x.rule === "tashil-hamzah") found.push(`${s}:${a} ${x.rule} ${x.citation.text}:${x.citation.lines}`);
  }
  expect(found).toEqual(["11:41 imala-kubra shatibiyyah:311", "41:44 tashil-hamzah shatibiyyah:185"]);
  expect(annotateVerse(41, 44).annotations.some((x) => x.rule.startsWith("madd-lazim"))).toBe(false);
}, 60000);
