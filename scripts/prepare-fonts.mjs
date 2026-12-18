import { mkdir, writeFile, readFile } from "node:fs/promises";
const url =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400..600;1,400..500&family=Manrope:wght@400..700&display=swap";
const response = await fetch(url, {
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  },
});
if (!response.ok) throw Error("Could not fetch font CSS");
const css = await response.text();
await mkdir("public/fonts", { recursive: true });
let index = 0,
  local = "";
for (const match of css.matchAll(
  /\/\* ([^*]+) \*\/\s*(@font-face\s*\{[^}]+\})/g,
)) {
  if (!["latin", "cyrillic", "cyrillic-ext"].includes(match[1])) continue;
  const remote = match[2].match(/url\(([^)]+)\)/)[1];
  const name = `font-${index++}.woff2`;
  const r = await fetch(remote);
  if (!r.ok) throw Error("Could not fetch " + remote);
  await writeFile("public/fonts/" + name, Buffer.from(await r.arrayBuffer()));
  local += match[2].replace(remote, "/fonts/" + name) + "\n";
}
if (!index) throw Error("No matching font subsets");
await writeFile("src/app/fonts.css", local);
let global = await readFile("src/app/globals.css", "utf8");
global = global.replace(/^@import url\([^\n]+\);/, '@import "./fonts.css";');
await writeFile("src/app/globals.css", global);
for (const family of ["cormorantgaramond", "manrope"]) {
  const r = await fetch(
    `https://raw.githubusercontent.com/google/fonts/main/ofl/${family}/OFL.txt`,
  );
  if (r.ok) await writeFile(`public/fonts/${family}-OFL.txt`, await r.text());
}
console.log(`Self-hosted ${index} Cyrillic and Latin font subsets.`);
