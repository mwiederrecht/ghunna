/** Compare independently classified carriers with printed zeros as external
 * evidence. A sign never supplies the classifier's decision. */
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { HAMZA_FAMILY } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { hafsSilentCarrier } from "../../src/riwayat/common/hafs-silence.js";
import type { ReadingPosition } from "../../src/riwayat/common/reading-input.js";

const groups = new Map<string, { count: number; examples: string[] }>();
let recognized = 0, unclassified = 0, disagreements = 0, predictedUnmarked = 0, markedHamzaSeats = 0;
const unmarkedExamples: string[] = [];
for (const line of CORPUS_LINES.split("\n")) {
  if (!line) continue;
  const a = line.indexOf("|"), b = line.indexOf("|", a + 1), ref = line.slice(0, b);
  const tokenWords = tokenize(line.slice(b + 1)).words;
  const sourceWords: ReadingPosition[][] = tokenWords.map((word) => word.letters.map((letter, index) => ({ word: word.index, letter: index,
      range: [letter.start, letter.end], base: letter.base, vowel: letter.vowel, tanwin: letter.tanwin,
      shadda: letter.shadda, sukun: letter.sukun, silent: null })));
  for (const word of tokenWords) {
    const positions = sourceWords[word.index]!;
    for (let index = 0; index < word.letters.length; index++) {
      const letter = word.letters[index]!, predicted = hafsSilentCarrier(positions, index, { words: sourceWords, wordIndex: word.index });
      if (!letter.silent) {
        if (predicted) { predictedUnmarked++; if (unmarkedExamples.length < 40) unmarkedExamples.push(`${ref}:${word.index}:${index}`); }
        continue;
      }
      if (HAMZA_FAMILY.has(letter.base)) markedHamzaSeats++;
      if (predicted === letter.silent) { recognized++; continue; }
      if (predicted) disagreements++; else unclassified++;
      const bases = word.letters.map((item) => String.fromCodePoint(item.base)).join("");
      const key = `${letter.silent}:${index}:${bases}`;
      const group = groups.get(key) ?? { count: 0, examples: [] };
      group.count++;
      if (group.examples.length < 2) group.examples.push(`${ref}:${word.index}`);
      groups.set(key, group);
    }
  }
}
console.log(JSON.stringify({ recognized, unclassified, disagreements, predictedUnmarked, unmarkedExamples, markedHamzaSeats,
  remaining: [...groups].sort((a, b) => b[1].count - a[1].count).slice(0, 20) }));
