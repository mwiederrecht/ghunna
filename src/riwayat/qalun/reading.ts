import { QALUN } from "../../riwayah.js";
import { farshTable } from "../common/farsh-table.js";
import { wordReader, type ReaderTables, type WordContext, type WordFamily, type WordRule } from "../common/word-reader.js";
import { qalunAhaba, QALUN_AHABA } from "./ahaba.js";
import { qalunAimmahHamzah } from "./aimmah.js";
import { qalunAlan, QALUN_ALAN } from "./alan.js";
import { qalunAllai } from "./allai.js";
import { qalunAraayta } from "./araayta.js";
import { qalunAshhadu, QALUN_ASHHADU } from "./ashhadu.js";
import { qalunAtani, QALUN_ATANI } from "./atani.js";
import { QALUN_FARSH } from "./farsh-readings.js";
import { qalunHaAntum } from "./ha-antum.js";
import { qalunHaPolicy, qalunHaWord, QALUN_HA_WORDS, QALUN_YARAHU, qalunYarahuWord } from "./ha-kinayah.js";
import { QALUN_HUWA_HIYA } from "./huwa-hiya.js";
import { QALUN_HUZN, qalunHuzn } from "./huzn-farsh.js";
import { QALUN_HUZUWAN_FAMILIES } from "./huzuwan.js";
import { QALUN_NABI, QALUN_NABI_JUNCTIONS, qalunNabi, qalunNabiJunction } from "./nabi.js";
import { qalunOpening } from "./opening.js";
import { qalunPlainAlan } from "./plain-alan.js";
import { qalunOpenYa } from "./possessive-ya.js";
import { QALUN_READING_EXCEPTIONS } from "./reading-exceptions.js";
import { QALUN_REDUCED_VOWELS, qalunReducedVowel } from "./reduced-vowels.js";
import { qalunRiyan } from "./riyan.js";
import { qalunSuiReading } from "./sui.js";
import { QALUN_TADHAKKAR, qalunTadhakkar } from "./tadhakkar.js";
import { QALUN_TRIPLE_HAMZA, qalunTripleHamza } from "./triple-hamza.js";
import { qalunUlaReading } from "./ula.js";
import { QALUN_VOWEL_FAMILIES } from "./vowel-farsh.js";
import { qalunMahyaya } from "./yaat.js";
import { QALUN_ZAKARIYYA, qalunZakariyya } from "./zakariyya.js";
import { QALUN_ZIYADA, qalunZiyada } from "./ziyada.js";

type Place = { readonly surah?: number; readonly ayah?: number; readonly word?: number };
const isAt = ({ ref, index }: WordContext, place: Place) => ref?.surah === place.surah && ref?.ayah === place.ayah && index === place.word;
/** One choice of a rule, in the form every word rule returns. */
const withChoice = <C, M>(result: { items: NonNullable<ReturnType<WordRule>>["items"]; choice?: C; madd?: M } | undefined) =>
  result && { ...(result.items ? { items: result.items } : {}), ...(result.choice ? { choices: [result.choice] } : {}), ...(result.madd ? { maddOverrides: [result.madd] } : {}) };

/** Words whose sounds need a hamzah treatment, an option or a junction of
 * their own. Each rule recognizes its word and its source is cited there. */
