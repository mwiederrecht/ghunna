import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { HAMZA_FAMILY } from "../src/chars.js";

const path = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
// Check the source-described feature at each shared word independently of
// the separate literal equality and location checks.
const checks: Record<string, Array<[string, "vowel" | "tanwin" | "sukun" | "shadda" | "present", unknown]>> = {
  atuhajjuni: [["ن", "shadda", true], ["ن", "vowel", "kasra"]], farihin: [["ٰ", "present", true]],
  khuluq: [["خ", "vowel", "damma"], ["ل", "vowel", "damma"]], alaykah: [["ل", "sukun", true], ["ء", "vowel", "fatha"], ["ة", "vowel", "kasra"]],
  asra: [["أ", "vowel", "fatha"], ["س", "sukun", true]], "yudaaf-shared": [["ي", "vowel", "damma"], ["ٰ", "present", true], ["ع", "vowel", "fatha"], ["ع", "shadda", false]],
  aladhabu: [["ب", "vowel", "damma"]], watamal: [["ت", "present", true]], nutiha: [["ن", "present", true]], yahillu: [["ي", "present", true]], kabiran: [["ب", "present", true], ["ث", "present", false]],
  yawmiidhin: [["م", "vowel", "kasra"]], faza: [["ع", "tanwin", "kasr"]], yawmaidhin: [["م", "vowel", "fatha"]],
  hayta: [["ه", "vowel", "fatha"], ["ي", "sukun", true], ["ت", "vowel", "fatha"]],
  sayyiuhu: [["ئ", "vowel", "damma"], ["ه", "vowel", "damma"]], "wa-inna-shared": [["إ", "vowel", "kasra"]],
  allai: [["ء", "vowel", "kasra"], ["ي", "present", true]], baid: [["ٰ", "present", true], ["ع", "shadda", false]],
  saddaqa: [["د", "shadda", true]], waqilihi: [["ل", "vowel", "kasra"], ["ه", "vowel", "kasra"]],
  zilalin: [["ظ", "vowel", "kasra"], ["ٰ", "present", true]],
  yakhissimun: [["خ", "vowel", "kasra"], ["ص", "shadda", true]], shughul: [["غ", "vowel", "damma"]],
  jibillan: [["ج", "vowel", "kasra"], ["ب", "vowel", "kasra"], ["ل", "shadda", true]],
  nunakkishu: [["ن", "vowel", "damma"], ["ك", "vowel", "kasra"], ["ك", "shadda", true]],
  liyundhira: [["ي", "present", true]], yunzafun: [["ز", "vowel", "fatha"]], yunzifuun: [["ز", "vowel", "kasra"]],
  falhaqqu: [["ق", "vowel", "damma"]], tamurunni: [["ن", "shadda", true], ["ن", "vowel", "kasra"]],
  futihat: [["ت", "shadda", false]], nahisatin: [["ح", "vowel", "kasra"]], yasiddun: [["ص", "vowel", "kasra"]],
  aalihatuna: [["ء", "vowel", "fatha"], ["أ", "vowel", "fatha"], ["ٰ", "present", true]],
  "yalamun-shared": [["ي", "present", true]], fatiluhu: [["ت", "vowel", "kasra"]], liyajzi: [["ي", "present", true]],
  "was-saah": [["ة", "vowel", "damma"]], ataidanini: [["ن", "shadda", false]], yura: [["ي", "vowel", "damma"]],
  masakinu: [["ن", "vowel", "damma"]], lituminu: [["ت", "present", true]], watuazziru: [["ت", "present", true]],
  watuwaqqiru: [["ت", "present", true]], watusabbihu: [["ت", "present", true]], fasayutihi: [["ي", "present", true]],
  judur: [["ج", "vowel", "damma"], ["د", "vowel", "damma"]], yafsilu: [["ي", "vowel", "fatha"], ["ف", "sukun", true], ["ص", "vowel", "kasra"], ["ص", "shadda", false]],
  "tuminun-shared": [["ت", "present", true]], saala: [["أ", "vowel", "fatha"]], yaslukhu: [["ي", "present", true]], "qul-shared": [["ق", "vowel", "damma"]],
  wanisfahu: [["ف", "vowel", "fatha"]], wathuluthahu: [["ث", "vowel", "fatha"]], "rabbi-shared": [["ب", "vowel", "kasra"]], arrahmani: [["ن", "vowel", "kasra"]],
  fatanfaahu: [["ع", "vowel", "fatha"]], faadalaka: [["د", "shadda", false]], latarkabunna: [["ب", "vowel", "damma"]],
  tukrimun: [["ت", "present", true]], tahaddun: [["ت", "present", true], ["ح", "vowel", "fatha"], ["ٰ", "present", true]],
  watakulun: [["ت", "present", true]], watuhibbun: [["ت", "present", true]], yuadhdhib: [["ذ", "vowel", "kasra"]], yuthiqu: [["ث", "vowel", "kasra"]],
  lahab: [["ه", "vowel", "fatha"]], hammalata: [["ة", "vowel", "fatha"]],
  mukhlasan: [["ل", "vowel", "fatha"]], liyudill: [["ي", "vowel", "damma"]],
  mirfaqan: [["م", "vowel", "kasra"], ["ف", "vowel", "fatha"]], "minha-shared": [["ه", "vowel", "fatha"]],
  yubdil: [["ب", "sukun", true], ["د", "shadda", false]], tashaqqaqu: [["ش", "shadda", false]],
  watawakkal: [["و", "present", true]], "anna-shared": [["أ", "vowel", "fatha"]], "yushrikun-shared": [["ي", "present", true]],
  iddaraka: [["ٱ", "present", true], ["د", "shadda", true], ["د", "vowel", "fatha"], ["ٰ", "present", true]],
  yusdir: [["ي", "vowel", "damma"], ["د", "vowel", "kasra"]], yusaddiquni: [["ق", "vowel", "damma"]],
  "yurjaun-shared": [["ي", "vowel", "damma"], ["ج", "vowel", "fatha"]], waliyatamattau: [["ل", "vowel", "kasra"]],
  yanfau: [["ي", "present", true]], walbahru: [["ر", "vowel", "damma"]], khalaqahu: [["ل", "vowel", "fatha"]],
  tuzahirun: [["ت", "vowel", "damma"], ["ظ", "shadda", false], ["ه", "shadda", false], ["ه", "vowel", "kasra"]],
  yuzahirun: [["ي", "vowel", "damma"], ["ظ", "shadda", false], ["ه", "shadda", false], ["ه", "vowel", "kasra"]],
  uswah: [["أ", "vowel", "damma"]], qarna: [["ق", "vowel", "fatha"]], khatam: [["ت", "vowel", "fatha"]],
  "yakun-shared": [["ي", "present", true]], dhurriyyatahum: [["ت", "vowel", "fatha"], ["ٰ", "present", false]],
  dhurriyyatuhum: [["ت", "vowel", "damma"], ["ٰ", "present", false]], "taqulu-shared": [["ت", "present", true]],
  yulhidun: [["ي", "vowel", "damma"], ["ح", "vowel", "kasra"]], wayadharuhum: [["ي", "vowel", "fatha"], ["ر", "vowel", "damma"]],
  nafu: [["ن", "vowel", "fatha"], ["ف", "vowel", "damma"]], nuadhdhib: [["ن", "vowel", "damma"], ["ذ", "vowel", "kasra"]], taifatan: [["ة", "vowel", "fatha"]],
  karhan: [["ك", "vowel", "fatha"]], kurhan: [["ك", "vowel", "damma"]], aqadat: [["ٰ", "present", false]],
  bukhl: [["ب", "vowel", "damma"], ["خ", "sukun", true]],
  yubashshir: [["ي", "vowel", "damma"], ["ب", "vowel", "fatha"], ["ش", "shadda", true]],
  nubashshir: [["ن", "vowel", "damma"], ["ب", "vowel", "fatha"], ["ش", "shadda", true]],
  tubashshir: [["ت", "vowel", "damma"], ["ب", "vowel", "fatha"], ["ش", "shadda", true]],
  "ha-antum": [["ٰ", "present", true], ["أ", "present", true]],
  walakinna: [["ن", "shadda", true], ["ن", "vowel", "fatha"]],
  "ash-shayatina": [["ن", "vowel", "fatha"]], nansakh: [["ن", "vowel", "fatha"], ["س", "vowel", "fatha"]],
  nunsiha: [["ن", "vowel", "damma"], ["س", "vowel", "kasra"]], ghurfah: [["غ", "vowel", "damma"]],
  daf: [["د", "vowel", "fatha"], ["ف", "sukun", true], ["ٰ", "present", false]],
  bayun: [["ع", "tanwin", "damm"]], khullatun: [["ة", "tanwin", "damm"]], shafaatun: [["ة", "tanwin", "damm"]],
  khilalun: [["ل", "tanwin", "damm"]], laghwun: [["و", "tanwin", "damm"]], tathimun: [["م", "tanwin", "damm"]],
  nunshizuha: [["ز", "vowel", "damma"]], yatasannah: [["ه", "sukun", true]], tasaddaqu: [["ص", "shadda", false]],
  "turjaun-shared": [["ت", "vowel", "damma"], ["ج", "vowel", "fatha"]],
  tijaratan: [["ة", "tanwin", "fath"]], hadiratan: [["ة", "tanwin", "fath"]],
  tusawwa: [["ت", "vowel", "damma"]], "as-salam": [["ٰ", "present", true]],
  ghayru: [["ر", "vowel", "damma"]], yusliha: [["ي", "vowel", "damma"], ["ص", "sukun", true], ["ل", "vowel", "kasra"]],
  "nazzala-shared": [["ن", "vowel", "fatha"], ["ز", "vowel", "fatha"]],
  "anzala-shared": [["أ", "vowel", "fatha"], ["ز", "vowel", "fatha"]],
  "wa-yaqulu": [["و", "present", true], ["ل", "vowel", "damma"]],
  kaffarah: [["ة", "tanwin", "damm"]], "taamu-kaffarah": [["م", "vowel", "damma"]],
  darajatin: [["ت", "tanwin", "kasr"]], iqtidih: [["ه", "sukun", true]],
  qubulan: [["ق", "vowel", "damma"], ["ب", "vowel", "damma"]],
  kalimatu: [["ٰ", "present", false]], qiyaman: [["ق", "vowel", "kasra"], ["ي", "vowel", "fatha"], ["ي", "shadda", false]],
  tukhrajun: [["ت", "vowel", "damma"], ["ر", "vowel", "fatha"]], laanatu: [["ة", "vowel", "damma"]],
  dakkaa: [["ء", "vowel", "fatha"]], birisalati: [["ٰ", "present", true]], yudahiun: [["ه", "vowel", "kasra"], ["ء", "vowel", "damma"]],
  tasalni: [["ل", "sukun", true], ["ن", "shadda", false]], kudhibu: [["ذ", "shadda", false]],
  yusqa: [["ي", "present", true]], yuthbitu: [["ث", "sukun", true], ["ب", "shadda", false]],
  "al-kuffar": [["ٰ", "present", true]], "yahdi-shared": [["ي", "vowel", "fatha"], ["د", "vowel", "kasra"]],
  zan: [["ع", "sukun", true]], thamar: [["ث", "vowel", "fatha"], ["م", "vowel", "fatha"]], uqban: [["ق", "sukun", true]],
  yajuj: [["أ", "sukun", true]], majuj: [["أ", "sukun", true]], tuwa: [["و", "tanwin", "fath"]],
  mahdan: [["ه", "sukun", true], ["ٰ", "present", false]], hadhirun: [["ٰ", "present", true]],
  bishihabin: [["ب", "tanwin", "kasr"]],
};
it.skipIf(!existsSync(path))("checks features in the additional source-cited shared farsh readings", () => {
  const rows: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const verses = new Map(rows.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const failures: string[] = [];
  const selected = SHUBAH_FARSH.filter((e) => checks[e.word]);
  expect(selected.length).toBe(215);
  for (const entry of selected) {
    const ref = `${entry.surah}:${entry.ayah}:${entry.word}`;
    const text = verses.get(`${entry.surah}:${entry.ayah}`)!.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
    const word = tokenizeKfgqpcUthmani(text).words[entry.wordIndex]!;
    for (const [base, key, expected] of checks[entry.word]!) {
      const matches = word.letters.filter((l) => l.base === base.codePointAt(0));
      const letter = ((entry.word === "bishihabin" && base === "ب") || (entry.word === "khilalun" && base === "ل") || (entry.word === "bukhl" && base === "ب") || (entry.word === "wathuluthahu" && base === "ث")) ? matches.at(-1) : matches[0];
      const value = key === "present" ? !!letter : letter?.[key];
      if (value !== expected) failures.push(`${ref}:${base}:${key}=${String(value)} expected ${String(expected)}`);
    }
    if (entry.word === "nunakkishu" && word.letters.filter((l) => l.base === "ن".codePointAt(0))[1]?.vowel !== "fatha") failures.push(`${ref}:second nun`);
    if (entry.word === "ataidanini" && word.letters.filter((l) => l.base === "ن".codePointAt(0) && !l.shadda).length !== 2) failures.push(`${ref}:two distinct nuns`);
    if (entry.word === "nunsiha" && word.letters.some((l) => HAMZA_FAMILY.has(l.base))) failures.push(`${ref}:unexpected hamzah`);
    if (entry.word === "birisalati" && !word.letters.some((l, i) => l.base === "ل".codePointAt(0) && word.letters[i + 1]?.base === "ٰ".codePointAt(0))) failures.push(`${ref}:missing alif after lam`);
    if (entry.word === "yudahiun" && !word.letters.some((l) => HAMZA_FAMILY.has(l.base))) failures.push(`${ref}:missing hamzah`);
  }
  expect(failures).toEqual([]);
});
