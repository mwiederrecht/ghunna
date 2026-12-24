import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REVIEWED_BAZZI_QUNBUL, REVIEWED_SAME_FATH_FIRST_WORDS, REVIEWED_SAME_VOWEL_OTHER_FIRST_WORDS, REVIEWED_JAA_ALA_SECOND_WORDS, REVIEWED_BAZZI_QUNBUL_WEAK, REVIEWED_SAME_VOWEL_WEAK, remainingBazziQunbul, type ResidualReference, type GapReference } from "../src/riwayat/ibn-kathir/reviewed-alignments.js";
import { REVIEWED_QUNBUL_HAFS, REVIEWED_QUNBUL_HAFS_AL_IMRAN, REVIEWED_QUNBUL_HAFS_NISA, REVIEWED_QUNBUL_HAFS_NISA_WEAK, REVIEWED_QUNBUL_HAFS_MAIDA_WEAK, REVIEWED_QUNBUL_HAFS_ANAM, REVIEWED_QUNBUL_HAFS_ANAM_WEAK, REVIEWED_QUNBUL_HAFS_ARAF, REVIEWED_QUNBUL_HAFS_ARAF_WEAK, REVIEWED_QUNBUL_HAFS_ARAF_HAMZA, REVIEWED_QUNBUL_HAFS_ANFAL, REVIEWED_QUNBUL_HAFS_TAWBA, REVIEWED_QUNBUL_HAFS_TAWBA_WEAK, REVIEWED_QUNBUL_HAFS_TAWBA_MIN, REVIEWED_QUNBUL_HAFS_YUNUS_HUD, REVIEWED_QUNBUL_HAFS_YUNUS_WEAK, REVIEWED_QUNBUL_HAFS_YUSUF, REVIEWED_QUNBUL_HAFS_YUSUF_WEAK, REVIEWED_BAZZI_HAFS_BISUI_ILLA, REVIEWED_QUNBUL_HAFS_RAD, REVIEWED_QUNBUL_HAFS_RAD_HAMZAS, REVIEWED_QUNBUL_HAFS_RAD_WEAK, REVIEWED_QUNBUL_HAFS_HIJR_NAHL, REVIEWED_QUNBUL_HAFS_HIJR_NAHL_WEAK, REVIEWED_QUNBUL_HAFS_JAA_ALA, REVIEWED_QUNBUL_HAFS_ISRA, REVIEWED_QUNBUL_HAFS_ISRA_HAMZAS, REVIEWED_QUNBUL_HAFS_ISRA_WEAK, REVIEWED_QUNBUL_HAFS_KAHF_TAHA, REVIEWED_QUNBUL_HAFS_MARYAM_HAMZA, REVIEWED_QUNBUL_HAFS_KAHF_TAHA_WEAK, REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA, REVIEWED_QUNBUL_HAFS_MUMINUN_HAMZAS, REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA_JOIN, REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA_WEAK, REVIEWED_QUNBUL_HAFS_ANBIYA_JOIN_WEAK, REVIEWED_QUNBUL_HAFS_NAML_RUM, REVIEWED_QUNBUL_HAFS_NAML_HAMZA, REVIEWED_QUNBUL_HAFS_NAML_RUM_WEAK, REVIEWED_QUNBUL_HAFS_NAML_ILAH, REVIEWED_QUNBUL_HAFS_RUM_NUDHIQ, REVIEWED_QUNBUL_HAFS_LUQMAN_SABA, REVIEWED_QUNBUL_HAFS_SAJDA_HAMZAS, REVIEWED_QUNBUL_HAFS_SABA_YASIN_WEAK, YASIN_SPLIT_QUESTION, REVIEWED_QUNBUL_HAFS_SAFFAT_ZUKHRUF, REVIEWED_QUNBUL_HAFS_SAFFAT_HAMZAS, REVIEWED_QUNBUL_HAFS_SAFFAT_ZUKHRUF_WEAK, REVIEWED_QUNBUL_HAFS_SAFFAT_SAD_HAMZA_WEAK, SAFFAT_SPLIT_QUESTION, GHAFIR_SPLIT_QUESTION, REVIEWED_QUNBUL_HAFS_AHQAF_QAF, REVIEWED_QUNBUL_HAFS_QAF_WAQIA_HAMZAS, REVIEWED_QUNBUL_HAFS_AHQAF_HASHR_WEAK, REVIEWED_QUNBUL_HAFS_QAMAR_HAMZA_WEAK, REVIEWED_QUNBUL_HAFS_QAMAR_JAA_ALA, REVIEWED_BAZZI_HAFS_TUNDHIRA, REVIEWED_QUNBUL_HAFS_SAFF_ALAQ, REVIEWED_QUNBUL_HAFS_NAZIAT_HAMZAS, REVIEWED_QUNBUL_HAFS_SAFF_ALAQ_WEAK, REVIEWED_QUNBUL_HAFS_MULK_ALAQ_WEAK, ARAF_SPLIT_QUESTION, REVIEWED_QUNBUL_HAFS_ZAKARIYYA, REVIEWED_QUNBUL_HAFS_IBRAHIM, REVIEWED_QUNBUL_HAFS_BAQARA_WEAK, REVIEWED_BAZZI_HAFS_HAULAI, REVIEWED_BAZZI_HAFS_HAMZAS, remainingQunbulHafs, remainingBazziHafs } from "../src/riwayat/ibn-kathir/reviewed-hafs-alignments.js";
import { CROSS_HAMZAS, CROSS_HAMZA_SPECIALS } from "../src/riwayat/ibn-kathir/cross-hamzas.js";
import { REVIEWED_ZAIDA_PRINT_SITES } from "../src/riwayat/ibn-kathir/ya-zawaid-sites.js";
import { ALLAI } from "../src/riwayat/ibn-kathir/allai.js";
import { YA_ZAWAID } from "../src/riwayat/ibn-kathir/ya-zawaid.js";
import { REVIEWED_IDAFA_PRINT_SITES } from "../src/riwayat/ibn-kathir/ya-idafa-sites.js";
import { IDAFA_SITES } from "../src/riwayat/ibn-kathir/ya-idafa.js";
import { REVIEWED_PRINT_SITES, STRUCTURAL_PRINT_DIFFERENCES } from "../src/riwayat/ibn-kathir/reviewed-print-sites.js";
import { BAZZI_TA_SITES } from "../src/riwayat/ibn-kathir/bazzi-ta-sites.js";
import { BAZZI_DOUBLED_TA } from "../src/riwayat/ibn-kathir/bazzi-doubled-ta.js";
import { PRINT_SLIPS, PRINT_ENCODING_QUESTIONS, QUNBUL_STOP_YA_PRINT_QUESTIONS } from "../src/riwayat/ibn-kathir/print-slips.js";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";
import { REPEATED_INTERROGATIONS } from "../src/riwayat/ibn-kathir/repeated-interrogation.js";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";

interface Row { sura_no?: number; sora?: number; aya_no: number; aya_text: string }
const cache = new Map<string, Row[]>();
function rawWord(path: string, surah: number, ayah: number, index: number): string {
  let rows = cache.get(path);
  if (!rows) { rows = JSON.parse(readFileSync(path, "utf8")) as Row[]; cache.set(path, rows); }
  const verse = rows.find(x => (x.sura_no ?? x.sora) === surah && x.aya_no === ayah);
  if (!verse) throw new Error(`missing verse ${surah}:${ayah}`);
  const words = verse.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(w => /\p{L}/u.test(w.normalize("NFKD")));
  return words[index]!;
}
function word(path: string, surah: number, ayah: number, index: number): string {
  return [...rawWord(path, surah, ayah, index).normalize("NFKD")].filter(ch => /\p{L}/u.test(ch) && !/[\u06e5-\u06e8]/u.test(ch)).join("");
}

