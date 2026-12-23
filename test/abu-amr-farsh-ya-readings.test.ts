import { expect, it } from "vitest";
import { FARSH_YA_IDAFA_INVENTORIES } from "../src/riwayat/abu-amr/farsh-ya-inventories.js";
import { FARSH_YA_IDAFA_READINGS } from "../src/riwayat/abu-amr/farsh-ya-readings.js";
import { NAMED_YA_IDAFA_BEFORE_FATHA_HAMZA_OPEN, SELECTED_YA_IDAFA_BEFORE_KASRA_HAMZA, YA_IDAFA_BEFORE_ARTICLE,
  YA_IDAFA_BEFORE_BARE_WASL, YA_IDAFA_BEFORE_DAMMA_HAMZA, YA_IDAFA_BEFORE_FATHA_HAMZA_SAKIN,
  YA_IDAFA_BEFORE_OTHER_SOUND, yaIdafaReading } from "../src/riwayat/abu-amr/selected-ya-idafa.js";

it("connects the first three farsh yāʾ lists to the source rules and named exceptions", () => {
  const named = [...NAMED_YA_IDAFA_BEFORE_FATHA_HAMZA_OPEN, ...SELECTED_YA_IDAFA_BEFORE_KASRA_HAMZA,
    ...YA_IDAFA_BEFORE_ARTICLE, ...YA_IDAFA_BEFORE_BARE_WASL, ...YA_IDAFA_BEFORE_DAMMA_HAMZA,
    ...YA_IDAFA_BEFORE_FATHA_HAMZA_SAKIN, ...YA_IDAFA_BEFORE_OTHER_SOUND];
  const aliases: Record<string, string> = {
    "bayti-lil-taifin": "bayti-baqara", "bi-laallahum": "walyuminu-bi", "ij-al-li-ayatan": "ij-al-li-ayatan-imran",
    "ansari-ila-allah": "ansari-ila-allah-imran", "maiya-bani-israil": "fa-arsil-maiya-bani-israil",
  };
  const generalKasra = new Set(["minni-innaka"]);
  for (const item of FARSH_YA_IDAFA_READINGS) {
    const inventory = FARSH_YA_IDAFA_INVENTORIES.find(group => group.surah === item.surah);
    expect(inventory?.phrases as readonly string[]).toContain(item.phrase);
    expect(item.lines).toContain(inventory!.lines[0]);
    const entry = named.find(value => value.surah === item.surah && value.id === (aliases[item.phrase] ?? item.phrase));
    const reading = entry ? yaIdafaReading({ kind: "named", entry, connected: true }) : yaIdafaReading({
      kind: generalKasra.has(item.phrase) ? "general-kasra-hamza" : "general-fatha-hamza", connected: true,
    });
    expect(reading.reading, item.phrase).toBe(item.duri);
    expect(item.susi, item.phrase).toBe(item.duri);
    if (entry) expect(yaIdafaReading({ kind: "named", entry, connected: false }).reading).toBe("retained-sakin");
  }
});
