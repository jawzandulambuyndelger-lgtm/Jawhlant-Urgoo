import sharp from "sharp";
import { mkdir, readdir, copyFile } from "node:fs/promises";
import path from "node:path";
const source = path.resolve("source-assets/Javkhlant_Urguu_T3_Assets");
const dest = path.resolve("public/images");
await mkdir(dest, { recursive: true });
const files = await readdir(source);
const find = (n) =>
  path.join(
    source,
    files.find((f) => f.startsWith(n + "_")),
  );
for (const [n, name] of [
  ["01", "location"],
  ["02", "exterior"],
  ["03", "street"],
  ["04", "master-plan"],
])
  await sharp(find(n))
    .webp({ quality: 86 })
    .toFile(path.join(dest, name + ".webp"));
await sharp(find("02"))
  .extract({ left: 0, top: 250, width: 1149, height: 899 })
  .webp({ quality: 86 })
  .toFile(path.join(dest, "exterior-detail.webp"));
await sharp(find("03"))
  .extract({ left: 70, top: 730, width: 1100, height: 290 })
  .resize(1400, 600, { fit: "cover" })
  .webp({ quality: 88 })
  .toFile(path.join(dest, "retail.webp"));
// Match the printed code, not the filename: files 05 and 07 were swapped.
for (const [n, code] of [
  ["07", "a1"],
  ["06", "a2"],
  ["05", "a3"],
  ["08", "a4"],
  ["09", "b1"],
  ["10", "b2"],
  ["11", "b3"],
  ["12", "b4"],
]) {
  await sharp(find(n))
    .resize({ width: 1800, withoutEnlargement: true })
    .webp({ quality: 87 })
    .toFile(path.join(dest, code + "-source.webp"));
  const image = sharp(find(n));
  const meta = await image.metadata();
  const crop =
    Number(n) >= 9 && Number(n) <= 10
      ? { left: 10, top: 25, width: 1115, height: 770 }
      : { left: 0, top: 185, width: 1375, height: 1270 };
  if (
    crop.left + crop.width > meta.width ||
    crop.top + crop.height > meta.height
  )
    throw Error("Invalid source crop: " + code);
  await image
    .extract(crop)
    .resize({ width: 1100, withoutEnlargement: true })
    .webp({ quality: 89 })
    .toFile(path.join(dest, code + "-view.webp"));
}
const thumbs = await Promise.all(
  files
    .filter((f) => f.endsWith(".webp"))
    .sort()
    .map(async (f, i) => ({
      input: await sharp(path.join(source, f))
        .resize(330, 260, { fit: "contain", background: "#e9e9e4" })
        .jpeg()
        .toBuffer(),
      left: (i % 4) * 350,
      top: Math.floor(i / 4) * 290,
    })),
);
await sharp({
  create: {
    width: 1400,
    height: Math.ceil(thumbs.length / 4) * 290,
    channels: 3,
    background: "#e9e9e4",
  },
})
  .composite(thumbs)
  .jpeg()
  .toFile("source-assets/contact-sheet.jpg");
await copyFile(
  path.join(source, "README_MN.txt"),
  path.join(dest, "SOURCE_README_MN.txt"),
);
console.log(
  "Prepared project images, verified code mapping and contact sheet.",
);
