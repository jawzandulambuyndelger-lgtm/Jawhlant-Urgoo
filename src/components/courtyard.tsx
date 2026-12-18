"use client";
import { courtyard } from "@/lib/exploration";
import type { ReactNode } from "react";

type Vec = [number, number, number];
function Box({
  p,
  s,
  color,
  rotation,
}: {
  p: Vec;
  s: Vec;
  color: string;
  rotation?: Vec;
}) {
  return (
    <mesh position={p} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={color} roughness={0.78} />
    </mesh>
  );
}
function Zone({
  id,
  onSelect,
  children,
}: {
  id: string;
  onSelect: (id: string) => void;
  children: ReactNode;
}) {
  return (
    <group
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
function Shrub({ p, scale = 1 }: { p: Vec; scale?: number }) {
  return (
    <group position={p} scale={scale}>
      <mesh position={[0, 0.18, 0]} castShadow>
        <icosahedronGeometry args={[0.3, 1]} />
        <meshStandardMaterial color="#6e8b52" />
      </mesh>
      <mesh position={[0.16, 0.22, 0.07]} castShadow>
        <icosahedronGeometry args={[0.23, 1]} />
        <meshStandardMaterial color="#8d9f63" />
      </mesh>
    </group>
  );
}
function SmallTree({ p }: { p: Vec }) {
  return (
    <group position={p}>
      <Box p={[0, 0.45, 0]} s={[0.065, 0.9, 0.065]} color="#877051" />
      <mesh position={[0, 1.1, 0]} castShadow>
        <icosahedronGeometry args={[0.44, 1]} />
        <meshStandardMaterial color="#658450" />
      </mesh>
      <mesh position={[0.15, 1.3, 0.07]} castShadow>
        <icosahedronGeometry args={[0.32, 1]} />
        <meshStandardMaterial color="#839a60" />
      </mesh>
    </group>
  );
}
export default function Courtyard({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  const { rearZ, frontZ, deckY, width, entrance, play, green } = courtyard;
  const depth = frontZ - rearZ,
    centerZ = (frontZ + rearZ) / 2;
  const accent = (id: string, color: string) =>
    selected === id ? "#d6b56d" : color;
  return (
    <group name="rear-aligned-courtyard">
      <Zone id="retail" onSelect={onSelect}>
        <Box
          p={[0, deckY / 2, centerZ]}
          s={[width, deckY, depth]}
          color="#dadcd3"
        />
        <Box
          p={[0, deckY / 2, rearZ - 0.04]}
          s={[width - 0.3, deckY - 0.25, 0.07]}
          color="#557f86"
        />
        {[-2.4, -1.2, 0, 1.2, 2.4].map((x) => (
          <Box
            key={x}
            p={[x, deckY / 2, rearZ - 0.1]}
            s={[0.05, deckY - 0.2, 0.05]}
            color="#435b5b"
          />
        ))}
        {[deckY / 3, (deckY * 2) / 3].map((y) => (
          <Box
            key={y}
            p={[0, y, rearZ - 0.1]}
            s={[width - 0.3, 0.06, 0.05]}
            color="#435b5b"
          />
        ))}
      </Zone>
      <Box
        p={[0, deckY + 0.035, centerZ]}
        s={[width, 0.07, depth]}
        color="#e0ddce"
      />
      <Zone id="lobby" onSelect={onSelect}>
        <group name="rear-entrance-pavilion">
          <Box
            p={[0, deckY + entrance.height / 2, entrance.centerZ]}
            s={[entrance.width, entrance.height, entrance.depth]}
            color="#d0d3ca"
          />
          <Box
            p={[0, deckY + entrance.height + 0.08, entrance.centerZ]}
            s={[entrance.width + 0.28, 0.16, entrance.depth + 0.1]}
            color="#e9e9df"
          />
          <Box
            p={[
              0,
              deckY + entrance.height - 0.07,
              entrance.centerZ + entrance.depth / 2 + 0.065,
            ]}
            s={[entrance.width + 0.2, 0.12, 0.17]}
            color="#7c8880"
          />
          <Box
            p={[0, deckY + 0.86, entrance.centerZ + entrance.depth / 2 + 0.025]}
            s={[4.7, 1.53, 0.08]}
            color={accent("lobby", "#8a927e")}
          />
          <Box
            p={[0, deckY + 0.81, entrance.centerZ + entrance.depth / 2 + 0.08]}
            s={[1.38, 1.42, 0.05]}
            color="#b4ab7c"
          />
          {[-2.3, -1.55, -0.77, 0, 0.77, 1.55, 2.3].map((x) => (
            <Box
              key={x}
              p={[
                x,
                deckY + 0.84,
                entrance.centerZ + entrance.depth / 2 + 0.13,
              ]}
              s={[0.045, 1.55, 0.045]}
              color="#405a55"
            />
          ))}
          <Box
            p={[0, deckY + 1.58, entrance.centerZ + entrance.depth / 2 + 0.13]}
            s={[4.72, 0.045, 0.045]}
            color="#405a55"
          />
          {[-0.12, 0.12].map((x) => (
            <Box
              key={x}
              p={[x, deckY + 0.8, entrance.centerZ + entrance.depth / 2 + 0.17]}
              s={[0.025, 0.3, 0.035]}
              color="#d0bb82"
            />
          ))}
          <Box
            p={[0, deckY + 0.06, entrance.centerZ + entrance.depth / 2 + 0.3]}
            s={[2.1, 0.12, 0.65]}
            color="#bbbfb0"
          />
        </group>
      </Zone>
      <Zone id="walk" onSelect={onSelect}>
        <Box
          p={[0, deckY + 0.09, 0.15]}
          s={[1.1, 0.045, 5.9]}
          color={accent("walk", "#d3d0c0")}
        />
        {[-2, -1, 0, 1, 2, 3].map((z) => (
          <Box
            key={z}
            p={[0, deckY + 0.117, z]}
            s={[1.08, 0.007, 0.018]}
            color="#b5b8a8"
          />
        ))}
      </Zone>
      <Zone id="green" onSelect={onSelect}>
        <Box
          p={[green.x, deckY + 0.1, green.z]}
          s={[green.width, 0.14, green.depth]}
          color="#c3c4b1"
        />
        <Box
          p={[green.x, deckY + 0.18, green.z]}
          s={[green.width - 0.12, 0.04, green.depth - 0.12]}
          color={accent("green", "#8d9e6d")}
        />
        <SmallTree p={[-2.1, deckY + 0.2, -0.95]} />
        <SmallTree p={[-2.1, deckY + 0.2, 1.7]} />
        {[-1.4, -0.7, 0, 0.7, 1.4, 2.2].map((z, i) => (
          <Shrub
            key={z}
            p={[-2.65 + (i % 2) * 0.75, deckY + 0.2, z]}
            scale={0.65}
          />
        ))}
      </Zone>
      <Zone id="play" onSelect={onSelect}>
        <group name="entrance-front-playground">
          <Box
            p={[play.x, deckY + 0.14, play.z]}
            s={[play.width, 0.13, play.depth]}
            color={accent("play", "#cbb895")}
          />
          <Box
            p={[2.08, deckY + 0.8, -0.25]}
            s={[0.85, 0.1, 0.78]}
            color="#a97a4e"
          />
          {[1.72, 2.44].flatMap((x) =>
            [-0.57, 0.07].map((z) => (
              <Box
                key={x + ":" + z}
                p={[x, deckY + 0.48, z]}
                s={[0.065, 0.85, 0.065]}
                color="#9f7050"
              />
            )),
          )}
          {[1.72, 2.44].map((x) => (
            <Box
              key={x}
              p={[x, deckY + 1.02, -0.25]}
              s={[0.04, 0.4, 0.78]}
              color="#618274"
            />
          ))}
          <Box
            p={[2.08, deckY + 0.59, 0.85]}
            s={[0.55, 0.065, 1.72]}
            color="#c17b57"
            rotation={[0.38, 0, 0]}
          />
          {[1.8, 2.36].map((x) => (
            <Box
              key={x}
              p={[x, deckY + 0.67, 0.85]}
              s={[0.035, 0.13, 1.72]}
              color="#cc9c6a"
              rotation={[0.38, 0, 0]}
            />
          ))}
          {[0.27, 0.45, 0.63].map((y) => (
            <Box
              key={y}
              p={[1.69, deckY + y, -0.8]}
              s={[0.5, 0.045, 0.08]}
              color="#ccaa73"
            />
          ))}
          {[-1, 1].map((side) => (
            <Box
              key={side}
              p={[1.6 + side * 0.56, deckY + 0.8, 2.05]}
              s={[0.055, 1.28, 0.055]}
              color="#526e64"
              rotation={[0, 0, side * 0.12]}
            />
          ))}
          <Box
            p={[1.6, deckY + 1.45, 2.05]}
            s={[1.35, 0.065, 0.065]}
            color="#526e64"
          />
          {[1.36, 1.84].map((x) => (
            <Box
              key={x}
              p={[x, deckY + 1.01, 2.05]}
              s={[0.014, 0.82, 0.014]}
              color="#98a49a"
            />
          ))}
          <Box
            p={[1.6, deckY + 0.58, 2.05]}
            s={[0.55, 0.07, 0.29]}
            color="#bf8b5a"
          />
        </group>
      </Zone>
      {[-1.7, 1.7].map((x) => (
        <group key={x}>
          <Box
            p={[x, deckY + 0.36, 3.5]}
            s={[1.5, 0.12, 0.42]}
            color="#a68b60"
          />
          {[-0.55, 0.55].map((dx) => (
            <Box
              key={dx}
              p={[x + dx, deckY + 0.2, 3.5]}
              s={[0.07, 0.3, 0.32]}
              color="#6f7e72"
            />
          ))}
        </group>
      ))}
    </group>
  );
}
