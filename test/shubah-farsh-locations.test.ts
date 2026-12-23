import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { SHUBAH_HA_KINAYAH } from "../src/riwayat/shubah/ha-kinayah.js";
import { AIN, ALEF_HAMZA_ABOVE, HAH, HAMZA, HEH, JEEM, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, TEH, WAW, WAW_HAMZA, YEH } from "../src/chars.js";

// Lexical skeletons identify the cited words without using printed outcome signs.
const lexical: Record<string, RegExp> = {
  "maqam-karim": /ومقام/, "maqam-amin": /مقام/, "ukulin-khamt": /أكل/, "ghayru-fatir": /غير/,
  maliki: /مٰلك/, sirata: /صرٰط/,
  fasda: /ٱصدع/, araayta: /أرءيت/, "inni-shared": /إني/, "badi-shared": /بعدي/, "adhabi-shared": /عذابي/,
  lamastum: /لٰمستم/, fatabayyanu: /فتبينوا/, talwu: /تلو/, zaburan: /زبورا/, azzabur: /زبور/,
  walyahkum: /وليحكم/, yabghun: /يبغون/, yastatiu: /يستطيع/, rabbuka: /ربك/, yawmu: /يوم/,
  waladdaru: /وللدار/, alakhiratu: /أخرة/, fatahna: /فتحنا/, bilghadati: /غدوٰة/,
  zayyana: /زين/, qatla: /قتل/, awladihim: /أولٰدهم/, shurakauhum: /شركاؤهم/,
  tatihimu: /تأتيهم/, "ala-shared": /علىٰ/, yarhamna: /يرحمنا/, rabbuna: /ربنا/, wayaghfir: /ويغفر/,
  yattabiukum: /يتبعوكم/, yattabiuhum: /يتبعهم/, taifun: /طٰئف/, murdifin: /مردفين/, yughshikum: /يغشيكم/,
  walayatihim: /ولٰيتهم/, alwalayatu: /ولٰية/, aymanahum: /أيمٰن/, masajida: /مسٰجد/, tuqbala: /تقبل/,
  "allah-kasra": /ٱلله/, "khalaqa-shared": /خلق/, "al-arda-shared": /ٱلأرض/, "kulla-shared": /كل/, bimusrikhiyya: /بمصرخي/,
  litazula: /لتزول/, tubashshiruna: /تبشرون/, yaqnatu: /[يت]قنط/, tushaqquna: /تشٰقون/, tatawaffahum: /تتوفىٰهم/, mufratun: /مفرطون/, yatafayyau: /يتفيؤا/, futinu: /فتنوا/, dayq: /ضيق/, khitan: /خطءا/,
  "qul-isra": /قل/, alimta: /علمت/, "miatin-sinin": /مائة/, yushriku: /يشرك/, "takun-fiah": /تكن/, alhaqqi: /ٱلحق/,
  litughriqa: /لتغرق/, ahlaha: /أهلها/, kharjan: /خرجا/, fakharaju: /فخراج/, istau: /ٱسطٰعوا/, tanfada: /تنفد/,
  "nunajji-shared": /ننجي/, maqaman: /مقاما/, riyan: /رءيا/, wawaladan: /وولدا/, waladan: /ولد/,
  liahlihi: /لأهله/, "inni-taha": /إني/, yukhayyalu: /يخيل/, sahirin: /سٰحر/, anjaynakum: /أنجينٰكم/, waadnakum: /وٰعدنٰكم/, razaqnakum: /رزقنٰكم/, takhafu: /تخٰف/,
  fayahilla: /فيحل/, yahlil: /يحلل/, yasmau: /يسمع/, "as-summu": /ٱلصم/, mithqala: /مثقال/, sukara: /سكٰرىٰ/, liyaqta: /ليقطع/, liyaqdu: /ليقضوا/, walyattawwafu: /وليطوفوا/,
  ahlaknaha: /أهلكنٰها/, "taduna-shared": /تعدون/, muajizin: /معٰجزين/,
  lillahi: /لله/, sikhriyyan: /سخريا/, annahum: /أنهم/, "turjauna-shared": /ترجعون/, "qala-shared": /قٰل/, sahabun: /سحاب/, zulumatu: /ظلمٰت/, nuzzila: /نزل/, "al-malaikatu": /ملٰئكة/,
  "saba-naml": /سبإ/, "saba-saba": /سبإ/, saqayha: /ساقيها/, "bis-suqi": /سوق/, suqihi: /سوقه/, lanubayyitannahu: /لنبيتنه/, lanaqulanna: /لنقولن/,
  "bihadi-naml": /بهٰدي/, "bihadi-rum": /بهٰد/, wanuriya: /ونري/, firauna: /فرعون/, wahamana: /وهٰمٰن/, wajunudahuma: /وجنودهما/,
  lanubawwiannahum: /لنبوئنهم/, "lamma-sabaru": /لما/, "tamaluna-ahzab": /تعملون/, adhina: /أذن/, fuzzia: /فزع/,
  yakhsifa: /يخسف/, yursila: /يرسل/, yuidakum: /يعيدكم/, fayughriqakum: /فيغرقكم/,
  "najzi-kulla": /نجزي/, "kulla-najzi": /كل/, "tara-shared": /ترىٰ/, ilyasa: /إلياس/, fawaqin: /فواق/, bikhalisatin: /بخالصة/, ibadana: /عبٰدنا/,
  "wa-akharu": /وءاخر/, attakhadhnahum: /أتخذنٰهم/, amman: /أمن/, "salaman-zumar": /سلما/, abdahu: /عبده/, kashifatu: /كٰشفٰت/, darrihi: /ضره/, mumsikatu: /ممسكٰت/, rahmatihi: /رحمته/,
  fabima: /فبما/, kabair: /كبٰئر/, "yursila-rasulan": /يرسل/, fayuhiya: /فيوحي/, "an-kuntum": /أن/, ashahidu: /أشهدوا/, "ayatun-jathiyah": /ءايٰت/, anifan: /ءانفا/, "wa-amla": /وأملىٰ/, darran: /ضرا/, kalama: /كلٰم/, "tamalun-fath": /تعملون/, shatahu: /شطءه/, faazarahu: /فءازره/, "assa-iqu": /صٰعقة/, waqawma: /وقوم/,
  afatumarunahu: /أفتمٰرونه/, manata: /منوٰة/, diza: /ضيزىٰ/, khushshaan: /خشعا/, sayalamun: /سيعلمون/, walhabbu: /وٱلحب/, "dhu-alasf": /ذو/, warrayhanu: /ريحان/, "dhi-aljalal": /ذي/,
  bimawaqi: /بموٰقع/, "akhadha-shared": /أخذ/, mithaqakum: /ميثٰقكم/, wakullan: /وكلا/, unzuruna: /ٱنظرونا/, "atakum-hadid": /ءاتىٰكم/, "huwa-hadid": /هو/, yukhribuna: /يخربون/, "yakunu-dawlah": /يكون/, dawlatan: /دولة/,
  "ansara-allah": /أنصار/, tunjikum: /تنجيكم/, khushub: /خشب/, "aamintum-mulk": /ءأمنتم/, fashuqan: /فسحقا/, fasatalamun: /فستعلمون/, layuzliqunaka: /ليزلقونك/, qablahu: /قبله/, takhfa: /تخفىٰ/,
  maliyah: /ماليه/, sultaniyah: /سلطٰنيه/, hiyah: /هيه/, libadan: /لبدا/, labithina: /لٰبثين/, kidhdhaban: /كذ[ٰا]با/, mahfuzin: /محفوظ/, almajidu: /مجيد/, qaddara: /قدر/, matlai: /مطلع/, "al-bariyya": /برية/, latarawunna: /لترون/, jamaa: /جمع/,
  "yayas-shared": /يءس/, wayatanajawn: /ويتنٰجون/, "raahu-alaq": /رءاه/,
  "annahu-yunus": /أنه/, "lamma-shared": /لما/, "alla-naml": /ألا/, "yasjudu-naml": /يسجدوا/,
  asghara: /أصغر/, akbara: /أكبر/, badiya: /بادي/, "ayatin-yusuf": /ءايٰت/, ghayabat: /غيٰبت/, yarta: /يرتع/, wayalab: /ويلعب/, "ya-bushra": /يٰبشرىٰ/, hasha: /حٰش/, yasirun: /يعصرون/, "yashau-yusuf": /يشاء/, naktal: /نكتل/, "ainnaka-yusuf": /أءنك/, fanujjiya: /فنجي/, nufaddilu: /ونفضل/, wasuddu: /وصدوا/, wasudda: /وصد/, afidatan: /أفءدة/,
  "rubama": /ربما/, "sukkirat": /سكرت/, "lamunajjuhum": /لمنجوهم/, "lanunajjiyannahu": /لننجينه/, "yaduna-nahl": /يدعون/, "walanajziyanna": /ولنجزين/, "yusrif": /يسرف/, "tafjura": /تفجر/, "fatufajjira": /فتفجر/, "tazawaru": /تزٰور/, "walamuli-ta": /ولملئت/, "nusayyiru": /نسير/, "aljibala": /ٱلجبال/, "yaqulu-kahf": /يقول/, "faatbaa": /فأتبع/, "atbaa": /أتبع/, "makkanni": /مكني/, "yarithuni": /يرثني/, "wayarithu": /ويرث/, "khalaqtuka": /خلقتك/, "wabukiyyan": /وبكيا/, "takadu": /تكاد/, "waana-taha": /وأنا/, "ikhtartuka": /ٱخترتك/, "ishdud": /ٱشدد/, "waashrikhu": /وأشركه/, "bimalkina": /بملكنا/, "yubsiru": /يبصروا/, "tukhlafahu": /تخلفه/, "yunfakhu": /ينفخ/, "yakhafu": /يخاف/, "judhadhan": /جذٰذا/, "fatakhtafuhu": /فتخطفه/, "mansakan": /منسكا/, "yudafiu": /يدٰفع/, "udhina": /أذن/, "lahuddimat": /لهدمت/,
  "liamanatihim-muminun": /لأمٰنٰتهم/, "liamanatihim-maarij": /لأمٰنٰتهم/, "salawatihim": /صلوٰتهم/, "sinaina": /سيناء/, "tanbutu": /تنبت/, "tatra": /تترا/, "wa-inna-muminun": /وإن/, "tahjurun": /تهجرون/, "shiqwatuna": /شقوتنا/, "wafaradnaha": /وفرضنٰها/, "rafatun": /رأفة/, "arbaa-shahadat-second": /أربع/, "walkhamisatu-first": /وٱلخٰمسة/, "ghadaba-nur": /غضب/, "tashhadu": /تشهد/, "yakulu": /يأكل/, "fayaqulu": /فيقول/, "yakun-ayah": /يكن/, "ayatan-shuara": /ءاية/, "tafaluna-naml": /تفعلون/, "wahazanan": /وحزنا/, "jadhwatin": /جذوة/, "waqala-musa": /وقال/, "yujba": /يجبىٰ/, "taqiluna-qasas": /تعقلون/, "annashata": /ٱلنشأة/, "yaduna-ankabut": /يدعون/, "wayaqulu-ankabut": /ويقول/, "aqibatu-rum": /عٰقبة/, "liyudhiqahum": /ليذيقهم/, "yarbu": /يربوا/, "yanfau-ghafir": /ينفع/, "warahmatan": /ورحمة/, "alimi-saba": /عٰلم/, "nasha": /نشأ/, "nakhsif": /نخسف/, "nusqit": /نسقط/, "minsatahu": /منسأته/, "ghurufat": /ٱلغرفٰت/, "tamaluna-hujurat": /تعملون/, "adbara": /وأدبٰر/, "wattabathum": /وٱتبعتهم/, "alatnahum": /ألتنٰهم/, "innahu-tur": /إنه/, "yusaq": /يصعقون/, "kadhaba": /كذب/, "yakhruju": /يخرج/, "sanafrughu": /سنفرغ/, "shuwazun": /شواظ/, "wanuhasun": /ونحاس/, "yatmithhunna": /يطمثهن/, "wahurun": /وحور/, "inun": /عين/, "qaddarna": /قدرنا/, "shurba": /شرب/, "yukhadh": /يؤخذ/, "tumsiku": /تمسكوا/, "lawwaw": /لووا/, "waakun": /وأكن/, "tafawut": /تفٰوت/, "waddan": /ودا/, "waanna-masajid": /وأن/, "watan": /وطءا/, "bariqa": /برق/, "tuhibbuna": /تحبون/, "watadharuna": /وتذرون/, "aliyahum": /عٰليهم/, "waistabraqun": /وإستبرق/, "tashauna": /تشاءون/, "uqqitat": /أقتت/, "faqadarna": /فقدرنا/, "sujjirat": /سجرت/, "nushirat": /نشرت/, "yawma-infltar": /يوم/, "khitamuhu": /ختٰمه/, "wayasla": /ويصلىٰ/, "tuthiruna": /تؤثرون/, "tasmau-ghashiyah": /تسمع/, "laghiyatan": /لٰغية/, "bimusaytir": /بمصيطر/, "walwatr": /وٱلوتر/, "faqadara": /فقدر/, "wala-shams": /ولا/, "latarawunnaha": /لترونها/, "lahabin-second": /لهب/,
  "yuqbalu-adl": /يقبل/, "usara": /أسٰرىٰ/, "tatawwaa": /تطوع/, "tamassuhunna": /تمسوهن/, "wayaqtuluna-first": /ويقتلون/, "wakaffalaha": /وكفلها/, "anna-yubashshiruka": /أن/, "anni-akhluqu": /أني/, "anni-qad": /أني/, "tayran": /طيرا/, "ataytukum": /ءاتيتكم/, "lama-ataytukum": /لما/, "wasariu": /وسارعوا/, "walarhama": /وٱلأرحام/, "wahidatan": /وٰحدة/, "hasanatan-nisa": /حسنة/, "mawaddatun": /مودة/, "yartadda": /يرتد/, "walkuffara": /وٱلكفار/, "waabada": /وعبد/, "attaghuta": /ٱلطٰغوت/, "takuna-fitnah": /تكون/, "fajazaun": /فجزاء/, "mithlu-jaza": /مثل/, "annahu-anam": /أنه/, "faannahu-anam": /فأنه/, "sabilu": /سبيل/, "tajalunahu": /تجعلونه/, "tubdunaha": /تبدونها/, "watukhfuna": /وتخفون/, "wajaala": /وجعل/, "allayla": /ٱليل/, "famustaqarrun": /فمستقر/, "wakharaqu": /وخرقوا/, "fassala": /فصل/, "dayyiqan": /ضيقا/, "hasadihi": /حصاده/, "al-mazi": /ٱلمعز/, "yakuna-maytatan": /يكون/, "maytatan": /ميتة/, "walibasu": /ولباس/, "khalisatan": /خالصة/, "talamuna-araf": /تعلمون/, "tufattahu": /تفتح/, "uballighukum": /أبلغكم/, "sanuqattilu": /سنقتل/, "israhum": /إصرهم/, "khatiatikum": /خطيءٰتكم/, "yamuddunahum": /يمدونهم/, "uzayrun": /عزير/, "warahmatun-tawbah": /ورحمة/, "yarawna-tawbah": /يرون/, "lasahirun": /لسٰحر/, "diya": /ضياء/, "yusayyirukum": /يسيركم/,
  "fayakunu-second": /فيكون/, "wayamurakum": /يأمركم/, "ayamurukum": /أيأمركم/, "qutilu-agreed": /قتلوا/, "qat al-agreed": /قتلوا/, "addark": /ٱلدرك/, "tadu-sabt": /تعدوا/, "an-saddukum": /أن/, "qasiyatan": /قٰسية/, "yaqussu": /يقص/, "tawaffat-hu": /توفته/, "istahwat-hu": /ٱستهوته/, "thamar-fruit": /ثمره/, "darasta": /درست/, "layudilluna": /ليضلون/, "liyudillu-yunus": /ليضلوا/, "wama-kunna": /وما/, "naam": /نعم/, "bushran": /بشرا/, "qala-mala": /قال/, "yakufuna": /يعكفون/, "yukattiluna": /يقتلون/, "anjaynakum-araf": /أنجينٰكم/, "arrushdi": /ٱلرشد/, "huliyyihim": /حليهم/, "rashadan": /رشدا/, "rushdan": /رشدا/, "fatahna-agreed": /فتحنا/, "takhrujuna": /تخرجون/, "yukhrajuna": /يخرجون/,
  "walqamara": /وٱلقمر/, "alqamara": /ٱلقمر/, "ajibta": /عجبت/, "yaziffuna": /يزفون/, "tuaduna-sad": /توعدون/, "tuaduna-qaf": /توعدون/, "walhaqqa": /وٱلحق/, "yaduna-ghafir": /يدعون/, "minhum-ghafir": /منهم/, "qalbi": /قلب/, "tatadhakkaruna": /تتذكرون/, "yuhsharu": /يحشر/, "adau": /أعداء/, "yuhi-shura": /يوحي/, "wayalama": /ويعلم/, "ibadu-rahman": /عبٰد/, "suqufan": /سقفا/, "salafan": /سلفا/, "turjauna-zukhruf": /ترجعون/, "rabbi-dukhan": /رب/, "innaka-dukhan": /إنك/, "laayatin-jathiyah": /لأيٰت/, "ghishawah": /غشٰوة/, "ihsanan": /إحسٰنا/, "waliyuwafiyahum": /وليوفيهم/, "asin": /ءاسن/,
  "as-sabiin-kasra": /صٰبء/, "as-sabiin-damma": /صٰبء/,
  "tamuruna-furqan": /تأمرنا/, "sirajan": /سرٰجا/, "yaqturu": /يقتروا/, "layatiyanni": /ليأتيني/, "famakatha": /فمكث/, "tusair": /تصعر/, "ukhfiya": /أخفي/, "laat-awha": /لأتوها/, "sadatana-shared": /سادتنا/, "bizinatin": /بزينة/, "awa-waqiah": /أوءاباؤنا/, "aw-ghafir": /أو/, "tazakka": /تزكىٰ/, "tasadda-abasa": /تصدىٰ/, "liilaf": /لإيلٰف/, "ilafihim": /إۦلٰفهم/,
  "il-yasin": /إل/,
  "sihr-mubin": /سحر/,
  ghayruhu: /غيره/,
  awamina: /أوأمن/, "dakkan-araf": /دكا/, "min-tahtaha-tawbah": /من/, "tahtaha-tawbah": /تحتها/, "bunyanahu-tawbah": /بنيٰنه/,
  "taqilun-yusuf": /تعقلون/, "yaqilun-yasin": /يعقلون/, yukadhdhibunaka: /يكذبونك/,
  "al-asra": /ٱلأسرىٰ/, "tahsabanna-nur": /تحسبن/,
  "innahum-anfal": /إنهم/,
  yaghulla: /يغل/, "tamaluna-ali": /تعملون/, "tahsabanna-ali": /تحسبن/, "tahsabannahum-ali": /تحسبنهم/, "yuzlamuna-nisa": /يظلمون/, "tuzlamuna-nisa": /تظلمون/, walayna: /وٱلعين/, walanfa: /وٱلأنف/, waludhuna: /وٱلأذن/, wassinna: /وٱلسن/, waljuruha: /وٱلجروح/, "mudkhala-isra": /مدخل/,
  "arina-kasra": /أرن[ايا]/, faumattiuhu: /فأمتعه/, wawassa: /ووصىٰ/,
  "ruhman-kahf": /رحما/, "udhran-mursalat": /عذرا/, "nukurin-qamar": /نكر/,
  "yastawi-ama": /يستوي/,
  zakiyyatan: /زكية/, faajmiu: /فأجمعوا/, "yahilla-shared": /يحل/, "awalam-yara": /أولم/,
  tusmiu: /تسمع/, "as-summa-shared": /ٱلصم/,
  "yukaffir-shared": /يكفر/, "yuadhdhibhu-shared": /يعذبه/,
  "qiyaman-long": /قيٰما/,
  "waqala-second": /وقال/, maysarah: /ميسرة/, farihanun: /فرهٰن/, fayaghfiru: /فيغفر/, wayuadhdhibu: /ويعذب/, wakutubihi: /وكتبه/,
  "assayyi-kasra": /ٱلسيء/, "assayyi-damma": /ٱلسيئ/, almajalis: /ٱلمجٰلس/, fakku: /فك/, raqaba: /رقبة/, itamun: /إطعٰم/,
  "ya-abati": /أبت/, "as-sihr-shared": /ٱلسحر/, tabawwaa: /تبوءا/, tattabiaanni: /تتبعان/, "inni-hud": /إني/, amalun: /عمل/, "ghayru-amal": /غير/,
  salaman: /سلٰما/, "asri-qati": /أسر/, imraataka: /ٱمرأتك/,
  assawi: /سوء/, walladhina: /وٱلذين/, assasa: /أسس/, laqudiya: /لقضي/, ajaluhum: /أجلهم/,
  "wala-adra": /ولا/, "la-uqsimu": /لا/, qitaan: /قطعا/, tablu: /تبلوا/, annasa: /ناس/, yazubu: /يعزب/,
  satughlabun: /ستغلبون/, watuhsharun: /وتحشرون/, yarawnahum: /يرونهم/,
  yadurrukum: /يضركم/, munzalin: /منزلين/, arruba: /رعب/, yaghsha: /يغشىٰ/, kullahu: /كله/,
  qutilu: /قتلوا/, waanna: /وأن/, yahzunka: /يحزنك/, yahsabanna: /يحسبن/, yamiza: /يميز/,
  sanaktubu: /سنكتب/, waqatlahum: /وقتلهم/, wanaqulu: /ونقول/, wazzuburi: /زبر/, walkitabi: /كتٰب/,
  "waqatalu-shared": /وقٰتلوا/, "waqutilu-shared": /وقتلوا/, faliummihi: /فلأمه/,
  "ummiha-shared": /أمها/, "umm-shared": /أم/, "yudkhilhu-shared": /يدخله/, walladhani: /لذان/, mudkhalan: /مدخلا/,
  wajia: /وجايء/, "qila-shared": /قيل/, waghida: /وغيض/, wahila: /وحيل/, wasiqa: /وسيق/, sia: /سيء/, siat: /سيءت/,
  faazallahuma: /فأزلهما/, adamu: /ءادم/, kalimatin: /كلمٰت/, yuqbalu: /يقبل/, waadna: /وٰعدن/,
  khatiatuhu: /خطيءته/, tabudun: /تعبدون/, husnan: /حسنا/, alqudus: /قدس/,
  waqalu: /وقالوا/, fayakunu: /فيكون/, tusalu: /تسءل/, "yamalun-shared": /يعملون/,
  muwalliha: /موليها/, "tamalun-shared": /تعملون/, "yara-shared": /يرى/, "yarawna-shared": /يرون/,
  tuqatiluhum: /تقٰتلوهم/, yuqatilukum: /يقٰتلوكم/, qatalukum: /قٰتلوكم/,
  rafatha: /رفث/, fusuqa: /فسوق/, assilm: /سلم/, yaqula: /يقول/, kabirun: /كبير/,
  alafwa: /عفو/, laanatakum: /لأعنتكم/, yakhafa: /يخافا/, tudarra: /تضار/, ataytum: /ءاتيتم/,
  alamu: /أعلم/, fasurhunna: /فصرهن/, "an-shared": /أن/, fatudhakkira: /فتذكر/,
  wayaqtuluna: /ويقتلون/, fanadathu: /فنادته/,
  "lakinna-stop": /لٰكنا/, atuhajjuni: /أتحٰجوني/, farihin: /فٰرهين/, khuluq: /خلق/, alaykah: /لءيكة/,
  asra: /أسرىٰ/, "yudaaf-shared": /يضٰعف/, aladhabu: /عذاب/, watamal: /وتعمل/,
  nutiha: /نؤتها/, yahillu: /يحل/, kabiran: /كبيرا/,
  yawmiidhin: /يومئذ/, faza: /فزع/, yawmaidhin: /يومئذ/, hayta: /هيت/,
  sayyiuhu: /سيئه/, "wa-inna-shared": /وإن/, allai: /لٰءي/, baid: /بٰعد/,
  saddaqa: /صدق/, waqilihi: /وقيله/, zilalin: /ظلٰل/,
  yakhissimun: /يخصمون/, shughul: /شغل/, jibillan: /جبلا/, nunakkishu: /ننكسه/,
  liyundhira: /لينذر/, yunzafun: /ينزفون/, yunzifuun: /ينزفون/, falhaqqu: /حق/,
  tamurunni: /تأمروني/, futihat: /فتحت/, nahisatin: /نحسات/, yasiddun: /يصدون/,
  aalihatuna: /ءأٰلهتنا/, "yalamun-shared": /يعلمون/, fatiluhu: /ٱعتلوه/, liyajzi: /ليجزي/,
  "was-saah": /ساعة/, ataidanini: /أتعدانني/, yura: /يرىٰ/, masakinu: /مسٰكنهم/,
  lituminu: /لتؤمنوا/, watuazziru: /وتعزروه/, watuwaqqiru: /وتوقروه/, watusabbihu: /وتسبحوه/,
  fasayutihi: /فسيؤتيه/, judur: /جدر/, yafsilu: /يفصل/, "tuminun-shared": /تؤمنون/,
  saala: /سأل/, yaslukhu: /يسلكه/, "qul-shared": /قل/, wanisfahu: /ونصفه/, wathuluthahu: /وثلثه/,
  "rabbi-shared": /رب/, arrahmani: /رحمٰن/, fatanfaahu: /فتنفعه/, faadalaka: /فعدلك/,
  latarkabunna: /لتركبن/, tukrimun: /تكرمون/, tahaddun: /تحٰضون/, watakulun: /وتأكلون/,
  watuhibbun: /وتحبون/, yuadhdhib: /يعذب/, yuthiqu: /يوثق/, lahab: /لهب/, hammalata: /حم(?:ا|ٰ)لة/,
  mukhlasan: /مخلصا/, liyudill: /ليضل/, mirfaqan: /مرفقا/, "minha-shared": /منها/,
  yubdil: /يبدل/, tashaqqaqu: /تشقق/, watawakkal: /وتوكل/, "anna-shared": /أن/,
  "yushrikun-shared": /يشركون/, iddaraka: /ٱدٰرك/, yusdir: /يصدر/, yusaddiquni: /يصدقني/,
  "yurjaun-shared": /يرجعون/, waliyatamattau: /وليتمتعوا/, yanfau: /ينفع/,
  walbahru: /بحر/, khalaqahu: /خلقه/, tuzahirun: /تظٰهرون/, yuzahirun: /يظٰهرون/,
  uswah: /أسوة/, qarna: /وقرن/, khatam: /خاتم/,
  "yakun-shared": /يك(?:و)?ن/, dhurriyyatahum: /ذريتهم/, dhurriyyatuhum: /ذريتهم/, "taqulu-shared": /تقولوا/,
  yulhidun: /يلحدون/, wayadharuhum: /ويذرهم/, nafu: /نعف/, nuadhdhib: /نعذب/, taifatan: /طائفة/,
  karhan: /كرها/, kurhan: /كرها/, aqadat: /عقدت/, bukhl: /بخل/,
  yubashshir: /يبشر/, nubashshir: /نبشر/, tubashshir: /تبشر/, "ha-antum": /هٰأنتم/,
  walakinna: /ولٰكن/, "ash-shayatina": /شيٰطين/, nansakh: /ننسخ/, nunsiha: /ننسها/,
  ghurfah: /غرفة/, daf: /دفع/, bayun: /بيع/, khullatun: /خلة/, shafaatun: /شفٰعة/,
  khilalun: /خلٰل/, laghwun: /لغو/, tathimun: /تأثيم/, nunshizuha: /ننشزها/,
  yatasannah: /يتسنه/, tasaddaqu: /تصدقوا/, "turjaun-shared": /ترجعون/,
  tijaratan: /تجٰرة/, hadiratan: /حاضرة/,
  tusawwa: /تسوى/, "as-salam": /سلٰم/, ghayru: /غير/, yusliha: /يصلحا/,
  "nazzala-shared": /نزل/, "anzala-shared": /أنزل/, "wa-yaqulu": /ويقول/,
  kaffarah: /كفٰرة/, "taamu-kaffarah": /طعام/, darajatin: /درجٰت/, iqtidih: /ٱقتده/,
  qubulan: /قبلا/, kalimatu: /كلمت/, qiyaman: /قيما/, tukhrajun: /تخرجون/,
  laanatu: /لعنة/, dakkaa: /دكاء/, birisalati: /برسٰلٰتي/, yudahiun: /يضٰهءون/,
  tasalni: /تسـ?ءلني?/, kudhibu: /كذبوا/, yusqa: /يسقى/, yuthbitu: /يثبت/,
  "al-kuffar": /كفٰر/, "yahdi-shared": /يهدي/, zan: /ظعن/, thamar: /ثمر/,
  uqban: /عقبا/, yajuj: /يأجوج/, majuj: /مأجوج/, tuwa: /طوى/, mahdan: /مهدا/,
  hadhirun: /حٰذرون/, bishihabin: /بشهاب/,

  sihrani: /سحران/, kazulumatin: /كظلمٰت/, "taduna-agreed": /تدعون/, "alkhamisatu-nur": /وٱلخٰمسة/, "arbaa-agreed": /أربع/, "anna-ghadab": /أن/, ghadaba: /غضب/, "allahi-ghadab": /ٱلله/, "tashhadu-nur": /تشهد/,
  istatau: /ٱستطٰعوا/, "liahaba": /لأهب/, qawla: /قول/, wawaladuhu: /وولده/,
  yafqahuna: /يفقهون/, liyadhdhakkaru: /ليذكروا/, yadhdhakkara: /يذكر/, "yadhkuru-maryam": /يذكر/, "yaquluna-isra": /يقولون/, "kisafan-shared": /كسفا/,
  "yaraw-nahl": /يروا/, tattakhidhu: /تتخذوا/, yalqahu: /يلقىٰه/, yablughanna: /يبلغن/,
  "sinwanin-agreed": /صنوان/, "ayatin-yusuf-agreed": /ءاية/, "nashau-yusuf-agreed": /نشاء/, "faamiyat-agreed": /فعميت/, lithamuda: /لثمود/, wathamuda: /وثمود/, "bunayya-hud": /يٰبني/,
  "wala-uqsimu-agreed": /ولا/, "la-uqsimu-agreed": /لا/, "asgharu-saba": /أصغر/, "akbaru-saba": /أكبر/,
  qurbah: /قربة/, "allaha-shared": /ٱلله/, "waanna-anfal": /وأن/, biludwati: /بٱلعدوة/, "yatawaffa-anfal": /يتوفى/,
  "an-laanat-araf": /أن/, "anna-laanat-nur": /أن/, "laanata-nur": /لعنت/, washshamsa: /وٱلشمس/, "walqamara-araf": /وٱلقمر/, "wannujuma-araf": /وٱلنجوم/, "musakhkharat-araf": /مسخرٰت/, "ainna-shuara": /أئن/,
  "nahshuru-agreed": /نحشرهم/, "naqulu-agreed": /نقول/, "takunu-aqibah": /تكون/, bizamihim: /بزعمهم/, "waanna-sirati": /وأن/, "farraqu-dinahum": /فرقوا/,
  "yuminuna-anam": /يؤمنون/, "yasadu-fatir": /يصعد/, "yunjikum-anam": /ينجيكم/, anjana: /أنجىٰنا/, yunsiyannaka: /ينسينك/, alyasaa: /ٱليسع/,
  "rabbina-anam": /ربنا/, juyubihinna: /جيوبهن/, "qalilun-nisa": /قليل/, "fayaqtuluna-tawbah": /فيقتلون/, "wayuqtaluna-tawbah": /ويقتلون/,
  "munzilun-shared": /منزلون/, "qatala-shared": /قٰتل/, "inna-din": /إن/, "albirra-shared": /ٱلبر/, "albirru-shared": /ٱلبر/, faqtuluhum: /فٱقتلوهم/, jidala: /جدال/,
  "tamalun-bighafil": /تعملون/, munazziluha: /منزلها/, yanzilu: /ينزل/,
  "yukhadiuna-first": /يخٰدعون/, "yukadhdhibun-inshiqaq": /يكذبون/, yakhdaun: /يخدعون/, yakdhibun: /يكذبون/, naghfir: /نغفر/,
  tazaharu: /تظٰهرون/, tazahara: /تظٰهرا/, tufaduhum: /تفٰدوهم/,
  fidyah: /فدية/, taamu: /طعام/, miskin: /مسكين/, fayudaifahu: /يضٰعفه/,
  rabwah: /ربوة/, yuallimuhu: /يعلمه/, tuallimun: /تعلمون/, musawwimin: /مسومين/, tasaalun: /تساءلون/, dafa: /ضعف/,
  "yamalun-after-bighafil": /يعملون/, jibril: /جبرئل/, mikaal: /ميك/, musin: /موص/,
  litukmilu: /تكملوا/, yathurna: /يطهرن/, wasiyyatan: /وصية/,
  yabsut: /يبصط/, juzan: /جزء/, juzun: /جزء/, niimma: /نعما/,
  fadhanu: /ذنوا/, bastatan: /بصطة/, liyasua: /ليسو/, ladunhi: /لدنه/, ladunni: /لدني/,
  "lulu-first-hamzah": /لول/,
  "mayyit-indefinite": /ميت/,
  qarh: /قرح/, liyubayyinunna: /يبين/, yaktumunahu: /يكتم/,
  "yusa-biha": /يوص/, mubayyinah: /مبين/,
  "am-yaqulun": /يقولون/, wadaatu: /وضعت/, zakariyya: /زكري/,
  "al-birr": /بر/, qadruhu: /قدره/, nukaffiru: /نكفر/, nuwaffihim: /نوفي/,
  tabghuna: /تبغون/, turjauna: /ترجعون/,
  "yah-ahdi": /عهدي/, "yah-bayti": /بيتي/, "yah-wajhi": /وجهي/,
  "yah-wali": /ولي/, "yah-li": /لي/, "yah-mai": /معي/, "yah-ibadi": /عبادي/,
  "yah-ummi": /أمي/, "yah-ajri": /أجري/,
  hajj: /حج/, tafaalu: /تفعلوا/, tukfaruhu: /تكفروه/, tajmauna: /تجمعون/,
  yaslawna: /يصلون/, ahalla: /أحل/, ahsanna: /أحصن/, yakun: /يكن/,
  yudkhalun: /يدخلون/, nutihim: /نؤتيهم/,
  shanaan: /شنءان/, arjulikum: /رجل/, "yah-yadi": /يدي/, risalatihi: /رسال/,
  aqadtum: /عقدتم/, ustuhikka: /ستحق/, "al-awwalin": /أولين/,
  "imala-rama": /رمى/, "imala-ama": /أعمى/, "imala-naa": /نءا/,
  "imala-suwa": /سوى/, "imala-suda": /سدى/, "imala-har": /هار/, "imala-ran": /ران/,
  yasrif: /يصرف/, fitnatahum: /فتنتهم/, nukadhdhibu: /نكذب/, nakunu: /نكون/,
  yaqilun: /يعقلون/, liyastabin: /يستبين/, khifyah: /خفية/,
  sudfayn: /صدفين/, "atuni-after-radman": /توني/, "atuni-after-qala": /توني/,
  arina: /رنا/, "interrogative-aajamiyy": /عجمي/, "an-kana": /أن/,
  yuaddihi: /يؤده/, nuwallihi: /نوله/, nuslihi: /نصله/,
  "nutihi-minha": /نؤته/, alqihi: /ألقه/, yattaqhi: /يتقه/,
  "fihi-muhanan": /فيه/, yardahu: /يرضه/, yarahu: /يره/, arjih: /أرجه/,
  liyunzira: /ينذر/, baynakum: /بينكم/, innaha: /أنها/, munzal: /منزل/, hurrima: /حرم/,
  "risalatihi-anam": /رسٰل/, harajan: /حرج/, yassaadu: /يصٰعد/,
  nahshuruhum: /نحشرهم/, naqulu: /نقول/, "takun-maytah": /تكن/,
  yalamun: /يعلمون/, yughshi: /يغشي/, ainnakum: /أءنكم/, ainna: /أءن/,
  talaqqaf: /تلقف/,
  yarishun: /يعرشون/, "ibna-ummi": /[أؤ]م/, madhirah: /معذرة/, bais: /بيءس/,
  yumsikun: /يمسكون/, shirkan: /شرك/, muhin: /موهن/, kayda: /كيد/,
  "dhu-aljalal": /ذو/, tanajaytum: /تنٰجيتم/, tatanajaw: /تتنٰجوا/, arrafa: /عرف/,
  taruju: /تعرج/, thuluthay: /ثلثي/, mustanfirah: /مستنفرة/, "yadhkuruna-muddaththir": /يذكرون/,
  "inna-after-muhin": /إن/, hayıya: /حيي/, tahsabanna: /تحسبن/, silm: /سلم/, mutimm: /متم/, nurahu: /نوره/, aamantum: /ءأٰمنتم/, tamanna: /تأمنا/,
  ashiratukum: /عشيرٰتكم/, yadillu: /يضل/, salawatika: /صلوٰت/, murjaun: /مرجءون/,
  juruf: /جرف/, tuqattaa: /تقطع/, tazighu: /تزيغ/, nufassilu: /نفصل/,
  matau: /متٰع/, yihiddi: /يهدي/, najaalu: /نجعل/, nunajji: /ننج/,
  faamiyat: /فعميت/, "kulli-zawjayn": /كل/, mujraha: /مجرىٰها/, thamud: /ثمود/,
  yaqubu: /يعقوب/, saidu: /سعدوا/, "in-kullan": /إن/, yarjiu: /يرجع/, "yamalun-final-hud": /يعملون/, bunayya: /بني/,
  daban: /دأب/, lifityatihi: /لفتيته/, hifzan: /حفظا/, "yuha-ilayhim": /يوحىٰ/,
  zarin: /زرع/, nakhilin: /نخيل/, sinwanin: /صنوان/, ghayri: /غير/,
  tuqidun: /توقدون/, tunazzalu: /تنزل/, malaikatu: /ملٰ[ءئ]كة/,
  qadarna: /قدرن/, nunbitu: /ننبت/, nasqikum: /نسقيكم/, tajhadun: /تجحدون/,
  uff: /أف/, qustas: /قسطاس/, khalfaka: /خلفك/, iwajan: /عوجا/,
  marqadina: /مرقدنا/, "man-before-raq": /من/, raqin: /راق/, "bal-before-ran": /بل/,
  wariqikum: /ورقكم/, mahlak: /مهلك/, ansanihi: /أنسىٰنيه/, saddayn: /سدين/, saddan: /سدا/,
  hamiyah: /حٰمية/, jazau: /جزاء/, utiyyan: /عتيا/, jithiyyan: /جثيا/, siliyyan: /صليا/,
  nisyan: /نسيا/, "man-tahtaha": /من/, tahtaha: /تحتها/, tassaqat: /تسٰقط/,
  "yastawi-zulumat": /يستوي/, nujuma: /نجوم/, musakhkharat: /مسخرٰت/,
  taqulun: /تقولون/, yusabbihu: /يسبح/, rajlik: /رجلك/, "lakum-after-uff": /لكم/,
  yanfatirna: /ينفطرن/, fayashtakum: /فيسحتكم/, "inna-hadhani": /إن/, hamalna: /حملنا/,
  innaka: /إنك/, turda: /ترضىٰ/, yatihim: /يأتهم/, "qul-rabbi": /قل/, "rabbi-after-qul": /رب/,
  linuhsinakum: /لنحصنكم/, nujji: /نجي/, hirm: /حرم/, lilkitab: /للكتٰب/,
  sawaun: /سواء/, liyuwaf: /ليوفوا/, yuqatilun: /يقٰتلون/, tadun: /تدعون/,
  azman: /عظما/, "al-azm": /عظم/, manzilan: /منزلا/, alimu: /عٰلم/,
  "arbaa-shahadat": /أربع/, "al-khamisah": /خٰمسة/, "ghayra-uli": /غير/,
  durriun: /دريء/, tuqad: /توقد/, yusabbah: /يسبح/, ustukhlifa: /ستخلف/,
  liyubdilannahum: /ليبدلنهم/, nukuran: /نكرا/,
  "thalatha-awrat": /ثلٰث/, yajalu: /يجعل/, "laka-after-yajal": /لك/,
  yastatiun: /يستطيعون/, yudaafu: /يضٰعف/, yakhludu: /يخلد/,
  dhurriyyatina: /ذريتنا/, yalqawn: /يلقون/, kisfan: /كسفا/, nazzala: /نزل/,
  "ar-ruh": /روح/, "al-amin": /أمين/, yukhfun: /يخفون/, yulinun: /يعلنون/,
  "atani-naml": /ءاتىٰن/, atuhu: /ءاتوه/, ruhbi: /رهب/, lakhusifa: /خسف/,
  taraw: /تروا/, mawaddatan: /مودة/, "baynakum-mawadda": /بينكم/,
  "ainnakum-ankabut": /أءنكم/, munjuka: /منجوك/, "ayatun-singular": /ءايت/,
  yurjaun: /يرجعون/, alamin: /عٰلمين/, athari: /أثر/, yattakhidhuha: /يتخذها/, nimatan: /نعمة/,
  zununa: /ظنونا/, rasula: /رسولا/, sabila: /سبيلا/, maqam: /مقام/, alimin: /أليم/,
  "ar-rihu": /ريح/, masakinihim: /مسٰكنهم/, yujaza: /يجٰزىٰ/, "al-kafur": /كفور/, amilat: /عملت/,
  turjiu: /ترجء/, tanaush: /تناؤش/, bayyinat: /بينٰت/, tanzilu: /تنزيل/,
  faazazna: /فعززنا/, "al-kawakib": /كواكب/, yasmaun: /يسمعون/,
  "allahu-rabbukum": /ٱلله/, rabbukum: /ربكم/, rabb: /رب/, ghassaq: /غساق/,
  mafazatihim: /مفازٰتهم/, yazhar: /يظهر/, "al-fasad": /فساد/, faattaliu: /فأطلع/,
  udkhulu: /ٱدخلوا/, thamaratin: /ثمرت/, yafalun: /يفعلون/, yanshau: /ينشؤا/,
  "qul-awalaw": /قل/, jaana: /جاءٰنا/, asawirah: /أسٰورة/, tashtahi: /تشتهي/,
  taghli: /تغلي/, tuminun: /تؤمنون/, yutaqabbalu: /يتقبل/, ahsanu: /أحسن/,
  yutajawazu: /يتجاوز/, qatalu: /قٰتلوا/, asrarahum: /أسرارهم/,
  layabluwannakum: /ليبلونكم/, yalama: /يعلم/, yabluwa: /يبلوا/, alayhi: /عليه/,
  yaqulu: /يقول/, mithlu: /مثل/, "al-musaytirun": /مصيطرون/, "al-munshiat": /منشـ?ءات/,
  urban: /عربا/, "ainna-lamughramun": /أءنا/, "al-musaddiqin": /مصدقين/,
  "al-musaddiqat": /مصدقٰت/, unshuzu: /ٱنشزوا/, fanshuzu: /ٱنشزوا/, "yah-badi": /بعدي/,
  "yamalun-munafiqun": /يعملون/, balighun: /بٰلغ/, amrahu: /أمره/, nusuhan: /نصوحا/,
  "wa-inna-jinn": /وإن/, salasila: /سلٰسلا/, "qawarir-first": /قواريرا/,
  "qawarir-second": /قواريرا/, "min-after-qawarir": /من/, khudrin: /خضر/,
  nakhirah: /نٰخرة/, fakihin: /فٰكهين/, tusla: /تصلىٰ/,
  kitabihi: /كتٰبه/, nazzaah: /نزاعة/, bishahadatihim: /شهٰدتهم/, nasb: /نصب/,
  "rabbil-mashriq": /رب/, "ar-rijz": /رجز/, idha: /إذا/, dabara: /دبر/,
  tumna: /تمنىٰ/, nudhuran: /نذرا/, jimalatun: /جمٰلٰت/, suirat: /سعرت/,
  musadah: /موصدة/, umudin: /عمد/,
};
const path = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
it.skipIf(!existsSync(path))("locates the cited farsh and hāʾ cases in Shuʿbah's text", () => {
  const rows: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const verses = new Map(rows.map((row) => [`${row.sura_no}:${row.aya_no}`, row.aya_text]));
  const failures: string[] = [];
  for (const entry of SHUBAH_FARSH) {
    const raw = verses.get(`${entry.surah}:${entry.ayah}`);
    if (!raw) { failures.push(`${entry.surah}:${entry.ayah}:missing`); continue; }
    const text = raw.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
    const word = tokenizeKfgqpcUthmani(text).words[entry.wordIndex];
    const skeleton = word?.letters.map((letter) => String.fromCodePoint(letter.base)).join("") ?? "";
    if (!lexical[entry.word]?.test(skeleton)) failures.push(`${entry.surah}:${entry.ayah}:${entry.wordIndex}:${entry.word}`);
  }
  for (const entry of SHUBAH_HA_KINAYAH) for (const location of entry.locations) {
    const raw = verses.get(`${location.surah}:${location.ayah}`);
    if (!raw) { failures.push(`${location.surah}:${location.ayah}:missing`); continue; }
    const text = raw.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
    const words = tokenizeKfgqpcUthmani(text).words;
    for (const index of location.wordIndices) {
      const skeleton = words[index]?.letters.map((letter) => String.fromCodePoint(letter.base)).join("") ?? "";
      if (!lexical[entry.word]?.test(skeleton)) failures.push(`${location.surah}:${location.ayah}:${index}:${entry.word}`);
    }
  }
  expect(failures).toEqual([]);
});

