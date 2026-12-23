/** Shared manifests: each name is verified by its corresponding full-difference test. */
export const personOnly = new Set([
  "liyunzira", "nahshuruhum", "naqulu", "takun-maytah", "yalamun", "tahsabanna",
  "tazighu", "nufassilu", "najaalu", "yamalun-final-hud", "tuqidun", "nunbitu", "tajhadun",
  "yastawi-zulumat", "taqulun", "yusabbihu", "yatihim", "tadun", "tuqad", "taraw",
  "yafalun", "taghli", "tuminun", "yutaqabbalu", "yutajawazu",
  "layabluwannakum", "yalama", "yabluwa", "yaqulu", "yamalun-munafiqun", "tumna",
  "yamalun-after-bighafil", "am-yaqulun", "nuwaffihim", "tabghuna", "turjauna", "tafaalu",
  "tukfaruhu", "tajmauna", "yakun", "nutihim", "yukhfun", "yulinun", "yurjaun",
  "yaqilun", "liyubayyinunna", "yaktumunahu", "liyastabin", "nukaffiru", "linuhsinakum", "yastatiun",
]);

export const contrasts: Record<string, "base" | "vowel" | "tanwin" | "shadda"> = {
  talaqqaf: "shadda", ladunni: "shadda", udkhulu: "base", amrahu: "vowel", "atuni-after-radman": "base", "atuni-after-qala": "base",
  tunazzalu: "base", liyuwaf: "shadda", faamiyat: "vowel",
  sawaun: "tanwin", sinwanin: "tanwin", jibril: "base", musadah: "base", tanaush: "base",
  ustukhlifa: "vowel", nasb: "vowel", umudin: "vowel", daban: "vowel", mutimm: "tanwin",
  yanshau: "vowel", tassaqat: "vowel", mujraha: "vowel",
  fayashtakum: "vowel", manzilan: "vowel", yazhar: "vowel", sudfayn: "vowel", tahtaha: "vowel",
  yalqawn: "vowel", yasmaun: "shadda", hamalna: "vowel", jazau: "tanwin", musakhkharat: "vowel",
  wadaatu: "vowel", yathurna: "shadda", yadillu: "vowel", yarjiu: "vowel", lakhusifa: "vowel",
  qarh: "vowel", yaslawna: "vowel", fitnatahum: "vowel", nakunu: "vowel", arjulikum: "vowel", aqadtum: "shadda",
  ahalla: "vowel", ahsanna: "vowel", yasrif: "vowel", hurrima: "vowel", yudkhalun: "vowel", ustuhikka: "vowel",
  shanaan: "vowel", yughshi: "shadda", munzal: "shadda", "mayyit-indefinite": "shadda",
  salawatika: "vowel", juruf: "vowel",
  tuqattaa: "vowel", yihiddi: "vowel", nunajji: "shadda", "kulli-zawjayn": "tanwin", thamud: "tanwin",
  yaqubu: "vowel", saidu: "vowel", "in-kullan": "shadda", zarin: "tanwin", nakhilin: "tanwin",
  raqin: "shadda", wariqikum: "vowel", utiyyan: "vowel", jithiyyan: "vowel", siliyyan: "vowel", nujuma: "vowel",
  yanfatirna: "shadda", "inna-hadhani": "shadda", turda: "vowel", yuqatilun: "vowel", "rabbi-after-qul": "shadda",
  alimu: "vowel", "arbaa-shahadat": "vowel",
  "al-khamisah": "vowel", "ghayra-uli": "vowel", yusabbah: "vowel", liyubdilannahum: "shadda",
  yudaafu: "vowel", yakhludu: "vowel", "al-munshiat": "vowel", "al-musaddiqin": "shadda", "al-musaddiqat": "shadda",
  unshuzu: "vowel", fanshuzu: "vowel", "min-after-qawarir": "shadda", "al-birr": "vowel", musin: "shadda",
  litukmilu: "shadda", qadruhu: "vowel", wasiyyatan: "tanwin", juzan: "vowel", juzun: "vowel", niimma: "vowel",
  hajj: "vowel", nukadhdhibu: "vowel", khifyah: "vowel", arina: "vowel",
  baynakum: "vowel", harajan: "vowel", yarishun: "vowel", "ibna-ummi": "vowel",
  madhirah: "tanwin", yumsikun: "shadda", muhin: "tanwin", kayda: "vowel",
  silm: "vowel", nurahu: "vowel", matau: "vowel", ghayri: "vowel",
  malaikatu: "vowel", qadarna: "shadda", nasqikum: "vowel", uff: "tanwin", qustas: "vowel",
  mahlak: "vowel", ansanihi: "vowel", saddayn: "vowel", saddan: "vowel",
  nisyan: "vowel", "man-tahtaha": "vowel", "lakum-after-uff": "shadda",
  rajlik: "vowel",
  nukuran: "vowel", "thalatha-awrat": "vowel", yajalu: "vowel", "laka-after-yajal": "shadda",
  kisfan: "vowel", nazzala: "shadda", "ar-ruh": "vowel", "al-amin": "vowel", ruhbi: "vowel",
  "baynakum-mawadda": "vowel", munjuka: "shadda", alamin: "vowel", yattakhidhuha: "vowel",
  maqam: "vowel", alimin: "tanwin", "ar-rihu": "vowel", "al-kafur": "vowel",
  tanzilu: "vowel", faazazna: "shadda", "al-kawakib": "vowel", "allahu-rabbukum": "vowel",
  rabbukum: "vowel", rabb: "vowel", ghassaq: "shadda", "al-fasad": "vowel", faattaliu: "vowel",
  ahsanu: "vowel", alayhi: "vowel", mithlu: "vowel",
  urban: "vowel", balighun: "tanwin", nusuhan: "vowel", khudrin: "tanwin", tusla: "vowel",
  nazzaah: "tanwin", "rabbil-mashriq": "vowel", "ar-rijz": "vowel", nudhuran: "vowel", suirat: "shadda",
};

