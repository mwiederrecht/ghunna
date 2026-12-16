/**
 * Download the two files the comparison needs and check them against pinned
 * SHA-256 digests. Nothing is fetched if the files are already present and
 * match.
 *
 *  - the cpfair quran-tajweed annotation file, at a fixed commit (CC BY 4.0)
 *  - the Tanzil Uthmani text of ca. April 2017 that its indices refer to,
 *    from the link in the cpfair README (Tanzil terms of use, CC BY 3.0)
 *
 * Usage: node tools/compare/fetch-reference.mjs
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const DIR = "vendor/reference";
const CPFAIR_COMMIT = "496f71cd191da00fa2a37ded79dbbddb033bb0ad";
const FILES = [
  {
    name: "tajweed.hafs.uthmani-pause-sajdah.json",
    url: `https://raw.githubusercontent.com/cpfair/quran-tajweed/${CPFAIR_COMMIT}/output/tajweed.hafs.uthmani-pause-sajdah.json`,
    sha256: "151d616ad37a4cc21a80f20d5e1104c5b408375107ddd4d71247dea4c05ebf67",
  },
  {
    name: "quran-uthmani-2017.txt",
    url: "https://github.com/cpfair/quran-tajweed/files/7281388/quran-uthmani.txt",
    sha256: "abe6447a5d29bb126383ba9120628060cf96dc9ef5b402a506fc251f6ed0b9a2",
  },
];

const digest = (buf) => createHash("sha256").update(buf).digest("hex");

mkdirSync(DIR, { recursive: true });
for (const f of FILES) {
  const path = `${DIR}/${f.name}`;
  if (existsSync(path) && digest(readFileSync(path)) === f.sha256) {
    console.log(`ok       ${path}`);
    continue;
  }
  const res = await fetch(f.url);
  if (!res.ok) throw new Error(`${f.url}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const got = digest(buf);
  if (got !== f.sha256) throw new Error(`${f.name}: SHA-256 ${got} does not match the pinned ${f.sha256}`);
  writeFileSync(path, buf);
  console.log(`fetched  ${path}`);
}
