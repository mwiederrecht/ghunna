import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { QALUN_BAQARAH_FARSH, qalunBaqarahFarsh } from "./baqarah-farsh.js";
import { QALUN_TAZAHARA, qalunTazahara } from "./tazahara.js";
import { QALUN_GHUFR, qalunGhufr } from "./ghufr.js";
import { QALUN_SABIIN, qalunSabiin } from "./sabiin.js";
import { QALUN_TRIPLE_HAMZA, qalunTripleHamza } from "./triple-hamza.js";
import { QALUN_SALASIL, qalunSalasil } from "./salasil.js";
import { QALUN_DIFAA } from "./difaa.js";
import { QALUN_CITED_FARSH } from "./cited-farsh.js";
import { QALUN_TAIR } from "./tair.js";
import { QALUN_VERB_FARSH } from "./verb-farsh.js";
import { QALUN_COVENANT_FARSH } from "./covenant-farsh.js";
import { QALUN_NISA_FARSH } from "./nisa-farsh.js";
import { QALUN_NISA_MAIDA_FARSH } from "./nisa-maida-farsh.js";
import { QALUN_MAIDA_ANAM_FARSH } from "./maida-anam-farsh.js";
import { QALUN_ANAM_FARSH } from "./anam-farsh.js";
import { QALUN_ARAF_FARSH } from "./araf-farsh.js";
import { QALUN_ANFAL_FARSH } from "./anfal-farsh.js";
import { QALUN_TAWBA_FARSH } from "./tawba-farsh.js";
import { QALUN_BUNAYYA_FARSH } from "./bunayya-farsh.js";
import { QALUN_THAMUD_FARSH } from "./thamud-farsh.js";
import { QALUN_YUSUF_FARSH } from "./yusuf-farsh.js";
import { QALUN_RAD_FARSH } from "./rad-farsh.js";
import { QALUN_IBRAHIM_FARSH } from "./ibrahim-farsh.js";
import { QALUN_IMRAN_FARSH } from "./imran-farsh.js";
import { QALUN_NAHL_FARSH } from "./nahl-farsh.js";
import { QALUN_ISRA_FARSH } from "./isra-farsh.js";
import { QALUN_SPECIAL_HA_FARSH } from "./special-ha-farsh.js";
import { QALUN_IMRAN_LATER_FARSH } from "./imran-later-farsh.js";
import { QALUN_KAHF_FARSH } from "./kahf-farsh.js";
import { QALUN_YAJUJ_FARSH } from "./yajuj-farsh.js";
import { QALUN_MARYAM_ANBIYA_FARSH } from "./maryam-anbiya-farsh.js";
import { QALUN_MUMINUN_FARSH } from "./muminun-farsh.js";
import { QALUN_SHUARA_FARSH } from "./shuara-farsh.js";
import { QALUN_NISA_MAIDA_MORE } from "./nisa-maida-more.js";
import { QALUN_INNA_FARSH } from "./inna-farsh.js";
import { QALUN_REPEATED_DECLARATIVES } from "./repeated-interrogatives.js";
import { QALUN_MAIDA_MESSAGES } from "./maida-messages.js";
import { QALUN_NISA_VOWELS_FARSH } from "./nisa-vowels-farsh.js";
import { QALUN_NISA_MORE_VOWELS } from "./nisa-more-vowels.js";
import { QALUN_NAML_RUM_FARSH } from "./naml-rum-farsh.js";
import { QALUN_LUQMAN_SABA_FARSH } from "./luqman-saba-farsh.js";
import { QALUN_SABA_SAFFAT_FARSH } from "./saba-saffat-farsh.js";
import { QALUN_NUZZILA_ANJAYTANA } from "./nuzzila-anjaytana.js";
import { QALUN_NUSHUR_FARSH } from "./nushur-farsh.js";
import { QALUN_SAD_SHURA_FARSH } from "./sad-shura-farsh.js";
import { QALUN_AW_AMINA } from "./aw-amina.js";
import { QALUN_NUR_GHADIBA } from "./nur-ghadiba.js";
import { QALUN_MAI_FARSH } from "./mai-ya.js";
import { QALUN_NOMINAL_FARSH } from "./nominal-farsh.js";
import { QALUN_ADDITIONAL_VERBS } from "./additional-verbs.js";
import { QALUN_JINN_INA } from "./jinn-ina.js";
import { WordTableIndex } from "./word-index.js";

