import { ExtrudeGeometry, Shape } from "three";
import { planPoint } from "./exploration";

// Both the detached floor and apartment detail use the same source footprint.
export function makeFloor(polygon: string, depth: number) {
  const shape = new Shape();
  polygon.split(" ").forEach((point, i) => {
    const [x, y] = point.split(",").map(Number);
    const p = planPoint(x, y);
    if (i === 0) shape.moveTo(p[0], -p[2]);
    else shape.lineTo(p[0], -p[2]);
  });
  shape.closePath();
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false });
}
