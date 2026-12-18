import type { ApartmentCode } from "./project";
import { planPoint, type Vec3 } from "./exploration";

export type Finish =
  | "wall"
  | "cap"
  | "oak"
  | "floor"
  | "tile"
  | "white"
  | "linen"
  | "fabric"
  | "rug"
  | "charcoal"
  | "steel"
  | "glass"
  | "leaf"
  | "soil"
  | "brass"
  | "curtain"
  | "art";
export type Solid = "box" | "soft" | "cylinder" | "sphere" | "cone" | "ring";
export type InteriorPart = {
  kind: Solid;
  finish: Finish;
  position: Vec3;
  size: Vec3;
  rotation: Vec3;
};
type Transform = { x: number; dx: number; y: number; dy: number };
export const floorFootprint =
  "211,81 744,81 744,230 733,230 733,307 767,307 767,451 733,451 733,529 744,529 744,668 211,668 211,529 219,529 219,451 186,451 186,307 219,307 219,230 211,230";

// Coordinates are traced in the original 960 × 768 master-plan image.
// Mirrored placements preserve the north/south/east/west apartment arrangement.
export function apartmentTransform(code: ApartmentCode): Transform {
  const xA = 225 / 218,
    yA = 149 / 139,
    xB = 170 / 172,
    yB = 147 / 146;
  switch (code) {
    case "A1":
      return { x: 1, dx: 0, y: 1, dy: 0 };
    case "A2":
      return { x: 1, dx: 0, y: -yA, dy: 81 + 668 * yA };
    case "A3":
      return { x: -xA, dx: 475 + 472 * xA, y: -yA, dy: 81 + 668 * yA };
    case "A4":
      return { x: -xA, dx: 475 + 472 * xA, y: 1, dy: 0 };
    case "B1":
      return { x: -xB, dx: 219 + 733 * xB, y: 1, dy: 0 };
    case "B2":
      return { x: -xB, dx: 219 + 733 * xB, y: -yB, dy: 232 + 527 * yB };
    case "B3":
      return { x: 1, dx: 0, y: -yB, dy: 232 + 527 * yB };
    case "B4":
      return { x: 1, dx: 0, y: 1, dy: 0 };
  }
}

