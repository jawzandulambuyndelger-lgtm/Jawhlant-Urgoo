import type { Metadata } from "next";
import "./globals.css";
import "./motion.css";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: "Жавхлант Өргөө | Таны амьдралын шинэ өргөө",
  description:
    "Баянзүрх дүүрэг, 40-р хороо. Үйлчилгээтэй орон сууц. Б блокийн захиалга эхэлсэн. 43.43 м² болон 61.75 м² байрны сонголт, 360° хотхон, үнийн тооцоолуур.",
  openGraph: {
    title: "Жавхлант Өргөө",
    description: "Таны тав тухтай амьдралын шинэ өргөө",
    locale: "mn_MN",
    type: "website",
    images: [{ url: "/images/exterior.webp", width: 1149, height: 1149 }],
  },
  robots: { index: true, follow: true },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  );
}
