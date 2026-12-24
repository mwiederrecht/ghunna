import { existsSync, readFileSync } from "node:fs";
import { alignSurah, type Column, type Location } from "../src/riwayat/ibn-kathir/alignment.js";
import { doubledTa } from "../src/riwayat/ibn-kathir/doubled-ta.js";
import { farshReading, type FarshRuling } from "../src/riwayat/ibn-kathir/farsh.js";
import { consonants, lexicalForm, TRANSMITTERS, type Transmitter } from "../src/riwayat/ibn-kathir/lexical.js";
import { possessiveYa } from "../src/riwayat/ibn-kathir/ya-idafa.js";
import { AGREED_YA, KAHF_WRITTEN_YA, YA_ZAWAID } from "../src/riwayat/ibn-kathir/ya-zawaid.js";

/** The two Meccan prints of the KFGQPC series beside its Ḥafṣ print. The
 * files are fetched for local tests and never committed. */
const FILES = {
  hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json",
  bazzi: "vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json",
  qunbul: "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json",
} as const;
export const hasPrints = Object.values(FILES).every(existsSync);

export interface Word extends Location { readonly raw: string }
function load(file: string): Map<number, Word[]> {
  const surahs = new Map<number, Word[]>();
  for (const verse of JSON.parse(readFileSync(file, "utf8"))) {
    const surah: number = verse.sura_no ?? verse.sora;
    const words = surahs.get(surah) ?? [];
    const fields: string[] = verse.aya_text.trim().split(/\s+/u);
    if (!/^[٠-٩]+$/u.test(fields.pop()!)) throw new Error("A verse without its number");
    let word = 0;
    for (const raw of fields) {
      if (/^[\u06d6-\u06ed]+$/u.test(raw)) continue;
      if (!/[\u0621-\u064a\u0671\u066e]/u.test(raw)) throw new Error(`No letters in ${raw}`);
      words.push({ ayah: verse.aya_no, word: word++, raw });
    }
    surahs.set(surah, words);
  }
  return surahs;
}

export interface Reading {
  readonly site: string;
  readonly surah: number;
  /** Lexical Ḥafṣ form, the printed form, and the raw text of both. */
  readonly hafs: string;
  readonly printed: string;
  readonly rawHafs: string;
  readonly raw: string;
  /** The words of the print that make up this column. */
  readonly words: readonly Word[];
  readonly ruling?: FarshRuling;
  /** Farsh reading, then with the possessive and added yāʾ in connection. */
  readonly forms: readonly string[];
  readonly idafa?: ReturnType<typeof possessiveYa>;
  readonly zaida?: (typeof YA_ZAWAID)[number];
}

const FATHA = "\u064e";
export function readings(): Record<Transmitter, Reading[]> {
  const prints = { hafs: load(FILES.hafs), bazzi: load(FILES.bazzi), qunbul: load(FILES.qunbul) };
  const result: Record<Transmitter, Reading[]> = { bazzi: [], qunbul: [] };
  const added = new Map([...YA_ZAWAID, KAHF_WRITTEN_YA, AGREED_YA].map(entry => [[entry.surah, entry.kufanVerse, entry.stem].join(":"), entry]));
  for (let surah = 1; surah <= 114; surah++) {
    const streams = { hafs: prints.hafs.get(surah)!, bazzi: prints.bazzi.get(surah)!, qunbul: prints.qunbul.get(surah)! };
    const columns: Column<Word>[] = alignSurah(surah, streams);
    for (const key of ["hafs", ...TRANSMITTERS] as const) {
      const used = columns.flatMap(column => column[key]);
      if (used.length !== streams[key].length || used.some((word, i) => word !== streams[key][i])) throw new Error(`Surah ${surah}: ${key} words lost`);
    }
    for (const reader of TRANSMITTERS) {
      const seen = new Map<string, number>();
      for (const [i, column] of columns.entries()) {
        const start = column.hafs[0]!, site = [surah, start.ayah, start.word].join(":");
        const hafs = column.hafs.map(word => lexicalForm(word.raw)).join(" ");
        const { forms, ruling } = farshReading(reader, site, hafs);
        const stem = consonants(hafs), verseStem = [surah, start.ayah, stem].join(":");
        const occurrence = seen.get(verseStem) ?? 0;
        seen.set(verseStem, occurrence + 1);
        const next = columns[i + 1];
        const idafa = possessiveYa(surah, start.ayah, stem, next ? lexicalForm(next.hafs[0]!.raw) : "", occurrence);
        const zaida = added.get(verseStem);
        const withYa = idafa ? forms.flatMap(form => idafa[reader].map(way => form.replace(/\u064e$/u, "") + (way === "fath" ? FATHA : "")))
          : zaida && stem === "ءاتىن" ? forms.map(form => form.replace(/\u0650?\u064e?\u0650?$/u, "\u0650")) : forms;
        result[reader].push({
          site, surah, hafs, forms: withYa, words: column[reader],
          printed: column[reader].map(word => lexicalForm(word.raw)).join(""),
          rawHafs: column.hafs.map(word => word.raw).join(""), raw: column[reader].map(word => word.raw).join(""),
          ...(ruling && { ruling }), ...(idafa && { idafa }), ...(zaida && { zaida }),
        });
      }
    }
  }
  return result;
}