describe("source-identified Qunbul–Hafs al-Baqara gaps", () => {
  it("checks the same source pairs and the additional haulai junction for Bazzi–Hafs", () => {
    const ledger = JSON.parse(readFileSync("src/riwayat/ibn-kathir/alignment-residuals.json", "utf8")) as { "bazzi-hafs": ResidualReference[] };
    const remaining = remainingBazziHafs(ledger["bazzi-hafs"]);
    expect(remaining.filter(x => x.strength === "target-only")).toHaveLength(6);
    expect(remaining.filter(x => x.strength === "source-only")).toHaveLength(5);
    expect(remaining.filter(x => x.strength === "weak-skeleton")).toHaveLength(2);
    expect(remaining.filter(x => x.surah >= 2 && x.surah <= 6)).toHaveLength(0);
    expect(remaining.filter(x => x.surah === 7)).toHaveLength(2);
    expect(remaining.filter(x => x.surah === 8)).toHaveLength(0);
    expect(remaining.filter(x => x.surah === 9)).toHaveLength(0);
    expect(remaining.filter(x => x.surah === 10 || x.surah === 11 || x.surah === 12 || x.surah === 13 || x.surah === 15 || x.surah === 16 || x.surah === 17 || x.surah === 18 || x.surah === 19 || x.surah === 20 || (x.surah >= 21 && x.surah <= 35))).toHaveLength(0);
    expect(() => remainingBazziHafs(ledger["bazzi-hafs"].slice(1, 10))).toThrow();
    for (const site of [...REVIEWED_QUNBUL_HAFS, ...REVIEWED_QUNBUL_HAFS_AL_IMRAN, ...REVIEWED_QUNBUL_HAFS_NISA, ...REVIEWED_QUNBUL_HAFS_ANAM, ...REVIEWED_QUNBUL_HAFS_ARAF, ...REVIEWED_QUNBUL_HAFS_ANFAL, ...REVIEWED_QUNBUL_HAFS_TAWBA, ...REVIEWED_QUNBUL_HAFS_TAWBA_WEAK, ...REVIEWED_QUNBUL_HAFS_YUNUS_HUD, ...REVIEWED_QUNBUL_HAFS_YUNUS_WEAK, ...REVIEWED_QUNBUL_HAFS_YUSUF, ...REVIEWED_QUNBUL_HAFS_YUSUF_WEAK, ...REVIEWED_QUNBUL_HAFS_RAD, ...REVIEWED_QUNBUL_HAFS_RAD_HAMZAS, ...REVIEWED_QUNBUL_HAFS_RAD_WEAK, ...REVIEWED_QUNBUL_HAFS_HIJR_NAHL, ...REVIEWED_QUNBUL_HAFS_HIJR_NAHL_WEAK, ...REVIEWED_QUNBUL_HAFS_ISRA, ...REVIEWED_QUNBUL_HAFS_ISRA_HAMZAS, ...REVIEWED_QUNBUL_HAFS_ISRA_WEAK, ...REVIEWED_QUNBUL_HAFS_KAHF_TAHA, ...REVIEWED_QUNBUL_HAFS_MARYAM_HAMZA, ...REVIEWED_QUNBUL_HAFS_KAHF_TAHA_WEAK, ...REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA, ...REVIEWED_QUNBUL_HAFS_MUMINUN_HAMZAS, ...REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA_JOIN, ...REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA_WEAK, ...REVIEWED_QUNBUL_HAFS_ANBIYA_JOIN_WEAK, ...REVIEWED_QUNBUL_HAFS_NAML_RUM, ...REVIEWED_QUNBUL_HAFS_NAML_HAMZA, ...REVIEWED_QUNBUL_HAFS_NAML_RUM_WEAK, ...REVIEWED_QUNBUL_HAFS_NAML_ILAH, ...REVIEWED_QUNBUL_HAFS_LUQMAN_SABA, ...REVIEWED_QUNBUL_HAFS_SAJDA_HAMZAS, ...REVIEWED_QUNBUL_HAFS_SABA_YASIN_WEAK, ...REVIEWED_QUNBUL_HAFS_SAFFAT_ZUKHRUF, ...REVIEWED_QUNBUL_HAFS_SAFFAT_HAMZAS, ...REVIEWED_QUNBUL_HAFS_SAFFAT_ZUKHRUF_WEAK, ...REVIEWED_QUNBUL_HAFS_SAFFAT_SAD_HAMZA_WEAK, ...REVIEWED_QUNBUL_HAFS_AHQAF_QAF, ...REVIEWED_QUNBUL_HAFS_QAF_WAQIA_HAMZAS, ...REVIEWED_QUNBUL_HAFS_AHQAF_HASHR_WEAK, ...REVIEWED_QUNBUL_HAFS_QAMAR_HAMZA_WEAK, ...REVIEWED_QUNBUL_HAFS_SAFF_ALAQ, ...REVIEWED_QUNBUL_HAFS_NAZIAT_HAMZAS, ...REVIEWED_QUNBUL_HAFS_SAFF_ALAQ_WEAK, ...REVIEWED_QUNBUL_HAFS_IBRAHIM, ...REVIEWED_QUNBUL_HAFS_BAQARA_WEAK, ...REVIEWED_QUNBUL_HAFS_ZAKARIYYA, ...REVIEWED_QUNBUL_HAFS_NISA_WEAK, ...REVIEWED_QUNBUL_HAFS_MAIDA_WEAK, ...REVIEWED_QUNBUL_HAFS_ANAM_WEAK, ...REVIEWED_QUNBUL_HAFS_ARAF_WEAK]) {
      expect(word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(
        word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word));
    }
    const site = REVIEWED_BAZZI_HAFS_HAULAI;
    expect(rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", site.surah, site.bazzi.ayah, site.bazzi.word)).toBe("هَٰؤُلَآ۟");
    expect(rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", site.surah, site.bazzi.ayah, site.bazzi.word + 1)).toBe("إِن");
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe("هَٰٓؤُلَآءِ");
    const bazziFirst = ["ٱلسُّفَهَا", "ٱلنِّسَآ۟", "ٱلنِّسَآ۟", "جَا", "جَا", "جَا", "جَا", "تِلۡقَا", "جَا", "جَا", "جَا", "جَا", "وَرَآ۟", "جَا", "جَا", "جَا", "جَا", "جَا", "وَجَا", "جَا", "هَٰؤُلَآ۟", "ٱلسَّمَا", "جَا", "جَا", "ٱلۡبِغَآ۟", "شَا", "ٱلسَّمَآ۟", "ٱلسَّمَآ۟", "شَا", "ٱلنِّسَآ۟", "أَبۡنَآ۟", "ٱلسَّمَآ۟ۚ", "أَهَٰؤُلَآ۟", "جَا", "هَٰؤُلَآ۟", "جَا", "ٱلسَّمَآ۟", "أَوۡلِيَآ۟ۚ", "جَا", "جَا", "جَا", "جَا", "شَا"];
    const bazziNext = ["أَمۡوَٰلَكُمُ", "إِلَّا", "إِلَّا", "أَحَدٞ", "أَحَدٞ", "أَحَدَكُمُ", "أَجَلُهُمُۥ", "أَصۡحَٰبِ", "أَجَلُهُمُۥ", "أَمۡرُنَا", "أَمۡرُنَا", "أَمۡرُنَا", "إِسۡحَٰقَ", "أَمۡرُ", "أَمۡرُنَا", "أَمۡرُنَا", "أَمۡرُ", "ءَالَ", "أَهۡلُ", "أَجَلُهُمُۥ", "إِلَّا", "أَن", "أَمۡرُنَا", "أَحَدَهُمُ", "إِنۡ", "أَن", "إِن", "إِلَى", "أَوۡ", "إِنِ", "إِخۡوَٰنِهِنَّ", "إِنَّ", "إِيَّاكُمُۥ", "أَجَلُهُمُۥ", "إِلَّا", "أَمۡرُ", "إِلَٰهٞ", "أُوْلَٰٓئِكَ", "أَشۡرَاطُهَاۚ", "ءَالَ", "أَمۡرُ", "أَجَلُهَاۚ", "أَنشَرَهُۥ"];
    for (const [index, join] of REVIEWED_BAZZI_HAFS_HAMZAS.entries()) {
      const reading = CROSS_HAMZAS.find(x => x.id === join.entry)!;
      expect(reading.lines).toEqual(join.lines);
      expect(reading.bazzi[0]!.first).toBe(join.entry === "same-fath" ? "dropped" : "softened");
      expect(rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", join.surah, join.bazzi.ayah, join.bazzi.word)).toBe(bazziFirst[index]);
      expect(rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", join.surah, join.bazzi.ayah, join.bazzi.word + 1)).toBe(bazziNext[index]);
    }
    const bisui = REVIEWED_BAZZI_HAFS_BISUI_ILLA;
    expect(CROSS_HAMZA_SPECIALS.find(x => x.id === bisui.entry)?.lines).toEqual(bisui.lines);
    expect(rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", 12, 53, 6)).toBe("بِٱلسُّوِّ");
    expect(rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", 12, 53, 7)).toBe("إِلَّا");
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 12, 53, 6)).toBe("بِٱلسُّوٓءِ");
    const tundhira = REVIEWED_BAZZI_HAFS_TUNDHIRA;
    const tundhiraReading = SELECTED_FARSH.find(x => x.id === tundhira.entry)!;
    expect(tundhiraReading.lines).toEqual(tundhira.lines);
    expect(tundhiraReading.bazzi).toEqual(["initial-ta"]); expect(tundhiraReading.qunbul).toEqual(["initial-ya"]);
    expect(rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", 46, 11, 11)).toBe("لِّتُنذِرَ");
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 46, 11, 11)).toBe("لِّيُنذِرَ");
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 46, 12, 11)).toBe("لِّيُنذِرَ");
    if (process.env.IBN_KATHIR_WRITE_HAFS_RESIDUALS === "1") {
      writeFileSync("src/riwayat/ibn-kathir/unreviewed-bazzi-hafs.json", JSON.stringify(remaining, null, 2) + "\n");
    }
  });
  it("witnesses the sourced Al Imran and al-Nisa selections in both prints", () => {
    const sites = [
      [3, 78, 23, "talamuna-alkitab", "تَعۡلَمُونَ"],
      [3, 115, 1, "tafalu-tukfaruhu", "تَفۡعَلُواْ"],
      [3, 120, 13, "la-yadirkum-kayduhum", "يَضِرۡكُمُۥ"],
      [4, 32, 17, "wasal-fasal-naql", "وَسَلُواْ"],
      [4, 123, 11, "yudkhaluna-named", "يُدۡخَلُونَ"],
      [6, 91, 5, "darajati-alyasaa-iqtadih", "ٱقۡتَدِهۡۗ"],
      [6, 95, 23, "taqattaa-baynukum", "بَيۡنُكُمُۥ"],
      [6, 106, 4, "thamar-darasta-innaha", "دَٰرَسۡتَ"],
      [6, 112, 11, "qubulan-qibalan", "قُبُلٗا"],
      [6, 153, 34, "tadhakkarun-sirati", "تَذَّكَّرُونَ"],
      [7, 2, 13, "tadhakkarun-araf", "تَذَّكَّرُونَ"],
      [7, 56, 4, "shamsa-qamara-nujuma-nushuran", "نُشُرَۢا"],
    ] as const;
    for (const [surah, ayah, index, id, printed] of sites) {
      expect(SELECTED_FARSH.some(x => x.id === id)).toBe(true);
      for (const path of ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json"]) {
        expect(rawWord(path, surah, ayah, index)).toBe(printed);
      }
    }
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 4, 32, 17)).toBe("وَسۡـَٔلُواْ");
  });
  it("witnesses late source selections in both prints without inferring stop choices", () => {
    const sites = [
      [48, 9, 0, "liyuminu-wayuazziru", "لِّيُؤۡمِنُواْ"],
      [48, 29, 33, "tamaluna-shatahu-azarahu", "شَطَـَٔهُۥ"],
      [55, 33, 2, "shiwazin-nuhasin", "شِوَاظٞ"],
      [55, 34, 0, "shiwazin-nuhasin", "وَنُحَاسٖ"],
      [76, 4, 3, "salasila", "سَلَٰسِلَاْ"],
      [76, 15, 7, "qawarira-first-second", "قَوَارِيرٗا"],
      [76, 16, 0, "qawarira-first-second", "قَوَارِيرَاْ"],
      [98, 6, 15, "matlai-bariyya", "ٱلۡبَرِيَّةِ"],
      [98, 7, 8, "matlai-bariyya", "ٱلۡبَرِيَّةِ"],
    ] as const;
    for (const [surah, ayah, index, id, printed] of sites) {
      expect(SELECTED_FARSH.some(x => x.id === id)).toBe(true);
      for (const path of ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json"]) {
        expect(rawWord(path, surah, ayah, index)).toBe(printed);
      }
    }
  });
  it("witnesses selected opening farsh in both transmitter prints", () => {
    const sites = [
      [9, 11, "bima-kanu-yukadhdhibun", "يُكَذِّبُونَ"],
      [35, 0, "faazallahuma", "فَأَزَلَّهُمَا"],
      [60, 51, "nabi-nubuwwa", "ٱلنَّبِيِّـۧنَ"],
      [82, 17, "qulu-linnasi-husnan", "حُسۡنٗا"],
      [84, 10, "tazzaharuna-tazzahara", "تَظَّٰهَرُونَ"],
      [84, 17, "usara-tafduhum", "تَفۡدُوهُمُۥ"],
      [97, 7, "mikail", "وَمِيكَٰٓـِٔيلَ"],
      [101, 10, "walakinna-shayatina", "وَلَٰكِنَّ"],
      [105, 1, "ma-nansakh", "نَنسَخۡ"],
      [118, 6, "wa-la-tusalu", "تُسۡـَٔلُ"],
      [125, 21, "faumattiuhu", "فَأُمَتِّعُهُۥ"],
      [131, 0, "wa-wassa-biha", "وَوَصَّىٰ"],
      [143, 33, "amma-yamalun-qibla", "يَعۡمَلُونَ"],
      [176, 1, "laysa-albirru", "ٱلۡبِرُّ"],
    ] as const;
    for (const [ayah, index, id, printed] of sites) {
      expect(SELECTED_FARSH.some(x => x.id === id)).toBe(true);
      for (const path of ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json"]) {
        expect(rawWord(path, 2, ayah, index)).toBe(printed);
      }
    }
  });
  it("accounts for the seven gap pairs in each edition's own verse count", () => {
    const ledger = JSON.parse(readFileSync("src/riwayat/ibn-kathir/alignment-residuals.json", "utf8")) as { "qunbul-hafs": ResidualReference[] };
    const remaining = remainingQunbulHafs(ledger["qunbul-hafs"]);
    expect(remaining.filter(x => x.surah === 2 && x.strength !== "weak-skeleton")).toHaveLength(0);
    expect(remaining.filter(x => x.strength === "target-only")).toHaveLength(5);
    expect(remaining.filter(x => x.strength === "source-only")).toHaveLength(3);
    expect(remaining.filter(x => x.strength === "weak-skeleton")).toHaveLength(2);
    expect(remaining.filter(x => x.surah === 2)).toHaveLength(0);
    expect(remaining.filter(x => x.surah === 3)).toHaveLength(0);
    expect(remaining.filter(x => x.surah === 4)).toHaveLength(0);
    expect(remaining.filter(x => x.surah === 5)).toHaveLength(0);
    expect(remaining.filter(x => x.surah === 6)).toHaveLength(0);
    expect(remaining.filter(x => x.surah === 7)).toHaveLength(2);
    expect(remaining.filter(x => x.surah === 8)).toHaveLength(0);
    expect(remaining.filter(x => x.surah === 9)).toHaveLength(0);
    expect(remaining.filter(x => x.surah === 10 || x.surah === 11 || x.surah === 12 || x.surah === 13 || x.surah === 15 || x.surah === 16 || x.surah === 17 || x.surah === 18 || x.surah === 19 || x.surah === 20 || (x.surah >= 21 && x.surah <= 35))).toHaveLength(0);
    expect(REVIEWED_QUNBUL_HAFS_IBRAHIM).toHaveLength(15);
    for (const site of REVIEWED_QUNBUL_HAFS_IBRAHIM) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      const q = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
      const h = rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word);
      expect(q).toContain("ي");
      expect(h).toContain("ـۧ");
      const bare = (text: string) => [...text.replace("ـۧ", "ي").normalize("NFKD")].filter(ch => /\p{L}/u.test(ch) && !/[\u06e5-\u06e8]/u.test(ch)).join("");
      expect(bare(q)).toBe(bare(h));
    }
    for (const site of REVIEWED_QUNBUL_HAFS_BAQARA_WEAK) {
      const reading = SELECTED_FARSH.find(x => x.id === site.entry) ?? SELECTED_USUL.find(x => x.id === site.entry);
      expect(reading?.lines).toEqual(site.lines);
      const q = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
      const h = rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word);
      if (site.entry === "mim-jam-moving") { expect(q).toContain("ۥ"); expect(h).not.toContain("ۥ"); }
      if (site.entry === "quran") { expect(q).not.toContain("ء"); expect(h).toContain("ء"); }
      if (site.entry === "ataytum-no-alif") { expect(q).toContain("أَت"); expect(h).toContain("ءَات"); }
    }
    const expected = [["تقبل", "يقبل"], ["يعملون", "تعملون"], ["يعبدون", "تعبدون"], ["يعملون", "تعملون"], ["يقولون", "تقولون"], ["ننشرها", "ننشزها"], ["ونكفر", "ويكفر"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(expected[index]![0]);
      expect(word("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(expected[index]![1]);
    }
    const alImranExpected = [
      ["ونعلمه", "ويعلمه"], ["فنوفيهم", "فيوفيهم"], ["ءان", "ان"],
      ["تبغون", "يبغون"], ["ترجعون", "يرجعون"], ["تفعلوا", "يفعلوا"],
      ["تكفروه", "يكفروه"], ["يعملون", "تعملون"], ["تجمعون", "يجمعون"],
      ["يعملون", "تعملون"], ["ليبيننه", "لتبيننه"], ["يكتمونه", "تكتمونه"],
      ["يحسبن", "تحسبن"], ["يحسبنهم", "تحسبنهم"],
    ];
    expect(REVIEWED_QUNBUL_HAFS_AL_IMRAN).toHaveLength(14);
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_AL_IMRAN.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(alImranExpected[index]![0]);
      expect(word("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(alImranExpected[index]![1]);
    }
    for (const site of REVIEWED_QUNBUL_HAFS_ZAKARIYYA) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      const q = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
      const h = rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word);
      expect(word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe("زكرياء");
      expect(word("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe("زكريا");
      expect(q).toContain("ء");
      expect(h).not.toContain("ء");
    }
    const nisaExpected = [["يظلمون", "تظلمون"], ["نوتيهم", "يوتيهم"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_NISA.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(nisaExpected[index]![0]);
      expect(word("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(nisaExpected[index]![1]);
    }
    for (const site of REVIEWED_QUNBUL_HAFS_NISA_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe("ٱلۡقُرَانَۚ");
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe("ٱلۡقُرۡءَانَۚ");
    }
    for (const site of REVIEWED_QUNBUL_HAFS_MAIDA_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      const q = word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
      const h = word("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word);
      expect([q, h]).toEqual(site.entry === "quran" ? ["ٱلقران", "ٱلقرءان"] : ["يقول", "ويقول"]);
    }
    const anamExpected = [
      ["يعقلون", "تعقلون"], ["انجيتنا", "انجىنا"], ["يجعلونه", "تجعلونه"],
      ["يبدونها", "تبدونها"], ["ويخفون", "وتخفون"], ["نحشرهم", "يحشرهم"], ["تكون", "يكون"],
    ];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_ANAM.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(anamExpected[index]![0]);
      expect(word("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(anamExpected[index]![1]);
    }
    for (const site of REVIEWED_QUNBUL_HAFS_ANAM_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      const q = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
      const h = rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word);
      expect(q.includes("ء")).toBe(site.entry !== "quran");
      expect(h.includes("ء")).toBe(site.entry === "quran");
    }
    const arafExpected = [["نشرا", "بشرا"], ["يعقلون", "تعقلون"], ["ونذرهم", "ويذرهم"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_ARAF.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(arafExpected[index]![0]);
      expect(word("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(arafExpected[index]![1]);
    }
    for (const site of REVIEWED_QUNBUL_HAFS_ARAF_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).not.toBe(
        word("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word));
    }
    const special = REVIEWED_QUNBUL_HAFS_ARAF_HAMZA;
    expect(SELECTED_USUL.find(x => x.id === special.entry)?.lines).toEqual(expect.arrayContaining([...special.lines, 1076]));
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", special.surah, special.qunbul.ayah, special.qunbul.word)).toMatch(/^ۥ/u);
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", special.surah, special.hafs.ayah, special.hafs.word)).toMatch(/^ء/u);
    expect(ARAF_SPLIT_QUESTION.target).toHaveLength(2);
    expect(ARAF_SPLIT_QUESTION.hafs).toHaveLength(1);
    expect(remaining.filter(x => x.surah === 7).map(x => x.strength).sort()).toEqual(["target-only", "weak-skeleton"]);
    for (const path of ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json"]) {
      expect(rawWord(path, 7, 97, 0)).toBe("أَوۡ");
      expect(rawWord(path, 7, 97, 1)).toBe("أَمِنَ");
    }
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 7, 98, 0)).toBe("أَوَأَمِنَ");
    const anfalExpected = [["تحسبن", "يحسبن"], ["تكن", "يكن"], ["تكن", "يكن"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_ANFAL.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(anfalExpected[index]![0]);
      expect(word("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(anfalExpected[index]![1]);
    }
    const tawbaExpected = [["يُعۡفَ", "نَّعۡفُ"], ["تُعَذَّبۡ", "نُعَذِّبۡ"], ["تَزِيغُ", "يَزِيغُ"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_TAWBA.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(tawbaExpected[index]![0]);
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(tawbaExpected[index]![1]);
    }
    const quran = REVIEWED_QUNBUL_HAFS_TAWBA_WEAK[0];
    expect(SELECTED_FARSH.find(x => x.id === quran.entry)?.lines).toEqual(quran.lines);
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 9, 112, 22)).toBe("وَٱلۡقُرَانِۚ");
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 9, 111, 22)).toBe("وَٱلۡقُرۡءَانِۚ");
    const extraMin = REVIEWED_QUNBUL_HAFS_TAWBA_MIN;
    expect(SELECTED_FARSH.find(x => x.id === extraMin.entry)?.lines).toEqual(extraMin.lines);
    for (const path of ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json"]) {
      expect([16, 17, 18].map(i => rawWord(path, 9, 101, i))).toEqual(["تَجۡرِي", "مِن", "تَحۡتِهَا"]);
    }
    expect([16, 17].map(i => rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 9, 100, i))).toEqual(["تَجۡرِي", "تَحۡتَهَا"]);
    const yunusHudExpected = [["نحشرهم", "يحشرهم"], ["يعملون", "تعملون"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_YUNUS_HUD.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(yunusHudExpected[index]![0]);
      expect(word("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(yunusHudExpected[index]![1]);
    }
    for (const site of REVIEWED_QUNBUL_HAFS_YUNUS_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).not.toContain("ء");
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toContain("ء");
    }
    const yusufExpected = [["نرتع", "يرتع"], ["ونلعب", "ويلعب"], ["نشاء", "يشاء"], ["لفتيته", "لفتينه"], ["يوحي", "نوحي"], ["يعقلون", "تعقلون"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_YUSUF.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(yusufExpected[index]![0]);
      expect(word("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(yusufExpected[index]![1]);
    }
    for (const site of REVIEWED_QUNBUL_HAFS_YUSUF_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      const q = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 12, site.qunbul.ayah, site.qunbul.word);
      const h = rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 12, site.hafs.ayah, site.hafs.word);
      if (site.entry === "quran") { expect(q).not.toContain("ء"); expect(h).toContain("ء"); }
      else { expect(q).toBe("إِنَّكَ"); expect(h).toBe("أَءِنَّكَ"); }
    }
    const radExpected = [["تُسۡقَىٰ", "يُسۡقَىٰ"], ["تُوقِدُونَ", "يُوقِدُونَ"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_RAD.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(radExpected[index]![0]);
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(radExpected[index]![1]);
    }
    const radHamzas = [["أَ۟ذَا", "أَءِذَا"], ["أَ۟نَّا", "أَءِنَّا"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_RAD_HAMZAS.entries()) {
      expect(SELECTED_USUL.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      const paired = REPEATED_INTERROGATIONS.find(x => x.surah === 13)!;
      expect(paired.lines).toEqual(site.pairedLines);
      expect([paired.first, paired.second]).toEqual(["interrogative", "interrogative"]);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(radHamzas[index]![0]);
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(radHamzas[index]![1]);
    }
    const radQuran = REVIEWED_QUNBUL_HAFS_RAD_WEAK[0];
    expect(SELECTED_FARSH.find(x => x.id === radQuran.entry)?.lines).toEqual(radQuran.lines);
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 13, 32, 2)).toBe("قُرَانٗا");
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 13, 31, 2)).toBe("قُرۡءَانٗا");
    const hijrNahlExpected = [["تَنَزَّلُ", "نُنَزِّلُ"], ["تَدۡعُونَ", "يَدۡعُونَ"], ["يُوحَيٰ", "نُّوحِيٓ"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_HIJR_NAHL.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(hijrNahlExpected[index]![0]);
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(hijrNahlExpected[index]![1]);
    }
    for (const site of REVIEWED_QUNBUL_HAFS_HIJR_NAHL_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).not.toContain("ء");
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toContain("ء");
    }
    const jaaAla = REVIEWED_QUNBUL_HAFS_JAA_ALA;
    expect(CROSS_HAMZA_SPECIALS.find(x => x.id === jaaAla.entry)?.lines).toEqual(jaaAla.lines);
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 15, 61, 1)).toBe("جَآءَ");
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 15, 61, 2)).toBe("ا۟لَ");
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 15, 61, 2)).toBe("ءَالَ");
    const israExpected = [["سَيِّئَةً", "سَيِّئُهُۥ"], ["يُسَبِّحُ", "تُسَبِّحُ"], ["نَّخۡسِفَ", "يَخۡسِفَ"], ["نُرۡسِلَ", "يُرۡسِلَ"], ["نُّعِيدَكُمُۥ", "يُعِيدَكُمۡ"], ["فَنُرۡسِلَ", "فَيُرۡسِلَ"], ["فَنُغۡرِقَكُمُۥ", "فَيُغۡرِقَكُم"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_ISRA.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(israExpected[index]![0]);
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(israExpected[index]![1]);
    }
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_ISRA_HAMZAS.entries()) {
      expect(SELECTED_USUL.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(REPEATED_INTERROGATIONS.find(x => x.surah === 17 && x.occurrence === (index < 2 ? 1 : 2))?.lines).toEqual(site.pairedLines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 17, site.qunbul.ayah, site.qunbul.word)).toBe(index % 2 ? "أَ۟نَّا" : "أَ۟ذَا");
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 17, site.hafs.ayah, site.hafs.word)).toBe(index % 2 ? "أَءِنَّا" : "أَءِذَا");
    }
    for (const site of REVIEWED_QUNBUL_HAFS_ISRA_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      const q = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 17, site.qunbul.ayah, site.qunbul.word);
      const h = rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 17, site.hafs.ayah, site.hafs.word);
      if (site.entry === "quran") { expect(q).not.toContain("ء"); expect(h).toContain("ء"); }
      else if (site.entry === "khitaan") expect([q, h]).toEqual(["خِطَآءٗ", "خِطۡـٔٗا"]);
      else expect([q, h]).toEqual(["قَالَ", "قُلۡ"]);
    }
    const kahfTahaExpected = [["مِّنۡهُمَا", "مِّنۡهَا"], ["تُسَيَّرُ", "نُسَيِّرُ"], ["مَكَّنَنِي", "مَكَّنِّي"], ["يَأۡتِهِمُۥ", "تَأۡتِهِم"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_KAHF_TAHA.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(kahfTahaExpected[index]![0]);
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(kahfTahaExpected[index]![1]);
    }
    const maryamHamza = REVIEWED_QUNBUL_HAFS_MARYAM_HAMZA[0];
    expect(SELECTED_USUL.find(x => x.id === maryamHamza.entry)?.lines).toEqual(maryamHamza.lines);
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 19, 66, 2)).toBe("أَ۟ذَا");
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 19, 66, 2)).toBe("أَءِذَا");
    for (const site of REVIEWED_QUNBUL_HAFS_KAHF_TAHA_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      const q = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
      const h = rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word);
      if (site.entry === "quran") { expect(q).not.toContain("ء"); expect(h).toContain("ء"); }
      else if (site.entry === "wakafalaha-zakariya") { expect(q).toContain("ء"); expect(h).not.toContain("ء"); }
      else if (site.entry === "dakkan-araf-kahf") expect([q, h]).toEqual(["دَكّٗاۖ", "دَكَّآءَۖ"]);
      else expect([q, h]).toEqual(["يَخَفۡ", "يَخَافُ"]);
    }
    const anbiyaShuaraExpected = [["يُوحَيٰ", "نُّوحِيٓ"], ["يُوحَيٰ", "نُوحِيٓ"], ["لِيُحۡصِنَكُمُۥ", "لِتُحۡصِنَكُم"], ["يَعُدُّونَ", "تَعُدُّونَ"], ["تَدۡعُونَ", "يَدۡعُونَ"], ["تَوَقَّدَ", "يُوقَدُ"], ["يَسۡتَطِيعُونَ", "تَسۡتَطِيعُونَ"], ["وَنُنزِلُ", "وَنُزِّلَ"], ["نُشُرَۢا", "بُشۡرَۢا"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(anbiyaShuaraExpected[index]![0]);
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(anbiyaShuaraExpected[index]![1]);
    }
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_MUMINUN_HAMZAS.entries()) {
      expect(SELECTED_USUL.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(REPEATED_INTERROGATIONS.find(x => x.surah === 23)?.lines).toEqual(site.pairedLines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(index ? "أَ۟نَّا" : "أَ۟ذَا");
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(index ? "أَءِنَّا" : "أَءِذَا");
    }
    for (const site of [...REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA_JOIN, ...REVIEWED_QUNBUL_HAFS_ANBIYA_JOIN_WEAK]) {
      expect(CROSS_HAMZAS.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word - 1)).toContain("ءِ");
      const q = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
      const h = rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word);
      expect(q).toContain("۟"); expect(h).toContain("ء");
    }
    for (const site of REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      const q = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
      const h = rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word);
      if (site.entry === "quran") { expect(q).not.toContain("ء"); expect(h).toContain("ء"); }
      else if (site.entry === "wakafalaha-zakariya") { expect(q).toContain("ء"); expect(h).not.toContain("ء"); }
      else if (site.entry === "alam-yara-anbiya") expect([q, h]).toEqual(["أَلَمۡ", "أَوَلَمۡ"]);
      else expect([q, h]).toEqual(["قُل", "قَالَ"]);
    }
    const namlRumExpected = [["لَيَأۡتِيَنَّنِي", "لَيَأۡتِيَنِّي"], ["يُخۡفُونَ", "تُخۡفُونَ"], ["يُعۡلِنُونَ", "تُعۡلِنُونَ"], ["تُشۡرِكُونَ", "يُشۡرِكُونَ"], ["نُشُرَۢا", "بُشۡرَۢا"], ["يَسۡمَعُ", "تُسۡمِعُ"], ["يَفۡعَلُونَ", "تَفۡعَلُونَ"], ["يَعۡمَلُونَ", "تَعۡمَلُونَ"], ["تَدۡعُونَ", "يَدۡعُونَ"], ["وَنَقُولُ", "وَيَقُولُ"], ["يَسۡمَعُ", "تُسۡمِعُ"], ["تَنفَعُ", "يَنفَعُ"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_NAML_RUM.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(namlRumExpected[index]![0]);
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(namlRumExpected[index]![1]);
    }
    const namlHamza = REVIEWED_QUNBUL_HAFS_NAML_HAMZA[0];
    expect(SELECTED_USUL.find(x => x.id === namlHamza.entry)?.lines).toEqual(namlHamza.lines);
    expect(REPEATED_INTERROGATIONS.find(x => x.surah === 27)?.lines).toEqual(namlHamza.pairedLines);
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 27, 69, 3)).toBe("أَ۟ذَا");
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 27, 67, 3)).toBe("أَءِذَا");
    for (const path of ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json"]) {
      expect(rawWord(path, 27, 69, 7)).toBe("أَى۪نَّا");
    }
    for (const site of REVIEWED_QUNBUL_HAFS_NAML_ILAH) {
      expect(SELECTED_USUL.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 27, site.qunbul.ayah, site.qunbul.word)).toBe("أَ۟لَٰهٞ");
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 27, site.hafs.ayah, site.hafs.word)).toBe("أَءِلَٰهٞ");
    }
    for (const site of REVIEWED_QUNBUL_HAFS_NAML_RUM_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      const q = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
      const h = rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word);
      if (site.entry === "quran") { expect(q).not.toContain("ء"); expect(h).toContain("ء"); }
      else expect(q).not.toBe(h);
    }
    const nudhiq = REVIEWED_QUNBUL_HAFS_RUM_NUDHIQ;
    const nudhiqReading = SELECTED_FARSH.find(x => x.id === nudhiq.entry)!;
    expect(nudhiqReading.lines).toEqual(nudhiq.lines);
    expect(nudhiqReading.qunbul).toEqual(["initial-nun"]); expect(nudhiqReading.bazzi).toEqual(["initial-ya"]);
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 30, 40, 9)).toBe("لِنُذِيقَهُمُۥ");
    expect(rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", 30, 40, 9)).toBe("لِيُذِيقَهُمُۥ");
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 30, 41, 9)).toBe("لِيُذِيقَهُم");
    const luqmanSabaExpected = [["نِعۡمَةٗ", "نِعَمَهُۥ"], ["تَدۡعُونَ", "يَدۡعُونَ"], ["نُّضَعِّفۡ", "يُضَٰعَفۡ"], ["تَكُونَ", "يَكُونَ"], ["كَثِيرٗا", "كَبِيرٗا"], ["يُجَٰزَيٰ", "نُجَٰزِيٓ"], ["نَحۡشُرُهُمُۥ", "يَحۡشُرُهُمۡ"], ["نَقُولُ", "يَقُولُ"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_LUQMAN_SABA.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(luqmanSabaExpected[index]![0]);
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(luqmanSabaExpected[index]![1]);
    }
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_SAJDA_HAMZAS.entries()) {
      expect(SELECTED_USUL.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(REPEATED_INTERROGATIONS.find(x => x.surah === 32)?.lines).toEqual(site.pairedLines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 32, site.qunbul.ayah, site.qunbul.word)).toBe(index ? "أَ۟نَّا" : "أَ۟ذَا");
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 32, site.hafs.ayah, site.hafs.word)).toBe(index ? "أَءِنَّا" : "أَءِذَا");
    }
    for (const site of REVIEWED_QUNBUL_HAFS_SABA_YASIN_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).not.toContain("ء");
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toContain("ء");
    }
    expect(remaining.filter(x => x.surah === 36).map(x => x.strength).sort()).toEqual(["source-only", "target-only", "target-only"]);
    expect(IDAFA_SITES.find(x => x.surah === 36 && x.phrase === YASIN_SPLIT_QUESTION.phrase)?.lines).toEqual(YASIN_SPLIT_QUESTION.lines);
    for (const path of ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json"]) {
      expect([0, 1].map(i => rawWord(path, 36, 21, i))).toEqual(["وَمَا", "لِيَ"]);
    }
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 36, 22, 0)).toBe("وَمَالِيَ");
    const saffatZukhrufExpected = [["يُوعَدُونَ", "تُوعَدُونَ"], ["تَنفَعُ", "يَنفَعُ"], ["يَتَذَكَّرُونَ", "تَتَذَكَّرُونَ"], ["يَفۡعَلُونَ", "تَفۡعَلُونَ"], ["عِندَ", "عِبَٰدُ"], ["تَشۡتَهِي", "تَشۡتَهِيهِ"], ["يُرۡجَعُونَ", "تُرۡجَعُونَ"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_SAFFAT_ZUKHRUF.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(saffatZukhrufExpected[index]![0]);
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(saffatZukhrufExpected[index]![1]);
    }
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_SAFFAT_HAMZAS.entries()) {
      expect(SELECTED_USUL.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(REPEATED_INTERROGATIONS.find(x => x.surah === 37 && x.occurrence === (index < 2 ? 1 : 2))?.lines).toEqual(site.pairedLines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 37, site.qunbul.ayah, site.qunbul.word)).toBe(index % 2 ? "أَ۟نَّا" : "أَ۟ذَا");
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 37, site.hafs.ayah, site.hafs.word)).toBe(index % 2 ? "أَءِنَّا" : "أَءِذَا");
    }
    for (const site of REVIEWED_QUNBUL_HAFS_SAFFAT_ZUKHRUF_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).not.toContain("ء");
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toContain("ء");
    }
    for (const site of REVIEWED_QUNBUL_HAFS_SAFFAT_SAD_HAMZA_WEAK) {
      expect(SELECTED_USUL.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toContain("۟");
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toContain("ء");
    }
    expect(remaining.filter(x => x.surah === 37).map(x => x.strength).sort()).toEqual(["target-only", "weak-skeleton"]);
    expect(remaining.filter(x => x.surah === 40).map(x => x.strength).sort()).toEqual(["source-only", "source-only", "target-only"]);
    expect(SELECTED_FARSH.find(x => x.id === GHAFIR_SPLIT_QUESTION.entry)?.lines).toEqual(GHAFIR_SPLIT_QUESTION.lines);
    expect(SELECTED_FARSH.find(x => x.id === SAFFAT_SPLIT_QUESTION.entry)?.lines).toEqual(SAFFAT_SPLIT_QUESTION.lines);
    for (const path of ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json"]) {
      expect([0, 1].map(i => rawWord(path, 37, 17, i))).toEqual(["أَوَ", "ءَابَآؤُنَا"]);
      expect(rawWord(path, 40, 26, 12)).toBe("وَأَن");
    }
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 37, 17, 0)).toBe("أَوَءَابَآؤُنَا");
    expect([12, 13].map(i => rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 40, 26, i))).toEqual(["أَوۡ", "أَن"]);
    const ahqafQafExpected = [["يُتَقَبَّلُ", "نَتَقَبَّلُ"], ["وَيُتَجَاوَزُ", "وَنَتَجَاوَزُ"], ["تَرَىٰ", "يُرَىٰٓ"], ["لِّيُؤۡمِنُواْ", "لِّتُؤۡمِنُواْ"], ["وَيُعَزِّرُوهُۥ", "وَتُعَزِّرُوهُ"], ["وَيُوَقِّرُوهُۥۚ", "وَتُوَقِّرُوهُۚ"], ["وَيُسَبِّحُوهُۥ", "وَتُسَبِّحُوهُ"], ["فَسَنُؤۡتِيهِۦ", "فَسَيُؤۡتِيهِ"], ["يَعۡمَلُونَ", "تَعۡمَلُونَ"], ["يُوعَدُونَ", "تُوعَدُونَ"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_AHQAF_QAF.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(ahqafQafExpected[index]![0]);
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(ahqafQafExpected[index]![1]);
    }
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_QAF_WAQIA_HAMZAS.entries()) {
      expect(SELECTED_USUL.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(index ? "أَ۟نَّا" : "أَ۟ذَا");
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(index ? "أَءِنَّا" : "أَءِذَا");
    }
    expect(REPEATED_INTERROGATIONS.find(x => x.surah === 56)?.second).toBe("interrogative");
    for (const site of REVIEWED_QUNBUL_HAFS_AHQAF_HASHR_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      const q = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
      const h = rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word);
      if (site.entry === "quran") { expect(q).not.toContain("ء"); expect(h).toContain("ء"); }
      else expect(q).not.toBe(h);
    }
    for (const site of REVIEWED_QUNBUL_HAFS_QAMAR_HAMZA_WEAK) {
      expect(SELECTED_USUL.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe("أَ۟لۡقِيَ");
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe("أَءُلۡقِيَ");
    }
    const qamarJoin = REVIEWED_QUNBUL_HAFS_QAMAR_JAA_ALA;
    expect(CROSS_HAMZA_SPECIALS.find(x => x.id === qamarJoin.entry)?.lines).toEqual(qamarJoin.lines);
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 54, 41, 1)).toBe("جَآءَ");
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 54, 41, 2)).toBe("ا۟لَ");
    expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 54, 41, 2)).toBe("ءَالَ");
    const saffAlaqExpected = [["يُؤۡمِنُونَ", "تُؤۡمِنُونَ"], ["يَذَّكَّرُونَ", "تَذَكَّرُونَ"], ["نَسۡلُكۡهُۥ", "يَسۡلُكۡهُ"], ["إِذَا", "إِذۡ"], ["يُحِبُّونَ", "تُحِبُّونَ"], ["وَيَذَرُونَ", "وَتَذَرُونَ"], ["تُمۡنَىٰ", "يُمۡنَىٰ"], ["يَشَآءُونَ", "تَشَآءُونَ"], ["بِضظَنِينٖ", "بِضَنِينٖ"], ["يُسۡمَعُ", "تَسۡمَعُ"]];
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_SAFF_ALAQ.entries()) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(saffAlaqExpected[index]![0]);
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word)).toBe(saffAlaqExpected[index]![1]);
    }
    for (const [index, site] of REVIEWED_QUNBUL_HAFS_NAZIAT_HAMZAS.entries()) {
      expect(SELECTED_USUL.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      expect(REPEATED_INTERROGATIONS.find(x => x.surah === 79)?.lines).toEqual(site.pairedLines);
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 79, site.qunbul.ayah, site.qunbul.word)).toBe(index ? "أَ۟ذَا" : "أَ۟نَّا");
      expect(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", 79, site.hafs.ayah, site.hafs.word)).toBe(index ? "أَءِذَا" : "أَءِنَّا");
    }
    for (const site of REVIEWED_QUNBUL_HAFS_SAFF_ALAQ_WEAK) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      const q = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
      const h = rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word);
      if (site.entry === "quran") { expect(q).not.toContain("ء"); expect(h).toContain("ء"); }
      else expect(q).not.toBe(h);
    }
    for (const site of REVIEWED_QUNBUL_HAFS_MULK_ALAQ_WEAK) {
      expect((SELECTED_FARSH.find(x => x.id === site.entry) ?? SELECTED_USUL.find(x => x.id === site.entry))?.lines).toEqual(expect.arrayContaining([...site.lines]));
      expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word)).not.toBe(rawWord("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", site.surah, site.hafs.ayah, site.hafs.word));
    }
    const takwirSlips = PRINT_SLIPS.filter(x => x.surah === 81);
    expect(takwirSlips.map(x => x.edition)).toEqual(["bazzi", "qunbul"]);
    for (const path of ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json"]) {
      expect(rawWord(path, 81, 24, 4)).toBe("بِضظَنِينٖ");
    }
    if (process.env.IBN_KATHIR_WRITE_HAFS_RESIDUALS === "1") {
      writeFileSync("src/riwayat/ibn-kathir/unreviewed-qunbul-hafs.json", JSON.stringify(remaining, null, 2) + "\n");
    }
  });
});

