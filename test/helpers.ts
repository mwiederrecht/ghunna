import { annotateVerse, getVerseText } from "../src/verse.js";

/** Word `n` (0-based) of a verse, and the labels that begin on it. */
export function onWord(surah: number, ayah: number, n: number, options: object = {}) {
  const words = getVerseText(surah, ayah).split(" ");
  const from = words.slice(0, n).join(" ").length + (n ? 1 : 0), to = from + words[n]!.length;
  const labels = annotateVerse(surah, ayah, options).annotations.filter((a) => a.range[0] >= from && a.range[0] < to);
  return { word: words[n]!, labels, rules: labels.map((a) => a.rule) };
}
/** Every word of the whole text that `test` accepts, as [surah, ayah, word number]. */
export function wordsWhere(lines: readonly string[], test: (word: string, next: string | undefined, before: string | undefined) => boolean): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (const line of lines) {
    const [s, a, text] = line.trim().split("|");
    if (text === undefined) continue;
    const words = text.split(" ");
    words.forEach((w, i) => { if (test(w, words[i + 1], words[i - 1])) out.push([Number(s), Number(a), i]); });
  }
  return out;
}
