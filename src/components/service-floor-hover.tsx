"use client";
import {
  commercialFloors,
  floorHeight,
  type ExplorationMode,
  type FloorHover,
} from "@/lib/exploration";
export default function ServiceFloorHover({
  hovered,
  mode,
  onHover,
  onSelect,
}: {
  hovered: FloorHover;
  mode: ExplorationMode;
  onHover: (hover: FloorHover) => void;
  onSelect: (floor: number) => void;
}) {
  if (mode === "floor") return null;
  const active = hovered?.block === "podium" ? hovered.floor : null;
  return (
    <group name="commercial-floor-interaction">
      {commercialFloors.map((floor) => (
        <mesh
          key={floor}
          position={[0, floorHeight(floor), 0.13]}
          onPointerOver={(e) => {
            e.stopPropagation();
            if (e.pointerType !== "touch") onHover({ block: "podium", floor });
          }}
          onPointerMove={(e) => {
            e.stopPropagation();
            if (e.pointerType !== "touch") onHover({ block: "podium", floor });
          }}
          onPointerOut={(e) => {
            if (e.pointerType !== "touch") onHover(null);
          }}
          onClick={(e) => {
            if (e.delta > 5) return;
            e.stopPropagation();
            onSelect(floor);
          }}
        >
          <boxGeometry args={[28.4, 1.28, 10.95]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
      {active !== null && (
        <mesh position={[0, floorHeight(active), 0.13]} raycast={() => null}>
          <boxGeometry args={[28.45, 1.28, 11]} />
          <meshStandardMaterial
            color="#d6b56d"
            emissive="#c7a45a"
            emissiveIntensity={0.3}
            transparent
            opacity={0.35}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}
