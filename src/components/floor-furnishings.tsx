"use client";
import { useTexture } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  BoxGeometry,
  CylinderGeometry,
  InstancedMesh,
  Object3D,
  RepeatWrapping,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  type BufferGeometry,
  type Texture,
} from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import { apartments, type ApartmentCode } from "@/lib/project";
import {
  apartmentParts,
  coreParts,
  type Finish,
  type InteriorPart,
  type Solid,
} from "@/lib/furnished-plan";

const finishes: Record<
  Finish,
  { color: string; roughness: number; metalness?: number; opacity?: number }
> = {
  wall: { color: "#f4f1e9", roughness: 0.9 },
  cap: { color: "#3b4146", roughness: 0.68 },
  oak: { color: "#ffffff", roughness: 0.64 },
  floor: { color: "#ffffff", roughness: 0.66 },
  tile: { color: "#ffffff", roughness: 0.34 },
  white: { color: "#f7f6f0", roughness: 0.43 },
  linen: { color: "#e4dfd3", roughness: 0.95 },
  fabric: { color: "#ffffff", roughness: 0.97 },
  rug: { color: "#e3dfd5", roughness: 1 },
  charcoal: { color: "#252d30", roughness: 0.26, metalness: 0.22 },
  steel: { color: "#adb7b6", roughness: 0.25, metalness: 0.8 },
  glass: { color: "#afc8cc", roughness: 0.16, metalness: 0.08, opacity: 0.27 },
  leaf: { color: "#5d7351", roughness: 0.9 },
  soil: { color: "#6f5943", roughness: 1 },
  brass: { color: "#b19668", roughness: 0.36, metalness: 0.65 },
  curtain: { color: "#f9f7ee", roughness: 0.98 },
  art: { color: "#987b67", roughness: 0.85 },
};
export function useFloorMaterials() {
  const source = useTexture([
    "/textures/oak-parquet.webp",
    "/textures/oak-grain.webp",
    "/textures/stone-tile.webp",
    "/textures/woven-fabric.webp",
  ]);
  const textures = useMemo(
    () =>
      source.map((map, i) => {
        const copy = map.clone();
        copy.colorSpace = SRGBColorSpace;
        copy.wrapS = copy.wrapT = RepeatWrapping;
        copy.repeat.set(
          i === 0 ? 1.5 : i === 2 ? 2 : 1,
          i === 0 ? 1.5 : i === 2 ? 2 : 1,
        );
        copy.anisotropy = 4;
        copy.needsUpdate = true;
        return copy;
      }),
    [source],
  );
  useEffect(
    () => () => textures.forEach((texture) => texture.dispose()),
    [textures],
  );
  return textures;
}
function PartBatch({
  kind,
  finish,
  parts,
  textures,
}: {
  kind: Solid;
  finish: Finish;
  parts: InteriorPart[];
  textures: Texture[];
}) {
  const ref = useRef<InstancedMesh>(null);
  const geometry = useMemo<BufferGeometry>(
    () =>
      kind === "soft"
        ? new RoundedBoxGeometry(1, 1, 1, 3, 0.1)
        : kind === "cylinder"
          ? new CylinderGeometry(0.5, 0.5, 1, 16)
          : kind === "sphere"
            ? new SphereGeometry(0.5, 12, 8)
            : kind === "cone"
              ? new CylinderGeometry(0.35, 0.5, 1, 16)
              : kind === "ring"
                ? new TorusGeometry(0.5, 0.045, 6, 24)
                : new BoxGeometry(1, 1, 1),
    [kind],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useLayoutEffect(() => {
    const object = new Object3D();
    parts.forEach((part, i) => {
      object.position.set(...part.position);
      object.scale.set(...part.size);
      object.rotation.set(...part.rotation);
      object.updateMatrix();
      ref.current?.setMatrixAt(i, object.matrix);
    });
    if (ref.current) {
      ref.current.instanceMatrix.needsUpdate = true;
      ref.current.computeBoundingSphere();
    }
  }, [parts]);
  const material = finishes[finish];
  const map =
    finish === "oak"
      ? textures[1]
      : finish === "tile"
        ? textures[2]
        : finish === "fabric"
          ? textures[3]
          : undefined;
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, undefined, parts.length]}
      castShadow={finish !== "glass"}
      receiveShadow
      raycast={() => null}
    >
      <meshStandardMaterial
        color={material.color}
        roughness={material.roughness}
        metalness={material.metalness || 0}
        transparent={material.opacity !== undefined}
        opacity={material.opacity || 1}
        depthWrite={material.opacity === undefined}
        map={map}
        bumpMap={
          ["fabric", "rug", "linen"].includes(finish) ? textures[3] : undefined
        }
        bumpScale={0.008}
      />
    </instancedMesh>
  );
}
export default function FloorFurnishings({
  textures,
  code,
}: {
  textures: Texture[];
  code?: ApartmentCode;
}) {
  const batches = useMemo(() => {
    const all = code
      ? apartmentParts(code)
      : [
          ...apartments.flatMap((apt) => apartmentParts(apt.code)),
          ...coreParts(),
        ];
    const groups = new Map<string, InteriorPart[]>();
    for (const part of all) {
      const key = part.kind + ":" + part.finish;
      const group = groups.get(key) || [];
      group.push(part);
      groups.set(key, group);
    }
    return Array.from(groups, ([key, parts]) => ({
      key,
      kind: parts[0].kind,
      finish: parts[0].finish,
      parts,
    }));
  }, [code]);
  return (
    <group
      name={code ? `furnished-apartment-${code}` : "furnished-master-floor"}
    >
      {batches.map(({ key, ...batch }) => (
        <PartBatch key={key} {...batch} textures={textures} />
      ))}
    </group>
  );
}
