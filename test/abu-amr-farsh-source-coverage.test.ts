import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";
import { SELECTED_USUL } from "../src/riwayat/abu-amr/selected-usul.js";

const sources = process.env.GHUNNA_SOURCES;
const commentary = sources === undefined ? "" : join(sources, "wafi.md");

it.skipIf(!existsSync(commentary))("lists cited and uncited al-Wafi farsh commentary groups and poem lines", () => {
  const text = readFileSync(commentary, "utf8");
  const groups = [...text.matchAll(/^## verses (\d+)-(\d+)$/gmu)]
    .map(match => ({ group: `${match[1]}-${match[2]}`, first: Number(match[1]), last: Number(match[2]) }))
    .filter(group => group.first <= 1120 && group.last >= 445);
  expect(groups).toHaveLength(496);
  const entries = [...SELECTED_USUL, ...SELECTED_FARSH];
  const groupsWithoutEntry = groups.filter(group => !entries.some(entry => entry.lines.some(line => line >= group.first && line <= group.last)));
  const linesWithoutDirectCitation = Array.from({ length: 1120 - 445 + 1 }, (_, index) => index + 445)
    .filter(line => !entries.some(entry => entry.lines.includes(line)));
  expect(groupsWithoutEntry).toEqual([]);
  expect(linesWithoutDirectCitation).toEqual([]);
  if (process.env.ABU_AMR_WRITE_FARSH_SOURCE_COVERAGE === "1") writeFileSync("src/riwayat/abu-amr/farsh-source-coverage.json", JSON.stringify({
    status: "Citation inventory only. A group containing a citation is not proof that each of its readings, words, or transmitters has been transcribed or reconciled with the texts.",
    counts: { commentaryGroups: groups.length, groupsWithoutEntry: groupsWithoutEntry.length, linesWithoutDirectCitation: linesWithoutDirectCitation.length },
    groupsWithoutEntry, linesWithoutDirectCitation,
  }) + "\n");
});
