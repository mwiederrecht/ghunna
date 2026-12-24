import type { ResidualReference } from "./reviewed-alignments.js";

type Ref = { readonly ayah: number; readonly word: number };
export interface SourceSpan {
  readonly surah: number;
  readonly target: readonly Ref[];
  readonly source: readonly Ref[];
  readonly entry: string;
  readonly lines: readonly number[];
  readonly note: string;
}

/** A span establishes which printed words correspond, not which printed
 * performance signs select a reading. References use each edition's count. */
export const COMMON_HAFS_SPANS: readonly SourceSpan[] = [
  { surah: 7, target: [{ ayah: 97, word: 0 }, { ayah: 97, word: 1 }], source: [{ ayah: 98, word: 0 }], entry: "aw-amina-ahlulqura", lines: [692], note: "The transmitted conjunction has sakin waw; Hafs has moving waw." },
  { surah: 36, target: [{ ayah: 21, word: 0 }, { ayah: 21, word: 1 }], source: [{ ayah: 22, word: 0 }], entry: "wa-ma liya la abudu", lines: [419], note: "The possessive ya is moving; the whitespace division differs." },
  { surah: 37, target: [{ ayah: 17, word: 0 }, { ayah: 17, word: 1 }], source: [{ ayah: 17, word: 0 }], entry: "zinati-kawakibi-yasmaun", lines: [995, 996], note: "The waw has fath in the cited reading." },
  { surah: 40, target: [{ ayah: 26, word: 12 }], source: [{ ayah: 26, word: 12 }, { ayah: 26, word: 13 }], entry: "wa-an-yazhar-ghafir", lines: [1010, 1011], note: "The source reading wa-an and Hafs aw an are differently segmented." },
];

export const BAZZI_HAFS_OATH_SPAN: SourceSpan = {
  surah: 75, target: [{ ayah: 1, word: 0 }], source: [{ ayah: 1, word: 0 }, { ayah: 1, word: 1 }],
  entry: "la-adraakum-and-la-uqsim", lines: [744],
  note: "Al-Bazzi has both sourced lengths. The Qunbul print's split alif remains an encoding question; this span does not resolve it.",
};

/** Consume precisely the cited spans from an already source-reviewed gap
 * ledger. Every cited reference must occur once, and no matched row may
 * include a word outside that span. Original row indices remain available. */
export function explainSpanRows(rows: readonly ResidualReference[], spans: readonly SourceSpan[]) {
  const used = new Set<number>();
  const explanations = spans.map(span => {
    const indices = new Set<number>();
    for (const side of ["target", "source"] as const) {
      for (const ref of span[side]) {
        const hits = rows.flatMap((row, i) => row.surah === span.surah && row[side]?.ayah === ref.ayah && row[side]?.word === ref.word ? [i] : []);
        if (hits.length !== 1 || used.has(hits[0]!)) throw new Error(`Missing or duplicate span ${side} ${span.surah}:${ref.ayah}:${ref.word}`);
        indices.add(hits[0]!);
      }
    }
    for (const i of indices) {
      const row = rows[i]!;
      for (const side of ["target", "source"] as const) {
        const ref = row[side];
        if (ref && !span[side].some(x => x.ayah === ref.ayah && x.word === ref.word)) throw new Error(`Span crosses an unrelated ${side} word`);
      }
      used.add(i);
    }
    return { span, rowIndices: [...indices].sort((a, b) => a - b) };
  });
  return { explanations, remaining: rows.filter((_, i) => !used.has(i)) };
}
