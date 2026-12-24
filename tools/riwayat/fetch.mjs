/** Fetch KFGQPC data for local development only; never bundled or committed. */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

const files = [
  ["bazzi/BazziData_v07.json", "2ff11a126e0f15f161b88f83528c0b11d24f69f474baabf02d8864cd93ed15ce"],
  ["doori/DooriData_v09.json", "169b949d6cedd93ddb21728c16057d5ac7faf673ac10e0f213bb5dec1dc90d7d"],
  ["hafs/hafsData_v18.json", "5d8bb91726e482839d0057633cb1973031e4d706fa9604eea5e08892f20ba140"],
  ["qaloon/QaloonData_v10.json", "18465c40ebeec40a92eb98745c9b89796ac6e31f6e93988883dfb6602faaea95"],
  ["qumbul/QumbulData_v07.json", "3a0377bd943def12711b15cc71a65214fb902a5df70240b87df13c7b516a7888"],
  ["shouba/ShoubaData08.json", "f105da3949e0b8092e3abcd23a539c9bef4c9b7474f15d29848471f150ade667"],
  ["soosi/SoosiData09.json", "81af638398efa88308803c06a961d7019daf2e87e822b8acae24df05a82aa81b"],
  ["warsh/warshData_v10.json", "f05d0dc652fd46b38563cacb13242f76f80db4cc64d25873da0bce157253872f"],
];
const root = "vendor/riwayat/kfgqpc";
const digest = (data) => createHash("sha256").update(data).digest("hex");
const request = async (url) => {
  const response = await fetch(url, { headers: { "User-Agent": "ghunna-riwayat-fetch" } });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response;
};
let tree;
let commitSha;
for (const [name, expected] of files) {
  const destination = join(root, name);
  if (existsSync(destination) && digest(readFileSync(destination)) === expected) {
    console.log(`verified ${destination}`);
    continue;
  }
  if (!tree) {
    // Discover the repository's default branch and paths; the bytes themselves
    // are downloaded only from raw.githubusercontent.com and hash-checked.
    const repo = await (await request("https://api.github.com/repos/thetruetruth/quran-data-kfgqpc")).json();
    const commit = await (await request(`https://api.github.com/repos/thetruetruth/quran-data-kfgqpc/commits/${encodeURIComponent(repo.default_branch)}`)).json();
    if (typeof commit.sha !== "string") throw new Error("GitHub commit unavailable");
    commitSha = commit.sha;
    const listing = await (await request(`https://api.github.com/repos/thetruetruth/quran-data-kfgqpc/git/trees/${commitSha}?recursive=1`)).json();
    if (listing.truncated || !Array.isArray(listing.tree)) throw new Error("GitHub tree unavailable or truncated");
    tree = listing;
  }
  const matches = tree.tree.filter((entry) => entry.type === "blob" && basename(entry.path) === basename(name));
  if (matches.length !== 1) throw new Error(`Expected one upstream path for ${name}, found ${matches.length}`);
  const upstreamPath = matches[0].path.split("/").map(encodeURIComponent).join("/");
  const url = `https://raw.githubusercontent.com/thetruetruth/quran-data-kfgqpc/${commitSha}/${upstreamPath}`;
  const data = Buffer.from(await (await request(url)).arrayBuffer());
  const actual = digest(data);
  if (actual !== expected) throw new Error(`${name}: SHA-256 ${actual} does not match ${expected}`);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, data);
  console.log(`fetched  ${destination}`);
}