it.skipIf(!existsSync(path))("finds every occurrence of the cited luluʾ lexical family", () => {
  const rows: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const found: string[] = [];
  for (const row of rows) {
    const text = row.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
    const words = tokenizeKfgqpcUthmani(text).words;
    for (const word of words) {
      const skeleton = word.letters.map((letter) => String.fromCodePoint(letter.base)).join("");
      if (/^(?:و)?(?:ٱل)?لول[ءؤ]/u.test(skeleton)) found.push(`${row.sura_no}:${row.aya_no}:${word.index}`);
    }
  }
  const cited = SHUBAH_FARSH.filter((entry) => entry.word === "lulu-first-hamzah")
    .map((entry) => `${entry.surah}:${entry.ayah}:${entry.wordIndex}`);
  expect(found).toEqual(cited);
}, 120_000);

const hafsPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
it.skipIf(!existsSync(path) || !existsSync(hafsPath))("checks written evidence for the selected cited lexical cases", () => {
  const shubah: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const hafs: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hafsPath, "utf8"));
  const sMap = new Map(shubah.map((row) => [`${row.sura_no}:${row.aya_no}`, row.aya_text]));
  const hMap = new Map(hafs.map((row) => [`${row.sora}:${row.aya_no}`, row.aya_text]));
  const kinds = new Set(["qarh", "mubayyinah", "jibril", "lulu-first-hamzah", "mayyit-indefinite", "zakariyya", "wadaatu", "am-yaqulun", "liyubayyinunna", "yaktumunahu", "yaslawna", "ahalla", "ahsanna", "yakun", "yudkhalun", "nutihim", "shanaan", "arjulikum", "aqadtum", "risalatihi", "ustuhikka", "imala-rama", "imala-ama", "imala-naa", "imala-har", "imala-ran"]);
  for (const entry of SHUBAH_FARSH.filter((row) => kinds.has(row.word) || row.word.startsWith("yah-"))) {
    const ref = `${entry.surah}:${entry.ayah}`;
    const word = (text: string) => tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "")).words[entry.wordIndex]!;
    const a = word(sMap.get(ref)!), b = word(hMap.get(ref)!);
    if (entry.word.startsWith("imala-")) {
      const base = entry.word === "imala-naa" ? HAMZA : entry.word === "imala-har" ? HEH : entry.word === "imala-ran" ? REH : MEEM;
      expect(a.letters.find((letter) => letter.base === base)?.hints, ref).toContain(0x065c);
      expect(b.letters.flatMap((letter) => letter.hints), ref).not.toContain(0x065c);
    } else if (entry.word.startsWith("yah-")) {
      const shubahLast = a.letters.at(-1), hafsLast = b.letters.at(-1);
      expect(shubahLast?.base, ref).toBe(YEH);
      if (entry.word === "yah-ibadi") {
        expect(shubahLast?.vowel, ref).toBe("fatha");
        expect(hafsLast?.base, ref).not.toBe(YEH);
      } else {
        expect(hafsLast?.base, ref).toBe(YEH);
        const shubahOpen = entry.word === "yah-ahdi" || entry.word === "yah-badi";
        expect(shubahLast?.vowel, ref).toBe(shubahOpen ? "fatha" : null);
        expect(hafsLast?.vowel, ref).toBe(shubahOpen ? null : "fatha");
      }
    } else if (entry.word === "qarh" || entry.word === "mubayyinah") {
      const base = entry.word === "qarh" ? QAF : YEH;
      expect(a.letters.find((letter) => letter.base === base)?.vowel, ref).toBe(entry.word === "qarh" ? "damma" : "fatha");
      expect(b.letters.find((letter) => letter.base === base)?.vowel, ref).toBe(entry.word === "qarh" ? "fatha" : "kasra");
    } else if (entry.word === "jibril") {
      for (const base of [JEEM, REH]) {
        expect(a.letters.find((letter) => letter.base === base)?.vowel, ref).toBe("fatha");
        expect(b.letters.find((letter) => letter.base === base)?.vowel, ref).toBe("kasra");
      }
    } else if (entry.word === "lulu-first-hamzah") {
      const firstLam = a.letters.findIndex((letter, i) => letter.base === LAM && a.letters[i + 1]?.base === WAW);
      expect(firstLam, ref).toBeGreaterThanOrEqual(0);
      expect(b.letters[firstLam + 1]?.base, ref).toBe(WAW_HAMZA);
    } else if (entry.word === "mayyit-indefinite") {
      expect(a.letters.find((letter) => letter.base === YEH), ref).toMatchObject({ sukun: true, shadda: false });
      expect(b.letters.find((letter) => letter.base === YEH), ref).toMatchObject({ vowel: "kasra", shadda: true });
    } else if (entry.word === "zakariyya") {
      const nominative = ["3:37:12", "3:38:2", "19:7:0"].includes(`${ref}:${entry.wordIndex}`);
      expect(a.letters.find((letter) => letter.base === HAMZA)?.vowel, ref).toBe(nominative ? "damma" : "fatha");
      expect(b.letters.some((letter) => letter.base === HAMZA), ref).toBe(false);
    } else if (entry.word === "wadaatu") {
      expect(a.letters.find((letter) => letter.base === AIN), ref).toMatchObject({ sukun: true });
      expect(a.letters.find((letter) => letter.base === TEH)?.vowel, ref).toBe("damma");
      expect(b.letters.find((letter) => letter.base === AIN)?.vowel, ref).toBe("fatha");
      expect(b.letters.find((letter) => letter.base === TEH), ref).toMatchObject({ sukun: true });
    } else if (entry.word === "ahalla" || entry.word === "ahsanna") {
      const other = entry.word === "ahalla" ? HAH : SAD;
      expect(a.letters.find((letter) => letter.base === ALEF_HAMZA_ABOVE)?.vowel, ref).toBe("fatha");
      expect(a.letters.find((letter) => letter.base === other)?.vowel, ref).toBe("fatha");
      expect(b.letters.find((letter) => letter.base === ALEF_HAMZA_ABOVE)?.vowel, ref).toBe("damma");
      expect(b.letters.find((letter) => letter.base === other)?.vowel, ref).toBe("kasra");
    } else if (entry.word === "yaslawna" || entry.word === "yudkhalun") {
      expect(a.letters.find((letter) => letter.base === YEH)?.vowel, ref).toBe("damma");
      expect(b.letters.find((letter) => letter.base === YEH)?.vowel, ref).toBe("fatha");
      if (entry.word === "yudkhalun") {
        expect(a.letters.find((letter) => letter.base === KHAH)?.vowel, ref).toBe("fatha");
        expect(b.letters.find((letter) => letter.base === KHAH)?.vowel, ref).toBe("damma");
      }
    } else if (entry.word === "yakun" || entry.word === "nutihim") {
      expect(a.letters[0]?.base, ref).toBe(entry.word === "yakun" ? YEH : NOON);
      expect(b.letters[0]?.base, ref).toBe(entry.word === "yakun" ? TEH : YEH);
    } else if (entry.word === "shanaan") {
      expect(a.letters.find((letter) => letter.base === NOON), ref).toMatchObject({ sukun: true });
      expect(b.letters.find((letter) => letter.base === NOON)?.vowel, ref).toBe("fatha");
    } else if (entry.word === "arjulikum" || entry.word === "risalatihi") {
      const base = entry.word === "arjulikum" ? LAM : TEH;
      expect(a.letters.find((letter) => letter.base === base)?.vowel, ref).toBe("kasra");
      expect(b.letters.find((letter) => letter.base === base)?.vowel, ref).toBe("fatha");
    } else if (entry.word === "aqadtum") {
      expect(a.letters.find((letter) => letter.base === QAF)?.shadda, ref).toBe(false);
      expect(b.letters.find((letter) => letter.base === QAF)?.shadda, ref).toBe(true);
    } else if (entry.word === "ustuhikka") {
      expect(a.letters.find((letter) => letter.base === TEH)?.vowel, ref).toBe("damma");
      expect(a.letters.find((letter) => letter.base === HAH)?.vowel, ref).toBe("kasra");
      expect(b.letters.find((letter) => letter.base === TEH)?.vowel, ref).toBe("fatha");
      expect(b.letters.find((letter) => letter.base === HAH)?.vowel, ref).toBe("fatha");
    } else {
      expect(a.letters.some((letter) => letter.base === YEH), ref).toBe(true);
      expect(b.letters.some((letter) => letter.base === TEH), ref).toBe(true);
    }
  }
});
