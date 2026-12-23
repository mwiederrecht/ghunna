import { expect, it } from "vitest";
import { FARSH_YA_IDAFA_INVENTORIES } from "../src/riwayat/abu-amr/farsh-ya-inventories.js";
import { FARSH_YA_IDAFA_READINGS } from "../src/riwayat/abu-amr/farsh-ya-readings.js";
import { NAMED_YA_IDAFA_BEFORE_FATHA_HAMZA_OPEN, SELECTED_YA_IDAFA_BEFORE_KASRA_HAMZA, YA_IDAFA_BEFORE_ARTICLE,
  YA_IDAFA_BEFORE_BARE_WASL, YA_IDAFA_BEFORE_DAMMA_HAMZA, YA_IDAFA_BEFORE_FATHA_HAMZA_SAKIN,
  YA_IDAFA_BEFORE_OTHER_SOUND, yaIdafaReading } from "../src/riwayat/abu-amr/selected-ya-idafa.js";

it("connects the reviewed farsh yāʾ phrases to the source rules and named exceptions", () => {
  const named = [...NAMED_YA_IDAFA_BEFORE_FATHA_HAMZA_OPEN, ...SELECTED_YA_IDAFA_BEFORE_KASRA_HAMZA,
    ...YA_IDAFA_BEFORE_ARTICLE, ...YA_IDAFA_BEFORE_BARE_WASL, ...YA_IDAFA_BEFORE_DAMMA_HAMZA,
    ...YA_IDAFA_BEFORE_FATHA_HAMZA_SAKIN, ...YA_IDAFA_BEFORE_OTHER_SOUND];
  const aliases: Record<string, string> = {
    "bayti-lil-taifin": "bayti-baqara", "bi-laallahum": "walyuminu-bi", "ij-al-li-ayatan": "ij-al-li-ayatan-imran", "warai-wa-kanat": "min-warai-wa-kanat",
    "ansari-ila-allah": "ansari-ila-allah-imran", "maiya-bani-israil": "fa-arsil-maiya-bani-israil",
    "tawfiqi-illa": "tawfiqi-illa-billah", "ajri-illa-first": "ajri-illa-hud-first", "ajri-illa-second": "ajri-illa-hud-second",
    "anni-ufi": "anni-ufi-al-kayl", "inni-arani-first": "qala-ahaduhuma-inni", "inni-arani-second": "qala-al-akharu-inni",
    "nafsi-inna": "nafsi-inna-al-nafs", "ikhwati-inna": "ikhwati-inna-rabbi", "huzni-ila": "huzni-ila-allah", "li-abi": "yadhana-li-abi",
    "ajri-illa-nuh": "ajri-illa-shuara-1", "ajri-illa-hud": "ajri-illa-shuara-2", "ajri-illa-salih": "ajri-illa-shuara-3",
    "ajri-illa-lut": "ajri-illa-shuara-4", "ajri-illa-shuayb": "ajri-illa-shuara-5",
    "maiya-rabbi": "inna-maiya-rabbi", "maiya-min-al-muminin": "najjini-wa-man-maiya",
    "satajiduni-in-shaa": "satajiduni-in-shaa-qasas", "laalli-atikum": "laalli-atikum-qasas", "maiya-rida": "fa-arsilhu-maiya-ridan",
    "inni-uridu": "inni-uridu-qasas", "ajri-illa": "ajri-illa-saba", "ataidanini-an": "ataidanini-an-ukhraja", "awzini-an-ashkur": "awzini-an-ashkur-ahqaf",
    "inni-uadhibuhu": "fainni-uadhibuhu", "wajhiya-lilladhi": "wajjahtu-wajhiya-lilladhi", "siratin-mustaqiman": "hadha-sirati",
    "inni-umirtu": "inni-umirtu-anam", "mahyaya": "mahyaya-wa-mamati", "maiya-aduwwan": "lan-tuqatilu-maiya-aduwwan",
    "ibadi-alladhina": "qul-li-ibadi-alladhina", "banati-in": "banati-in-kuntum", "waliya-fiha": "wa-liya-fiha-maarib",
    "li-amri": "yassir-li-amri", "nafsi-idhhab": "li-nafsi-idhhab",
    "man-maiya": "dhikru-man-maiya", "laytani-ittakhadhtu": "ya-laytani-ittakhadhtu",
    "ardi-wasia": "inna-ardi-wasia", "waliya-naja": "wa-liya-naja", "tamurunni-abudu": "tamurunni-abud",
    "ibadi-alladhina-asrafu": "ya-ibadi-alladhina-asrafu", "laalli-ablughu": "laalli-ablu-ghafir", "mali-adukum": "ma-li-adukum",
    "ibadi-la-khawf": "ya-ibadi-la-khawf", "li-fatazilun": "lam-tuminu-li-fatazilun", "bayti-muminan": "bayti-nuh", "waliya-din": "wa-liya-din",
  };
  const generalKasra = new Set(["minni-innaka", "anni-innahu", "inni-idhan", "nushi-in-aradtu", "rabbi-inni-tarak",
    "ma-rahima-rabbi", "rabbi-innahu", "bi-idh", "li-abi-innahu", "rabbi-innahu-sami", "nafsi-in-attabiu",
    "rabbi-idhan", "dhikri-inna", "ayni-idh", "birasi-inni", "inni-ilahun", "min-badi-innaka", "amri-ila-allah", "rabbi-inna"]);
  for (const item of FARSH_YA_IDAFA_READINGS) {
    const inventory = FARSH_YA_IDAFA_INVENTORIES.find(group => group.surah === item.surah);
    expect(inventory?.phrases as readonly string[]).toContain(item.phrase);
    expect(item.lines).toContain(inventory!.lines[0]);
    const name = item.phrase === "ij-al-li-ayatan" && item.surah === 19 ? "ij-al-li-ayatan-maryam"
      : item.phrase === "bayti-lil-taifin" && item.surah === 22 ? "bayti-hajj"
      : item.phrase === "lakinni-arakum" ? (item.surah === 11 ? "lakinni-arakum-hud" : "lakinni-arakum-ahqaf")
      : item.phrase === "inni-arakum" && item.surah === 11 ? "inni-arakum-bikhayr"
      : item.phrase === "inni-uridu" && item.surah === 5 ? "inni-uridu-an-tabua"
      : item.phrase === "ajri-illa" && item.surah === 10 ? "ajri-illa-yunus"
      : item.phrase === "satajiduni-in-shaa" && item.surah === 18 ? "satajiduni-in-shaa-kahf"
      : item.phrase === "laalli-atikum" && item.surah === 20 ? "laalli-atikum-ta-ha"
      : item.phrase === "awzini-an-ashkur" && item.surah === 27 ? "awzini-an-ashkur-naml"
      : item.phrase === "ibadi-alladhina" && item.surah === 29 ? "ya-ibadi-alladhina-amanu"
      : item.phrase === "satajiduni-in-shaa" && item.surah === 37 ? "satajiduni-in-shaa-saffat"
      : item.phrase === "inni-umirtu" && item.surah === 39 ? "inni-umirtu-zumar"
      : item.phrase === "ansari-ila-allah" && item.surah === 61 ? "ansari-ila-allah-saff"
      : aliases[item.phrase] ?? item.phrase;
    const entry = named.find(value => value.surah === item.surah && value.id === name);
    const reading = entry ? yaIdafaReading({ kind: "named", entry, connected: true }) : yaIdafaReading({
      kind: generalKasra.has(item.phrase) ? "general-kasra-hamza" : "general-fatha-hamza", connected: true,
    });
    expect(reading.reading, item.phrase).toBe(item.duri);
    expect(item.susi, item.phrase).toBe(item.duri);
    if (entry) expect(yaIdafaReading({ kind: "named", entry, connected: false }).reading).toBe("retained-sakin");
  }
  for (const inventory of FARSH_YA_IDAFA_INVENTORIES) for (const phrase of inventory.phrases)
    expect(FARSH_YA_IDAFA_READINGS.some(item => item.surah === inventory.surah && item.phrase === phrase), `${inventory.surah}/${phrase}`).toBe(true);
});
