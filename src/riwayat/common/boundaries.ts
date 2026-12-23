import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";

/** Utterance boundaries for one concrete interpretation, never `both`. */
export interface Boundaries {
  readonly stops: ReadonlySet<number>;
  isStopAfter(word: number): boolean;
  isStartAt(word: number): boolean;
  crossesStop(firstWord: number, secondWord: number): boolean;
}

export function boundariesFor(
  verse: TokenizedVerse,
  opts: Pick<AnnotateOptions, "stopAt" | "startFresh">,
  mode: "continue" | "stop",
): Boundaries {
  const count = verse.words.length;
  if (opts.stopAt !== undefined && (!Number.isInteger(opts.stopAt) || opts.stopAt < 0 || opts.stopAt >= count)) {
    throw new RangeError("stopAt must identify a word in the verse");
  }
  const stops = new Set<number>();
  if (opts.stopAt !== undefined) stops.add(opts.stopAt);
  if (mode === "stop" && count) stops.add(count - 1);
  return {
    stops,
    isStopAfter: (word) => stops.has(word),
    isStartAt: (word) => word >= 0 && word < count &&
      (word === 0 ? opts.startFresh === true : stops.has(word - 1)),
    crossesStop: (first, second) => {
      for (let i = first; i < second; i++) if (stops.has(i)) return true;
      return false;
    },
  };
}
