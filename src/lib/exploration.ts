import type { ApartmentCode, Block, InteriorRoom } from "./project";

export type Vec3 = [number, number, number];
export type ExplorationMode = "site" | "building" | "floor";
export type FloorHover = { block: Block | "podium"; floor: number } | null;
export type CameraCommand = {
  id: number;
  view:
    | "front"
    | "rear"
    | "left"
    | "right"
    | "aerial"
    | "reset"
    | "in"
    | "out"
    | "block"
    | "floor"
    | "hotspot"
    | "apartment";
  block?: Block;
  floor?: number;
  hotspot?: string;
  apartment?: ApartmentCode;
};
export const towerScale: Vec3 = [1.25, 0.65, 1.4];
export const blockX = (block: Block) => (block === "A" ? -8.8 : 8.8);
export const localFloorHeight = (floor: number) =>
  floor <= 3 ? (floor - 0.5) * 2 : 6 + (floor - 3.5) * 1.7;
export const floorHeight = (floor: number) =>
  localFloorHeight(floor) * towerScale[1];
export const detachedFloorHeight = 35;
export const apartmentModelScale = 2.2;
export const commercialFloors = [1, 2, 3] as const;
// The central podium extends to the same rear plane as both tower bases.
// The entrance is at the back of its roof terrace; planting/play face its door.
const rearZ = -3.6 * towerScale[2];
export const courtyard = {
  rearZ,
  frontZ: 5.3,
  deckY: 6 * towerScale[1],
  width: 7.1,
  entrance: { centerZ: rearZ + 1.1, depth: 2.2, width: 5.6, height: 1.75 },
  play: { x: 1.9, z: 0.6, width: 2.2, depth: 3.8 },
  green: { x: -2.05, z: 0.5, width: 1.9, depth: 4.2 },
};
export const siteTargets: Record<string, { position: Vec3; camera: Vec3 }> = {
  play: { position: [1.9, courtyard.deckY + 0.6, 0.6], camera: [-1, 13, 13] },
  parking: { position: [7, 0.5, 11], camera: [23, 12, 30] },
  green: { position: [-2.05, courtyard.deckY + 0.5, 0.5], camera: [1, 13, 13] },
  walk: { position: [0, courtyard.deckY + 0.2, 2.9], camera: [0, 12, 12] },
  retail: { position: [0, 2, 5], camera: [14, 9, 24] },
  lobby: {
    position: [0, courtyard.deckY + 0.9, rearZ + 2.3],
    camera: [0, 10, 9],
  },
};
export const apartmentCenters: Record<ApartmentCode, [number, number]> = {
  A1: [355, 600],
  A2: [355, 155],
  A3: [590, 155],
  A4: [590, 600],
  B1: [300, 455],
  B2: [300, 305],
  B3: [645, 305],
  B4: [645, 455],
};
export const planPoint = (x: number, y: number): Vec3 => [
  (x - 480) * 0.017,
  0,
  (y - 384) * 0.017,
];
export const roomNames: Record<InteriorRoom, string> = {
  living: "Зочны өрөө",
  bedroom: "Унтлагын өрөө",
  kitchen: "Гал тогоо",
};
export function roomPose(
  room: InteriorRoom,
  code: ApartmentCode,
): { eye: Vec3; look: Vec3 } {
  const poses: Record<InteriorRoom, { eye: Vec3; look: Vec3 }> = {
    living: { eye: [-2, 1.5, 1.7], look: [0.4, 1.3, 1.5] },
    bedroom: { eye: [2.8, 1.5, 1.2], look: [1.2, 1.2, 2.4] },
    kitchen: { eye: [-0.9, 1.5, -1.1], look: [-0.7, 1.2, -2.8] },
  };
  const { eye, look } = poses[room];
  const mirror = ["A2", "A4", "B2", "B4"].includes(code) ? -1 : 1;
  return {
    eye: [eye[0] * mirror, eye[1], eye[2]],
    look: [look[0] * mirror, look[1], look[2]],
  };
}
