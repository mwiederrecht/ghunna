import type { RiwayahCorpus } from "./kfgqpc-corpus.js";

/** Words that only one of the two transmitters of a reader writes, without
 * vowels: [sūrah, verse, word]. The number of verses tells the readers apart. */
type Mark = readonly [surah: number, ayah: number, word: string];
interface Edition { readonly name: string; readonly verses: number; readonly marks: readonly Mark[] }
const EDITIONS: Readonly<Record<string, Edition>> = {
  "warsh-azraq-shatibiyyah": { name: "Warsh", verses: 6214, marks: [[2, 3, "يومنون"], [2, 7, "بمومنين"], [2, 10, "الارض"]] },
  "qalun-abu-nashit-shatibiyyah": { name: "Qālūn", verses: 6214, marks: [[2, 3, "يؤمنون"], [2, 7, "بمؤمنين"], [2, 10, "الأرض"]] },
  "bazzi-shatibiyyah": { name: "al-Bazzī", verses: 6220, marks: [[4, 43, "أحد"], [10, 5, "ضيآء"], [10, 49, "أجلهم"]] },
  "qunbul-shatibiyyah": { name: "Qunbul", verses: 6220, marks: [[4, 43, "احد"], [10, 5, "ضئآء"], [10, 49, "اجلهم"]] },
  "duri-abu-amr-shatibiyyah": { name: "al-Dūrī from Abū ʿAmr", verses: 6217, marks: [[3, 166, "المؤمنين"], [4, 52, "يؤتون"], [7, 109, "تأمرون"]] },
  "susi-abu-amr-shatibiyyah": { name: "al-Sūsī", verses: 6217, marks: [[3, 166, "المومنين"], [4, 52, "يوتون"], [7, 109, "تامرون"]] },
  "shubah-shatibiyyah": { name: "Shuʿbah", verses: 6236, marks: [[2, 67, "هزؤا"], [2, 85, "يعملون"], [2, 140, "يقولون"]] },
  "hafs": { name: "Ḥafṣ", verses: 6236, marks: [[2, 67, "هزوا"], [2, 85, "تعملون"], [2, 140, "تقولون"]] },
};

const written = (text: string) => text.normalize("NFC").replace(/[^\u0621-\u063a\u0641-\u064a\u0671 ]/gu, "").split(" ");
/** Two of the three marks: one of them may be spelled otherwise in another
 * version of the same edition. */
const holds = (corpus: RiwayahCorpus, { marks }: Edition) =>
  marks.filter(([surah, ayah, word]) => written(corpus.get(surah, ayah) ?? "").includes(word)).length >= 2;

/** Verses that can be reached by counting from the first verse of each sūrah. */
function complete(corpus: RiwayahCorpus): number | undefined {
  let verses = 0;
  for (let surah = 1; surah <= 114; surah++) {
    if (corpus.get(surah, 1) === undefined) return undefined;
    for (let ayah = 1; corpus.get(surah, ayah) !== undefined; ayah++) verses++;
  }
  return verses;
}

const checked = new WeakMap<RiwayahCorpus, Set<string>>();
/** The rules read each word beside its neighbours and beside the words of the
 * whole Qurʾan. With part of a text, or the text of another recitation, the
 * answer would be empty or wrong, so both are refused. */
export function requireOwnText(corpus: RiwayahCorpus, id: string): void {
  const own = Object.hasOwn(EDITIONS, id) ? EDITIONS[id] : undefined;
  if (!own || checked.get(corpus)?.has(id)) return;
  const verses = complete(corpus);
  const other = Object.values(EDITIONS).find((edition) => edition !== own && edition.verses === verses && holds(corpus, edition));
  if (other) throw new TypeError(`This is the text of ${other.name}; ${own.name} needs the text of his own recitation`);
  if (verses !== own.verses || corpus.size !== own.verses)
    throw new TypeError(`${own.name} needs the complete text of his recitation, ${own.verses} verses in 114 sūrahs; this one has ${corpus.size}`);
  if (!holds(corpus, own)) throw new TypeError(`This is not a text of ${own.name} that ghunna knows`);
  const ids = checked.get(corpus) ?? new Set<string>();
  checked.set(corpus, ids.add(id));
}
