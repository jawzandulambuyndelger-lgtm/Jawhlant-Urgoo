import sharp from "sharp";
import { mkdir } from "node:fs/promises";
await mkdir("public/textures", { recursive: true });
const svg = (body, size = 512) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${body}</svg>`,
  );
const palette = [
  "#d9c49f",
  "#d4bd96",
  "#cbb38e",
  "#e0ccaa",
  "#d1ba94",
  "#ddc9a7",
];
let boards = '<rect width="512" height="512" fill="#d5bf9c"/>';
// Paired right-angle oak boards form a continuous parquet weave.
for (let y = -6; y < 12; y++)
  for (let x = -6; x < 12; x++) {
    const bx = (x + y) * 64,
      by = (y - x) * 64,
      colour = palette[(((x * 17 + y * 31) % 6) + 6) % 6];
    boards += `<g transform="translate(${bx} ${by}) rotate(45)"><rect width="128" height="32" fill="${colour}" stroke="#ad9674" stroke-width=".7"/><rect x="96" y="32" width="32" height="96" fill="${palette[(((x * 11 + y * 13 + 2) % 6) + 6) % 6]}" stroke="#ad9674" stroke-width=".7"/><path d="M5 8h117M7 23h112M104 39v80M119 37v85" stroke="#a88b65" stroke-width=".6" opacity=".28"/></g>`;
  }
await sharp(svg(boards))
  .webp({ quality: 92 })
  .toFile("public/textures/oak-parquet.webp");
let grain = '<rect width="512" height="512" fill="#bda17b"/>';
for (let i = 0; i < 100; i++) {
  const x = i * 5.2;
  grain += `<path d="M${x} 0q${(i % 5) - 2} 128 0 256t0 256" stroke="${i % 3 ? "#8f714c" : "#dfc59e"}" stroke-width="${(i % 4) * 0.25 + 0.3}" opacity=".24"/>`;
}
await sharp(svg(grain))
  .webp({ quality: 90 })
  .toFile("public/textures/oak-grain.webp");
await sharp(
  svg(
    '<rect width="512" height="512" fill="#ece9e1"/><path d="M0 0H512V512H0Z M256 0V512M0 256H512" fill="none" stroke="#cfcac0" stroke-width="2"/><path d="M-30 170Q170 130 300 260T540 360M-20 440Q170 260 360 460" fill="none" stroke="#d5d2c9" stroke-width="1" opacity=".6"/>',
  ),
)
  .webp({ quality: 90 })
  .toFile("public/textures/stone-tile.webp");
let textile = '<rect width="512" height="512" fill="#b6b5b0"/>';
for (let i = 0; i < 256; i++)
  textile += `<path d="M${i * 2} 0V512M0 ${i * 2}H512" stroke="${i % 2 ? "#bfbeb9" : "#a3a29d"}" stroke-width=".65"/>`;
await sharp(svg(textile))
  .webp({ quality: 90 })
  .toFile("public/textures/woven-fabric.webp");
console.log("Prepared four local interior material textures.");