function recipe() {
  const parts: InteriorPart[] = [];
  function rect(
    x: number,
    y: number,
    w: number,
    d: number,
    h: number,
    bottom: number,
    finish: Finish,
    kind: Solid = "box",
    yaw = 0,
  ) {
    const p = planPoint(x, y);
    parts.push({
      kind,
      finish,
      position: [p[0], bottom + h / 2, p[2]],
      size: [w * 0.017, h, d * 0.017],
      rotation: [0, yaw, 0],
    });
  }
  function wall(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    height = 1.04,
    thickness = 4.2,
  ) {
    const dx = x2 - x1,
      dy = y2 - y1,
      length = Math.hypot(dx, dy),
      yaw = -Math.atan2(dy, dx);
    rect(
      (x1 + x2) / 2,
      (y1 + y2) / 2,
      length,
      thickness,
      height,
      0.025,
      "wall",
      "box",
      yaw,
    );
    rect(
      (x1 + x2) / 2,
      (y1 + y2) / 2,
      length + 0.4,
      thickness + 0.2,
      0.025,
      height + 0.025,
      "cap",
      "box",
      yaw,
    );
  }
  function door(x: number, y: number, width: number, yaw = 0) {
    rect(x, y, width, 2, 0.77, 0.025, "oak", "box", yaw);
    rect(x, y, width - 3, 2.4, 0.69, 0.07, "wall", "box", yaw);
    rect(
      x + Math.cos(yaw) * (width / 2 - 3),
      y - Math.sin(yaw) * (width / 2 - 3),
      1.2,
      3,
      0.025,
      0.4,
      "brass",
      "box",
      yaw,
    );
  }
  function window(x1: number, y1: number, x2: number, y2: number) {
    const length = Math.hypot(x2 - x1, y2 - y1),
      yaw = -Math.atan2(y2 - y1, x2 - x1),
      x = (x1 + x2) / 2,
      y = (y1 + y2) / 2;
    rect(x, y, length, 3.8, 0.22, 0.025, "wall", "box", yaw);
    rect(x, y, length, 2.2, 0.72, 0.24, "glass", "box", yaw);
    rect(x, y, length, 3, 0.055, 0.96, "white", "box", yaw);
    rect(x, y, length, 3, 0.04, 0.24, "white", "box", yaw);
    for (const t of [0, 0.5, 1]) {
      const xx = x1 + (x2 - x1) * t,
        yy = y1 + (y2 - y1) * t;
      rect(xx, yy, 1.5, 3.2, 0.76, 0.22, "white", "box", yaw);
    }
    for (const t of [0.06, 0.94]) {
      const xx = x1 + (x2 - x1) * t,
        yy = y1 + (y2 - y1) * t;
      rect(xx, yy, 6, 4, 0.78, 0.2, "curtain", "soft", yaw);
    }
  }
  function rail(x1: number, y1: number, x2: number, y2: number) {
    const length = Math.hypot(x2 - x1, y2 - y1),
      yaw = -Math.atan2(y2 - y1, x2 - x1),
      x = (x1 + x2) / 2,
      y = (y1 + y2) / 2;
    rect(x, y, length, 1, 0.48, 0.06, "glass", "box", yaw);
    rect(x, y, length, 1.3, 0.018, 0.54, "steel", "box", yaw);
    for (let i = 0; i <= Math.ceil(length / 32); i++) {
      const t = i / Math.ceil(length / 32);
      rect(
        x1 + (x2 - x1) * t,
        y1 + (y2 - y1) * t,
        1.2,
        1.2,
        0.53,
        0.025,
        "steel",
      );
    }
  }
  function place(
    cx: number,
    cy: number,
    yaw: number,
    fn: (add: typeof rect) => void,
  ) {
    const start = parts.length;
    fn((x, y, w, d, h, bottom, finish, kind = "box", angle = 0) =>
      rect(x, y, w, d, h, bottom, finish, kind, angle),
    );
    for (let i = start; i < parts.length; i++) {
      const part = parts[i],
        x = part.position[0] / 0.017 + 480,
        y = part.position[2] / 0.017 + 384;
      const p = planPoint(
        cx + x * Math.cos(yaw) + y * Math.sin(yaw),
        cy - x * Math.sin(yaw) + y * Math.cos(yaw),
      );
      part.position[0] = p[0];
      part.position[2] = p[2];
      part.rotation[1] += yaw;
    }
  }
  function bed(x: number, y: number, yaw = 0) {
    place(x, y, yaw, (add) => {
      add(0, 0, 44, 55, 0.14, 0.035, "oak", "soft");
      add(0, 0, 43, 54, 0.13, 0.16, "linen", "soft");
      add(0, 6, 43, 39, 0.065, 0.285, "white", "soft");
      add(0, 20, 43, 9, 0.027, 0.35, "linen", "soft");
      for (const xx of [-10.5, 10.5])
        add(xx, -17, 18, 11, 0.07, 0.29, "white", "soft");
      add(0, -29, 49, 3, 0.53, 0.025, "oak", "soft");
      add(0, -30.8, 53, 1.3, 0.62, 0.025, "oak");
      for (const xx of [-27, 27]) {
        add(xx, -19, 10, 13, 0.22, 0.025, "oak");
        add(xx, -19, 10.4, 13.4, 0.025, 0.245, "white");
        add(xx, -18, 6, 1, 0.012, 0.16, "steel");
        add(xx, -20, 4, 4, 0.018, 0.27, "charcoal", "cylinder");
        add(xx, -20, 0.8, 0.8, 0.12, 0.28, "brass", "cylinder");
        add(xx, -20, 7, 7, 0.08, 0.4, "charcoal", "cone");
      }
    });
  }
  function sofa(x: number, y: number, yaw = 0) {
    place(x, y, yaw, (add) => {
      add(0, 0, 57, 20, 0.14, 0.07, "fabric", "soft");
      add(0, 8, 58, 4, 0.36, 0.15, "fabric", "soft");
      for (const xx of [-27, 27])
        add(xx, 0, 4.5, 20, 0.25, 0.16, "fabric", "soft");
      for (const xx of [-17, 0, 17]) {
        add(xx, -1, 15.5, 14, 0.075, 0.22, "fabric", "soft");
        add(xx, 6, 15.5, 3.2, 0.23, 0.265, "fabric", "soft");
      }
      for (const xx of [-22, 22])
        for (const yy of [-6, 6])
          add(xx, yy, 1, 1, 0.08, 0.025, "steel", "cylinder");
      add(-18, 3, 9, 3, 0.13, 0.31, "linen", "soft", -0.12);
    });
  }
  function coffee(x: number, y: number) {
    rect(x, y, 38, 33, 0.018, 0.03, "rug", "soft");
    for (const [dx, dy, size, top] of [
      [-4, -3, 20, 0.26],
      [7, 6, 16, 0.2],
    ]) {
      rect(x + dx, y + dy, size, size, 0.035, top, "oak", "cylinder");
      rect(
        x + dx,
        y + dy,
        size - 1,
        size - 1,
        0.015,
        top + 0.036,
        "white",
        "cylinder",
      );
      rect(x + dx, y + dy, 1, 1, top - 0.055, 0.055, "brass", "cylinder");
    }
    rect(x - 5, y - 3, 6, 6, 0.035, 0.315, "brass", "cylinder");
    rect(x - 5, y - 3, 2, 2, 0.06, 0.35, "white", "cone");
  }
  function kitchen(x: number, y: number, width: number, yaw = 0) {
    place(x, y, yaw, (add) => {
      const count = Math.floor(width / 15),
        cw = width / count;
      for (let i = 0; i < count; i++) {
        const xx = -width / 2 + cw * (i + 0.5);
        add(xx, 0, cw - 0.7, 13, 0.36, 0.025, "oak");
        add(xx, -0.6, cw, 14, 0.025, 0.385, "white");
        add(xx, 5.9, cw - 1.6, 0.6, 0.27, 0.09, "oak");
        add(xx, 6.6, cw - 4, 0.7, 0.009, 0.31, "steel");
        add(xx, -3.5, cw - 0.6, 7, 0.29, 0.69, "white");
      }
      add(-width * 0.24, 0, 13, 10, 0.012, 0.416, "charcoal");
      for (const xx of [-3, 3])
        for (const yy of [-2.4, 2.4]) {
          add(
            -width * 0.24 + xx,
            yy,
            3.4,
            3.4,
            0.005,
            0.43,
            "steel",
            "cylinder",
          );
          add(
            -width * 0.24 + xx,
            yy,
            2.6,
            2.6,
            0.006,
            0.436,
            "charcoal",
            "cylinder",
          );
        }
      add(width * 0.23, 0, 11, 8, 0.014, 0.417, "steel", "soft");
      add(width * 0.23, 0, 8.5, 5.5, 0.015, 0.43, "charcoal", "soft");
      add(width * 0.23, -4, 0.8, 0.8, 0.11, 0.43, "steel", "cylinder");
      add(width * 0.23, -2, 0.8, 4, 0.013, 0.53, "steel");
      add(width / 2 + 8, 0, 14, 15, 0.88, 0.025, "charcoal", "soft");
      add(width / 2 + 1.5, 7.8, 0.8, 0.6, 0.19, 0.54, "steel");
      add(width / 2 + 1.5, 7.8, 0.8, 0.6, 0.13, 0.21, "steel");
    });
  }
  function chair(x: number, y: number, yaw = 0) {
    place(x, y, yaw, (add) => {
      add(0, 0, 11, 11, 0.045, 0.23, "fabric", "soft");
      add(0, 5, 11, 2.2, 0.18, 0.24, "fabric", "soft");
      for (const xx of [-4, 4])
        for (const yy of [-4, 4])
          add(xx, yy, 0.85, 0.85, 0.23, 0.025, "oak", "cylinder");
    });
  }
  function dining(x: number, y: number, yaw = 0) {
    place(x, y, yaw, (add) => {
      add(0, 0, 30, 17, 0.025, 0.4, "white", "soft");
      for (const xx of [-12, 12])
        for (const yy of [-6, 6])
          add(xx, yy, 1.1, 1.1, 0.37, 0.025, "oak", "cylinder");
    });
    for (const dx of [-9, 9]) {
      const a = (xx: number, yy: number) => [
        x + xx * Math.cos(yaw) + yy * Math.sin(yaw),
        y - xx * Math.sin(yaw) + yy * Math.cos(yaw),
      ];
      const p = a(dx, -13),
        q = a(dx, 13);
      chair(p[0], p[1], yaw + Math.PI);
      chair(q[0], q[1], yaw);
    }
    rect(x, y, 3, 3, 0.06, 0.43, "white", "cone");
  }
  function media(x: number, y: number, yaw = 0) {
    place(x, y, yaw, (add) => {
      add(0, -1, 56, 3, 0.82, 0.025, "oak");
      for (let xx = -26; xx <= 26; xx += 2.5)
        add(xx, 1, 1, 1, 0.8, 0.035, "oak");
      add(0, 1.9, 40, 1.6, 0.33, 0.41, "charcoal", "soft");
      add(0, 2.8, 36, 0.2, 0.28, 0.435, "charcoal");
      add(0, 5.5, 56, 11, 0.17, 0.025, "oak");
      add(0, 5.7, 55, 11.3, 0.02, 0.195, "white");
      for (const xx of [-23, 23]) {
        add(xx, 5.5, 3, 3, 0.08, 0.215, "white", "cone");
        add(xx, 5.5, 1.4, 1.4, 0.05, 0.29, "brass", "cylinder");
      }
      add(30, 4, 9, 9, 0.78, 0.025, "oak");
      for (let z = 0; z < 4; z++)
        add(30, 3.8, 7.3, 0.6, 0.13, 0.07 + z * 0.17, "white");
    });
  }
  function desk(x: number, y: number, yaw = 0) {
    place(x, y, yaw, (add) => {
      add(0, 0, 25, 11, 0.025, 0.4, "oak");
      for (const xx of [-10, 10]) add(xx, 0, 1.3, 8, 0.37, 0.025, "white");
      add(0, -2, 11, 1, 0.16, 0.43, "charcoal");
      add(0, 1, 11, 6, 0.012, 0.43, "charcoal");
    });
    const dx = Math.sin(yaw) * 12,
      dy = Math.cos(yaw) * 12;
    chair(x + dx, y + dy, yaw);
  }
  function plant(x: number, y: number, size = 8) {
    rect(x, y, size, size, 0.13, 0.025, "white", "cone");
    rect(x, y, size * 0.8, size * 0.8, 0.012, 0.155, "soil", "cylinder");
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 0.4;
      rect(
        x + Math.cos(angle) * size * 0.3,
        y + Math.sin(angle) * size * 0.3,
        size * 0.7,
        size * 0.4,
        0.18,
        0.16 + i * 0.015,
        "leaf",
        "sphere",
        angle,
      );
    }
  }
  function bathroom(x: number, y: number, w: number, d: number) {
    rect(x, y, w, d, 0.012, 0.05, "tile");
    rect(x - w * 0.25, y - d * 0.22, 19, 19, 0.025, 0.04, "white", "soft");
    rect(x - w * 0.25, y - d * 0.22, 17, 17, 0.008, 0.068, "tile");
    rect(x - w * 0.25 + 10, y - d * 0.22, 1, 21, 0.72, 0.05, "glass");
    rect(
      x - w * 0.25 + 10,
      y - d * 0.22,
      1,
      1,
      0.73,
      0.05,
      "steel",
      "cylinder",
    );
    rect(x - w * 0.25, y - d * 0.22 - 7, 1, 1, 0.64, 0.06, "steel", "cylinder");
    rect(
      x - w * 0.25,
      y - d * 0.22 - 4,
      5,
      5,
      0.018,
      0.68,
      "steel",
      "cylinder",
    );
    rect(x + w * 0.28, y - d * 0.2, 10, 15, 0.15, 0.06, "white", "soft");
    rect(x + w * 0.28, y - d * 0.2 - 5, 10, 4, 0.23, 0.16, "white", "soft");
    rect(x + w * 0.28, y - d * 0.2 + 2, 9, 9, 0.022, 0.22, "linen", "cylinder");
    rect(
      x + w * 0.28,
      y - d * 0.2 + 2,
      7,
      7,
      0.024,
      0.242,
      "white",
      "cylinder",
    );
    rect(x - w * 0.2, y + d * 0.28, 22, 10, 0.27, 0.025, "oak");
    rect(x - w * 0.2, y + d * 0.28, 23, 11, 0.025, 0.295, "white");
    rect(x - w * 0.2, y + d * 0.28, 11, 8, 0.065, 0.32, "white", "soft");
    rect(
      x - w * 0.2,
      y + d * 0.28 + 3,
      0.8,
      0.8,
      0.06,
      0.39,
      "steel",
      "cylinder",
    );
  }
  function artwork(x: number, y: number, yaw = 0) {
    place(x, y, yaw, (add) => {
      for (const xx of [-15, 0, 15]) {
        add(xx, 0, 11, 1, 0.18, 0.62, "charcoal");
        add(xx, 0.6, 9, 0.4, 0.15, 0.635, "white");
        add(xx + 1, 1, 5, 0.4, 0.06, 0.68, "art");
      }
    });
  }
  return {
    parts,
    rect,
    wall,
    door,
    window,
    rail,
    bed,
    sofa,
    coffee,
    kitchen,
    dining,
    media,
    desk,
    plant,
    bathroom,
    artwork,
    chair,
  };
}

