/** Reproducible source coverage index for Shāṭibiyyah farsh 445–1120.
 * Usage: node --import tsx test/warsh-farsh-index.ts [data-directory]
 * Every line is retained, including lines where Nāfiʿ is implied by the
 * complement of a named reader; markers are prompts for source review,
 * not a decoder that asserts a reading from ordinary Arabic words. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.argv[2] ?? resolve(process.cwd(), "../data");
const poem = readFileSync(resolve(root, "shatibiyyah/shatibiyyah-numbered.md"), "utf8");
const commentary = readFileSync(resolve(root, "shatibiyyah/wafi-commentary.md"), "utf8");
const strip = (s: string) => s.normalize("NFD").replace(/[\u064b-\u065f\u0670\u06d6-\u06ed\u0300-\u036f]/gu, "").normalize("NFC");
const lines = new Map<number, string>();
for (const line of poem.split("\n")) {
  // The source marks some numbered verses with an editorial [!] tag.
  const m = /^(\d+)(?:\s+\[[^\]]+\])?:\s*(.*)$/u.exec(line);
  if (m && Number(m[1]) >= 445 && Number(m[1]) <= 1120) {
    const n = Number(m[1]);
    if (lines.has(n)) throw new Error(`duplicate poem line ${n}`);
    lines.set(n, m[2]!);
  }
}
const comments: { range: [number, number]; full: string }[] = [];
for (const line of commentary.split("\n")) {
  if (!line.startsWith('{"range"')) continue;
  const record = JSON.parse(line) as { range: [number, number]; full: string };
  if (record.range[1] >= 445 && record.range[0] <= 1120) comments.push(record);
}
const rows = [];
for (let n = 445; n <= 1120; n++) {
  const text = lines.get(n);
  if (!text) throw new Error(`missing poem line ${n}`);
  const coverage = comments.filter(c => c.range[0] <= n && n <= c.range[1]);
  if (!coverage.length) throw new Error(`missing al-Wāfī commentary on ${n}`);
  const normalized = strip(text), prose = strip(coverage.map(c => c.full).join(" "));
  const tokens = normalized.split(/[^\p{Script=Arabic}]+/u).filter(Boolean);
  const named = /نافع|ورش|المدني/u.test(normalized + " " + prose);
  const groups = /(?:^|\s)(?:سما|حرمي|عم)(?:\s|$)/u.test(normalized) || /اهل سما|الحرميان|المدنيان/u.test(prose);
  const letter = tokens.some(t => /^(?:و|ف)?[ابج]/u.test(t));
  const complement = /الباقون|الباقين|غيرهم|سائر القراء|بقية القراء/u.test(prose);
  rows.push({ line: n, commentary: coverage.map(c => c.range.join("-")), named, groups, letter, complement });
}
if (rows.length !== 676 || lines.size !== 676) throw new Error("incomplete farsh index");
console.log(JSON.stringify(rows));
