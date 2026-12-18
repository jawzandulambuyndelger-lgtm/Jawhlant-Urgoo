"use client";
import { useEffect, useMemo } from "react";
import { apartments, type ApartmentCode } from "@/lib/project";
import { makeFloor } from "@/lib/plan-geometry";
import { apartmentModelScale } from "@/lib/exploration";
import FloorFurnishings, { useFloorMaterials } from "./floor-furnishings";

export default function FurnishedApartment({ code }: { code: ApartmentCode }) {
  const apartment = apartments.find((entry) => entry.code === code)!;
  const textures = useFloorMaterials();
  const geometry = useMemo(() => {
    const floor = makeFloor(apartment.polygon, 0.1);
    floor.computeBoundingBox();
    return floor;
  }, [apartment.polygon]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const bounds = geometry.boundingBox!;
  const centerX = (bounds.min.x + bounds.max.x) / 2;
  const centerZ = -(bounds.min.y + bounds.max.y) / 2;
  return (
    <group name={`source-plan-apartment-${code}`} scale={apartmentModelScale}>
      <group position={[-centerX, 0, -centerZ]}>
        <mesh
          geometry={geometry}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.1, 0]}
          receiveShadow
        >
          <meshStandardMaterial map={textures[0]} roughness={0.73} />
        </mesh>
        <FloorFurnishings code={code} textures={textures} />
      </group>
    </group>
  );
}