function threeRoomTemplate() {
  const r = recipe();
  // Two bedrooms flanking the living room; service rooms at the corridor side.
  r.wall(254, 529, 389, 529);
  r.wall(389, 529, 389, 503);
  r.wall(389, 503, 398, 503);
  r.wall(420, 503, 472, 503);
  r.wall(472, 503, 472, 668);
  r.wall(254, 668, 263, 668);
  r.window(263, 668, 316, 668);
  r.wall(316, 668, 337, 668);
  r.window(337, 668, 388, 668);
  r.wall(388, 668, 412, 668);
  r.window(412, 668, 463, 668);
  r.wall(463, 668, 472, 668);
  r.wall(254, 529, 254, 541);
  r.window(254, 541, 254, 591);
  r.wall(254, 591, 254, 606);
  r.window(254, 606, 254, 657);
  r.wall(254, 657, 254, 668);
  r.wall(325, 568, 325, 577);
  r.wall(325, 598, 325, 668);
  r.wall(254, 568, 303, 568);
  r.wall(399, 568, 399, 577);
  r.wall(399, 598, 399, 668);
  r.wall(420, 568, 472, 568);
  r.wall(422, 503, 422, 536);
  r.wall(422, 558, 472, 558);
  r.door(422, 547, 20, Math.PI / 2 + 0.5);
  r.door(315, 573, 20, -0.5);
  r.door(408, 574, 20, 0.5);
  r.bed(287, 625);
  r.bed(436, 625);
  r.sofa(386, 621, Math.PI / 2);
  r.coffee(355, 621);
  r.media(328, 621, Math.PI / 2);
  r.kitchen(284, 539, 49);
  r.dining(362, 547);
  r.bathroom(447, 530, 43, 48);
  r.desk(271, 576);
  r.desk(452, 576);
  r.plant(338, 659, 7);
  r.artwork(394, 621, Math.PI / 2);
  r.rect(402, 525, 15, 12, 0.78, 0.025, "oak");
  r.rail(212, 530, 212, 667);
  r.rail(212, 530, 253, 530);
  r.rail(212, 667, 253, 667);
  r.chair(232, 594, -Math.PI / 2);
  r.chair(232, 633, -Math.PI / 2);
  r.rect(233, 614, 14, 14, 0.022, 0.24, "white", "cylinder");
  r.rect(233, 614, 1.2, 1.2, 0.215, 0.025, "brass", "cylinder");
  r.plant(229, 544, 9);
  return r.parts;
}
function twoRoomTemplate() {
  const r = recipe();
  // B4 follows the supplied cutaway: living/kitchen together, bedroom and bath
  // beside one another, TV and headboard on the shared bedroom partition.
  r.wall(561, 381, 733, 381);
  r.wall(561, 381, 561, 464);
  r.wall(561, 488, 561, 527);
  r.wall(561, 527, 733, 527);
  r.wall(733, 381, 733, 391);
  r.window(733, 391, 733, 443);
  r.wall(733, 443, 733, 463);
  r.window(733, 463, 733, 518);
  r.wall(733, 518, 733, 527);
  r.wall(622, 381, 622, 426);
  r.wall(561, 426, 591, 426);
  r.wall(614, 426, 622, 426);
  r.wall(647, 451, 733, 451);
  r.door(604, 426, 21, 0.42);
  r.door(634, 451, 23, -0.42);
  r.bathroom(590, 404, 49, 38);
  r.bed(681, 415, Math.PI);
  r.desk(640, 392);
  r.sofa(686, 513);
  r.coffee(683, 480);
  r.media(682, 455);
  r.kitchen(600, 517, 43, Math.PI);
  r.dining(643, 492, Math.PI / 2);
  r.artwork(686, 523);
  r.plant(722, 474, 7);
  r.rect(617, 441, 18, 8, 0.78, 0.025, "oak");
  r.rail(766, 382, 766, 450);
  r.rail(734, 382, 766, 382);
  r.rail(734, 450, 766, 450);
  r.chair(748, 398, Math.PI / 2);
  r.chair(748, 437, Math.PI / 2);
  r.rect(748, 418, 13, 13, 0.025, 0.24, "white", "cylinder");
  r.rect(748, 418, 1.2, 1.2, 0.215, 0.025, "brass", "cylinder");
  r.plant(756, 444, 7);
  return r.parts;
}
const three = threeRoomTemplate(),
  two = twoRoomTemplate();
