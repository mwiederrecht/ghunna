/** Inspect printed zero signs as external evidence for future source-backed
 * lexical silence policies. This program does not supply reading decisions. */
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { tokenize } from "../../src/tokenizer.js";
import { ALEF, DAGGER_ALIF, HAMZA_FAMILY, LAM, TEH, WAW, YEH } from "../../src/chars.js";

const groups = new Map<string, { count: number; examples: string[] }>();
const classes = new Map<string, number>();
let markedHamzaSeats = 0;
for (const line of CORPUS_LINES.split("\n")) {
  if (!line) continue;
  const a = line.indexOf("|"), b = line.indexOf("|", a + 1), ref = line.slice(0, b);
  for (const word of tokenize(line.slice(b + 1)).words) for (let index = 0; index < word.letters.length; index++) {
    const letter = word.letters[index]!;
    if (!letter.silent) continue;
    if (HAMZA_FAMILY.has(letter.base)) markedHamzaSeats++;
    const prev = word.letters[index - 1], previous = word.letters[index - 2], after = word.letters[index + 1], after2 = word.letters[index + 2];
    const plural = letter.base === ALEF && index === word.letters.length - 1 && prev?.base === WAW && !prev.vowel && previous?.vowel === "damma";
    const ul = letter.base === WAW && !!prev && HAMZA_FAMILY.has(prev.base) && prev.vowel === "damma" && after?.base === LAM &&
      ((after.vowel === "damma" && after2?.base === WAW) || (after.vowel === "kasra" && after2?.base === YEH) ||
      (after.vowel === "fatha" && after2?.base === DAGGER_ALIF && (word.letters[index + 3]?.base === TEH || HAMZA_FAMILY.has(word.letters[index + 3]?.base ?? -1))));
    const ana = letter.silent === "wasl" && letter.base === ALEF && index === word.letters.length - 1 && prev?.base === 0x0646 && prev.vowel === "fatha" &&
      !!previous && HAMZA_FAMILY.has(previous.base) && previous.vowel === "fatha";
    const kind = plural ? "plural-separator" : ul ? "ula-carrier" : ana ? "ana" : "other";
    classes.set(kind, (classes.get(kind) ?? 0) + 1);
    if (kind !== "other") continue;
    const bases = word.letters.map((item) => String.fromCodePoint(item.base)).join("");
    const key = `${letter.silent}:${index}:${bases}`;
    const group = groups.get(key) ?? { count: 0, examples: [] };
    group.count++;
    if (group.examples.length < 2) group.examples.push(`${ref}:${word.index}`);
    groups.set(key, group);
  }
}
console.log(JSON.stringify({ classes: Object.fromEntries(classes), markedHamzaSeats, remaining: [...groups].sort((a, b) => b[1].count - a[1].count).slice(0, 15) }));
