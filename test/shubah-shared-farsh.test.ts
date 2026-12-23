import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { HAMZA_FAMILY } from "../src/chars.js";

const path = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
// Check the source-described feature at each shared word independently of
// the separate literal equality and location checks.
const checks: Record<string, Array<[string, "vowel" | "tanwin" | "sukun" | "shadda" | "present", unknown]>> = {
  "maqam-karim": [["م", "vowel", "fatha"]], "maqam-amin": [["م", "vowel", "fatha"]], "ukulin-khamt": [["ل", "tanwin", "kasr"]], "ghayru-fatir": [["ر", "vowel", "damma"]],
  sihrani: [["س", "vowel", "kasra"], ["ح", "sukun", true]], kazulumatin: [["ت", "tanwin", "kasr"]], "taduna-agreed": [["ت", "present", true]], "alkhamisatu-nur": [["ة", "vowel", "damma"]], "arbaa-agreed": [["ع", "vowel", "fatha"]], "anna-ghadab": [["ن", "shadda", true]], ghadaba: [["ض", "vowel", "fatha"]], "allahi-ghadab": [["ه", "vowel", "kasra"]], "tashhadu-nur": [["ت", "present", true]],
  istatau: [["ط", "shadda", false]], "liahaba": [["أ", "vowel", "fatha"]], qawla: [["ل", "vowel", "fatha"]], wawaladuhu: [["و", "vowel", "fatha"], ["ل", "vowel", "fatha"]],
  yafqahuna: [["ي", "vowel", "fatha"], ["ق", "vowel", "fatha"]], liyadhdhakkaru: [["ذ", "shadda", true], ["ك", "shadda", true]], yadhdhakkara: [["ذ", "shadda", true], ["ك", "shadda", true]], "yadhkuru-maryam": [["ذ", "sukun", true], ["ك", "shadda", false], ["ك", "vowel", "damma"]], "yaquluna-isra": [["ي", "present", true]], "kisafan-shared": [["س", "vowel", "fatha"]],
  "yaraw-nahl": [["ي", "present", true]], tattakhidhu: [["ت", "present", true]], yalqahu: [["ي", "vowel", "fatha"], ["ل", "sukun", true], ["ق", "shadda", false]], yablughanna: [["ن", "shadda", true], ["ن", "vowel", "fatha"]],
  "sinwanin-agreed": [["ن", "tanwin", "kasr"]], "ayatin-yusuf-agreed": [["ة", "tanwin", "kasr"]], "nashau-yusuf-agreed": [["ن", "present", true]], "faamiyat-agreed": [["ع", "vowel", "fatha"], ["م", "shadda", false]], lithamuda: [["د", "vowel", "fatha"], ["د", "tanwin", null]], wathamuda: [["د", "tanwin", null]], "bunayya-hud": [["ي", "vowel", "fatha"], ["ي", "shadda", true]],
  "wala-uqsimu-agreed": [["ا", "present", true]], "la-uqsimu-agreed": [["ا", "present", true]], "asgharu-saba": [["ر", "vowel", "damma"]], "akbaru-saba": [["ر", "vowel", "damma"]],
  qurbah: [["ر", "sukun", true]], "allaha-shared": [["ه", "vowel", "fatha"]], "waanna-anfal": [["أ", "vowel", "fatha"]], biludwati: [["ع", "vowel", "damma"]], "yatawaffa-anfal": [["ي", "present", true]],
  "an-laanat-araf": [["ن", "vowel", null], ["ن", "shadda", false]], "anna-laanat-nur": [["أ", "vowel", "fatha"], ["ن", "shadda", true]], "laanata-nur": [["ت", "vowel", "fatha"]], washshamsa: [["س", "vowel", "fatha"]], "walqamara-araf": [["ر", "vowel", "fatha"]], "wannujuma-araf": [["م", "vowel", "fatha"]], "musakhkharat-araf": [["ت", "vowel", "kasra"]], "ainna-shuara": [["أ", "vowel", "fatha"], ["ئ", "vowel", "kasra"]],
  "nahshuru-agreed": [["ن", "vowel", "fatha"]], "naqulu-agreed": [["ن", "vowel", "fatha"]], "takunu-aqibah": [["ت", "present", true]], bizamihim: [["ز", "vowel", "fatha"]], "waanna-sirati": [["أ", "vowel", "fatha"], ["ن", "shadda", true]], "farraqu-dinahum": [["ر", "shadda", true]],
  "yuminuna-anam": [["ي", "present", true]], "yasadu-fatir": [["ص", "sukun", true], ["ع", "shadda", false]],
  "yunjikum-anam": [["ج", "shadda", true]], anjana: [["ن", "vowel", "fatha"]], yunsiyannaka: [["س", "shadda", false]], alyasaa: [["ل", "shadda", false], ["ي", "vowel", "fatha"]],
  "rabbina-anam": [["ب", "vowel", "kasra"]], juyubihinna: [["ج", "vowel", "damma"]], "qalilun-nisa": [["ل", "tanwin", "damm"]], "fayaqtuluna-tawbah": [["ي", "vowel", "fatha"], ["ت", "vowel", "damma"]], "wayuqtaluna-tawbah": [["ي", "vowel", "damma"], ["ت", "vowel", "fatha"]],
  "munzilun-shared": [["ن", "vowel", null], ["ز", "shadda", false], ["ز", "vowel", "kasra"]], "qatala-shared": [["ق", "vowel", "fatha"], ["ٰ", "present", true], ["ت", "vowel", "fatha"]],
  "inna-din": [["إ", "vowel", "kasra"]], "albirra-shared": [["ر", "vowel", "fatha"]], "albirru-shared": [["ر", "vowel", "damma"]], faqtuluhum: [["ق", "sukun", true]], jidala: [["ل", "vowel", "fatha"], ["ل", "tanwin", null]],
  "tamalun-bighafil": [["ت", "present", true]], munazziluha: [["ز", "shadda", true]], yanzilu: [["ي", "vowel", "fatha"], ["ز", "shadda", false]],
  "yukhadiuna-first": [["ي", "vowel", "damma"], ["خ", "vowel", "fatha"], ["ٰ", "present", true], ["د", "vowel", "kasra"]], "yukadhdhibun-inshiqaq": [["ي", "vowel", "damma"], ["ذ", "shadda", true]],
  "dhu-aljalal": [["و", "present", true]], tanajaytum: [["ن", "vowel", "fatha"], ["ٰ", "present", true]], tatanajaw: [["ن", "vowel", "fatha"], ["ٰ", "present", true]], arrafa: [["ر", "shadda", true]],
  taruju: [["ت", "present", true]], thuluthay: [["ل", "vowel", "damma"]],
  mustanfirah: [["ف", "vowel", "kasra"]], "yadhkuruna-muddaththir": [["ي", "present", true]],
  "allah-kasra": [["ه", "vowel", "kasra"]], "khalaqa-shared": [["خ", "vowel", "fatha"], ["ل", "vowel", "fatha"], ["ق", "vowel", "fatha"]],
  "al-arda-shared": [["ض", "vowel", "fatha"]], "kulla-shared": [["ل", "vowel", "fatha"]], bimusrikhiyya: [["ي", "vowel", "fatha"]],
  litazula: [["ل", "vowel", "kasra"]], tubashshiruna: [["ن", "vowel", "fatha"], ["ن", "shadda", false]], yaqnatu: [["ن", "vowel", "fatha"]],
  tushaqquna: [["ن", "vowel", "fatha"]], tatawaffahum: [["ت", "present", true]], mufratun: [["ر", "vowel", "fatha"]], yatafayyau: [["ي", "present", true]],
  futinu: [["ف", "vowel", "damma"], ["ت", "vowel", "kasra"]], dayq: [["ض", "vowel", "fatha"]], khitan: [["خ", "vowel", "kasra"], ["ط", "sukun", true]],
  "qul-isra": [["ق", "vowel", "damma"], ["ل", "sukun", true]], alimta: [["ت", "vowel", "fatha"]],
  "miatin-sinin": [["ة", "tanwin", "kasr"]], yushriku: [["ي", "present", true], ["ك", "vowel", "damma"]], "takun-fiah": [["ت", "present", true]], alhaqqi: [["ق", "vowel", "kasra"]],
  litughriqa: [["ت", "vowel", "damma"], ["ر", "vowel", "kasra"]], ahlaha: [["ل", "vowel", "fatha"]], kharjan: [["ر", "sukun", true]], fakharaju: [["ر", "vowel", "fatha"], ["ا", "present", true]],
  istau: [["ط", "shadda", false]], tanfada: [["ت", "present", true]], "nunajji-shared": [["ج", "shadda", true]], maqaman: [["م", "vowel", "fatha"]], riyan: [["ء", "sukun", true]],
  wawaladan: [["و", "vowel", "fatha"], ["ل", "vowel", "fatha"]], waladan: [["و", "vowel", "fatha"], ["ل", "vowel", "fatha"]],
  liahlihi: [["ه", "vowel", "kasra"]], "inni-taha": [["إ", "vowel", "kasra"]], yukhayyalu: [["ي", "present", true]], sahirin: [["س", "vowel", "fatha"], ["ٰ", "present", true], ["ح", "vowel", "kasra"]],
  anjaynakum: [["ن", "vowel", "fatha"]], waadnakum: [["ن", "vowel", "fatha"]], razaqnakum: [["ن", "vowel", "fatha"]], takhafu: [["ٰ", "present", true], ["ف", "vowel", "damma"]],
  fayahilla: [["ح", "vowel", "kasra"]], yahlil: [["ل", "vowel", "kasra"]], yasmau: [["ي", "vowel", "fatha"], ["م", "vowel", "fatha"]], "as-summu": [["م", "vowel", "damma"]], mithqala: [["ل", "vowel", "fatha"]],
  sukara: [["س", "vowel", "damma"], ["ك", "vowel", "fatha"], ["ٰ", "present", true]], liyaqta: [["ل", "sukun", true]], liyaqdu: [["ل", "sukun", true]], walyattawwafu: [["ل", "sukun", true]],
  ahlaknaha: [["ن", "vowel", "fatha"]], "taduna-shared": [["ت", "present", true]], muajizin: [["ٰ", "present", true], ["ج", "shadda", false]],
  lillahi: [["ل", "vowel", "kasra"], ["ه", "vowel", "kasra"]], sikhriyyan: [["س", "vowel", "kasra"]], annahum: [["أ", "vowel", "fatha"]], "turjauna-shared": [["ت", "vowel", "damma"], ["ج", "vowel", "fatha"]],
  "qala-shared": [["ق", "vowel", "fatha"], ["ٰ", "present", true]], sahabun: [["ب", "tanwin", "damm"]], zulumatu: [["ت", "vowel", "damma"]], nuzzila: [["ز", "shadda", true], ["ز", "vowel", "kasra"], ["ل", "vowel", "fatha"]], "al-malaikatu": [["ة", "vowel", "damma"]],
  "saba-naml": [["إ", "vowel", "kasra"]], "saba-saba": [["إ", "tanwin", "kasr"]], saqayha: [["ق", "vowel", "fatha"]], "bis-suqi": [["س", "vowel", "damma"]], suqihi: [["س", "vowel", "damma"]],
  lanubayyitannahu: [["ن", "vowel", "damma"], ["ت", "vowel", "fatha"]], lanaqulanna: [["ن", "vowel", "fatha"]], "bihadi-naml": [["ب", "vowel", "kasra"], ["ه", "vowel", "fatha"], ["ي", "present", true]], "bihadi-rum": [["ب", "vowel", "kasra"], ["ه", "vowel", "fatha"], ["ي", "present", false]],
  wanuriya: [["ن", "vowel", "damma"], ["ر", "vowel", "kasra"], ["ي", "vowel", "fatha"]], firauna: [["ن", "vowel", "fatha"]], wahamana: [["ن", "vowel", "fatha"]], wajunudahuma: [["د", "vowel", "fatha"]],
  lanubawwiannahum: [["ب", "vowel", "fatha"], ["و", "vowel", "kasra"], ["و", "shadda", true]], "lamma-sabaru": [["ل", "vowel", "fatha"], ["م", "shadda", true]], "tamaluna-ahzab": [["ت", "present", true]], adhina: [["أ", "vowel", "fatha"]], fuzzia: [["ف", "vowel", "damma"], ["ز", "vowel", "kasra"], ["ز", "shadda", true]],
  yakhsifa: [["ي", "present", true]], yursila: [["ي", "present", true]], yuidakum: [["ي", "present", true]], fayughriqakum: [["ي", "present", true]],
  "najzi-kulla": [["ن", "vowel", "fatha"], ["ز", "vowel", "kasra"]], "kulla-najzi": [["ل", "vowel", "fatha"]], "tara-shared": [["ت", "vowel", "fatha"], ["ر", "vowel", "fatha"]], ilyasa: [["إ", "vowel", "kasra"]],
  fawaqin: [["ف", "vowel", "fatha"]], bikhalisatin: [["ة", "tanwin", "kasr"]], ibadana: [["ع", "vowel", "kasra"], ["ب", "vowel", "fatha"], ["ٰ", "present", true]], "wa-akharu": [["ء", "vowel", "fatha"], ["ا", "present", true]], attakhadhnahum: [["أ", "vowel", "fatha"]],
  amman: [["م", "shadda", true]], "salaman-zumar": [["س", "vowel", "fatha"], ["ل", "vowel", "fatha"]], abdahu: [["ع", "vowel", "fatha"], ["ب", "sukun", true]],
  kashifatu: [["ت", "tanwin", null]], darrihi: [["ر", "vowel", "kasra"]], mumsikatu: [["ت", "tanwin", null]], rahmatihi: [["ت", "vowel", "kasra"]], fabima: [["ف", "present", true]], kabair: [["ب", "vowel", "fatha"], ["ٰ", "present", true], ["ئ", "vowel", "kasra"]],
  "yursila-rasulan": [["ل", "vowel", "fatha"]], fayuhiya: [["ي", "vowel", "fatha"]], "an-kuntum": [["أ", "vowel", "fatha"]], ashahidu: [["ش", "vowel", "fatha"]], "ayatun-jathiyah": [["ت", "tanwin", "damm"]],
  anifan: [["ا", "present", true]], "wa-amla": [["أ", "vowel", "fatha"], ["ل", "vowel", "fatha"]], darran: [["ض", "vowel", "fatha"]], kalama: [["ل", "vowel", "fatha"], ["ٰ", "present", true]], "tamalun-fath": [["ت", "present", true]],
  shatahu: [["ط", "sukun", true]], faazarahu: [["ا", "present", true]], "assa-iqu": [["ٰ", "present", true], ["ع", "vowel", "kasra"]], waqawma: [["م", "vowel", "fatha"]],
  afatumarunahu: [["ت", "vowel", "damma"], ["م", "vowel", "fatha"], ["ٰ", "present", true]], manata: [["ٰ", "present", true]], diza: [["ي", "present", true]], khushshaan: [["خ", "vowel", "damma"], ["ش", "vowel", "fatha"], ["ش", "shadda", true]], sayalamun: [["ي", "present", true]],
  walhabbu: [["ب", "vowel", "damma"]], "dhu-alasf": [["و", "present", true]], warrayhanu: [["ن", "vowel", "damma"]], "dhi-aljalal": [["ي", "present", true]], bimawaqi: [["و", "vowel", "fatha"], ["ٰ", "present", true]], "akhadha-shared": [["أ", "vowel", "fatha"], ["خ", "vowel", "fatha"]], mithaqakum: [["ق", "vowel", "fatha"]], wakullan: [["ل", "tanwin", "fath"]], unzuruna: [["ٱ", "present", true], ["ظ", "vowel", "damma"]],
  "atakum-hadid": [["ا", "present", true]], "huwa-hadid": [["ه", "present", true]], yukhribuna: [["خ", "sukun", true], ["ر", "shadda", false]], "yakunu-dawlah": [["ي", "present", true]], dawlatan: [["ة", "vowel", "fatha"]], "ansara-allah": [["ر", "vowel", "fatha"], ["ر", "tanwin", null]], tunjikum: [["ن", "vowel", null], ["ج", "shadda", false]], khushub: [["ش", "vowel", "damma"]],
  "aamintum-mulk": [["ء", "vowel", "fatha"], ["أ", "vowel", "fatha"], ["م", "vowel", "kasra"]], fashuqan: [["ح", "sukun", true]], fasatalamun: [["ت", "present", true]], layuzliqunaka: [["ي", "vowel", "damma"]], qablahu: [["ق", "vowel", "fatha"], ["ب", "sukun", true]], takhfa: [["ت", "present", true]], maliyah: [["ه", "present", true]], sultaniyah: [["ه", "present", true]], hiyah: [["ه", "present", true]],
  libadan: [["ل", "vowel", "kasra"]], labithina: [["ٰ", "present", true]], kidhdhaban: [["ذ", "shadda", true]], mahfuzin: [["ظ", "vowel", "kasra"]], almajidu: [["د", "vowel", "damma"]], qaddara: [["د", "shadda", true]], matlai: [["ل", "vowel", "fatha"]], "al-bariyya": [["ي", "shadda", true]], latarawunna: [["ت", "vowel", "fatha"]], jamaa: [["م", "shadda", false]],
  "yayas-shared": [["ي", "sukun", true], ["ء", "vowel", "fatha"]], wayatanajawn: [["ت", "present", true], ["ن", "vowel", "fatha"], ["ٰ", "present", true], ["ج", "vowel", "fatha"]],
  "annahu-yunus": [["أ", "vowel", "fatha"]], "lamma-shared": [["م", "shadda", true]], "alla-naml": [["ل", "shadda", true]], "yasjudu-naml": [["ي", "present", true]],
  asghara: [["ر", "vowel", "fatha"]], akbara: [["ر", "vowel", "fatha"]], badiya: [["ي", "vowel", "fatha"]], "ayatin-yusuf": [["ٰ", "present", true]], ghayabat: [["ب", "vowel", "fatha"]], yarta: [["ي", "present", true], ["ع", "sukun", true]], wayalab: [["ي", "present", true], ["ب", "sukun", true]], "ya-bushra": [["ى", "present", true]], hasha: [["ش", "vowel", "fatha"]], yasirun: [["ي", "present", true]], "yashau-yusuf": [["ي", "present", true]], naktal: [["ن", "present", true]], "ainnaka-yusuf": [["أ", "vowel", "fatha"], ["ء", "vowel", "kasra"]], fanujjiya: [["ن", "vowel", "damma"], ["ج", "shadda", true], ["ج", "vowel", "kasra"], ["ي", "vowel", "fatha"]], nufaddilu: [["ن", "vowel", "damma"]], wasuddu: [["ص", "vowel", "damma"]], wasudda: [["ص", "vowel", "damma"]], afidatan: [["ء", "vowel", "kasra"]],
  "rubama": [["ب", "shadda", false]], "sukkirat": [["ك", "shadda", true]], "lamunajjuhum": [["ج", "shadda", true], ["ن", "vowel", "fatha"]], "lanunajjiyannahu": [["ج", "shadda", true]], "yaduna-nahl": [["ي", "present", true]], "walanajziyanna": [["ن", "present", true]], "yusrif": [["ي", "present", true]], "tafjura": [["ت", "vowel", "fatha"], ["ف", "sukun", true], ["ج", "shadda", false], ["ج", "vowel", "damma"]], "fatufajjira": [["ج", "shadda", true]], "tazawaru": [["ز", "vowel", "fatha"], ["ز", "shadda", false], ["ر", "shadda", false], ["ٰ", "present", true]], "walamuli-ta": [["ل", "shadda", false]], "nusayyiru": [["ن", "present", true], ["ي", "vowel", "kasra"], ["ي", "shadda", true]], "aljibala": [["ل", "vowel", "fatha"]], "yaqulu-kahf": [["ي", "present", true]], "faatbaa": [["أ", "vowel", "fatha"], ["ت", "sukun", true], ["ت", "shadda", false]], "atbaa": [["أ", "vowel", "fatha"], ["ت", "sukun", true], ["ت", "shadda", false]], "makkanni": [["ن", "shadda", true], ["ن", "vowel", "kasra"]], "yarithuni": [["ث", "vowel", "damma"]], "wayarithu": [["ث", "vowel", "damma"]], "khalaqtuka": [["ت", "vowel", "damma"]], "wabukiyyan": [["ب", "vowel", "damma"]], "takadu": [["ت", "present", true]], "waana-taha": [["ن", "shadda", false]], "ikhtartuka": [["ت", "vowel", "damma"]], "ishdud": [["ٱ", "present", true], ["د", "vowel", "damma"]], "waashrikhu": [["أ", "vowel", "fatha"]], "bimalkina": [["م", "vowel", "fatha"]], "yubsiru": [["ي", "present", true]], "tukhlafahu": [["ل", "vowel", "fatha"]], "yunfakhu": [["ي", "vowel", "damma"], ["ف", "vowel", "fatha"]], "yakhafu": [["ا", "present", true], ["ف", "vowel", "damma"]], "judhadhan": [["ج", "vowel", "damma"]], "fatakhtafuhu": [["خ", "sukun", true], ["ط", "shadda", false]], "mansakan": [["س", "vowel", "fatha"]], "yudafiu": [["ي", "vowel", "damma"], ["د", "vowel", "fatha"], ["ٰ", "present", true], ["ف", "vowel", "kasra"]], "udhina": [["أ", "vowel", "damma"]], "lahuddimat": [["د", "shadda", true]],
  "liamanatihim-muminun": [["ٰ", "present", true]], "liamanatihim-maarij": [["ٰ", "present", true]], "salawatihim": [["و", "present", true]], "sinaina": [["س", "vowel", "fatha"]], "tanbutu": [["ب", "vowel", "damma"]], "tatra": [["ر", "tanwin", null]], "wa-inna-muminun": [["ن", "shadda", true]], "tahjurun": [["ج", "vowel", "damma"]], "shiqwatuna": [["ق", "sukun", true]], "wafaradnaha": [["ر", "shadda", false]], "rafatun": [["أ", "sukun", true]], "arbaa-shahadat-second": [["ع", "vowel", "fatha"]], "walkhamisatu-first": [["ة", "vowel", "damma"]], "ghadaba-nur": [["ض", "vowel", "fatha"]], "tashhadu": [["ت", "present", true]], "yakulu": [["ي", "present", true]], "fayaqulu": [["ي", "present", true]], "yakun-ayah": [["ي", "present", true]], "ayatan-shuara": [["ة", "tanwin", "fath"]], "tafaluna-naml": [["ت", "present", true]], "wahazanan": [["ز", "vowel", "fatha"]], "jadhwatin": [["ج", "vowel", "fatha"]], "waqala-musa": [["و", "present", true]], "yujba": [["ي", "present", true]], "taqiluna-qasas": [["ت", "present", true]], "annashata": [["ش", "sukun", true]], "yaduna-ankabut": [["ي", "present", true]], "wayaqulu-ankabut": [["ي", "present", true]], "aqibatu-rum": [["ة", "vowel", "damma"]], "liyudhiqahum": [["ي", "present", true]], "yarbu": [["ي", "vowel", "fatha"]], "yanfau-ghafir": [["ي", "present", true]], "warahmatan": [["ة", "tanwin", "fath"]], "alimi-saba": [["م", "vowel", "kasra"]], "nasha": [["ن", "present", true]], "nakhsif": [["ن", "present", true]], "nusqit": [["ن", "present", true]], "minsatahu": [["أ", "vowel", "fatha"]], "ghurufat": [["ر", "vowel", "damma"]], "tamaluna-hujurat": [["ت", "present", true]], "adbara": [["أ", "vowel", "fatha"]], "wattabathum": [["ت", "shadda", true]], "alatnahum": [["ل", "vowel", "fatha"]], "innahu-tur": [["إ", "vowel", "kasra"]], "yusaq": [["ي", "vowel", "damma"]], "kadhaba": [["ذ", "shadda", false]], "yakhruju": [["ر", "vowel", "damma"]], "sanafrughu": [["ن", "present", true]], "shuwazun": [["ش", "vowel", "damma"]], "wanuhasun": [["س", "tanwin", "damm"]], "yatmithhunna": [["م", "vowel", "kasra"]], "wahurun": [["ر", "tanwin", "damm"]], "inun": [["ن", "tanwin", "damm"]], "qaddarna": [["د", "shadda", true]], "shurba": [["ش", "vowel", "damma"]], "yukhadh": [["ي", "present", true]], "tumsiku": [["س", "shadda", false]], "lawwaw": [["و", "shadda", true]], "waakun": [["ن", "present", true]], "tafawut": [["و", "shadda", false]], "waddan": [["و", "vowel", "fatha"]], "waanna-masajid": [["أ", "vowel", "fatha"]], "watan": [["ط", "sukun", true]], "bariqa": [["ر", "vowel", "kasra"]], "tuhibbuna": [["ت", "present", true]], "watadharuna": [["ت", "present", true]], "aliyahum": [["ه", "vowel", "damma"]], "waistabraqun": [["ق", "tanwin", "damm"]], "tashauna": [["ت", "present", true]], "uqqitat": [["أ", "vowel", "damma"]], "faqadarna": [["د", "shadda", false]], "sujjirat": [["ج", "shadda", true]], "nushirat": [["ش", "shadda", false]], "yawma-infltar": [["م", "vowel", "fatha"]], "khitamuhu": [["خ", "vowel", "kasra"]], "wayasla": [["ص", "sukun", true]], "tuthiruna": [["ت", "present", true]], "tasmau-ghashiyah": [["ت", "vowel", "fatha"]], "laghiyatan": [["ة", "tanwin", "fath"]], "bimusaytir": [["ص", "present", true]], "walwatr": [["و", "vowel", "fatha"]], "faqadara": [["د", "shadda", false]], "wala-shams": [["و", "present", true]], "latarawunnaha": [["ت", "vowel", "fatha"]], "lahabin-second": [["ه", "vowel", "fatha"]],
  "yuqbalu-adl": [["ي", "present", true]], "usara": [["أ", "vowel", "damma"]], "tatawwaa": [["ت", "present", true]], "tamassuhunna": [["ت", "vowel", "fatha"]], "wayaqtuluna-first": [["ق", "sukun", true]], "wakaffalaha": [["ف", "shadda", true]], "anna-yubashshiruka": [["أ", "vowel", "fatha"]], "anni-akhluqu": [["أ", "vowel", "fatha"]], "anni-qad": [["أ", "vowel", "fatha"]], "tayran": [["ي", "present", true]], "ataytukum": [["ت", "vowel", "damma"]], "lama-ataytukum": [["ل", "vowel", "fatha"]], "wasariu": [["و", "present", true]], "walarhama": [["م", "vowel", "fatha"]], "wahidatan": [["ة", "tanwin", "fath"]], "hasanatan-nisa": [["ة", "tanwin", "fath"]], "mawaddatun": [["ة", "tanwin", "damm"]], "yartadda": [["د", "shadda", true]], "walkuffara": [["ر", "vowel", "fatha"]], "waabada": [["ب", "vowel", "fatha"]], "attaghuta": [["ت", "vowel", "fatha"]], "takuna-fitnah": [["ن", "vowel", "fatha"]], "fajazaun": [["ء", "tanwin", "damm"]], "mithlu-jaza": [["ل", "vowel", "damma"]], "annahu-anam": [["أ", "vowel", "fatha"]], "faannahu-anam": [["أ", "vowel", "fatha"]], "sabilu": [["ل", "vowel", "damma"]], "tajalunahu": [["ت", "present", true]], "tubdunaha": [["ت", "present", true]], "watukhfuna": [["ت", "present", true]], "wajaala": [["ع", "vowel", "fatha"]], "allayla": [["ل", "vowel", "fatha"]], "famustaqarrun": [["ق", "vowel", "fatha"]], "wakharaqu": [["ر", "shadda", false]], "fassala": [["ص", "vowel", "fatha"]], "dayyiqan": [["ي", "shadda", true]], "hasadihi": [["ح", "vowel", "fatha"]], "al-mazi": [["ع", "sukun", true]], "yakuna-maytatan": [["ي", "present", true]], "maytatan": [["ة", "tanwin", "fath"]], "walibasu": [["س", "vowel", "damma"]], "khalisatan": [["ة", "tanwin", "fath"]], "talamuna-araf": [["ت", "present", true]], "tufattahu": [["ف", "vowel", "fatha"]], "uballighukum": [["ل", "shadda", true]], "sanuqattilu": [["ت", "shadda", true]], "israhum": [["إ", "vowel", "kasra"]], "khatiatikum": [["ت", "vowel", "kasra"]], "yamuddunahum": [["م", "vowel", "damma"]], "uzayrun": [["ر", "tanwin", "damm"]], "warahmatun-tawbah": [["ة", "tanwin", "damm"]], "yarawna-tawbah": [["ي", "present", true]], "lasahirun": [["ح", "vowel", "kasra"]], "diya": [["ي", "present", true]], "yusayyirukum": [["ي", "shadda", true]],
  "fayakunu-second": [["ن", "vowel", "damma"]], "wayamurakum": [["ر", "vowel", "fatha"]], "ayamurukum": [["ر", "vowel", "damma"]], "qutilu-agreed": [["ت", "shadda", false]], "qat al-agreed": [["ت", "shadda", false]], "addark": [["ر", "sukun", true]], "tadu-sabt": [["ع", "sukun", true]], "an-saddukum": [["أ", "vowel", "fatha"]], "qasiyatan": [["ٰ", "present", true]], "yaqussu": [["ص", "shadda", true]], "tawaffat-hu": [["ت", "present", true]], "istahwat-hu": [["ت", "present", true]], "thamar-fruit": [["ث", "vowel", "fatha"]], "darasta": [["س", "sukun", true]], "layudilluna": [["ي", "vowel", "damma"]], "liyudillu-yunus": [["ي", "vowel", "damma"]], "wama-kunna": [["و", "present", true]], "naam": [["ع", "vowel", "fatha"]], "bushran": [["ب", "vowel", "damma"]], "qala-mala": [["ق", "present", true]], "yakufuna": [["ك", "vowel", "damma"]], "yukattiluna": [["ت", "shadda", true]], "anjaynakum-araf": [["ي", "present", true]], "arrushdi": [["ش", "sukun", true]], "huliyyihim": [["ح", "vowel", "damma"]], "rashadan": [["ش", "vowel", "fatha"]], "rushdan": [["ش", "sukun", true]], "fatahna-agreed": [["ت", "shadda", false]], "takhrujuna": [["ر", "vowel", "damma"]], "yukhrajuna": [["ر", "vowel", "fatha"]],
  "walqamara": [["ر", "vowel", "fatha"]], "alqamara": [["ر", "vowel", "fatha"]], "ajibta": [["ت", "vowel", "fatha"]], "yaziffuna": [["ي", "vowel", "fatha"]], "tuaduna-sad": [["ت", "present", true]], "tuaduna-qaf": [["ت", "present", true]], "walhaqqa": [["ق", "vowel", "fatha"]], "yaduna-ghafir": [["ي", "present", true]], "minhum-ghafir": [["ه", "present", true]], "qalbi": [["ب", "tanwin", null]], "tatadhakkaruna": [["ت", "present", true]], "yuhsharu": [["ي", "vowel", "damma"]], "adau": [["ء", "vowel", "damma"]], "yuhi-shura": [["ح", "vowel", "kasra"]], "wayalama": [["م", "vowel", "fatha"]], "ibadu-rahman": [["د", "vowel", "damma"]], "suqufan": [["ق", "vowel", "damma"]], "salafan": [["ل", "vowel", "fatha"]], "turjauna-zukhruf": [["ت", "present", true]], "rabbi-dukhan": [["ب", "vowel", "kasra"]], "innaka-dukhan": [["إ", "vowel", "kasra"]], "laayatin-jathiyah": [["ت", "tanwin", "kasr"]], "ghishawah": [["غ", "vowel", "kasra"]], "ihsanan": [["إ", "vowel", "kasra"]], "waliyuwafiyahum": [["ي", "present", true]], "asin": [["ا", "present", true]],
  "as-sabiin-kasra": [["ء", "vowel", "kasra"]], "as-sabiin-damma": [["ء", "vowel", "damma"]],
  "tamuruna-furqan": [["ت", "present", true]], "sirajan": [["س", "vowel", "kasra"]], "yaqturu": [["ت", "vowel", "damma"]], "layatiyanni": [["ن", "vowel", "kasra"]], "famakatha": [["ك", "vowel", "fatha"]], "tusair": [["ع", "shadda", true]], "ukhfiya": [["ي", "vowel", "fatha"]], "laat-awha": [["أ", "present", true]], "sadatana-shared": [["ت", "vowel", "fatha"]], "bizinatin": [["ة", "tanwin", "kasr"]], "awa-waqiah": [["و", "vowel", "fatha"]], "aw-ghafir": [["و", "sukun", true]], "tazakka": [["ز", "shadda", false]], "tasadda-abasa": [["ص", "shadda", false]], "liilaf": [["ي", "present", true]], "ilafihim": [["ۦ", "present", true]],
  "il-yasin": [["إ", "vowel", "kasra"], ["ل", "sukun", true]],
  "sihr-mubin": [["س", "vowel", "kasra"], ["ح", "sukun", true]],
  ghayruhu: [["ر", "vowel", "damma"]],
  awamina: [["و", "vowel", "fatha"]], "dakkan-araf": [["ك", "tanwin", "fath"]], "min-tahtaha-tawbah": [["م", "present", true]], "tahtaha-tawbah": [["ت", "vowel", "fatha"]], "bunyanahu-tawbah": [["ن", "vowel", "fatha"]],
  "taqilun-yusuf": [["ت", "present", true]], "yaqilun-yasin": [["ي", "present", true]], yukadhdhibunaka: [["ذ", "shadda", true]],
  "al-asra": [["أ", "vowel", "fatha"], ["س", "sukun", true]], "tahsabanna-nur": [["ت", "present", true]],
  "innahum-anfal": [["إ", "vowel", "kasra"]],
  yaghulla: [["غ", "vowel", "damma"]], "tamaluna-ali": [["ت", "present", true]], "tahsabanna-ali": [["ت", "present", true]], "tahsabannahum-ali": [["ت", "present", true], ["ب", "vowel", "fatha"]], "yuzlamuna-nisa": [["ي", "present", true]], "tuzlamuna-nisa": [["ت", "present", true]], walayna: [["ن", "vowel", "fatha"]], walanfa: [["ف", "vowel", "fatha"]], waludhuna: [["ن", "vowel", "fatha"]], wassinna: [["ن", "vowel", "fatha"]], waljuruha: [["ح", "vowel", "fatha"]], "mudkhala-isra": [["م", "vowel", "damma"]],
  "arina-kasra": [["ر", "vowel", "kasra"]], faumattiuhu: [["م", "vowel", "fatha"], ["ت", "shadda", true]], wawassa: [["ص", "shadda", true]],
  "ruhman-kahf": [["ح", "sukun", true]], "udhran-mursalat": [["ذ", "sukun", true]], "nukurin-qamar": [["ك", "vowel", "damma"]],
  "yastawi-ama": [["ي", "present", true]],
  zakiyyatan: [["ي", "shadda", true]], faajmiu: [["أ", "vowel", "fatha"], ["م", "vowel", "kasra"]], "yahilla-shared": [["ح", "vowel", "kasra"]], "awalam-yara": [["و", "present", true]],
  tusmiu: [["ت", "vowel", "damma"], ["م", "vowel", "kasra"]], "as-summa-shared": [["م", "vowel", "fatha"]],
  "yukaffir-shared": [["ي", "present", true]], "yuadhdhibhu-shared": [["ي", "present", true]],
  "qiyaman-long": [["ي", "vowel", "fatha"], ["ٰ", "present", true]],
  "waqala-second": [["و", "present", true]], maysarah: [["س", "vowel", "fatha"]], farihanun: [["ر", "vowel", "kasra"], ["ه", "vowel", "fatha"], ["ٰ", "present", true]], fayaghfiru: [["ر", "vowel", "damma"]], wayuadhdhibu: [["ب", "vowel", "damma"]], wakutubihi: [["ك", "vowel", "damma"], ["ت", "vowel", "damma"]],
  "assayyi-kasra": [["ء", "vowel", "kasra"]], "assayyi-damma": [["ئ", "vowel", "damma"]], almajalis: [["ج", "vowel", "fatha"], ["ٰ", "present", true]], fakku: [["ك", "shadda", true], ["ك", "vowel", "damma"]], raqaba: [["ة", "tanwin", "kasr"]], itamun: [["إ", "vowel", "kasra"], ["م", "tanwin", "damm"]],
  "ya-abati": [["ت", "vowel", "kasra"]], "as-sihr-shared": [["ٱ", "present", true]], tabawwaa: [["ء", "vowel", "fatha"]], tattabiaanni: [["ن", "shadda", true]], "inni-hud": [["إ", "vowel", "kasra"]],
  amalun: [["م", "vowel", "fatha"], ["ل", "tanwin", "damm"]], "ghayru-amal": [["ر", "vowel", "damma"]],
  salaman: [["س", "vowel", "fatha"], ["ل", "vowel", "fatha"], ["ٰ", "present", true]],
  "asri-qati": [["أ", "vowel", "fatha"], ["س", "sukun", true]], imraataka: [["ت", "vowel", "fatha"]],
  fasda: [["ص", "sukun", true], ["د", "vowel", "fatha"]], araayta: [["أ", "present", true], ["ء", "present", true]],
  "inni-shared": [["ي", "vowel", null]], "badi-shared": [["ي", "vowel", null]], "adhabi-shared": [["ي", "vowel", null]],
  lamastum: [["ٰ", "present", true]], fatabayyanu: [["ت", "vowel", "fatha"], ["ب", "vowel", "fatha"], ["ي", "shadda", true]],
  talwu: [["ل", "sukun", true], ["و", "vowel", "damma"]], zaburan: [["ز", "vowel", "fatha"]], azzabur: [["ز", "vowel", "fatha"]],
  walyahkum: [["ل", "sukun", true], ["م", "sukun", true]], yabghun: [["ي", "present", true]], yastatiu: [["ي", "present", true]], rabbuka: [["ب", "vowel", "damma"]], yawmu: [["م", "vowel", "damma"]],
  waladdaru: [["ر", "vowel", "damma"]], alakhiratu: [["ة", "vowel", "damma"]], fatahna: [["ت", "shadda", false]],
  bilghadati: [["غ", "vowel", "fatha"], ["د", "vowel", "fatha"], ["و", "present", true], ["ٰ", "present", true]], zayyana: [["ز", "vowel", "fatha"], ["ي", "vowel", "fatha"]],
  qatla: [["ل", "vowel", "fatha"]], awladihim: [["د", "vowel", "kasra"]], shurakauhum: [["ؤ", "vowel", "damma"]], tatihimu: [["ت", "present", true]], "ala-shared": [["ٰ", "present", true]],
  yarhamna: [["ي", "present", true]], rabbuna: [["ب", "vowel", "damma"]], wayaghfir: [["ي", "present", true]],
  yattabiukum: [["ت", "shadda", true], ["ب", "vowel", "kasra"]], yattabiuhum: [["ت", "shadda", true], ["ب", "vowel", "kasra"]],
  taifun: [["ٰ", "present", true], ["ئ", "vowel", "kasra"]], murdifin: [["د", "vowel", "kasra"]], yughshikum: [["غ", "vowel", "fatha"], ["ش", "shadda", true]],
  walayatihim: [["و", "vowel", "fatha"]], alwalayatu: [["و", "vowel", "fatha"]], aymanahum: [["أ", "vowel", "fatha"]], masajida: [["ٰ", "present", true]], tuqbala: [["ت", "present", true]],
  assawi: [["س", "vowel", "fatha"]], walladhina: [["و", "present", true]], assasa: [["أ", "vowel", "fatha"], ["س", "vowel", "fatha"], ["س", "shadda", true]],
  laqudiya: [["ق", "vowel", "damma"], ["ض", "vowel", "kasra"]], ajaluhum: [["ل", "vowel", "damma"]], "wala-adra": [["ا", "present", true]], "la-uqsimu": [["ا", "present", true]],
  qitaan: [["ط", "vowel", "fatha"]], tablu: [["ب", "present", true]], annasa: [["س", "vowel", "fatha"]], yazubu: [["ز", "vowel", "damma"]],
  satughlabun: [["ت", "present", true]], watuhsharun: [["ت", "present", true]], yarawnahum: [["ي", "present", true]],
  yadurrukum: [["ض", "vowel", "damma"], ["ر", "shadda", true], ["ر", "vowel", "damma"]],
  munzalin: [["ز", "vowel", "fatha"], ["ز", "shadda", false]], arruba: [["ع", "sukun", true]],
  yaghsha: [["ي", "present", true]], kullahu: [["ل", "vowel", "fatha"]], qutilu: [["ت", "shadda", false], ["ت", "vowel", "kasra"]],
  waanna: [["أ", "vowel", "fatha"]], yahzunka: [["ي", "vowel", "fatha"], ["ز", "vowel", "damma"]], yahsabanna: [["ي", "present", true]],
  yamiza: [["ي", "vowel", "fatha"], ["م", "vowel", "kasra"]], sanaktubu: [["ن", "vowel", "fatha"], ["ت", "vowel", "damma"]],
  waqatlahum: [["ل", "vowel", "fatha"]], wanaqulu: [["ن", "present", true]], wazzuburi: [["و", "present", true]], walkitabi: [["و", "present", true]],
  "waqatalu-shared": [["ق", "vowel", "fatha"]], "waqutilu-shared": [["ق", "vowel", "damma"]],
  faliummihi: [["أ", "vowel", "damma"]], "ummiha-shared": [["أ", "vowel", "damma"]], "umm-shared": [["أ", "vowel", "damma"]],
  "yudkhilhu-shared": [["ي", "present", true]], walladhani: [["ن", "shadda", false]], mudkhalan: [["م", "vowel", "damma"]],
  wajia: [["ج", "vowel", "kasra"]], "qila-shared": [["ق", "vowel", "kasra"]], waghida: [["غ", "vowel", "kasra"]], wahila: [["ح", "vowel", "kasra"]],
  wasiqa: [["س", "vowel", "kasra"]], sia: [["س", "vowel", "kasra"]], siat: [["س", "vowel", "kasra"]],
  faazallahuma: [["ل", "shadda", true]], adamu: [["م", "vowel", "damma"]], kalimatin: [["ت", "tanwin", "kasr"]],
  yuqbalu: [["ي", "present", true]], waadna: [["ٰ", "present", true]], khatiatuhu: [["ت", "vowel", "damma"]],
  tabudun: [["ت", "present", true]], husnan: [["ح", "vowel", "damma"], ["س", "sukun", true]], alqudus: [["د", "vowel", "damma"]],
  waqalu: [["و", "present", true]], fayakunu: [["ن", "vowel", "damma"]], tusalu: [["ت", "vowel", "damma"], ["ل", "vowel", "damma"]],
  "yamalun-shared": [["ي", "present", true]], muwalliha: [["ل", "vowel", "kasra"]], "tamalun-shared": [["ت", "present", true]],
  "yara-shared": [["ي", "present", true]], "yarawna-shared": [["ي", "vowel", "fatha"]],
  tuqatiluhum: [["ت", "vowel", "damma"], ["ق", "vowel", "fatha"], ["ٰ", "present", true]],
  yuqatilukum: [["ي", "vowel", "damma"], ["ق", "vowel", "fatha"], ["ٰ", "present", true]], qatalukum: [["ق", "vowel", "fatha"], ["ٰ", "present", true]],
  rafatha: [["ث", "vowel", "fatha"], ["ث", "tanwin", null]], fusuqa: [["ق", "vowel", "fatha"], ["ق", "tanwin", null]],
  assilm: [["س", "vowel", "kasra"]], yaqula: [["ل", "vowel", "fatha"]], kabirun: [["ب", "present", true], ["ث", "present", false]],
  alafwa: [["و", "vowel", "fatha"]], laanatakum: [["أ", "present", true]], yakhafa: [["ي", "vowel", "fatha"]],
  tudarra: [["ر", "shadda", true], ["ر", "vowel", "fatha"]], ataytum: [["ا", "present", true]], alamu: [["أ", "vowel", "fatha"], ["م", "vowel", "damma"]],
  fasurhunna: [["ص", "vowel", "damma"]], "an-shared": [["أ", "vowel", "fatha"]], fatudhakkira: [["ذ", "vowel", "fatha"], ["ك", "shadda", true], ["ر", "vowel", "fatha"]],
  wayaqtuluna: [["ي", "vowel", "fatha"], ["ق", "sukun", true], ["ت", "vowel", "damma"]], fanadathu: [["ت", "present", true]],
  "lakinna-stop": [["ا", "present", true], ["ن", "shadda", true]],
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
  expect(selected.length).toBe(1084);
  for (const entry of selected) {
    const ref = `${entry.surah}:${entry.ayah}:${entry.word}`;
    const text = verses.get(`${entry.surah}:${entry.ayah}`)!.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
    const word = tokenizeKfgqpcUthmani(text).words[entry.wordIndex]!;
    for (const [base, key, expected] of checks[entry.word]!) {
      const matches = word.letters.filter((l) => l.base === base.codePointAt(0));
      const letter = (((entry.word === "yayas-shared" || entry.word === "bunayya-hud") && base === "ي") || (entry.word === "fayuhiya" && base === "ي") || (entry.word === "liahlihi" && base === "ه") || ((entry.word === "anjaynakum" || entry.word === "anjana" || entry.word === "sinwanin-agreed") && base === "ن") || ((entry.word === "wawaladan" || entry.word === "wawaladuhu") && base === "و") || (entry.word === "bishihabin" && base === "ب") || ((entry.word === "khilalun" || entry.word === "qalilun-nisa") && base === "ل") || (entry.word === "bukhl" && base === "ب") || (entry.word === "wathuluthahu" && base === "ث") || (entry.word === "aljibala" && base === "ل") || (entry.word === "ikhtartuka" && base === "ت") || (entry.word === "ataytukum" && base === "ت") || (entry.word === "allayla" && base === "ل") || (entry.word === "yusayyirukum" && base === "ي") || (entry.word === "bunyanahu-tawbah" && base === "ن")) ? matches.at(-1) : matches[0];
      const value = key === "present" ? !!letter : letter?.[key];
      if (value !== expected) failures.push(`${ref}:${base}:${key}=${String(value)} expected ${String(expected)}`);
    }
    if (entry.word === "tahtaha-tawbah" || entry.word === "min-tahtaha-tawbah") {
      const words = tokenizeKfgqpcUthmani(text).words;
      const neighbor = entry.word === "tahtaha-tawbah" ? words[entry.wordIndex - 1] : words[entry.wordIndex + 1];
      const first = neighbor?.letters[0]?.base;
      if (first !== "ت".codePointAt(0)) failures.push(`${ref}:unexpected neighbor in cited phrase`);
    }
    if (entry.word === "qala-mala" && word.letters[0]?.base !== "ق".codePointAt(0)) failures.push(`${ref}:unexpected prefixed wāw`);
    if (entry.word === "il-yasin") {
      const next = tokenizeKfgqpcUthmani(text).words[entry.wordIndex + 1];
      if (!next || next.letters.map((l) => String.fromCodePoint(l.base)).join("") !== "ياسين") failures.push(`${ref}:missing following yāsīn`);
    }
    if (entry.word === "waakun") {
      const at = word.letters.findIndex((l) => l.base === "ك".codePointAt(0));
      if (word.letters[at + 1]?.base !== "ن".codePointAt(0)) failures.push(`${ref}:unexpected long wāw after kāf`);
    }
    if (["ghayabat", "hasha"].includes(entry.word)) {
      const anchor = entry.word === "ghayabat" ? "ب" : "ش";
      const at = word.letters.findIndex((l) => l.base === anchor.codePointAt(0));
      if (["ا", "ٰ"].some((c) => word.letters[at + 1]?.base === c.codePointAt(0))) failures.push(`${ref}:unexpected following alif`);
    }
    if (entry.word === "afidatan") {
      const at = word.letters.findIndex((l) => l.base === "ء".codePointAt(0));
      if (word.letters[at + 1]?.base === "ي".codePointAt(0)) failures.push(`${ref}:unexpected yāʾ after hamzah`);
    }
    if (["manata", "diza", "al-bariyya"].includes(entry.word) && word.letters.some((l) => HAMZA_FAMILY.has(l.base))) failures.push(`${ref}:unexpected hamzah`);
    if (entry.word === "saba-naml" && !word.letters.some((l) => l.base === "إ".codePointAt(0) && l.hints.includes(0x06ed))) failures.push(`${ref}:missing printed low mīm for tanwīn`);
    if (entry.word === "dawlatan" && !word.letters.some((l) => l.base === "ة".codePointAt(0) && l.hints.includes(0x06e2))) failures.push(`${ref}:missing printed mīm for tanwīn`);
    if (["saqayha", "bis-suqi", "suqihi"].includes(entry.word) && word.letters.some((l) => HAMZA_FAMILY.has(l.base))) failures.push(`${ref}:unexpected hamzah`);
    if (entry.word === "lanaqulanna" && word.letters.filter((l) => l.base === "ل".codePointAt(0)).at(-1)?.vowel !== "fatha") failures.push(`${ref}:second lam vowel`);
    if (entry.word === "nunajji-shared" && word.letters.filter((l) => l.base === "ن".codePointAt(0))[1]?.vowel !== "fatha") failures.push(`${ref}:second nun vowel`);
    if (entry.word === "litazula" && word.letters.filter((l) => l.base === "ل".codePointAt(0)).at(-1)?.vowel !== "fatha") failures.push(`${ref}:second lam vowel`);
    if (entry.word === "waladdaru" && word.letters.filter((l) => l.base === "ل".codePointAt(0)).length !== 2) failures.push(`${ref}:expected two lām letters`);
    if (entry.word === "as-sihr-shared" && word.letters[0]?.base !== "ٱ".codePointAt(0)) failures.push(`${ref}:unexpected interrogative hamzah`);
    if (["wazzuburi", "walkitabi"].includes(entry.word) &&
        (word.letters[0]?.base !== "و".codePointAt(0) || word.letters[1]?.base !== "ٱ".codePointAt(0))) failures.push(`${ref}:unexpected initial bāʾ`);
    if (["tuqatiluhum", "yuqatilukum"].includes(entry.word) && word.letters.filter((l) => l.base === "ت".codePointAt(0)).at(-1)?.vowel !== "kasra") failures.push(`${ref}:second tāʾ vowel`);
    if (entry.word === "faazallahuma" && !word.letters.some((l, i) => l.base === "ز".codePointAt(0) && word.letters[i + 1]?.base === "ل".codePointAt(0))) failures.push(`${ref}:unexpected alif before lām`);
    if (entry.word === "muwalliha" && !word.letters.some((l, i) => l.base === "ل".codePointAt(0) && word.letters[i + 1]?.base === "ي".codePointAt(0))) failures.push(`${ref}:missing long yāʾ`);
    if (entry.word === "nunakkishu" && word.letters.filter((l) => l.base === "ن".codePointAt(0))[1]?.vowel !== "fatha") failures.push(`${ref}:second nun`);
    if (entry.word === "ataidanini" && word.letters.filter((l) => l.base === "ن".codePointAt(0) && !l.shadda).length !== 2) failures.push(`${ref}:two distinct nuns`);
    if (entry.word === "nunsiha" && word.letters.some((l) => HAMZA_FAMILY.has(l.base))) failures.push(`${ref}:unexpected hamzah`);
    if (entry.word === "birisalati" && !word.letters.some((l, i) => l.base === "ل".codePointAt(0) && word.letters[i + 1]?.base === "ٰ".codePointAt(0))) failures.push(`${ref}:missing alif after lam`);
    if (entry.word === "yudahiun" && !word.letters.some((l) => HAMZA_FAMILY.has(l.base))) failures.push(`${ref}:missing hamzah`);
  }
  expect(failures).toEqual([]);
});