describe("source-identified Bazzi–Qunbul differences", () => {
  it("subtracts only identified source-backed gaps from the lossless baseline", () => {
    const ledger = JSON.parse(readFileSync("src/riwayat/ibn-kathir/alignment-residuals.json", "utf8")) as { "bazzi-qunbul": ResidualReference[] };
    const remaining = remainingBazziQunbul(ledger["bazzi-qunbul"]);
    expect(remaining.filter(x => x.strength === "target-only")).toHaveLength(1);
    expect(remaining.filter(x => x.strength === "source-only")).toHaveLength(2);
    expect(remaining.filter(x => x.strength === "weak-skeleton")).toHaveLength(0);
    expect(() => remainingBazziQunbul(ledger["bazzi-qunbul"].slice(1, 10))).toThrow();
  });
  it("checks the first-word evidence for each cited same-fath junction", () => {
    expect(REVIEWED_SAME_FATH_FIRST_WORDS).toHaveLength(26);
    for (const entry of REVIEWED_SAME_FATH_FIRST_WORDS) {
      const a = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word);
      const b = word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word);
      expect(["جا", "وجا", "شا"]).toContain(a);
      expect(b).toBe(a + "ء");
      expect(entry.lines).toContain(202);
      const firstPrint = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word);
      const nextPrint = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word + 1).normalize("NFD");
      expect(firstPrint).toContain("ءَ");
      expect(nextPrint).toMatch(/^[اء]\u064e/u);
      // A second word is required: these are connected two-word cases.
      const following = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word + 1);
      expect(["ا", "ء"]).toContain([...following][0]);
    }
  });
  it("checks the two sourced first-hamza kasr and damm junctions", () => {
    for (const entry of REVIEWED_SAME_VOWEL_OTHER_FIRST_WORDS) {
      const a = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word);
      const b = word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word);
      expect(b).toBe(a + "ء");
      const following = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word + 1);
      expect([...following][0]).toBe("ا");
    }
  });
  it("anchors both words of the special jaa ala junction", () => {
    for (const entry of REVIEWED_JAA_ALA_SECOND_WORDS) {
      expect(word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word)).toBe("ءال");
      expect(word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word)).toBe("ال");
      expect(entry.lines).toEqual([206, 207]);
    }
  });
  it("checks the 17 same-vowel weak-match first words and their following words", () => {
    expect(REVIEWED_SAME_VOWEL_WEAK).toHaveLength(17);
    for (const entry of REVIEWED_SAME_VOWEL_WEAK) {
      const a = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word);
      const b = word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word);
      expect(b).toBe(a + "ء");
      const following = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word + 1);
      expect([...following][0]).toBe("ا");
      const firstPrint = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word);
      const nextPrint = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word + 1).normalize("NFD");
      const vowel = entry.entry === "same-fath" ? "\u064e" : "\u0650";
      expect(firstPrint).toContain("ء" + vowel);
      expect(nextPrint).toMatch(new RegExp(`^[اء]${vowel}`, "u"));
    }
  });
  it("anchors Qunbul's two initial-hamza junction exceptions", () => {
    for (const entry of REVIEWED_BAZZI_QUNBUL_WEAK.filter(x => x.entry === "aamantum-araf-and-nushur-aamintum")) {
      const a = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word);
      const b = word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word);
      expect(a.startsWith("ء")).toBe(true);
      expect(b).toBe(a.slice(1));
    }
    expect(word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", 7, 122, 1)).toBe("فرعون");
    const rows = cache.get("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json")!;
    const previous = rows.find(x => x.sura_no === 67 && x.aya_no === 16)!.aya_text;
    expect(previous).toContain("ٱلنُّشُورُ");
  });
  it("checks following words of the source-identified equal-vowel junctions", () => {
    const open = JSON.parse(readFileSync("src/riwayat/ibn-kathir/bazzi-qunbul-print-differences.json", "utf8")) as Array<{ surah: number; target: GapReference; source: GapReference }>;
    let count = 0;
    for (const anchor of [...REVIEWED_SAME_FATH_FIRST_WORDS, ...REVIEWED_SAME_VOWEL_OTHER_FIRST_WORDS, ...REVIEWED_SAME_VOWEL_WEAK]) {
      const target = { ayah: anchor.bazzi.ayah, word: anchor.bazzi.word + 1 };
      const source = { ayah: anchor.qunbul.ayah, word: anchor.qunbul.word + 1 };
      if (REVIEWED_JAA_ALA_SECOND_WORDS.some(x => x.surah === anchor.surah && x.bazzi.ayah === target.ayah && x.bazzi.word === target.word)) continue;
      const matches = open.filter(x => x.surah === anchor.surah && x.target.ayah === target.ayah && x.target.word === target.word && x.source.ayah === source.ayah && x.source.word === source.word);
      if (!matches.length) continue; // Already reviewed or no print difference.
      expect(matches).toHaveLength(1);
      const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", anchor.surah, target.ayah, target.word).normalize("NFD");
      const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", anchor.surah, source.ayah, source.word);
      expect(a).not.toBe(b.normalize("NFD"));
      expect(["ا", "ء"]).toContain([...a][0]);
      expect([...b][0]).toBe("ا");
      expect(anchor.lines).toContain(206);
      count++;
    }
    expect(count).toBeGreaterThan(20);
    console.log("Source-linked following hamza words:", count);
  });
  it("checks khutuwat, ha antum and the two bast readings against their source entries", () => {
    type Pair = { surah: number; target: GapReference; source: GapReference };
    const rows = JSON.parse(readFileSync("src/riwayat/ibn-kathir/bazzi-qunbul-print-differences.json", "utf8")) as Pair[];
    expect(SELECTED_FARSH.find(x => x.id === "khutuwat")?.lines).toEqual([494]);
    expect(SELECTED_USUL.find(x => x.id === "ha-antum")?.lines).toEqual([559, 560, 561, 562]);
    expect(SELECTED_FARSH.find(x => x.id === "yabsut-bastatan")?.lines).toEqual([514, 515]);
    let khutuwat = 0, haAntum = 0;
    for (const row of rows) {
      const a = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", row.surah, row.target.ayah, row.target.word);
      const aPrint = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", row.surah, row.target.ayah, row.target.word);
      const bPrint = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", row.surah, row.source.ayah, row.source.word);
      if (a.includes("خطوت")) {
        expect(aPrint).toContain("طۡ");
        expect(bPrint).toContain("طُ");
        khutuwat++;
      }
      if (a === "هانتم") {
        expect(aPrint).toContain("ٰ");
        expect(aPrint.replace("ٰ", "")).toBe(bPrint);
        haAntum++;
      }
    }
    for (const [surah, ayah, index] of [[2, 243, 13], [7, 68, 21]] as const) {
      expect(rows.filter(x => x.surah === surah && x.target.ayah === ayah && x.target.word === index)).toHaveLength(1);
      const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", surah, ayah, index);
      const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", surah, ayah, index);
      expect(b.replace("ۜ", "")).toBe(a);
    }
    expect(khutuwat).toBe(5);
    expect(haAntum).toBe(4);
  });
  it("checks the raa al-Alaq weak match against the source-backed length alternatives", () => {
    const entry = REVIEWED_BAZZI_QUNBUL_WEAK.find(x => x.entry === "raahu-istaghna")!;
    const a = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word);
    const b = word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word);
    expect(a).toBe("رءاه");
    expect(b).toBe("راه");
    const reading = SELECTED_FARSH.find(x => x.id === entry.entry)!;
    expect(reading.qunbul).toEqual(["alif-omitted", "alif-retained"]);
  });
  it("anchors each of the 31 source-named doubled ta sites in both prints", () => {
    expect(BAZZI_TA_SITES).toHaveLength(31);
    const differences = JSON.parse(readFileSync("src/riwayat/ibn-kathir/bazzi-qunbul-print-differences.json", "utf8")) as Array<{ surah: number; strength: string; target: GapReference; source: GapReference }>;
    for (const [index, ref] of BAZZI_TA_SITES.entries()) {
      expect(ref.surah).toBe(BAZZI_DOUBLED_TA[index]!.surah);
      expect(ref.lines).toEqual(BAZZI_DOUBLED_TA[index]!.lines);
      expect(differences.filter(x => x.surah === ref.surah && x.strength === "exact-skeleton" &&
        x.target.ayah === ref.bazzi.ayah && x.target.word === ref.bazzi.word &&
        x.source.ayah === ref.qunbul.ayah && x.source.word === ref.qunbul.word)).toHaveLength(1);
      const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", ref.surah, ref.bazzi.ayah, ref.bazzi.word);
      const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", ref.surah, ref.qunbul.ayah, ref.qunbul.word);
      expect(a).toContain("تّ");
      expect(a.replace("تّ", "ت")).toBe(b);
    }
  });
  it("checks preceding printed madd at the source-anchored doubled ta sites", () => {
    const differences = JSON.parse(readFileSync("src/riwayat/ibn-kathir/bazzi-qunbul-print-differences.json", "utf8")) as Array<{ surah: number; strength: string; target: GapReference; source: GapReference }>;
    let count = 0;
    const seen = new Set<string>();
    for (const ref of BAZZI_TA_SITES) {
      if (ref.bazzi.word === 0 || ref.qunbul.word === 0) continue;
      const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", ref.surah, ref.bazzi.ayah, ref.bazzi.word - 1);
      const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", ref.surah, ref.qunbul.ayah, ref.qunbul.word - 1);
      if (!a.includes("ٓ") || a.replace("ٓ", "") !== b) continue;
      expect(b).toMatch(/[اىويۥۦ]\p{M}*$/u);
      const key = `${ref.surah}:${ref.bazzi.ayah}:${ref.bazzi.word - 1}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
      expect(BAZZI_TA_SITES.some(site => site.surah === ref.surah && site.bazzi.ayah === ref.bazzi.ayah && site.bazzi.word === ref.bazzi.word - 1)).toBe(false);
      expect(differences.filter(x => x.surah === ref.surah && x.strength === "exact-skeleton" &&
        x.target.ayah === ref.bazzi.ayah && x.target.word === ref.bazzi.word - 1 &&
        x.source.ayah === ref.qunbul.ayah && x.source.word === ref.qunbul.word - 1)).toHaveLength(1);
      count++;
    }
    expect(count).toBe(13);
    console.log("Source-linked madd before doubled ta:", count);
  });
  it("checks the sourced sirat reading against matching print differences", () => {
    const rows = JSON.parse(readFileSync("src/riwayat/ibn-kathir/bazzi-qunbul-print-differences.json", "utf8")) as Array<{ surah: number; strength: "exact-skeleton" | "weak-skeleton"; target: GapReference; source: GapReference }>;
    const source = SELECTED_USUL.find(x => x.id === "sirat")!;
    expect(source.lines).toEqual([108, 109]);
    expect(source.bazzi).toEqual(["sad"]);
    expect(source.qunbul).toEqual(["sin"]);
    let count = 0;
    for (const row of rows) {
      if (!row.target || !row.source || row.strength !== "exact-skeleton") continue;
      const a = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", row.surah, row.target.ayah, row.target.word);
      if (!a.includes("صرط")) continue;
      const b = word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", row.surah, row.source.ayah, row.source.word);
      expect(b).toBe(a);
      const bPrint = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", row.surah, row.source.ayah, row.source.word);
      const aPrint = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", row.surah, row.target.ayah, row.target.word);
      expect(bPrint).toContain("ۜ");
      expect(bPrint.replaceAll("ۜ", "")).toBe(aPrint);
      count++;
    }
    expect(count).toBeGreaterThan(10);
    console.log("Source-linked sirat print pairs:", count);
  });
  it("retains six stop-ya print questions for a mode-aware reader", () => {
    expect(QUNBUL_STOP_YA_PRINT_QUESTIONS).toHaveLength(6);
    for (const ref of QUNBUL_STOP_YA_PRINT_QUESTIONS) {
      const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", ref.surah, ref.ayah, ref.word);
      const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", ref.surah, ref.ayah, ref.word);
      expect(a).toMatch(/[\u064d\u0656]/u);
      expect(b).toContain("ۦ");
      expect(b).not.toMatch(/[\u064d\u0656]/u);
      expect(ref.lines).toEqual([794]);
    }
  });
  it("anchors both words of the al-Araf nun and lanata difference", () => {
    const source = SELECTED_FARSH.find(x => x.id === "anna-lanata-araf")!;
    expect(source.lines).toEqual([686]);
    expect(source.bazzi).toEqual(["nun-shadda-lanata-fath"]);
    expect(source.qunbul).toEqual(["nun-sukun-lanatu-damma"]);
    expect(REVIEWED_PRINT_SITES.filter(x => x.entry === "anna-lanata-araf")).toHaveLength(2);
    const differences = JSON.parse(readFileSync("src/riwayat/ibn-kathir/bazzi-qunbul-print-differences.json", "utf8")) as Array<{ surah: number; strength: string; target: GapReference; source: GapReference }>;
    for (const ref of REVIEWED_PRINT_SITES.filter(x => x.entry === "anna-lanata-araf")) expect(differences.filter(x => x.surah === ref.surah && x.strength === "exact-skeleton" &&
      x.target.ayah === ref.bazzi.ayah && x.target.word === ref.bazzi.word &&
      x.source.ayah === ref.qunbul.ayah && x.source.word === ref.qunbul.word)).toHaveLength(1);
    const first = REVIEWED_PRINT_SITES[0]!, second = REVIEWED_PRINT_SITES[1]!;
    expect(rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", 7, 43, first.bazzi.word)).toBe("أَنَّ");
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 7, 43, first.qunbul.word)).toBe("أَن");
    expect(rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", 7, 43, second.bazzi.word)).toBe("لَعۡنَةَ");
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 7, 43, second.qunbul.word)).toBe("لَّعۡنَةُ");
  });
  it("checks all named diya and yais print pairs against their source entries", () => {
    const differences = JSON.parse(readFileSync("src/riwayat/ibn-kathir/bazzi-qunbul-print-differences.json", "utf8")) as Array<{ surah: number; target: GapReference; source: GapReference }>;
    for (const [id, expected] of [["diya", 3], ["yais-forms", 5]] as const) {
      const sites = REVIEWED_PRINT_SITES.filter(x => x.entry === id);
      const reading = SELECTED_FARSH.find(x => x.id === id)!;
      expect(sites).toHaveLength(expected);
      for (const site of sites) {
        expect(site.lines).toEqual(reading.lines);
        expect(differences.filter(x => x.surah === site.surah && x.target.ayah === site.bazzi.ayah && x.target.word === site.bazzi.word && x.source.ayah === site.qunbul.ayah && x.source.word === site.qunbul.word)).toHaveLength(1);
        const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", site.surah, site.bazzi.ayah, site.bazzi.word);
        const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
        if (id === "diya") { expect(a).toContain("ي"); expect(b).toContain("ئ"); }
        else { expect(a.normalize("NFD")).not.toContain("ٔ"); expect(b.normalize("NFD")).toContain("ٔ"); }
      }
    }
  });
  it("checks Saba, khushub and al-musaytirun against both prints", () => {
    const sites = REVIEWED_PRINT_SITES.filter(x => ["saba-naml-saba", "khushub", "al-musaytirun"].includes(x.entry));
    expect(sites).toHaveLength(4);
    for (const site of sites) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", site.surah, site.bazzi.ayah, site.bazzi.word);
      const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
      if (site.entry === "saba-naml-saba") { expect(a).toContain("أَ"); expect(b).toContain("أۡ"); }
      else if (site.entry === "khushub") { expect(a).toContain("شُ"); expect(b).toContain("شۡ"); }
      else { expect(b.replace("ۜ", "")).toBe(a); }
    }
  });
  it("anchors nine named possessive-ya differences to their sourced readings", () => {
    expect(REVIEWED_IDAFA_PRINT_SITES).toHaveLength(9);
    const differences = JSON.parse(readFileSync("src/riwayat/ibn-kathir/bazzi-qunbul-print-differences.json", "utf8")) as Array<{ surah: number; target: GapReference; source: GapReference }>;
    for (const ref of REVIEWED_IDAFA_PRINT_SITES) {
      const source = IDAFA_SITES.find(x => x.surah === ref.surah && x.phrase === ref.phrase)!;
      expect(source).toBeDefined();
      expect(source.bazzi).not.toEqual(source.qunbul);
      expect(differences.filter(x => x.surah === ref.surah && x.target.ayah === ref.ayah && x.target.word === ref.word && x.source.ayah === ref.ayah && x.source.word === ref.word)).toHaveLength(1);
      const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", ref.surah, ref.ayah, ref.word);
      const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", ref.surah, ref.ayah, ref.word);
      const withFath = source.bazzi[0] === "fath" ? a : b;
      const withSukun = source.bazzi[0] === "fath" ? b : a;
      expect(withFath).toContain("يَ");
      expect(withFath.replace("يَ", "ي")).toBe(withSukun);
    }
  });
  it("checks la-anatakum, saqayha and the two suq print pairs", () => {
    const sites = REVIEWED_PRINT_SITES.filter(x => ["la-anatakum", "saqayha", "suq"].includes(x.entry));
    expect(sites).toHaveLength(4);
    for (const site of sites) {
      expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
      const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", site.surah, site.bazzi.ayah, site.bazzi.word);
      const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
      expect(a).not.toBe(b);
      expect(b.normalize("NFD")).toContain("ٔ");
    }
  });
  it("anchors the five added-ya transmitter differences", () => {
    expect(REVIEWED_ZAIDA_PRINT_SITES).toHaveLength(5);
    for (const ref of REVIEWED_ZAIDA_PRINT_SITES) {
      const reading = YA_ZAWAID.find(x => x.surah === ref.surah && x.phrase === ref.phrase)!;
      expect(reading[ref.retainedBy].connected).toEqual(["retained"]);
      const other = ref.retainedBy === "bazzi" ? "qunbul" : "bazzi";
      expect(reading[other].connected).toEqual(["omitted"]);
      const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", ref.surah, ref.ayah, ref.word);
      const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", ref.surah, ref.ayah, ref.word);
      expect(ref.retainedBy === "bazzi" ? a : b).toContain("ۦ");
      expect(ref.retainedBy === "bazzi" ? b : a).not.toContain("ۦ");
    }
  });
  it("checks the named hayya, irkab, lam, sahab, bunayya and allai differences", () => {
    const ids = ["yahya-man-hayya", "irkab-maana", "liyaqdu-tafathahum", "sahab-zulumat", "ya-bunayya-aqim", "allai"];
    const sites = REVIEWED_PRINT_SITES.filter(x => ids.includes(x.entry));
    expect(sites).toHaveLength(10);
    const differences = JSON.parse(readFileSync("src/riwayat/ibn-kathir/bazzi-qunbul-print-differences.json", "utf8")) as Array<{ surah: number; target: GapReference; source: GapReference }>;
    for (const site of sites) {
      const sourceLines = site.entry === "allai" ? ALLAI.lines :
        (SELECTED_FARSH.find(x => x.id === site.entry) ?? SELECTED_USUL.find(x => x.id === site.entry))?.lines;
      expect(sourceLines).toEqual(site.lines);
      expect(differences.filter(x => x.surah === site.surah && x.target.ayah === site.bazzi.ayah && x.target.word === site.bazzi.word && x.source.ayah === site.qunbul.ayah && x.source.word === site.qunbul.word)).toHaveLength(1);
      const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", site.surah, site.bazzi.ayah, site.bazzi.word);
      const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
      expect(a).not.toBe(b);
      if (site.entry === "allai") { expect(a).toContain("يۡ"); expect(b.normalize("NFD")).toContain("ٕ"); }
      if (site.entry === "yahya-man-hayya") { expect(a).toContain("ۧ"); expect(b).toContain("يّ"); }
      if (site.entry === "liyaqdu-tafathahum") { expect(a).toContain("لۡ"); expect(b).toContain("لِ"); }
      if (site.entry === "sahab-zulumat") { expect(a).not.toMatch(/[\u064b-\u064d\u0656\u0657\u065e]/u); expect(b).toMatch(/[\u064b-\u064d\u0656\u0657\u065e]/u); }
      if (site.entry === "ya-bunayya-aqim") { expect(a).toContain("يّ"); expect(b).toContain("يۡ"); }
    }
  });
  it("checks lin-length notation and preserves the final-alif encoding question", () => {
    const site = REVIEWED_PRINT_SITES.find(x => x.entry === "alladhaynni-lin")!;
    const source = SELECTED_FARSH.find(x => x.id === site.entry)!;
    expect(source.lines).toEqual(site.lines);
    expect(source.bazzi).toEqual(["lin-6", "lin-4"]);
    const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", site.surah, site.bazzi.ayah, site.bazzi.word);
    const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", site.surah, site.qunbul.ayah, site.qunbul.word);
    expect(b.replace("ٓ", "")).toBe(a);
    const question = PRINT_ENCODING_QUESTIONS[0]!;
    const bazzi = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", question.surah, question.ayah, question.word);
    const qunbul = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", question.surah, question.ayah, question.word);
    expect(qunbul.replace("ٰ", "")).toBe(bazzi);
    expect(question.status).toBe("final-yeh-alif-encoding-unresolved");
  });
  it("identifies the two stop-sign-only print differences", () => {
    expect(STRUCTURAL_PRINT_DIFFERENCES).toHaveLength(2);
    for (const ref of STRUCTURAL_PRINT_DIFFERENCES) {
      const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", ref.surah, ref.ayah, ref.word);
      const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", ref.surah, ref.ayah, ref.word);
      expect(ref.signEdition === "bazzi" ? a.replace(ref.sign, "") : b.replace(ref.sign, "")).toBe(ref.signEdition === "bazzi" ? b : a);
    }
  });
  it("documents the Qunbul print slip in the second verb of al-Nisa", () => {
    const slip = PRINT_SLIPS[0]!;
    expect(slip.lines).toEqual([610]);
    expect(SELECTED_FARSH.find(x => x.id === slip.entry)?.qunbul).toEqual(["both-passive-zay-kasra-first-doubled-second-single"]);
    expect(rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", 4, 135, 13)).toBe("أُنزِلَ");
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 4, 135, 13)).toBe("أُنِزَلَ");
  });
  it("retains an explicit list of print-difference pairs still awaiting review", () => {
    type Pair = { surah: number; strength: "exact-skeleton" | "weak-skeleton"; target: GapReference; source: GapReference };
    const rows = JSON.parse(readFileSync("src/riwayat/ibn-kathir/bazzi-qunbul-print-differences.json", "utf8")) as Pair[];
    const key = (surah: number, ref: GapReference) => `${surah}:${ref.ayah}:${ref.word}`;
    const reviewed = new Set<string>();
    for (const anchor of [...REVIEWED_SAME_FATH_FIRST_WORDS, ...REVIEWED_SAME_VOWEL_OTHER_FIRST_WORDS, ...REVIEWED_SAME_VOWEL_WEAK]) {
      reviewed.add(key(anchor.surah, { ayah: anchor.bazzi.ayah, word: anchor.bazzi.word + 1 }));
    }
    for (const [surah, ayah, index] of [[2, 243, 13], [7, 68, 21]] as const) reviewed.add(key(surah, { ayah, word: index }));
    for (const ref of [...REVIEWED_BAZZI_QUNBUL_WEAK, ...REVIEWED_SAME_VOWEL_WEAK]) reviewed.add(key(ref.surah, ref.bazzi));
    for (const ref of REVIEWED_PRINT_SITES) reviewed.add(key(ref.surah, ref.bazzi));
    for (const ref of STRUCTURAL_PRINT_DIFFERENCES) reviewed.add(key(ref.surah, { ayah: ref.ayah, word: ref.word }));
    for (const ref of [...REVIEWED_IDAFA_PRINT_SITES, ...REVIEWED_ZAIDA_PRINT_SITES]) reviewed.add(key(ref.surah, { ayah: ref.ayah, word: ref.word }));
    for (const ref of BAZZI_TA_SITES) {
      reviewed.add(key(ref.surah, ref.bazzi));
      if (ref.bazzi.word === 0) continue;
      const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", ref.surah, ref.bazzi.ayah, ref.bazzi.word - 1);
      const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", ref.surah, ref.qunbul.ayah, ref.qunbul.word - 1);
      if (a.includes("ٓ") && a.replace("ٓ", "") === b) reviewed.add(key(ref.surah, { ayah: ref.bazzi.ayah, word: ref.bazzi.word - 1 }));
    }
    for (const slip of PRINT_SLIPS) reviewed.add(key(slip.surah, slip.comparison.bazzi));
    for (const row of rows) {
      if (row.strength !== "exact-skeleton") continue;
      const w = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", row.surah, row.target.ayah, row.target.word);
      if (w.includes("صرط") || w.includes("خطوت") || w === "هانتم") reviewed.add(key(row.surah, row.target));
    }
    const remaining = rows.filter(row => !reviewed.has(key(row.surah, row.target)));
    expect(remaining).toHaveLength(7);
    expect(remaining.every(row => row.strength === "exact-skeleton")).toBe(true);
    if (process.env.IBN_KATHIR_WRITE_PRINT_REVIEW === "1") {
      writeFileSync("src/riwayat/ibn-kathir/unreviewed-print-differences.json", JSON.stringify(remaining, null, 2) + "\n");
    }
  });
  it("checks the source-linked words against both external editions", () => {
    const expected = [["ليذيقهم", "لنذيقهم"], ["لتنذر", "لينذر"]];
    for (const [i, entry] of REVIEWED_BAZZI_QUNBUL.entries()) {
      const source = SELECTED_FARSH.find(x => x.id === entry.entry);
      expect(source?.lines).toEqual(entry.lines);
      expect(word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word)).toBe(expected[i]![0]);
      expect(word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word)).toBe(expected[i]![1]);
    }
  });
});
