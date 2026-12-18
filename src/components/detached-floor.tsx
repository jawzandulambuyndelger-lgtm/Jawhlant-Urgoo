"use client";
import { SceneLabel as Html } from "./scene-label";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { EdgesGeometry, Group, MathUtils, type Texture } from "three";
import { apartments, type ApartmentCode, type Block } from "@/lib/project";
import {
  apartmentCenters,
  blockX,
  detachedFloorHeight,
  floorHeight,
  planPoint,
} from "@/lib/exploration";
import { floorFootprint } from "@/lib/furnished-plan";
import { makeFloor } from "@/lib/plan-geometry";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import FloorFurnishings, { useFloorMaterials } from "./floor-furnishings";

function Unit({
  code,
  onSelect,
  onHover,
  shown,
  wood,
}: {
  code: ApartmentCode;
  onSelect: (code: ApartmentCode) => void;
  onHover: (code: ApartmentCode | null) => void;
  shown: boolean;
  wood: Texture;
}) {
  const apt = apartments.find((a) => a.code === code)!;
  const [hover, setHover] = useState(false);
  const geometry = useMemo(() => makeFloor(apt.polygon, 0.035), [apt]);
  const edge = useMemo(() => new EdgesGeometry(geometry), [geometry]);
  useEffect(
    () => () => {
      geometry.dispose();
      edge.dispose();
    },
    [geometry, edge],
  );
  const p = planPoint(...apartmentCenters[code]);
  return (
    <group name={"furnished-unit-" + code}>
      <mesh
        geometry={geometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
        receiveShadow
        onPointerOver={(e) => {
          if (!shown) return;
          e.stopPropagation();
          if (e.pointerType !== "touch") {
            setHover(true);
            onHover(code);
          }
        }}
        onPointerOut={() => {
          setHover(false);
          onHover(null);
        }}
        onClick={(e) => {
          if (!shown || e.delta > 5) return;
          e.stopPropagation();
          onSelect(code);
        }}
      >
        <meshStandardMaterial
          map={wood}
          color={hover ? "#ead6a7" : "#ffffff"}
          roughness={0.73}
        />
        <lineSegments geometry={edge}>
          <lineBasicMaterial color={hover ? "#c7a45a" : "#887c66"} />
        </lineSegments>
      </mesh>
      {shown && (
        <Html position={[p[0], 1.22, p[2]]} center zIndexRange={[19, 12]}>
          <button
            className={"floor-unit-label " + (hover ? "active" : "")}
            aria-label={code + " байр 3D планаас сонгох"}
            onMouseEnter={() => {
              setHover(true);
              onHover(code);
            }}
            onMouseLeave={() => {
              setHover(false);
              onHover(null);
            }}
            onFocus={() => onHover(code)}
            onBlur={() => onHover(null)}
            onClick={() => onSelect(code)}
          >
            {code}
            <span>
              {apt.area} м² · {apt.rooms} өрөө
            </span>
          </button>
        </Html>
      )}
    </group>
  );
}
export default function DetachedFloor({
  shown,
  block,
  floor,
  onSelect,
  onHover,
}: {
  shown: boolean;
  block: Block;
  floor: number;
  onSelect: (code: ApartmentCode) => void;
  onHover: (code: ApartmentCode | null) => void;
}) {
  const root = useRef<Group>(null);
  const reduced = useReducedMotion();
  const textures = useFloorMaterials();
  const foundation = useMemo(() => makeFloor(floorFootprint, 0.18), []);
  useEffect(() => () => foundation.dispose(), [foundation]);
  useFrame(({ invalidate }, dt) => {
    const g = root.current;
    if (!g) return;
    const target = shown ? detachedFloorHeight : floorHeight(floor);
    g.visible = shown || g.position.y > target + 0.05;
    g.position.x = reduced
      ? shown
        ? 0
        : blockX(block)
      : MathUtils.damp(g.position.x, shown ? 0 : blockX(block), 5, dt);
    g.position.y = reduced
      ? target
      : MathUtils.damp(g.position.y, target, 5, dt);
    if (Math.abs(g.position.y - target) > 0.01) invalidate();
  });
  return (
    <group
      ref={root}
      position={[blockX(block), floorHeight(floor), 0]}
      visible={shown}
    >
      <mesh
        geometry={foundation}
        position={[0, -0.18, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          map={textures[2]}
          color="#f3eee1"
          roughness={0.65}
        />
      </mesh>
      {apartments.map((a) => (
        <Unit
          key={a.code}
          code={a.code}
          shown={shown}
          onSelect={onSelect}
          onHover={onHover}
          wood={textures[0]}
        />
      ))}
      <FloorFurnishings textures={textures} />
      {shown && (
        <Html position={[0, 0.25, -5.7]} center zIndexRange={[19, 12]}>
          <span className="floor-core-label">ХОЙД ↑</span>
        </Html>
      )}
    </group>
  );
}