/** How the prints write a hamzah that is softened or replaced: its bare seat.
 * The ways of performing it cannot be told apart in the text. */
export function printedSecondInWord(form: string): string {
  const [, start, seat, rest] = /^(.\u064e)([\u0621\u0623\u0624\u0626])[\u064e-\u0650](.*)$/u.exec(form)!;
  const bare = { "\u0621": "", "\u0623": "\u0627", "\u0624": "\u0648", "\u0626": "(?:\u0649|\u064a)" }[seat!]!;
  return start + bare + rest!.replace(/^\u0627/u, "\u0670");
}

/** Signs that remain beyond the lexical form: sukūn, madd, assimilation and
 * the small letters. Remove what the rules of the junction change and return
 * both texts for comparison. Only for words whose lexical forms agree. */
export function remainingSigns(reader: Transmitter, all: readonly Reading[], i: number): [string, string] {
  const here = all[i]!, before = all[i - 1]?.surah === here.surah ? all[i - 1] : undefined, after = all[i + 1]?.surah === here.surah ? all[i + 1] : undefined;
  const clean = (raw: string) => raw.replace(/[\u0640\u06d6-\u06db\u06de\u06e9]/gu, "");
  let left = clean(here.rawHafs), right = clean(here.raw);
  const both = (change: (raw: string) => string) => { left = change(left); right = change(right); };
  // The links have their own test.
  if (/[\u0643\u062a\u0647][\u064f\u0650\u0651]+\u0645[\u06e1\u064f]?\u06e5?$/u.test(right)) both(raw => raw.replace(/\u0645[\u06e1\u064f]?\u06e5?$/u, "\u0645"));
  else both(raw => raw.replace(/(\u0647[\u064f\u0650\u0651]+)[\u06e5\u06e6]?[\u0653\u06e4]?$/u, "$1"));
  if (here.zaida) both(raw => raw.replace(/\u06e6$/u, ""));
  both(raw => raw.replace("\u06e7", "\u064a").replace("\u0635\u06dc", "\u0635").replace("\u0621\u06e1", "\u0654"));
  // 526–535: the doubled tāʾ and the six counts before it.
  if (doubledTa(reader, here.site, false)) right = right.replace(/^\u062a(\u064e?)\u0651/u, "\u062a$1");
  if (after && doubledTa(reader, after.site, false)?.precedingCounts) right = right.replace(/\u0653$/u, "");
  // 168: no added length before a hamzah beginning the next word, including
  // the attached yā and hā.
  const attached = /^((?:[\u0623\u0648\u0641]\u064e)?[\u064a\u0647]\u064e\u0670)\u0653(?=[\u0621-\u0626\u0654])/u;
  if (after && /^[\u0621-\u0626]/u.test(after.hafs) && !/\u0653$/u.test(right)) left = left.replace(/\u0653(?=(?:\u0627\u0652?)?$)/u, "");
  if (attached.test(left) && !attached.test(right)) left = left.replace(attached, "$1");
  // 111: the linked mīm no longer merges into a following mīm.
  if (before && /[\u0643\u062a\u0647][\u064f\u0650]\u0651?\u0645$/u.test(before.hafs)) left = left.replace(/^(\u0645[\u064e-\u0650]?)\u0651/u, "$1");
  // A final sākin gained or lost by a word reading (651, 816, 887, 920), and
  // the tanwīn of 794 as the Qunbul print writes it.
  const sakin = (form: string) => !/[\u064e-\u0650\u0627\u0649\u064a]\u0651?$/u.test(form);
  if (before && sakin(before.hafs) !== sakin(before.printed)) both(raw => raw.replace(/^(.[\u064e-\u0650]?)\u0651/u, "$1"));
  // 281–285: yalhath and al-Bazzī's irkab are clear.
  const clear = (reading: Reading | undefined) => reading && (reading.site === "7:176:19" || reader === "bazzi" && reading.site === "11:42:13");
  if (clear(here)) right = right.replace(/\u06e1$/u, "");
  if (clear(before)) left = left.replace(/^(.[\u064e-\u0650]?)\u0651/u, "$1");
  // 830–831: no sakt.
  left = left.replace(/\u06e1?\u06dc/u, "");
  if (before && /^(?:75:27:1|83:14:1)$/u.test(before.site)) right = right.replace(/^(.[\u064e-\u0650]?)\u0651/u, "$1");
  return [left, right];
}
