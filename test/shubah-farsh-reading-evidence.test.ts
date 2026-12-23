import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, AIN, BEH, DAGGER_ALIF, DAD, DAL, FEH, GHAIN, HAH, HAMZA_FAMILY, HAMZAT_WASL, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, SMALL_YEH, TAH, TEH, TEH_MARBUTA, THEH, THAL, WAW, WAW_HAMZA, YEH, ZAH, ZAIN } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { contrasts, personOnly } from "./shubah-proof-cases.js";

const sPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
const hPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
it.skipIf(!existsSync(sPath) || !existsSync(hPath))("checks source-described readings for the cited al-Anʿām and al-Aʿrāf variants", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(sPath, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hPath, "utf8"));
  const sm = new Map(s.map((row) => [`${row.sura_no}:${row.aya_no}`, row.aya_text]));
  const hm = new Map(h.map((row) => [`${row.sora}:${row.aya_no}`, row.aya_text]));
  const names = new Set(["liyunzira", "baynakum", "munzal", "hurrima", "risalatihi-anam", "harajan", "yassaadu", "nahshuruhum", "naqulu", "takun-maytah", "yalamun", "yughshi", "ainnakum", "ainna", "aamantum", "talaqqaf", "yarishun", "ibna-ummi", "madhirah", "bais", "yumsikun", "shirkan", "muhin", "kayda", "inna-after-muhin", "hayıya", "tahsabanna", "silm", "mutimm", "nurahu"]);
  for (const name of ["ashiratukum", "yadillu", "salawatika", "murjaun", "juruf", "tuqattaa", "tazighu", "nufassilu", "matau", "yihiddi", "najaalu", "nunajji", "faamiyat", "kulli-zawjayn", "mujraha", "thamud", "yaqubu", "saidu", "in-kullan", "yarjiu", "yamalun-final-hud", "bunayya", "daban", "lifityatihi", "hifzan", "yuha-ilayhim", "zarin", "nakhilin", "sinwanin", "ghayri", "tuqidun", "tunazzalu", "malaikatu"]) names.add(name);
  for (const name of ["qadarna", "nunbitu", "nasqikum", "tajhadun", "uff", "qustas", "khalfaka", "iwajan", "marqadina", "man-before-raq", "raqin", "bal-before-ran", "wariqikum", "mahlak", "ansanihi", "saddayn", "saddan"]) names.add(name);
  for (const name of ["hamiyah", "jazau", "utiyyan", "jithiyyan", "siliyyan", "nisyan", "man-tahtaha", "tahtaha", "tassaqat"]) names.add(name);
  for (const name of ["yastawi-zulumat", "nujuma", "musakhkharat", "taqulun", "yusabbihu", "rajlik", "lakum-after-uff"]) names.add(name);
  for (const name of ["yanfatirna", "fayashtakum", "inna-hadhani", "hamalna", "innaka", "turda", "yatihim", "qul-rabbi", "rabbi-after-qul", "linuhsinakum", "nujji", "hirm", "lilkitab", "sawaun", "liyuwaf", "yuqatilun", "tadun"]) names.add(name);
  for (const name of ["azman", "al-azm", "manzilan", "alimu", "arbaa-shahadat", "al-khamisah", "ghayra-uli", "durriun", "tuqad", "yusabbah", "ustukhlifa", "liyubdilannahum"]) names.add(name);
  names.add("nukuran");
  for (const name of ["thalatha-awrat", "yajalu", "laka-after-yajal", "yastatiun", "yudaafu", "yakhludu", "dhurriyyatina", "yalqawn", "kisfan", "nazzala", "ar-ruh", "al-amin", "yukhfun", "yulinun", "atani-naml", "atuhu", "ruhbi", "lakhusifa", "taraw", "mawaddatan", "baynakum-mawadda", "ainnakum-ankabut", "munjuka", "ayatun-singular", "yurjaun", "alamin", "athari", "yattakhidhuha", "nimatan"]) names.add(name);
  for (const name of ["zununa", "rasula", "sabila", "maqam", "alimin", "ar-rihu", "masakinihim", "yujaza", "al-kafur", "amilat"]) names.add(name);
  for (const name of ["turjiu", "tanaush", "bayyinat", "tanzilu", "faazazna", "al-kawakib", "yasmaun", "allahu-rabbukum", "rabbukum", "rabb", "ghassaq", "mafazatihim", "yazhar", "al-fasad", "faattaliu"]) names.add(name);
  for (const name of ["udkhulu", "thamaratin", "yafalun", "yanshau", "qul-awalaw", "jaana", "asawirah", "tashtahi", "taghli", "tuminun", "yutaqabbalu", "ahsanu", "yutajawazu", "qatalu", "asrarahum", "layabluwannakum", "yalama", "yabluwa", "alayhi"]) names.add(name);
  for (const name of ["yaqulu", "mithlu", "al-musaytirun", "al-munshiat", "urban", "ainna-lamughramun", "al-musaddiqin", "al-musaddiqat", "unshuzu", "fanshuzu"]) names.add(name);
  for (const name of ["yamalun-munafiqun", "balighun", "amrahu", "nusuhan", "wa-inna-jinn", "salasila", "qawarir-first", "qawarir-second", "min-after-qawarir", "khudrin", "nakhirah", "fakihin", "tusla"]) names.add(name);
  names.add("ladunhi"); names.add("ladunni");
  names.add("maliki"); names.add("sirata");
  for (const name of ["yamalun-after-bighafil", "mikaal", "al-birr", "musin", "litukmilu", "yathurna", "qadruhu", "wasiyyatan", "yabsut", "juzan", "juzun", "niimma", "nukaffiru", "fadhanu", "nuwaffihim", "tabghuna", "turjauna", "hajj", "tafaalu", "tukfaruhu", "tajmauna", "yusa-biha", "al-awwalin", "yasrif", "fitnatahum", "nukadhdhibu", "nakunu", "yaqilun", "liyastabin", "khifyah", "bastatan", "liyasua", "sudfayn", "arina", "interrogative-aajamiyy", "an-kana"]) names.add(name);
  for (const name of ["atuni-after-radman", "atuni-after-qala", "innaha", "tamanna", "risalatihi", "ahalla", "ahsanna", "aqadtum", "arjulikum", "jibril", "mayyit-indefinite", "qarh", "shanaan", "ustuhikka", "wadaatu", "yaslawna", "yudkhalun", "am-yaqulun", "liyubayyinunna", "yaktumunahu", "yakun", "nutihim"]) names.add(name);
  for (const name of ["kitabihi", "nazzaah", "bishahadatihim", "nasb", "rabbil-mashriq", "ar-rijz", "idha", "dabara", "tumna", "nudhuran", "jimalatun", "suirat", "musadah", "umudin"]) names.add(name);
  for (const name of ["yakhdaun", "yakdhibun", "naghfir", "tazaharu", "tazahara", "tufaduhum", "fidyah", "taamu", "miskin", "fayudaifahu", "rabwah", "yuallimuhu", "tuallimun", "musawwimin", "tasaalun", "dafa"]) names.add(name);
  for (const name of [...Object.keys(contrasts), ...personOnly]) expect(names.has(name), `missing source direction check for ${name}`).toBe(true);
  const failures: string[] = [];
  for (const entry of SHUBAH_FARSH.filter((e) => names.has(e.word))) {
    const ref = `${entry.surah}:${entry.ayah}`;
    try {
    const get = (text: string) => tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "")).words[entry.wordIndex]!;
    const a = get(sm.get(ref)!), b = get(hm.get(ref)!);
    const letter = (word: typeof a, base: number) => word.letters.find((l) => l.base === base);
    const pair = (base: number, key: "vowel" | "shadda" | "sukun" | "tanwin", x: unknown, y: unknown) => {
      expect(letter(a, base)?.[key], ref).toBe(x); expect(letter(b, base)?.[key], ref).toBe(y);
    };
    if (["liyunzira", "nahshuruhum", "naqulu", "takun-maytah", "yalamun", "tahsabanna"].includes(entry.word)) {
      const first = (word: typeof a) => word.letters.find((l) => l.base === YEH || l.base === TEH || l.base === NOON)?.base;
      const shubahBase = entry.word === "liyunzira" || entry.word === "yalamun" ? YEH : entry.word === "takun-maytah" || entry.word === "tahsabanna" ? TEH : NOON;
      expect(first(a), ref).toBe(shubahBase);
      expect(first(b), ref).toBe(shubahBase === YEH ? TEH : YEH);
    } else if (["am-yaqulun", "liyubayyinunna", "yaktumunahu", "yakun", "nutihim"].includes(entry.word)) {
      const first = (word: typeof a) => word.letters.find((l) => l.base === YEH || l.base === TEH || l.base === NOON)?.base;
      const shu = entry.word === "nutihim" ? NOON : YEH;
      expect(first(a), ref).toBe(shu); expect(first(b), ref).toBe(shu === NOON ? YEH : TEH);
    } else if (entry.word === "jibril") {
      pair(JEEM, "vowel", "fatha", "kasra"); pair(REH, "vowel", "fatha", "kasra");
      const index = a.letters.findIndex((l) => HAMZA_FAMILY.has(l.base));
      expect(index, ref).toBeGreaterThanOrEqual(0); expect(a.letters[index]?.vowel, ref).toBe("kasra");
      expect(a.letters[index + 1]?.base, ref).toBe(LAM); expect(b.letters[index]?.base, ref).toBe(YEH);
    } else if (entry.word === "wadaatu") {
      pair(AIN, "sukun", true, false); pair(AIN, "vowel", null, "fatha"); pair(TEH, "vowel", "damma", null);
    } else if (entry.word === "qarh") pair(QAF, "vowel", "damma", "fatha");
    else if (entry.word === "yaslawna") pair(YEH, "vowel", "damma", "fatha");
    else if (entry.word === "ahalla") { pair(ALEF_HAMZA_ABOVE, "vowel", "fatha", "damma"); pair(HAH, "vowel", "fatha", "kasra"); }
    else if (entry.word === "ahsanna") { pair(ALEF_HAMZA_ABOVE, "vowel", "fatha", "damma"); pair(SAD, "vowel", "fatha", "kasra"); }
    else if (entry.word === "yudkhalun") { pair(YEH, "vowel", "damma", "fatha"); pair(KHAH, "vowel", "fatha", "damma"); }
    else if (entry.word === "shanaan") { pair(NOON, "sukun", true, false); pair(NOON, "vowel", null, "fatha"); }
    else if (entry.word === "arjulikum") pair(LAM, "vowel", "kasra", "fatha");
    else if (entry.word === "aqadtum") pair(QAF, "shadda", false, true);
    else if (entry.word === "ustuhikka") { pair(TEH, "vowel", "damma", "fatha"); pair(HAH, "vowel", "kasra", "fatha"); }
    else if (entry.word === "mayyit-indefinite") { pair(YEH, "sukun", true, false); pair(YEH, "shadda", false, true); }
    else if (entry.word === "baynakum") pair(NOON, "vowel", "damma", "fatha");
    else if (entry.word === "munzal") { pair(NOON, "vowel", null, "fatha"); pair(ZAIN, "shadda", false, true); }
    else if (entry.word === "hurrima") { pair(HAH, "vowel", "damma", "fatha"); pair(REH, "vowel", "kasra", "fatha"); }
    else if (entry.word === "risalatihi-anam" || entry.word === "risalatihi") pair(TEH, "vowel", "kasra", "fatha");
    else if (entry.word === "harajan") pair(REH, "vowel", "kasra", "fatha");
    else if (entry.word === "yassaadu") pair(AIN, "shadda", false, true);
    else if (entry.word === "yughshi") { pair(GHAIN, "vowel", "fatha", null); pair(SHEEN, "shadda", true, false); }
    else if (entry.word === "ainnakum" || entry.word === "ainna" || entry.word === "aamantum") {
      expect(a.letters.filter((l) => HAMZA_FAMILY.has(l.base)), ref).toHaveLength(2);
      expect(b.letters.filter((l) => HAMZA_FAMILY.has(l.base)), ref).toHaveLength(1);
    } else if (entry.word === "talaqqaf") { pair(LAM, "vowel", "fatha", null); pair(QAF, "shadda", true, false); }
    else if (entry.word === "yarishun") pair(REH, "vowel", "damma", "kasra");
    else if (entry.word === "ibna-ummi") pair(MEEM, "vowel", "kasra", "fatha");
    else if (entry.word === "madhirah") pair(TEH_MARBUTA, "tanwin", "damm", "fath");
    else if (entry.word === "yumsikun") { pair(SEEN, "shadda", false, true); pair(MEEM, "vowel", null, "fatha"); expect(letter(a, MEEM)?.sukun, ref).toBe(true); }
    else if (entry.word === "shirkan") pair(SHEEN, "vowel", "kasra", "damma");
    else if (entry.word === "muhin") pair(NOON, "tanwin", "damm", null);
    else if (entry.word === "kayda") pair(DAL, "vowel", "fatha", "kasra");
    else if (entry.word === "inna-after-muhin") {
      expect(letter(a, ALEF_HAMZA_BELOW), ref).toBeDefined(); expect(letter(b, ALEF_HAMZA_ABOVE), ref).toBeDefined();
    } else if (entry.word === "hayıya") {
      expect(a.letters.filter((l) => l.base === YEH).map((l) => l.vowel), ref).toEqual(["kasra", "fatha"]); expect(letter(b, YEH)?.shadda, ref).toBe(true);
    } else if (entry.word === "silm") pair(SEEN, "vowel", "kasra", "fatha");
    else if (entry.word === "nurahu") { pair(REH, "vowel", "fatha", "kasra"); pair(HEH, "vowel", "damma", "kasra"); }
    else if (entry.word === "mutimm") {
      const finalMim = (word: typeof a) => word.letters.filter((l) => l.base === MEEM).at(-1);
      expect(finalMim(a)?.tanwin, ref).toBe("damm"); expect(finalMim(b)?.tanwin, ref).toBeNull();
    }
    else if (entry.word === "ashiratukum") { expect(letter(a, DAGGER_ALIF), ref).toBeDefined(); expect(letter(b, DAGGER_ALIF), ref).toBeUndefined(); }
    else if (entry.word === "yadillu") { pair(YEH, "vowel", "fatha", "damma"); pair(DAD, "vowel", "kasra", "fatha"); }
    else if (entry.word === "salawatika") pair(WAW, "vowel", "fatha", null);
    else if (entry.word === "murjaun") { expect(a.letters.some((l) => HAMZA_FAMILY.has(l.base)), ref).toBe(true); expect(b.letters.some((l) => HAMZA_FAMILY.has(l.base)), ref).toBe(false); }
    else if (entry.word === "juruf") pair(REH, "vowel", null, "damma");
    else if (entry.word === "tuqattaa") pair(TEH, "vowel", "damma", "fatha");
    else if (["tazighu", "nufassilu", "najaalu", "yamalun-final-hud"].includes(entry.word)) {
      const base = entry.word === "tazighu" ? TEH : entry.word === "yamalun-final-hud" ? YEH : NOON;
      expect(a.letters.some((l) => l.base === base), ref).toBe(true);
      expect(b.letters.some((l) => l.base === (base === YEH ? TEH : YEH)), ref).toBe(true);
    }
    else if (entry.word === "matau") pair(AIN, "vowel", "damma", "fatha");
    else if (entry.word === "yihiddi") pair(YEH, "vowel", "kasra", "fatha");
    else if (entry.word === "nunajji") {
      pair(JEEM, "shadda", true, false);
      expect(a.letters.filter((l) => l.base === NOON)[1]?.vowel, ref).toBe("fatha");
      expect(b.letters.filter((l) => l.base === NOON)[1]?.vowel, ref).toBeNull();
    }
    else if (entry.word === "faamiyat") { pair(AIN, "vowel", "fatha", "damma"); pair(MEEM, "shadda", false, true); }
    else if (entry.word === "kulli-zawjayn") pair(LAM, "tanwin", null, "kasr");
    else if (entry.word === "mujraha") { pair(MEEM, "vowel", "damma", "fatha"); expect(letter(b, REH)?.hints, ref).toContain(0x06ea); }
    else if (entry.word === "thamud") pair(DAL, "tanwin", "fath", null);
    else if (entry.word === "yaqubu") pair(BEH, "vowel", "damma", "fatha");
    else if (entry.word === "saidu") pair(SEEN, "vowel", "fatha", "damma");
    else if (entry.word === "in-kullan") pair(NOON, "shadda", false, true);
    else if (entry.word === "yarjiu") { pair(YEH, "vowel", "fatha", "damma"); pair(JEEM, "vowel", "kasra", "fatha"); }
    else if (entry.word === "bunayya") {
      const finalYa = (word: typeof a) => word.letters.filter((l) => l.base === YEH).at(-1);
      expect(finalYa(a)?.vowel, ref).toBe("kasra"); expect(finalYa(b)?.vowel, ref).toBe("fatha");
    }
    else if (entry.word === "daban") {
      expect(a.letters.find((l) => HAMZA_FAMILY.has(l.base))?.sukun, ref).toBe(true);
      expect(b.letters.find((l) => HAMZA_FAMILY.has(l.base))?.vowel, ref).toBe("fatha");
    }
    else if (entry.word === "lifityatihi") { expect(a.letters.some((l) => l.base === TEH), ref).toBe(true); expect(b.letters.some((l) => l.base === NOON), ref).toBe(true); }
    else if (entry.word === "hifzan") pair(HAH, "vowel", "kasra", "fatha");
    else if (entry.word === "yuha-ilayhim") { expect(a.letters[0]?.base, ref).toBe(YEH); expect(b.letters[0]?.base, ref).toBe(NOON); pair(HAH, "vowel", "fatha", "kasra"); }
    else if (entry.word === "zarin" || entry.word === "nakhilin") pair(entry.word === "zarin" ? AIN : LAM, "tanwin", "kasr", "damm");
    else if (entry.word === "sinwanin") {
      const lastNun = (word: typeof a) => word.letters.filter((l) => l.base === NOON).at(-1);
      expect(lastNun(a)?.tanwin, ref).toBe("kasr"); expect(lastNun(b)?.tanwin, ref).toBe("damm");
    }
    else if (entry.word === "ghayri") pair(REH, "vowel", "kasra", "damma");
    else if (entry.word === "tuqidun") { expect(a.letters[0]?.base, ref).toBe(TEH); expect(b.letters[0]?.base, ref).toBe(YEH); }
    else if (entry.word === "tunazzalu") { expect(a.letters[0]?.base, ref).toBe(TEH); expect(b.letters[0]?.base, ref).toBe(NOON); pair(ZAIN, "vowel", "fatha", "kasra"); }
    else if (entry.word === "malaikatu") pair(TEH_MARBUTA, "vowel", "damma", "fatha");
    else if (entry.word === "qadarna") pair(DAL, "shadda", false, true);
    else if (entry.word === "nunbitu" || entry.word === "tajhadun") {
      expect(a.letters[0]?.base, ref).toBe(entry.word === "nunbitu" ? NOON : TEH); expect(b.letters[0]?.base, ref).toBe(YEH);
    }
    else if (entry.word === "nasqikum") pair(NOON, "vowel", "fatha", "damma");
    else if (entry.word === "uff") pair(FEH, "tanwin", null, "kasr");
    else if (entry.word === "qustas") pair(QAF, "vowel", "damma", "kasra");
    else if (entry.word === "khalfaka") pair(KHAH, "vowel", "fatha", "kasra");
    else if (["iwajan", "marqadina", "man-before-raq", "bal-before-ran"].includes(entry.word)) {
      expect(a.letters.flatMap((l) => l.hints), ref).not.toContain(0x06dc);
      expect(b.letters.flatMap((l) => l.hints), ref).toContain(0x06dc);
    }
    else if (entry.word === "raqin") pair(REH, "shadda", true, false);
    else if (entry.word === "wariqikum") pair(REH, "vowel", null, "kasra");
    else if (entry.word === "mahlak") {
      const lastLam = (word: typeof a) => word.letters.filter((l) => l.base === LAM).at(-1);
      expect(lastLam(a)?.vowel, ref).toBe("fatha"); expect(lastLam(b)?.vowel, ref).toBe("kasra");
    }
    else if (entry.word === "ansanihi") pair(HEH, "vowel", "kasra", "damma");
    else if (entry.word === "saddayn" || entry.word === "saddan") pair(SEEN, "vowel", "damma", "fatha");
    else if (entry.word === "hamiyah") { expect(letter(a, DAGGER_ALIF), ref).toBeDefined(); expect(b.letters.some((l) => HAMZA_FAMILY.has(l.base)), ref).toBe(true); }
    else if (entry.word === "jazau") {
      const hamza = (word: typeof a) => word.letters.find((l) => HAMZA_FAMILY.has(l.base));
      expect(hamza(a)?.vowel, ref).toBe("damma"); expect(hamza(b)?.tanwin, ref).toBe("fath");
    }
    else if (entry.word === "utiyyan" || entry.word === "jithiyyan" || entry.word === "siliyyan") pair(entry.word === "utiyyan" ? AIN : entry.word === "jithiyyan" ? JEEM : SAD, "vowel", "damma", "kasra");
    else if (entry.word === "nisyan") pair(NOON, "vowel", "kasra", "fatha");
    else if (entry.word === "man-tahtaha") pair(MEEM, "vowel", "fatha", "kasra");
    else if (entry.word === "tahtaha") {
      const secondTa = (word: typeof a) => word.letters.filter((l) => l.base === TEH)[1];
      expect(secondTa(a)?.vowel, ref).toBe("fatha"); expect(secondTa(b)?.vowel, ref).toBe("kasra");
    }
    else if (entry.word === "tassaqat") { pair(TEH, "vowel", "fatha", "damma"); pair(SEEN, "shadda", true, false); pair(QAF, "vowel", "fatha", "kasra"); }
    else if (["yastawi-zulumat", "taqulun", "yusabbihu"].includes(entry.word)) {
      const shubahBase = entry.word === "taqulun" ? TEH : YEH;
      expect(a.letters.find((l) => l.base === YEH || l.base === TEH)?.base, ref).toBe(shubahBase);
      expect(b.letters.find((l) => l.base === YEH || l.base === TEH)?.base, ref).toBe(shubahBase === TEH ? YEH : TEH);
    }
    else if (entry.word === "nujuma") pair(MEEM, "vowel", "fatha", "damma");
    else if (entry.word === "musakhkharat") {
      // Here the two texts encode tanwīn as a single vowel plus a small mīm.
      pair(TEH, "vowel", "kasra", "damma");
      expect(letter(a, TEH)?.hints, ref).toContain(0x06ed); expect(letter(b, TEH)?.hints, ref).toContain(0x06e2);
    }
    else if (entry.word === "rajlik") pair(JEEM, "vowel", null, "kasra");
    else if (entry.word === "lakum-after-uff") pair(LAM, "shadda", false, true);
    else if (entry.word === "yanfatirna") pair(TAH, "shadda", false, true);
    else if (entry.word === "fayashtakum") { pair(YEH, "vowel", "fatha", "damma"); pair(HAH, "vowel", "fatha", "kasra"); }
    else if (entry.word === "inna-hadhani") pair(NOON, "shadda", true, false);
    else if (entry.word === "hamalna") { pair(HAH, "vowel", "fatha", "damma"); pair(MEEM, "shadda", false, true); }
    else if (entry.word === "innaka") { expect(letter(a, ALEF_HAMZA_BELOW), ref).toBeDefined(); expect(letter(b, ALEF_HAMZA_ABOVE), ref).toBeDefined(); }
    else if (entry.word === "turda" || entry.word === "yuqatilun") pair(TEH, "vowel", entry.word === "turda" ? "damma" : "kasra", "fatha");
    else if (entry.word === "yatihim" || entry.word === "tadun") {
      expect(a.letters[0]?.base, ref).toBe(entry.word === "yatihim" ? YEH : TEH);
      expect(b.letters[0]?.base, ref).toBe(entry.word === "yatihim" ? TEH : YEH);
    }
    else if (entry.word === "qul-rabbi") pair(QAF, "vowel", "damma", "fatha");
    else if (entry.word === "rabbi-after-qul") pair(REH, "shadda", true, false);
    else if (entry.word === "linuhsinakum") { expect(a.letters[1]?.base, ref).toBe(NOON); expect(b.letters[1]?.base, ref).toBe(TEH); }
    else if (entry.word === "nujji") pair(JEEM, "shadda", true, false);
    else if (entry.word === "hirm") pair(HAH, "vowel", "kasra", "fatha");
    else if (entry.word === "lilkitab") {
      pair(KAF, "vowel", "kasra", "damma"); expect(letter(a, DAGGER_ALIF), ref).toBeDefined();
    }
    else if (entry.word === "sawaun") {
      const hamza = (word: typeof a) => word.letters.find((l) => HAMZA_FAMILY.has(l.base));
      expect(hamza(a)?.tanwin, ref).toBe("damm"); expect(hamza(b)?.tanwin, ref).toBe("fath");
    }
    else if (entry.word === "liyuwaf") {
      pair(LAM, "sukun", true, true);
      const secondWaw = (word: typeof a) => word.letters.filter((l) => l.base === WAW)[1];
      expect(secondWaw(a)?.vowel, ref).toBe("fatha"); expect(secondWaw(b)?.vowel, ref).toBeNull(); pair(FEH, "shadda", true, false);
    }
    else if (entry.word === "azman" || entry.word === "al-azm") pair(AIN, "vowel", "fatha", "kasra");
    else if (entry.word === "manzilan") { pair(MEEM, "vowel", "fatha", "damma"); pair(ZAIN, "vowel", "kasra", "fatha"); }
    else if (entry.word === "alimu") pair(MEEM, "vowel", "damma", "kasra");
    else if (entry.word === "arbaa-shahadat") pair(AIN, "vowel", "fatha", "damma");
    else if (entry.word === "al-khamisah") pair(TEH_MARBUTA, "vowel", "damma", "fatha");
    else if (entry.word === "ghayra-uli") pair(REH, "vowel", "fatha", "kasra");
    else if (entry.word === "durriun") { expect(a.letters.some((l) => HAMZA_FAMILY.has(l.base)), ref).toBe(true); expect(b.letters.some((l) => HAMZA_FAMILY.has(l.base)), ref).toBe(false); }
    else if (entry.word === "tuqad") { expect(a.letters[0]?.base, ref).toBe(TEH); expect(b.letters[0]?.base, ref).toBe(YEH); }
    else if (entry.word === "yusabbah") pair(BEH, "vowel", "fatha", "kasra");
    else if (entry.word === "ustukhlifa") { pair(TEH, "vowel", "damma", "fatha"); pair(LAM, "vowel", "kasra", "fatha"); }
    else if (entry.word === "liyubdilannahum") pair(DAL, "shadda", false, true);
    else if (entry.word === "nukuran") pair(KAF, "vowel", "damma", null);
    else if (entry.word === "thalatha-awrat") {
      const finalTha = (word: typeof a) => word.letters.filter((l) => l.base === THEH).at(-1);
      expect(finalTha(a)?.vowel, ref).toBe("fatha"); expect(finalTha(b)?.vowel, ref).toBe("damma");
    }
    else if (entry.word === "yajalu") pair(LAM, "vowel", "damma", null);
    else if (entry.word === "laka-after-yajal") pair(LAM, "shadda", false, true);
    else if (["yastatiun", "yukhfun", "yulinun", "taraw", "yurjaun"].includes(entry.word)) {
      const shubahBase = entry.word === "taraw" ? TEH : YEH;
      expect(a.letters.find((l) => l.base === YEH || l.base === TEH)?.base, ref).toBe(shubahBase);
      expect(b.letters.find((l) => l.base === YEH || l.base === TEH)?.base, ref).toBe(shubahBase === TEH ? YEH : TEH);
    }
    else if (entry.word === "yudaafu" || entry.word === "yakhludu") pair(entry.word === "yudaafu" ? FEH : DAL, "vowel", "damma", null);
    else if (entry.word === "dhurriyyatina") { expect(letter(a, DAGGER_ALIF), ref).toBeUndefined(); expect(letter(b, DAGGER_ALIF), ref).toBeDefined(); }
    else if (entry.word === "yalqawn") { pair(YEH, "vowel", "fatha", "damma"); pair(QAF, "shadda", false, true); }
    else if (entry.word === "kisfan") pair(SEEN, "vowel", null, "fatha");
    else if (entry.word === "nazzala") pair(ZAIN, "shadda", true, false);
    else if (entry.word === "ar-ruh" || entry.word === "al-amin") pair(entry.word === "ar-ruh" ? HAH : NOON, "vowel", "fatha", "damma");
    else if (entry.word === "atani-naml") { expect(letter(a, SMALL_YEH), ref).toBeUndefined(); expect(letter(b, SMALL_YEH)?.vowel, ref).toBe("fatha"); }
    else if (entry.word === "atuhu") pair(TEH, "vowel", "damma", "fatha");
    else if (entry.word === "ruhbi") pair(REH, "vowel", "damma", "fatha");
    else if (entry.word === "lakhusifa") { pair(KHAH, "vowel", "damma", "fatha"); pair(SEEN, "vowel", "kasra", "fatha"); }
    else if (entry.word === "mawaddatan") { pair(TEH_MARBUTA, "vowel", "fatha", "fatha"); expect(letter(a, TEH_MARBUTA)?.hints, ref).toContain(0x06e2); }
    else if (entry.word === "baynakum-mawadda") pair(NOON, "vowel", "fatha", "kasra");
    else if (entry.word === "ainnakum-ankabut") {
      expect(a.letters.filter((l) => HAMZA_FAMILY.has(l.base)), ref).toHaveLength(2); expect(b.letters.filter((l) => HAMZA_FAMILY.has(l.base)), ref).toHaveLength(1);
    }
    else if (entry.word === "munjuka") pair(JEEM, "shadda", false, true);
    else if (entry.word === "ayatun-singular") { expect(letter(a, DAGGER_ALIF), ref).toBeUndefined(); expect(letter(b, DAGGER_ALIF), ref).toBeDefined(); }
    else if (entry.word === "alamin") {
      const finalLam = (word: typeof a) => word.letters.filter((l) => l.base === LAM).at(-1);
      expect(finalLam(a)?.vowel, ref).toBe("fatha"); expect(finalLam(b)?.vowel, ref).toBe("kasra");
    }
    else if (entry.word === "athari") { expect(letter(a, DAGGER_ALIF), ref).toBeUndefined(); expect(letter(b, DAGGER_ALIF), ref).toBeDefined(); }
    else if (entry.word === "yattakhidhuha") pair(THAL, "vowel", "damma", "fatha");
    else if (entry.word === "nimatan") { expect(letter(a, TEH_MARBUTA)?.tanwin, ref).toBe("fath"); expect(letter(b, HEH)?.vowel, ref).toBe("damma"); }
    else if (["zununa", "rasula", "sabila"].includes(entry.word)) {
      expect(a.letters.flatMap((l) => l.hints), ref).not.toContain(0x06e0); expect(b.letters.flatMap((l) => l.hints), ref).toContain(0x06e0);
    }
    else if (entry.word === "maqam") pair(MEEM, "vowel", "fatha", "damma");
    else if (entry.word === "alimin") pair(MEEM, "tanwin", "kasr", "damm");
    else if (entry.word === "ar-rihu") pair(HAH, "vowel", "damma", "fatha");
    else if (entry.word === "masakinihim") { pair(SEEN, "vowel", "fatha", null); pair(KAF, "vowel", "kasra", "fatha"); }
    else if (entry.word === "yujaza") { expect(a.letters[0]?.base, ref).toBe(YEH); expect(b.letters[0]?.base, ref).toBe(NOON); pair(ZAIN, "vowel", "fatha", "kasra"); }
    else if (entry.word === "al-kafur") pair(REH, "vowel", "damma", "fatha");
    else if (entry.word === "amilat") { expect(letter(a, HEH), ref).toBeUndefined(); expect(letter(b, HEH), ref).toBeDefined(); }
    else if (entry.word === "turjiu" || entry.word === "tanaush") { expect(a.letters.some((l) => HAMZA_FAMILY.has(l.base)), ref).toBe(true); expect(b.letters.some((l) => HAMZA_FAMILY.has(l.base)), ref).toBe(false); }
    else if (entry.word === "bayyinat" || entry.word === "mafazatihim") { expect(letter(a, DAGGER_ALIF), ref).toBeDefined(); expect(letter(b, DAGGER_ALIF), ref).toBeUndefined(); }
    else if (entry.word === "tanzilu") pair(LAM, "vowel", "damma", "fatha");
    else if (entry.word === "faazazna") pair(ZAIN, "shadda", false, true);
    else if (entry.word === "al-kawakib") pair(BEH, "vowel", "fatha", "kasra");
    else if (entry.word === "yasmaun") { pair(SEEN, "shadda", false, true); pair(MEEM, "shadda", false, true); }
    else if (entry.word === "allahu-rabbukum") pair(HEH, "vowel", "damma", "fatha");
    else if (entry.word === "rabbukum" || entry.word === "rabb") pair(BEH, "vowel", "damma", "fatha");
    else if (entry.word === "ghassaq") pair(SEEN, "shadda", false, true);
    else if (entry.word === "yazhar") { pair(YEH, "vowel", "fatha", "damma"); pair(HEH, "vowel", "fatha", "kasra"); }
    else if (entry.word === "al-fasad") pair(DAL, "vowel", "damma", "fatha");
    else if (entry.word === "faattaliu") pair(AIN, "vowel", "damma", "fatha");
    else if (entry.word === "udkhulu") { expect(a.letters[0]?.base, ref).toBe(HAMZAT_WASL); expect(b.letters[0]?.base, ref).toBe(ALEF_HAMZA_ABOVE); pair(KHAH, "vowel", "damma", "kasra"); }
    else if (entry.word === "thamaratin") { expect(letter(a, DAGGER_ALIF), ref).toBeUndefined(); expect(letter(b, DAGGER_ALIF), ref).toBeDefined(); }
    else if (["yafalun", "taghli", "tuminun", "yutaqabbalu", "yutajawazu", "layabluwannakum", "yalama", "yabluwa"].includes(entry.word)) {
      const firstVerb = (word: typeof a) => word.letters.find((l) => [YEH, TEH, NOON].includes(l.base))?.base;
      const shubahBase = entry.word === "taghli" || entry.word === "tuminun" ? TEH : YEH;
      const hafsBase = entry.word === "yutaqabbalu" || entry.word === "yutajawazu" || entry.word === "layabluwannakum" || entry.word === "yalama" || entry.word === "yabluwa" ? NOON : shubahBase === TEH ? YEH : TEH;
      expect(firstVerb(a), ref).toBe(shubahBase); expect(firstVerb(b), ref).toBe(hafsBase);
    }
    else if (entry.word === "yanshau") { pair(YEH, "vowel", "fatha", "damma"); pair(SHEEN, "shadda", false, true); }
    else if (entry.word === "qul-awalaw") pair(QAF, "vowel", "damma", "fatha");
    else if (entry.word === "jaana" || entry.word === "asawirah") { expect(letter(a, DAGGER_ALIF), ref).toBeDefined(); expect(letter(b, DAGGER_ALIF), ref).toBeUndefined(); }
    else if (entry.word === "tashtahi") { expect(a.letters.filter((l) => l.base === HEH), ref).toHaveLength(1); expect(b.letters.filter((l) => l.base === HEH), ref).toHaveLength(2); }
    else if (entry.word === "ahsanu") pair(NOON, "vowel", "damma", "fatha");
    else if (entry.word === "qatalu") { pair(QAF, "vowel", "fatha", "damma"); pair(TEH, "vowel", "fatha", "kasra"); }
    else if (entry.word === "asrarahum") { expect(letter(a, ALEF_HAMZA_ABOVE), ref).toBeDefined(); expect(letter(b, ALEF_HAMZA_BELOW), ref).toBeDefined(); }
    else if (entry.word === "alayhi") pair(HEH, "vowel", "kasra", "damma");
    else if (entry.word === "yaqulu") { expect(a.letters[0]?.base, ref).toBe(YEH); expect(b.letters[0]?.base, ref).toBe(NOON); }
    else if (entry.word === "mithlu") pair(LAM, "vowel", "damma", "fatha");
    else if (entry.word === "al-musaytirun") { expect(a.letters.flatMap((l) => l.hints), ref).not.toContain(0x06dc); expect(b.letters.flatMap((l) => l.hints), ref).toContain(0x06dc); }
    else if (entry.word === "al-munshiat") pair(SHEEN, "vowel", "kasra", "fatha");
    else if (entry.word === "urban") pair(REH, "vowel", null, "damma");
    else if (entry.word === "ainna-lamughramun") {
      expect(a.letters.filter((l) => HAMZA_FAMILY.has(l.base)), ref).toHaveLength(2); expect(b.letters.filter((l) => HAMZA_FAMILY.has(l.base)), ref).toHaveLength(1);
    }
    else if (entry.word === "al-musaddiqin" || entry.word === "al-musaddiqat") pair(SAD, "shadda", false, true);
    else if (entry.word === "unshuzu" || entry.word === "fanshuzu") pair(SHEEN, "vowel", "kasra", "damma");
    else if (entry.word === "yamalun-munafiqun") { expect(a.letters[0]?.base, ref).toBe(YEH); expect(b.letters[0]?.base, ref).toBe(TEH); }
    else if (entry.word === "balighun") pair(GHAIN, "tanwin", "damm", null);
    else if (entry.word === "amrahu") { pair(REH, "vowel", "fatha", "kasra"); pair(HEH, "vowel", "damma", "kasra"); }
    else if (entry.word === "nusuhan") pair(NOON, "vowel", "damma", "fatha");
    else if (entry.word === "wa-inna-jinn") { expect(letter(a, ALEF_HAMZA_BELOW), ref).toBeDefined(); expect(letter(b, ALEF_HAMZA_ABOVE), ref).toBeDefined(); }
    else if (["salasila", "qawarir-first", "qawarir-second"].includes(entry.word)) {
      const base = entry.word === "salasila" ? LAM : REH;
      const last = (word: typeof a) => word.letters.filter((l) => l.base === base).at(-1);
      expect(last(a)?.tanwin, ref).toBe("fath"); expect(last(b)?.tanwin, ref).toBeNull();
    }
    else if (entry.word === "min-after-qawarir") pair(MEEM, "shadda", true, false);
    else if (entry.word === "khudrin") pair(REH, "tanwin", "kasr", "damm");
    else if (entry.word === "nakhirah" || entry.word === "fakihin") { expect(letter(a, DAGGER_ALIF), ref).toBeDefined(); expect(letter(b, DAGGER_ALIF), ref).toBeUndefined(); }
    else if (entry.word === "tusla") pair(TEH, "vowel", "damma", "fatha");
    else if (entry.word === "ladunhi") { pair(DAL, "vowel", null, "damma"); pair(NOON, "vowel", "kasra", null); pair(HEH, "vowel", "kasra", "damma"); }
    else if (entry.word === "ladunni") { pair(DAL, "vowel", null, "damma"); pair(NOON, "shadda", false, true); }
    else if (entry.word === "maliki") { pair(MEEM, "vowel", "fatha", "fatha"); expect(letter(a, DAGGER_ALIF), ref).toBeDefined(); expect(letter(b, DAGGER_ALIF), ref).toBeDefined(); }
    else if (entry.word === "sirata") { expect(letter(a, SAD), ref).toBeDefined(); expect(letter(b, SAD), ref).toBeDefined(); }
    else if (["yamalun-after-bighafil", "nukaffiru", "nuwaffihim", "tabghuna", "turjauna", "tafaalu", "tukfaruhu", "tajmauna", "yaqilun", "liyastabin"].includes(entry.word)) {
      const initial = (word: typeof a) => word.letters.find((l) => [YEH, TEH, NOON].includes(l.base))?.base;
      const shu = ["nukaffiru", "nuwaffihim"].includes(entry.word) ? NOON : ["tabghuna", "turjauna", "tafaalu", "tukfaruhu", "tajmauna"].includes(entry.word) ? TEH : YEH;
      const hafs = shu === YEH ? TEH : YEH;
      expect(initial(a), ref).toBe(shu); expect(initial(b), ref).toBe(hafs);
    }
    else if (entry.word === "mikaal") { expect(a.letters.some((l) => HAMZA_FAMILY.has(l.base)), ref).toBe(true); expect(b.letters.some((l) => HAMZA_FAMILY.has(l.base)), ref).toBe(false); }
    else if (entry.word === "al-birr") pair(REH, "vowel", "damma", "fatha");
    else if (entry.word === "musin") pair(SAD, "shadda", true, false);
    else if (entry.word === "litukmilu") pair(MEEM, "shadda", true, false);
    else if (entry.word === "yathurna") { pair(TAH, "shadda", true, false); pair(HEH, "shadda", true, false); }
    else if (entry.word === "qadruhu") pair(DAL, "vowel", null, "fatha");
    else if (entry.word === "wasiyyatan") pair(TEH_MARBUTA, "tanwin", "damm", "fath");
    else if (entry.word === "yabsut" || entry.word === "bastatan") {
      expect(letter(a, SAD)?.hints, ref).not.toContain(0x06dc); expect(letter(b, SAD)?.hints, ref).toContain(0x06dc);
    }
    else if (entry.word === "juzan" || entry.word === "juzun") pair(ZAIN, "vowel", "damma", null);
    else if (entry.word === "niimma") pair(AIN, "vowel", null, "kasra");
    else if (entry.word === "fadhanu") { expect(a.letters.find((l) => HAMZA_FAMILY.has(l.base))?.vowel, ref).toBe("fatha"); expect(b.letters.find((l) => HAMZA_FAMILY.has(l.base))?.sukun, ref).toBe(true); }
    else if (entry.word === "hajj") pair(HAH, "vowel", "fatha", "kasra");
    else if (entry.word === "yusa-biha") pair(SAD, "vowel", "fatha", "kasra");
    else if (entry.word === "al-awwalin") pair(WAW, "shadda", true, false);
    else if (entry.word === "yasrif") { pair(YEH, "vowel", "fatha", "damma"); pair(REH, "vowel", "kasra", "fatha"); }
    else if (entry.word === "fitnatahum") {
      const lastTa = (word: typeof a) => word.letters.filter((l) => l.base === TEH).at(-1);
      expect(lastTa(a)?.vowel, ref).toBe("fatha"); expect(lastTa(b)?.vowel, ref).toBe("damma");
    }
    else if (entry.word === "nukadhdhibu") pair(BEH, "vowel", "damma", "fatha");
    else if (entry.word === "nakunu") {
      const lastNun = (word: typeof a) => word.letters.filter((l) => l.base === NOON).at(-1);
      expect(lastNun(a)?.vowel, ref).toBe("damma"); expect(lastNun(b)?.vowel, ref).toBe("fatha");
    }
    else if (entry.word === "khifyah") pair(KHAH, "vowel", "kasra", "damma");
    else if (entry.word === "liyasua") {
      expect(a.letters.find((l) => HAMZA_FAMILY.has(l.base))?.vowel, ref).toBe("fatha");
      expect(b.letters.find((l) => HAMZA_FAMILY.has(l.base))?.vowel, ref).toBe("damma");
    }
    else if (entry.word === "sudfayn") { pair(SAD, "vowel", "damma", "fatha"); pair(DAL, "vowel", null, "fatha"); }
    else if (entry.word === "arina") pair(REH, "vowel", null, "kasra");
    else if (entry.word === "an-kana" || entry.word === "interrogative-aajamiyy") {
      expect(a.letters.filter((l) => HAMZA_FAMILY.has(l.base)), ref).toHaveLength(2);
      expect(b.letters.filter((l) => HAMZA_FAMILY.has(l.base)), ref).toHaveLength(1);
    }
    else if (entry.word === "atuni-after-radman" || entry.word === "atuni-after-qala") {
      expect(a.letters[0]?.base, ref).toBe(HAMZAT_WASL); expect(a.letters[1]?.sukun, ref).toBe(true);
      expect(HAMZA_FAMILY.has(b.letters[0]?.base ?? -1), ref).toBe(true); expect(b.letters[0]?.vowel, ref).toBe("fatha");
    }
    else if (entry.word === "innaha") pair(ALEF_HAMZA_ABOVE, "vowel", "fatha", "fatha");
    else if (entry.word === "tamanna") pair(NOON, "shadda", true, true);
    else if (entry.word === "kitabihi") pair(KAF, "vowel", "kasra", "damma");
    else if (entry.word === "nazzaah") pair(TEH_MARBUTA, "tanwin", "damm", "fath");
    else if (entry.word === "bishahadatihim" || entry.word === "jimalatun") {
      const count = (word: typeof a) => word.letters.filter((l) => l.base === DAGGER_ALIF).length;
      expect(count(a), ref).toBe(entry.word === "jimalatun" ? 2 : 1); expect(count(b), ref).toBe(entry.word === "jimalatun" ? 1 : 2);
    }
    else if (entry.word === "nasb") { pair(NOON, "vowel", "fatha", "damma"); pair(SAD, "vowel", null, "damma"); }
    else if (entry.word === "rabbil-mashriq") pair(BEH, "vowel", "kasra", "damma");
    else if (entry.word === "ar-rijz") pair(REH, "vowel", "kasra", "damma");
    else if (entry.word === "idha") pair(THAL, "vowel", "fatha", null);
    else if (entry.word === "dabara") { expect(letter(a, ALEF_HAMZA_ABOVE), ref).toBeUndefined(); expect(letter(b, ALEF_HAMZA_ABOVE), ref).toBeDefined(); }
    else if (entry.word === "tumna") { expect(a.letters[0]?.base, ref).toBe(TEH); expect(b.letters[0]?.base, ref).toBe(YEH); }
    else if (entry.word === "nudhuran") pair(THAL, "vowel", "damma", null);
    else if (entry.word === "suirat") pair(AIN, "shadda", false, true);
    else if (entry.word === "musadah") { expect(letter(a, WAW), ref).toBeDefined(); expect(letter(b, WAW_HAMZA), ref).toBeDefined(); }
    else if (entry.word === "umudin") { pair(AIN, "vowel", "damma", "fatha"); pair(MEEM, "vowel", "damma", "fatha"); }
    else if (entry.word === "yakhdaun") { pair(YEH, "vowel", "fatha", "fatha"); pair(DAL, "vowel", "fatha", "fatha"); }
    else if (entry.word === "yakdhibun") { pair(YEH, "vowel", "fatha", "fatha"); pair(THAL, "shadda", false, false); }
    else if (entry.word === "naghfir") { pair(NOON, "vowel", "fatha", "fatha"); pair(FEH, "vowel", "kasra", "kasra"); }
    else if (entry.word === "tazaharu" || entry.word === "tazahara") { pair(ZAH, "vowel", "fatha", "fatha"); pair(ZAH, "shadda", false, false); }
    else if (entry.word === "tufaduhum") { pair(TEH, "vowel", "damma", "damma"); pair(FEH, "vowel", "fatha", "fatha"); }
    else if (entry.word === "fidyah") pair(TEH_MARBUTA, "tanwin", "damm", "damm");
    else if (entry.word === "taamu") pair(MEEM, "vowel", "damma", "damma");
    else if (entry.word === "miskin") pair(NOON, "tanwin", "kasr", "kasr");
    else if (entry.word === "fayudaifahu") { pair(AIN, "shadda", false, false); pair(FEH, "vowel", "fatha", "fatha"); }
    else if (entry.word === "rabwah") pair(REH, "vowel", "fatha", "fatha");
    else if (entry.word === "yuallimuhu") pair(YEH, "vowel", "damma", "damma");
    else if (entry.word === "tuallimun") { pair(TEH, "vowel", "damma", "damma"); pair(LAM, "shadda", true, true); }
    else if (entry.word === "musawwimin") pair(WAW, "vowel", "kasra", "kasra");
    else if (entry.word === "tasaalun") pair(SEEN, "shadda", false, false);
    else if (entry.word === "dafa") pair(DAD, "vowel", "fatha", "fatha");
    else if (entry.word === "bais") {
      expect(a.letters.some((l) => l.base === YEH && l.sukun), ref).toBe(true);
      expect(b.letters.some((l) => HAMZA_FAMILY.has(l.base) && l.vowel === "kasra"), ref).toBe(true);
    }
    else throw new Error(`missing direction check for ${entry.word}`);
    } catch (error) { failures.push(`${ref}:${entry.word}: ${String(error)}`); }
  }
  expect(failures).toEqual([]);
});
