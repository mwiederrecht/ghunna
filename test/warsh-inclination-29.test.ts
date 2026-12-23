import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("checks both readings and their source at the 29 disputed alifs", () => {
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8")));
  // Ḥāʾ at verse endings: Shāṭibiyyah 306–315 and al-Wāfī c180.
  // Yaṣlā class outside those endings: 361–362 and al-Wāfī c202.
  const heads: [number, number][] = [
    ...[27, 28, 29, 30, 31, 32, 41, 43, 44, 45].map(a => [79, a] as [number, number]),
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15].map(a => [91, a] as [number, number]),
  ];
  const yasla: [number, number][] = [[17, 18], [84, 12], [88, 4], [92, 15], [111, 3]];
  expect(heads.length + yasla.length).toBe(29);
  for (const [s, a] of [...heads, ...yasla]) {
    const base = annotateVerse(s, a, { riwayah: { ...WARSH_AZRAQ, maddBadal: 6 }, corpus });
    const open = annotateVerse(s, a, { riwayah: { ...WARSH_AZRAQ, maddBadal: 6, dhawatAlYa: "fath" }, corpus });
    const last = tokenize(base.text, { profile: "kfgqpc" }).words.at(-1)!;
    const head = s === 79 || s === 91;
    const reading = base.annotations.find(x => x.rule === "dhawat-al-ya" &&
      (head ? x.range[0] >= last.start && x.range[1] <= last.end : x.citation.lines.includes(361)));
    expect(reading, `${s}:${a}`).toBeDefined();
    expect(reading!.wajh, `${s}:${a}`).toEqual({ selected: "taqlil", options: ["fath", "taqlil"] });
    expect(reading!.citation.lines, `${s}:${a}`).toContain(head ? 314 : 361);
    const alternative = open.annotations.find(x => x.rule === "dhawat-al-ya" && x.range[0] === reading!.range[0] && x.range[1] === reading!.range[1]);
    expect(alternative?.wajh, `${s}:${a}`).toEqual({ selected: "fath", options: ["fath", "taqlil"] });
    // The coupled lām, when present, overlaps this alif's own annotation.
    const signature = (x: typeof base.annotations[number]) => `${x.rule}:${x.range.join(":")}:${JSON.stringify(x)}`;
    const left = new Map(base.annotations.map(x => [signature(x), x]));
    const right = new Map(open.annotations.map(x => [signature(x), x]));
    const changed = [...left.entries()].filter(([k]) => !right.has(k)).map(([, x]) => x)
      .concat([...right.entries()].filter(([k]) => !left.has(k)).map(([, x]) => x));
    expect(changed.length, `${s}:${a}`).toBeGreaterThan(0);
    for (const x of changed) expect(x.range[0] < reading!.range[1] && x.range[1] > reading!.range[0], `${s}:${a} ${x.rule}`).toBe(true);
  }
});

it.skipIf(!existsSync(path))("keeps the other cited Nāziʿāt endings fixed, including dhikrāhā", () => {
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8")));
  for (const a of [34, 35, 36, 37, 38, 39, 40, 42]) {
    const result = annotateVerse(79, a, { riwayah: { ...WARSH_AZRAQ, maddBadal: 6, dhawatAlYa: "fath" }, corpus });
    const last = tokenize(result.text, { profile: "kfgqpc" }).words.at(-1)!;
    const reading = result.annotations.find(x => x.rule === "taqlil" && x.range[0] >= last.start && x.range[1] <= last.end && x.citation.lines.includes(315));
    expect(reading?.wajh, `79:${a}`).toEqual({ selected: "taqlil", options: ["taqlil"] });
  }
});