export function apartmentParts(code: ApartmentCode): InteriorPart[] {
  const transform = apartmentTransform(code);
  return (code.startsWith("A") ? three : two).map((part) => {
    const pixelX = part.position[0] / 0.017 + 480,
      pixelY = part.position[2] / 0.017 + 384;
    const p = planPoint(
      pixelX * transform.x + transform.dx,
      pixelY * transform.y + transform.dy,
    );
    const yaw = part.rotation[1],
      cos = Math.cos(yaw),
      sin = Math.sin(yaw);
    return {
      ...part,
      position: [p[0], part.position[1], p[2]],
      size: [
        part.size[0] * Math.hypot(transform.x * cos, transform.y * sin),
        part.size[1],
        part.size[2] * Math.hypot(transform.x * sin, transform.y * cos),
      ],
      rotation: [0, Math.atan2(transform.y * sin, transform.x * cos), 0],
    };
  });
}
export function coreParts() {
  const r = recipe();
  r.wall(390, 313, 450, 313);
  r.wall(390, 313, 390, 449);
  r.wall(450, 313, 450, 449);
  r.wall(390, 449, 410, 449);
  r.wall(438, 449, 450, 449);
  for (let i = 0; i < 14; i++) {
    r.rect(420, 321 + i * 8.6, 45, 8.6, 0.04 + i * 0.035, 0.03, "tile");
    r.rect(
      395,
      321 + i * 8.6,
      1.1,
      1.1,
      0.46,
      0.05 + i * 0.035,
      "steel",
      "cylinder",
    );
  }
  r.rect(395, 376, 1.2, 122, 0.017, 0.84, "steel");
  for (const y of [355, 410]) {
    r.wall(507, y - 23, 557, y - 23, 0.8);
    r.wall(557, y - 23, 557, y + 23, 0.8);
    r.wall(507, y + 23, 557, y + 23, 0.8);
    r.rect(531, y, 43, 41, 0.014, 0.04, "tile");
    r.rect(508, y, 2, 40, 0.72, 0.025, "steel");
    r.rect(507, y, 2.4, 0.7, 0.68, 0.045, "charcoal");
    r.rect(504, y + 17, 1, 2.5, 0.04, 0.39, "brass");
  }
  return r.parts;
}
