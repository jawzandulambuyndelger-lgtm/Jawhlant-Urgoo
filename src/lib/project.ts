export type Block = "A" | "B";
export type ApartmentCode =
  "A1" | "A2" | "A3" | "A4" | "B1" | "B2" | "B3" | "B4";
export type InteriorRoom = "living" | "bedroom" | "kitchen";
// Add verified, licensed 2:1 equirectangular panorama paths when delivered.
// Empty entries intentionally show the labeled conceptual 3D room experience.
export const panoramas: Partial<
  Record<ApartmentCode, Partial<Record<InteriorRoom, string>>>
> = {};
export type Apartment = {
  code: ApartmentCode;
  rooms: 2 | 3;
  area: number;
  direction: string;
  image: string;
  polygon: string;
  sourceNote?: string;
};
export const contacts = [
  "8010-6001",
  "8010-4041",
  "8010-9081",
  "9915-7123",
  "8029-8606",
];
export const floors = Array.from({ length: 12 }, (_, i) => i + 4);
export const blocks = {
  A: { name: "А блок", status: "Захиалга дууссан", available: false },
  B: { name: "Б блок", status: "Захиалга эхэлсэн", available: true },
};
export const apartments: Apartment[] = [
  {
    code: "A1",
    rooms: 3,
    area: 61.75,
    direction: "Урд",
    image: "a1",
    polygon: "211,529 389,529 389,503 472,503 472,668 211,668",
  },
  {
    code: "A2",
    rooms: 3,
    area: 61.75,
    direction: "Хойд",
    image: "a2",
    polygon: "211,81 472,81 472,259 389,259 389,230 211,230",
  },
  {
    code: "A3",
    rooms: 3,
    area: 61.75,
    direction: "Хойд",
    image: "a3",
    polygon: "475,81 744,81 744,230 560,230 560,259 475,259",
  },
  {
    code: "A4",
    rooms: 3,
    area: 61.75,
    direction: "Урд",
    image: "a4",
    polygon: "475,503 560,503 560,529 744,529 744,668 475,668",
  },
  {
    code: "B1",
    rooms: 2,
    area: 43.43,
    direction: "Баруун",
    image: "b1",
    polygon: "186,381 389,381 389,527 219,527 219,451 186,451",
    sourceNote:
      "Эх B1 рендер нь А блокийн 42.67 м² хувилбар. Мастер план дахь 43.43 м² талбайг үндсэн мэдээлэлд ашиглав. Б блокийн нарийвчилсан өрөөний талбайг борлуулалтын албанаас баталгаажуулна.",
  },
  {
    code: "B2",
    rooms: 2,
    area: 43.43,
    direction: "Баруун",
    image: "b2",
    polygon: "219,232 389,232 389,379 186,379 186,307 219,307",
    sourceNote:
      "Эх B2 рендер нь А блокийн 42.67 м² хувилбар. Мастер план дахь 43.43 м² талбайг үндсэн мэдээлэлд ашиглав. Б блокийн нарийвчилсан өрөөний талбайг борлуулалтын албанаас баталгаажуулна.",
  },
  {
    code: "B3",
    rooms: 2,
    area: 43.43,
    direction: "Зүүн",
    image: "b3",
    polygon: "561,232 733,232 733,307 767,307 767,379 561,379",
  },
  {
    code: "B4",
    rooms: 2,
    area: 43.43,
    direction: "Зүүн",
    image: "b4",
    polygon: "561,381 767,381 767,451 733,451 733,527 561,527",
  },
];
export const threeRoomAreas = [
  ["Зочны өрөө", 17.5],
  ["Гал тогоо", 6.62],
  ["Унтлагын өрөө 1", 13.61],
  ["Унтлагын өрөө 2", 9.46],
  ["Үүдний хэсэг", 6.12],
  ["Ариун цэврийн өрөө", 4.73],
  ["Тагт /0.5%/", 3.71],
] as const;
export const paymentOptions = [0, 30, 50, 70, 80, 100] as const;
export type DownPayment = (typeof paymentOptions)[number];
export function calculatePrice(area: number, percent: DownPayment) {
  const pricePerMeter =
    percent === 100
      ? 4_000_000
      : percent >= 70
        ? 4_100_000
        : percent === 50
          ? 4_200_000
          : percent === 30
            ? 4_300_000
            : 4_600_000;
  const total = Math.round(area * pricePerMeter);
  const down = Math.round((total * percent) / 100);
  return { pricePerMeter, total, down, remaining: total - down };
}
export const money = (value: number) =>
  new Intl.NumberFormat("mn-MN", { maximumFractionDigits: 0 }).format(value) +
  " ₮";
export const hotspots = [
  {
    id: "play",
    name: "Хүүхдийн тоглоомын талбай",
    detail:
      "Хотхоны төв хэсэгт байрлах хүүхдийн тоглох, гэр бүлээрээ амрах орон зай. Байршлыг төслийн сурталчилгааны зургаас үндэслэв.",
  },
  {
    id: "parking",
    name: "Автомашины зогсоол",
    detail:
      "Явган хүний зам болон төвийн тоглоомын талбайг чөлөөтэй байлгах захын зогсоол. Байрлал нь концепц төлөвлөлт бөгөөд эцсийн зураг биш.",
  },
  {
    id: "green",
    name: "Ногоон байгууламж",
    detail:
      "Мод, бут, зүлэг бүхий амрах орчны концепц. Ногоон байгууламжийн эцсийн төрөл, хэмжээ баталгаажаагүй.",
  },
  {
    id: "walk",
    name: "Явган хүний зам",
    detail:
      "Орц, худалдаа үйлчилгээ болон төв талбайг холбох явган замын концепц төлөвлөлт.",
  },
  {
    id: "retail",
    name: "Худалдаа, үйлчилгээ",
    detail:
      "1–3-р давхрын худалдаа, үйлчилгээний нэгдсэн төв. Түрээслэгч болон үйлчилгээний байгууллагууд одоогоор баталгаажаагүй.",
  },
  {
    id: "lobby",
    name: "Орц, лобби",
    detail:
      "Хоёр блокийн арын ирмэгтэй зэрэгцэх төвийн хаалганы урд ногоон байгууламж, хүүхдийн тоглоомын талбай байрлана. Дүрслэл нь өгсөн зурагт үндэслэсэн концепц бөгөөд эцсийн орц, гарцыг ажлын зургаар тодруулна.",
  },
];