const WORDS: readonly WordRule[] = [
  farshTable(QALUN_FARSH),
  (w) => {
    const items = isAt(w, QALUN_ASHHADU) && qalunAshhadu(w.positions, w.start, w.stop, w.params.ashhaduFasl ?? "fasl");
    return items ? { items, farsh: { entry: QALUN_ASHHADU, option: w.params.ashhaduFasl ?? "fasl" } } : undefined;
  },
  (w) => {
    const items = isAt(w, QALUN_AHABA) && qalunAhaba(w.positions, w.start, w.stop, w.params.liAhaba ?? "ya");
    return items ? { items, farsh: { entry: QALUN_AHABA, option: w.params.liAhaba ?? "ya" } } : undefined;
  },
  (w) => {
    const result = isAt(w, QALUN_ATANI) ? qalunAtani(w.positions, w.start, w.stop, w.params.ataniStop ?? "ithbat") : undefined;
    return result && { ...withChoice(result), farsh: { entry: QALUN_ATANI, option: w.params.ataniStop ?? "ithbat" } };
  },
  qalunUlaReading,
  qalunSuiReading,
  (w) => isAt(w, { surah: 6, ayah: 164, word: 4 }) ? withChoice(qalunMahyaya(w.positions, w.start, w.stop, w.params)) : undefined,
  (w) => {
    const site = QALUN_REDUCED_VOWELS.find((place) => isAt(w, place));
    const result = site && qalunReducedVowel(site, w.positions, w.start, w.stop, w.params);
    return result && { items: result.items, vowelChoices: [result.choice] };
  },
  ({ positions, start, stop }) => {
    const items = qalunTadhakkar(positions, start, stop);
    return items && { items, farsh: { entry: QALUN_TADHAKKAR } };
  },
  ({ positions, start, stop }) => {
    const items = qalunZakariyya(positions, start, stop);
    return items && { items, farsh: { entry: QALUN_ZAKARIYYA } };
  },
  (w) => {
    const site = QALUN_ZIYADA.find((place) => isAt(w, place));
    return site && withChoice(qalunZiyada(site, w.positions, w.start, w.stop, w.params.daaiDaani));
  },
  ({ positions, source, start, stop }) => {
    const items = qalunPlainAlan(positions, source, start, stop);
    return items && { items };
  },
  (w) => {
    const site = QALUN_TRIPLE_HAMZA.find((place) => isAt(w, place)), result = site && qalunTripleHamza(site, w.positions, w.start, w.stop);
    return result && { ...withChoice(result), farsh: { entry: site } };
  },
  (w) => QALUN_NABI_JUNCTIONS.some((place) => isAt(w, place)) ? withChoice(qalunNabiJunction(w.positions, w.start, w.stop)) : undefined,
  ({ positions, start, stop }) => {
    const items = qalunNabi(positions, start, stop);
    return items && { items, farsh: { entry: QALUN_NABI } };
  },
  (w) => QALUN_ALAN.some((place) => isAt(w, place)) ? qalunAlan(w.positions, w.start, w.stop, w.params) : undefined,
  (w) => isAt(w, { surah: 19, ayah: 74, word: 8 }) ? withChoice(qalunRiyan(w.positions, w.start, w.stop)) : undefined,
  ({ positions, start, stop }) => withChoice(qalunAraayta(positions, start, stop)),
  ({ positions, start, stop, params, next }) => withChoice(qalunHaAntum(positions, start, stop, params, next)),
  ({ positions, start, stop }) => withChoice(qalunAllai(positions, start, stop)),
  (w) => {
    const site = QALUN_HA_WORDS.find((place) => isAt(w, place));
    const items = site ? qalunHaWord(site, w.positions, w.start, w.stop) :
      QALUN_YARAHU.some((place) => isAt(w, place)) ? qalunYarahuWord(w.positions, w.start, w.stop) : undefined;
    return items && { items };
  },
  ({ ref, index, positions }) => {
    const items = ref?.ayah === 1 ? qalunOpening(ref.surah, index, positions) : undefined;
    return items && { items };
  },
];

const FAMILIES: readonly WordFamily[] = [
  QALUN_HUWA_HIYA, ...QALUN_VOWEL_FAMILIES, ...QALUN_HUZUWAN_FAMILIES, { entry: QALUN_HUZN, edits: qalunHuzn }, { edits: qalunAimmahHamzah },
];

export const QALUN_READER: ReaderTables = {
  params: QALUN, words: WORDS, families: FAMILIES, openYa: qalunOpenYa, exceptions: QALUN_READING_EXCEPTIONS, haPolicy: qalunHaPolicy,
};

export const qalunReading = wordReader(QALUN_READER);