type Site = Extract<FarshEntry, { readonly surah: number }> & {
  readonly yaIdafah?: { readonly letter: number; readonly nextBases: readonly number[]; readonly lines: readonly number[] };
};
export interface ResolvedFarshWord { readonly site: Site; readonly items: readonly ReadingItem[] }

const tables = new WordTableIndex<Site, ReadingPosition, ReadingItem[]>();
tables.add(QALUN_BAQARAH_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_TAZAHARA, qalunTazahara);
tables.add(QALUN_GHUFR, qalunGhufr);
tables.add(QALUN_SABIIN, qalunSabiin);
tables.add(QALUN_TRIPLE_HAMZA, qalunTripleHamza);
tables.add(QALUN_SALASIL, qalunSalasil);
tables.add(QALUN_DIFAA, qalunBaqarahFarsh);
tables.add(QALUN_CITED_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_TAIR, qalunBaqarahFarsh);
tables.add(QALUN_VERB_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_COVENANT_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_NISA_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_NISA_MAIDA_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_MAIDA_ANAM_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_ANAM_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_ARAF_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_ANFAL_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_TAWBA_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_BUNAYYA_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_THAMUD_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_YUSUF_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_RAD_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_IBRAHIM_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_IMRAN_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_NAHL_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_ISRA_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_SPECIAL_HA_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_IMRAN_LATER_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_KAHF_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_YAJUJ_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_MARYAM_ANBIYA_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_MUMINUN_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_SHUARA_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_NISA_MAIDA_MORE, qalunBaqarahFarsh);
tables.add(QALUN_INNA_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_REPEATED_DECLARATIVES, qalunBaqarahFarsh);
tables.add(QALUN_MAIDA_MESSAGES, qalunBaqarahFarsh);
tables.add(QALUN_NISA_VOWELS_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_NISA_MORE_VOWELS, qalunBaqarahFarsh);
tables.add(QALUN_NAML_RUM_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_LUQMAN_SABA_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_SABA_SAFFAT_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_NUZZILA_ANJAYTANA, qalunBaqarahFarsh);
tables.add(QALUN_NUSHUR_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_SAD_SHURA_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_AW_AMINA, qalunBaqarahFarsh);
tables.add(QALUN_NUR_GHADIBA, qalunBaqarahFarsh);
tables.add(QALUN_MAI_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_NOMINAL_FARSH, qalunBaqarahFarsh);
tables.add(QALUN_ADDITIONAL_VERBS, qalunBaqarahFarsh);
tables.add(QALUN_JINN_INA, qalunBaqarahFarsh);

/** Resolve every table entry for a verse, including multiple entries in the
 * same verse, using this recitation's own word indices. */
export function qalunFarshWords(ref: { readonly surah: number; readonly ayah: number } | undefined,
  words: ReadonlyMap<number, readonly ReadingPosition[]>, starts: ReadonlySet<number>, stops: ReadonlySet<number>): Map<number, ResolvedFarshWord> {
  const result = new Map<number, ResolvedFarshWord>();
  if (!ref) return result;
  for (const { site, resolve } of tables.get(ref.surah, ref.ayah)) {
    const sounds = resolve(words.get(site.word) ?? [], starts.has(site.word), stops.has(site.word));
    if (!sounds) continue;
    if (result.has(site.word)) throw new RangeError("Overlapping Qālūn farsh entries for one word");
    result.set(site.word, { site, items: sounds });
  }
  return result;
}