export const families = new Set(["buyut", "akhadh-ta", "rauf", "khutuwat", "uyun", "ghuyub", "shuyukh", "mut", "tadhakkarun", "makanat", "ridwan", "huzuwan", "kufuwan", "al-mayyit", "raa-inclination", "adra-inclination"]);

export const specificNames = new Set(["mubayyinah", "bunayya", "wa-inna-jinn", "zakariyya", "lulu-first-hamzah", "yuha-ilayhim", "yah-ibadi", "atani-naml", "imala-rama", "imala-ama", "imala-naa", "imala-har", "imala-ran"]);

export const haNames = new Set(["yuaddihi", "nuwallihi", "nuslihi", "nutihi-minha", "yattaqhi", "fihi-muhanan"]);
export const stopNames = new Set(["iwajan", "marqadina", "man-before-raq", "bal-before-ran", "zununa", "rasula", "sabila", "salasila", "qawarir-first", "qawarir-second"]);

export const soundNames = new Set(["yabsut", "bastatan", "mawaddatan", "al-musaytirun"]);

/** A source-described additional letter and the side on which it occurs. */
export const insertedLetters: Record<string, { side: "shubah" | "hafs"; base: string; last?: boolean }> = {
  amilat: { side: "hafs", base: "ه" }, tashtahi: { side: "hafs", base: "ه", last: true },
  jaana: { side: "shubah", base: "ٰ", last: true },
};
export const interrogativeNames = new Set(["ainna", "ainnakum", "ainnakum-ankabut", "ainna-lamughramun", "an-kana"]);
export const alifAndVowelNames = new Set(["qatalu", "asawirah", "masakinihim", "kitabihi", "lilkitab", "azman", "al-azm", "hifzan", "hirm", "risalatihi"]);
export const finalLongVowelNames = new Set(["yusa-biha", "yujaza"]);
export const lexicalShapeNames = new Set(["yassaadu", "hayıya", "nujji", "qul-rabbi", "qul-awalaw", "idha", "dabara"]);
export const complexShapeNames = new Set(["mikaal", "fadhanu", "al-awwalin", "risalatihi-anam", "aamantum", "bais", "murjaun", "lifityatihi", "liyasua", "ladunhi", "hamiyah", "durriun", "athari", "nimatan"]);

/** The source-described added long alif and the letter it follows. */
export const alifCases: Record<string, { side: "shubah" | "hafs"; after: string }> = {
  thamaratin: { side: "hafs", after: "ر" }, bayyinat: { side: "shubah", after: "ن" },
  mafazatihim: { side: "shubah", after: "ز" }, ashiratukum: { side: "shubah", after: "ر" },
  dhurriyyatina: { side: "hafs", after: "ي" }, "ayatun-singular": { side: "hafs", after: "ي" },
  bishahadatihim: { side: "hafs", after: "د" }, jimalatun: { side: "shubah", after: "ل" },
  fakihin: { side: "shubah", after: "ف" }, nakhirah: { side: "shubah", after: "ن" },
};
export const hamzaShapeNames = new Set(["asrarahum", "inna-after-muhin", "innaka", "interrogative-aajamiyy", "turjiu"]);
