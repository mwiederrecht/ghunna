import type { RiwayahCorpus } from "./kfgqpc-corpus.js";

/** A place where a digital edition contradicts the reading it prints. The
 * verse API shows and annotates the mended word; `source` says why. */
export interface TextSlip {
  readonly surah: number;
  readonly ayah: number;
  readonly printed: string;
  readonly mended: string;
  readonly source: string;
}

const cache = new WeakMap<RiwayahCorpus, Map<readonly TextSlip[], RiwayahCorpus>>();
/** The caller's corpus with these words mended. A verse that does not hold
 * the slip, as in a later version of the edition, stays as it is. */
export function mendedCorpus(corpus: RiwayahCorpus, slips: readonly TextSlip[] | undefined): RiwayahCorpus {
  if (!slips?.length) return corpus;
  let known = cache.get(corpus);
  if (!known) cache.set(corpus, known = new Map());
  let mended = known.get(slips);
  if (!mended) {
    mended = { size: corpus.size, get: (surah, ayah) => {
      const text = corpus.get(surah, ayah);
      return text && slips.reduce((verse, slip) => slip.surah === surah && slip.ayah === ayah ? verse.split(" ").map((word) => word === slip.printed ? slip.mended : word).join(" ") : verse, text);
    } };
    known.set(slips, mended);
  }
  return mended;
}
