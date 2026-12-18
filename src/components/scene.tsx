"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import Image from "next/image";
import { SceneLabel as Html } from "./scene-label";
import {
  Component,
  type ReactNode,
  Suspense,
  useLayoutEffect,
  useRef,
} from "react";
import * as THREE from "three";
import CinematicCamera from "./cinematic-camera";
import DetachedFloor from "./detached-floor";
import FurnishedApartment from "./furnished-apartment";
import SceneEntrance from "./scene-entrance";
import Courtyard from "./courtyard";
import ServiceFloorHover from "./service-floor-hover";
import {
  localFloorHeight,
  blockX,
  towerScale,
  roomNames,
  siteTargets,
  type CameraCommand,
  type ExplorationMode,
  type FloorHover,
} from "@/lib/exploration";
import {
  hotspots,
  type Block,
  type ApartmentCode,
  type InteriorRoom,
} from "@/lib/project";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type Vec = [number, number, number];
type Part = { p: Vec; s: Vec; r?: number };
function Boxes({
  parts,
  color,
  metalness = 0,
  roughness = 0.8,
}: {
  parts: Part[];
  color: string;
  metalness?: number;
  roughness?: number;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const object = new THREE.Object3D();
    parts.forEach((v, i) => {
      object.position.set(...v.p);
      object.scale.set(...v.s);
      object.rotation.set(0, v.r || 0, 0);
      object.updateMatrix();
      ref.current?.setMatrixAt(i, object.matrix);
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [parts]);
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, parts.length]}
      castShadow
      receiveShadow
    >
      <boxGeometry />
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
      />
    </instancedMesh>
  );
}
function Box({
  p,
  s,
  color,
  ...props
}: { p: Vec; s: Vec; color: string } & Pick<
  React.JSX.IntrinsicElements["mesh"],
  "onClick" | "onPointerOver" | "onPointerOut"
>) {
  return (
    <mesh position={p} castShadow receiveShadow {...props}>
      <boxGeometry args={s} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

function Tower({
  x,
  block,
  active,
  floor,
  hovered,
  mode,
  onFloor,
  onBlock,
  onHover,
}: {
  x: number;
  block: Block;
  active: boolean;
  floor: number;
  hovered: FloorHover;
  mode: ExplorationMode;
  onFloor: (n: number, block?: Block) => void;
  onBlock: (b: Block) => void;
  onHover: (hover: FloorHover) => void;
}) {
  const glass: Part[] = [],
    frames: Part[] = [],
    blue: Part[] = [],
    red: Part[] = [],
    rails: Part[] = [];
  for (let row = 0; row < 12; row++) {
    const y = 6.85 + row * 1.7;
    for (const side of [-1, 1]) {
      for (let col = 0; col < 6; col++) {
        const xx = -2.7 + col * 1.08;
        glass.push({ p: [xx, y, side * 3.55], s: [0.74, 1.2, 0.09] });
        frames.push(
          { p: [xx - 0.4, y, side * 3.61], s: [0.045, 1.32, 0.08] },
          { p: [xx + 0.4, y, side * 3.61], s: [0.045, 1.32, 0.08] },
          { p: [xx, y + 0.64, side * 3.61], s: [0.84, 0.05, 0.08] },
        );
        rails.push(
          { p: [xx, y - 0.35, side * 3.72], s: [0.96, 0.035, 0.035] },
          { p: [xx, y - 0.65, side * 3.72], s: [1.02, 0.08, 0.28] },
        );
        if ((col === 1 && row % 3 !== 1) || (col === 4 && row % 3 === 1))
          red.push({
            p: [xx + 0.48, y - 0.05, side * 3.65],
            s: [0.16, 1.48, 0.13],
          });
      }
      for (const xx of [-3.65, 3.65]) {
        blue.push({ p: [xx, y, side * 3.58], s: [0.66, 1.63, 0.1] });
        frames.push({ p: [xx, y - 0.82, side * 3.68], s: [0.72, 0.04, 0.05] });
      }
    }
    for (const side of [-1, 1])
      for (let col = 0; col < 5; col++) {
        const z = -2.65 + col * 1.32;
        glass.push({ p: [side * 4.04, y, z], s: [0.08, 1.2, 0.91] });
        frames.push({ p: [side * 4.1, y - 0.66, z], s: [0.06, 0.06, 1.05] });
      }
  }
  for (let row = 0; row < 3; row++) {
    const y = 1 + row * 2;
    for (let col = 0; col < 6; col++)
      for (const side of [-1, 1]) {
        const xx = -2.7 + col * 1.08;
        glass.push({ p: [xx, y, side * 3.65], s: [0.98, 1.76, 0.08] });
        frames.push({ p: [xx + 0.52, y, side * 3.72], s: [0.04, 1.86, 0.05] });
      }
    for (let col = 0; col < 5; col++)
      for (const side of [-1, 1]) {
        const z = -2.65 + col * 1.32;
        glass.push({ p: [side * 4.25, y, z], s: [0.07, 1.76, 1.17] });
        frames.push({ p: [side * 4.3, y - 0.94, z], s: [0.04, 0.05, 1.32] });
      }
  }
  // Hover is transient; the selected floor persists only in building mode.
  const focus =
    hovered?.block === "podium"
      ? null
      : hovered?.block === block
        ? hovered.floor
        : active && mode === "building"
          ? floor
          : null;
  return (
    <group position={[x, 0, 0]} scale={towerScale}>
      <Box p={[0, 3, 0]} s={[8.4, 6, 7.2]} color="#deddd5" />
      <Box
        p={[0, 16.2, 0]}
        s={[8, 20.4, 7]}
        color={active ? "#e4e6df" : "#d7dad4"}
      />
      <Boxes parts={glass} color="#497584" metalness={0.5} roughness={0.22} />
      <Boxes parts={frames} color="#445a60" />
      <Boxes parts={blue} color="#217699" metalness={0.55} roughness={0.2} />
      <Boxes parts={red} color="#b62f2c" />
      <Boxes parts={rails} color="#424f4e" metalness={0.45} />
      <Box p={[0, 26.6, 0]} s={[8.35, 0.4, 7.35]} color="#e9e9df" />
      <Box p={[-1.9, 27.05, -0.8]} s={[1.8, 0.65, 1.5]} color="#d6d8d1" />
      <Box p={[1.6, 26.94, -1.7]} s={[1.1, 0.4, 1]} color="#a6b0ad" />
      {Array.from({ length: 12 }, (_, i) => (
        <mesh
          key={i}
          position={[0, localFloorHeight(i + 4), 0]}
          onPointerOver={(e) => {
            if (mode === "floor") return;
            e.stopPropagation();
            if (e.pointerType !== "touch") onHover({ block, floor: i + 4 });
          }}
          onPointerMove={(e) => {
            if (mode === "floor") return;
            e.stopPropagation();
            if (e.pointerType !== "touch") onHover({ block, floor: i + 4 });
          }}
          onPointerOut={() => onHover(null)}
          onClick={(e) => {
            if (mode === "floor" || e.delta > 5) return;
            e.stopPropagation();
            onHover(null);
            onFloor(i + 4, block);
          }}
        >
          <boxGeometry args={[8.28, 1.66, 7.85]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
      {focus !== null && mode !== "floor" && (
        <mesh position={[0, localFloorHeight(focus), 0]} raycast={() => null}>
          <boxGeometry args={[8.34, 1.66, 7.92]} />
          <meshStandardMaterial
            color="#d6b56d"
            transparent
            opacity={0.38}
            emissive="#c7a45a"
            emissiveIntensity={0.35}
            depthWrite={false}
          />
        </mesh>
      )}
      {mode !== "floor" && (
        <Html position={[0, 28.5, 0]} center zIndexRange={[24, 20]}>
          <button
            className={"scene-block " + (active ? "active" : "")}
            onClick={() => onBlock(block)}
          >
            {block === "A" ? "А" : "Б"} блок{" "}
            <span>
              {block === "A" ? "Захиалга дууссан" : "Захиалга эхэлсэн"}
            </span>
          </button>
        </Html>
      )}
    </group>
  );
}
function Tree({ p }: { p: Vec }) {
  return (
    <group position={p}>
      <mesh position={[0, 1, 0]}>
        <cylinderGeometry args={[0.13, 0.18, 2, 6]} />
        <meshStandardMaterial color="#6e5945" />
      </mesh>
      <mesh position={[0, 2.5, 0]} castShadow>
        <icosahedronGeometry args={[1.1, 1]} />
        <meshStandardMaterial color="#4c6942" />
      </mesh>
      <mesh position={[0.3, 3, 0]} castShadow>
        <icosahedronGeometry args={[0.8, 1]} />
        <meshStandardMaterial color="#6c8250" />
      </mesh>
    </group>
  );
}

export type { CameraCommand } from "@/lib/exploration";

function Area({
  id,
  onSelect,
  children,
  scale,
}: {
  id: string;
  onSelect: (id: string) => void;
  children: ReactNode;
  scale?: Vec;
}) {
  return (
    <group
      scale={scale}
      onClick={(e) => {
        if (e.delta > 5) return;
        e.stopPropagation();
        onSelect(id);
      }}
    >
      {children}
    </group>
  );
}

function Site({
  block,
  floor,
  onFloor,
  onBlock,
  hotspot,
  onHotspot,
  hovered,
  mode,
  onHover,
}: {
  block: Block;
  floor: number;
  onFloor: (n: number, block?: Block) => void;
  onBlock: (b: Block) => void;
  hotspot: string;
  onHotspot: (id: string) => void;
  hovered: FloorHover;
  mode: ExplorationMode;
  onHover: (hover: FloorHover) => void;
}) {
  const positions: Vec[] = hotspots.map((h) => siteTargets[h.id].position);
  const glow = (id: string, base: string) =>
    hotspot === id ? "#d6b56d" : base;
  return (
    <>
      <Box p={[0, -0.4, 0]} s={[38, 0.7, 28]} color="#d3d0c3" />
      <Box p={[0, 0.02, 11]} s={[38, 0.06, 5]} color="#7b7f7a" />
      <Courtyard selected={hotspot} onSelect={onHotspot} />
      {[-1, 1].map((side) => (
        <Area key={side} id="green" onSelect={onHotspot}>
          <Box
            p={[side * 15, 0.04, -1]}
            s={[4, 0.12, 18]}
            color={glow("green", "#8a9b70")}
          />
          {[-8, -3, 2, 7].map((z) => (
            <Tree key={z} p={[side * 15, 0, z]} />
          ))}
        </Area>
      ))}
      {[-11, -8, -5, 5, 8, 11].map((x, i) => (
        <Area key={x} id="parking" onSelect={onHotspot}>
          <Box
            p={[x, 0.5, 11]}
            s={[1.4, 0.65, 2.7]}
            color={["#e2dfd5", "#344c51", "#947c69"][i % 3]}
          />
          <Box p={[x, 1.05, 10.8]} s={[1.15, 0.5, 1.5]} color="#7c999c" />
        </Area>
      ))}
      <Box
        p={[0, 0.06, 11]}
        s={[30, 0.08, 4.7]}
        color={glow("parking", "#9c9b8f")}
        onClick={(e) => {
          if (e.delta > 5) return;
          e.stopPropagation();
          onHotspot("parking");
        }}
      />
      <Tower
        x={blockX("A")}
        block="A"
        active={block === "A"}
        floor={floor}
        onFloor={onFloor}
        onBlock={onBlock}
        hovered={hovered}
        mode={mode}
        onHover={onHover}
      />
      <Tower
        x={blockX("B")}
        block="B"
        active={block === "B"}
        floor={floor}
        onFloor={onFloor}
        onBlock={onBlock}
        hovered={hovered}
        mode={mode}
        onHover={onHover}
      />
      <Area id="retail" onSelect={onHotspot} scale={[1, 0.65, 1]}>
        <Box p={[0, 3, 4]} s={[28, 6, 2.6]} color={glow("retail", "#d9dbd2")} />
        <Box p={[0, 3, 5.34]} s={[27, 5.1, 0.1]} color="#467b88" />
        {Array.from({ length: 22 }, (_, i) => (
          <Box
            key={i}
            p={[-13.2 + i * 1.26, 3, 5.43]}
            s={[0.065, 5.2, 0.09]}
            color="#44575a"
          />
        ))}
        {[2, 4].map((y) => (
          <Box key={y} p={[0, y, 5.43]} s={[27, 0.07, 0.08]} color="#44575a" />
        ))}
      </Area>
      <Area id="lobby" onSelect={onHotspot} scale={[1, 0.65, 1]}>
        <Box
          p={[8.8, 1.2, 5.5]}
          s={[1.5, 2.4, 0.15]}
          color={glow("lobby", "#354e4a")}
        />
        <Box p={[8.8, 2.55, 5.8]} s={[2.4, 0.12, 1]} color="#bdc6b8" />
      </Area>
      <ServiceFloorHover
        hovered={hovered}
        mode={mode}
        onHover={onHover}
        onSelect={onFloor}
      />
      {mode !== "floor" &&
        hotspots.map((h, i) => (
          <Html
            key={h.id}
            position={positions[i]}
            center
            zIndexRange={[19, 12]}
          >
            <button
              aria-label={h.name}
              title={h.name}
              className={`hotspot-dot ${hotspot === h.id ? "selected" : ""}`}
              onClick={() => onHotspot(h.id)}
            >
              {i + 1}
            </button>
          </Html>
        ))}
    </>
  );
}

function SceneFade({
  shown,
  children,
}: {
  shown: boolean;
  children: ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  const alpha = useRef(1);
  const originals = useRef(
    new WeakMap<THREE.Material, { opacity: number; transparent: boolean }>(),
  );
  const reduced = useReducedMotion();
  useFrame(({ invalidate }, dt) => {
    const g = group.current;
    if (!g) return;
    const next = reduced
      ? shown
        ? 1
        : 0
      : THREE.MathUtils.damp(alpha.current, shown ? 1 : 0, 6, dt);
    if (
      Math.abs(next - alpha.current) < 0.0001 &&
      Math.abs(next - (shown ? 1 : 0)) < 0.001
    ) {
      g.visible = shown;
      return;
    }
    alpha.current = next;
    g.visible = next > 0.005;
    g.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        for (const m of materials) {
          if (!originals.current.has(m))
            originals.current.set(m, {
              opacity: m.opacity,
              transparent: m.transparent,
            });
          const original = originals.current.get(m)!;
          m.opacity = original.opacity * next;
          const transparent = next < 0.999 || original.transparent;
          if (m.transparent !== transparent) {
            m.transparent = transparent;
            m.needsUpdate = true;
          }
        }
      }
    });
    if (Math.abs(next - (shown ? 1 : 0)) > 0.001) invalidate();
  });
  return <group ref={group}>{children}</group>;
}
function RoomHotspots({
  room,
  code,
  onChange,
}: {
  room: string;
  code: ApartmentCode;
  onChange: (room: InteriorRoom) => void;
}) {
  const mirror = ["A2", "A4", "B2", "B4"].includes(code) ? -1 : 1;
  const points: Record<InteriorRoom, Vec> = {
    living: [0, 0.3, 2.65],
    bedroom: [1.2, 0.3, 2.65],
    kitchen: [-0.8, 0.3, -0.9],
  };
  return (
    <>
      {(Object.keys(roomNames) as InteriorRoom[])
        .filter((r) => r !== room)
        .map((r) => (
          <Html
            key={r}
            position={[points[r][0] * mirror, points[r][1], points[r][2]]}
            center
            zIndexRange={[24, 20]}
          >
            <button
              className="room-hotspot"
              aria-label={roomNames[r] + " рүү очих"}
              onClick={() => onChange(r)}
            >
              <span>↗</span>
              {roomNames[r]}
            </button>
          </Html>
        ))}
    </>
  );
}

class SceneError extends Component<
  { children: ReactNode; fallback: ReactNode },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? this.props.fallback : this.props.children;
  }
}
export function SceneFallback() {
  return (
    <div className="scene-fallback">
      <Image
        src="/images/building-latest-reference.webp"
        alt="Жавхлант Өргөө хотхоны эх архитектурын зураг"
        width={320}
        height={180}
        className="fallback-image"
      />
      <span>3D дүрслэл ачаалах боломжгүй байна.</span>
      <p>
        Доорх давхар, байрны сонголт болон эх зургуудыг ашиглан үргэлжлүүлнэ үү.
      </p>
    </div>
  );
}
type SceneProps = {
  block: Block;
  floor: number;
  onFloor: (n: number, block?: Block) => void;
  onBlock: (b: Block) => void;
  hotspot: string;
  onHotspot: (id: string) => void;
  command: CameraCommand;
  rotate: boolean;
  interior?: boolean;
  code?: ApartmentCode;
  room?: string;
  mode?: ExplorationMode;
  hovered?: FloorHover;
  onHover?: (hover: FloorHover) => void;
  onApartment?: (code: ApartmentCode) => void;
  onApartmentHover?: (code: ApartmentCode | null) => void;
  onRoomChange?: (room: InteriorRoom) => void;
  onCameraMoving?: (moving: boolean) => void;
  onCameraSettled?: () => void;
  onCameraInteraction?: () => void;
};
export default function Scene(props: SceneProps) {
  const mode = props.mode || "site";
  return (
    <SceneError fallback={<SceneFallback />}>
      <Canvas
        dpr={[1, 1.25]}
        shadows
        frameloop={props.rotate ? "always" : "demand"}
        camera={{
          position: props.interior ? [10, 12, 13] : [36, 29, 44],
          fov: props.interior ? 42 : 40,
          near: 0.1,
          far: 180,
        }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        fallback={<SceneFallback />}
        onCreated={({ gl }) => {
          gl.setClearColor(props.interior ? "#e9e5db" : "#e5e8df");
        }}
      >
        <ambientLight
          intensity={mode === "floor" || props.interior ? 0.55 : 1.4}
        />
        <hemisphereLight
          args={[
            "#edf5ff",
            "#b4a07b",
            mode === "floor" || props.interior ? 0.85 : 1.7,
          ]}
        />
        <directionalLight
          position={[20, 40, 25]}
          intensity={mode === "floor" || props.interior ? 1.8 : 3}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-35}
          shadow-camera-right={35}
          shadow-camera-top={40}
          shadow-camera-bottom={-30}
          shadow-normalBias={0.05}
        />
        <Suspense fallback={null}>
          <SceneEntrance />
          {props.interior ? (
            <>
              <FurnishedApartment code={props.code || "A1"} />
              {props.room && props.room !== "overview" && (
                <Box p={[0, 2.85, 0]} s={[9, 0.12, 7]} color="#eee9de" />
              )}
              {props.room !== "overview" &&
                props.room &&
                props.onRoomChange && (
                  <RoomHotspots
                    room={props.room}
                    code={props.code || "A1"}
                    onChange={props.onRoomChange}
                  />
                )}
            </>
          ) : (
            <>
              <SceneFade shown={mode !== "floor"}>
                <Site
                  {...props}
                  mode={mode}
                  hovered={props.hovered || null}
                  onHover={props.onHover || (() => {})}
                />
              </SceneFade>
              <Suspense fallback={null}>
                <DetachedFloor
                  shown={mode === "floor"}
                  block={props.block}
                  floor={props.floor}
                  onSelect={props.onApartment || (() => {})}
                  onHover={props.onApartmentHover || (() => {})}
                />
              </Suspense>
            </>
          )}
        </Suspense>
        <CinematicCamera
          command={props.command}
          rotate={props.rotate}
          interior={props.interior}
          room={props.room}
          code={props.code}
          mode={mode}
          onMoving={props.onCameraMoving}
          onSettled={props.onCameraSettled}
          onInteraction={props.onCameraInteraction}
        />
      </Canvas>
    </SceneError>
  );
}
