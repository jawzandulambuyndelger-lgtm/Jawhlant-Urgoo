"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useEffect, useRef } from "react";
import { CatmullRomCurve3, MathUtils, PerspectiveCamera, Vector3 } from "three";
import type { OrbitControls as Controls } from "three-stdlib";
import {
  apartments,
  type ApartmentCode,
  type InteriorRoom,
} from "@/lib/project";
import {
  apartmentCenters,
  apartmentModelScale,
  blockX,
  detachedFloorHeight,
  floorHeight,
  planPoint,
  roomPose,
  siteTargets,
  type CameraCommand,
  type ExplorationMode,
  type Vec3,
} from "@/lib/exploration";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { motion } from "@/lib/motion";

type Flight = {
  elapsed: number;
  duration: number;
  from: Vector3;
  to: Vector3;
  fromTarget: Vector3;
  toTarget: Vector3;
  fromFov: number;
  toFov: number;
  curve?: CatmullRomCurve3;
};
export default function CinematicCamera({
  command,
  rotate,
  interior = false,
  room = "overview",
  code = "A1",
  mode = "site",
  onMoving,
  onSettled,
  onInteraction,
}: {
  command: CameraCommand;
  rotate: boolean;
  interior?: boolean;
  room?: string;
  code?: ApartmentCode;
  mode?: ExplorationMode;
  onMoving?: (moving: boolean) => void;
  onSettled?: () => void;
  onInteraction?: () => void;
}) {
  const controls = useRef<Controls>(null);
  const flight = useRef<Flight | null>(null);
  const mounted = useRef(false);
  const previousRoom = useRef(room);
  const lastCommand = useRef(-1);
  const get = useThree((s) => s.get);
  const size = useThree((s) => s.size);
  const reduced = useReducedMotion();
  const inRoom = interior && room !== "overview";
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const { camera, invalidate } = get();
    const newCommand = lastCommand.current !== command.id;
    lastCommand.current = command.id;
    let position: Vec3 = [28, 20, 34],
      target: Vec3 = [0, 8.5, 0];
    let fov = interior ? 44 : 40;
    if (interior) {
      if (room === "overview") {
        // Fit every corner of the actual apartment footprint in the viewport.
        // This keeps two- and three-room models large without clipping mobile views.
        const polygon = apartments
          .find((apartment) => apartment.code === code)!
          .polygon.split(" ")
          .map((point) => point.split(",").map(Number));
        const halfWidth =
          ((Math.max(...polygon.map((p) => p[0])) -
            Math.min(...polygon.map((p) => p[0]))) *
            0.017 *
            apartmentModelScale) /
          2;
        const halfDepth =
          ((Math.max(...polygon.map((p) => p[1])) -
            Math.min(...polygon.map((p) => p[1]))) *
            0.017 *
            apartmentModelScale) /
          2;
        const direction = new Vector3(1, 2.1, 1.3).normalize();
        const right = new Vector3()
          .crossVectors(new Vector3(0, 1, 0), direction)
          .normalize();
        const up = new Vector3().crossVectors(direction, right).normalize();
        const tangent = Math.tan(MathUtils.degToRad(fov / 2));
        const aspect = size.width / size.height;
        let distance = 5;
        for (const x of [-halfWidth - 0.16, halfWidth + 0.16])
          for (const y of [-0.24, 2.6])
            for (const z of [-halfDepth - 0.16, halfDepth + 0.16]) {
              const corner = new Vector3(x, y - 0.9, z);
              const depth = corner.dot(direction);
              distance = Math.max(
                distance,
                depth + Math.abs(corner.dot(right)) / (tangent * aspect * 0.84),
                depth + Math.abs(corner.dot(up)) / (tangent * 0.78),
              );
            }
        target = [0, 0.9, 0];
        position = direction
          .multiplyScalar(distance)
          .add(new Vector3(...target))
          .toArray() as Vec3;
      } else {
        const pose = roomPose(room as InteriorRoom, code);
        const eye = new Vector3(...pose.eye),
          look = new Vector3(...pose.look);
        position = pose.eye;
        target = eye
          .clone()
          .add(look.sub(eye).normalize().multiplyScalar(0.08))
          .toArray() as Vec3;
        fov = 72;
      }
    } else if (mode === "floor") {
      position = [8.4, detachedFloorHeight + 14.4, 12];
      target = [0, detachedFloorHeight, 0];
      if (command.view === "apartment" && command.apartment) {
        const point = planPoint(...apartmentCenters[command.apartment]);
        target = [point[0], detachedFloorHeight, point[2]];
        position = [point[0] + 7, detachedFloorHeight + 10, point[2] + 10];
      }
    } else {
      if (command.view === "block") {
        const x = blockX(command.block || "B");
        position = [x + 13, 13, 24];
        target = [x, 9.5, 0];
      }
      if (command.view === "front") position = [0, 12, 39];
      if (command.view === "rear") position = [0, 15, -42];
      if (command.view === "left") position = [-42, 15, 0];
      if (command.view === "right") position = [42, 15, 0];
      if (command.view === "aerial") {
        position = [28, 42, -36];
        target = [0, 7, 0];
      }
      if (
        command.view === "hotspot" &&
        command.hotspot &&
        siteTargets[command.hotspot]
      ) {
        position = siteTargets[command.hotspot].camera;
        target = siteTargets[command.hotspot].position;
        if (
          command.hotspot === "retail" &&
          command.floor &&
          command.floor <= 3
        ) {
          const y = floorHeight(command.floor);
          position = [14, y + 6, 23];
          target = [0, y, 5];
        }
      }
    }
    if (!interior) {
      const factor = Math.max(1, 1.15 / (size.width / size.height));
      position = position.map(
        (n, i) => target[i] + (n - target[i]) * factor,
      ) as Vec3;
    }
    if (newCommand && (command.view === "in" || command.view === "out")) {
      target = c.target.toArray() as Vec3;
      if (inRoom) {
        position = camera.position.toArray() as Vec3;
        fov = MathUtils.clamp(
          (camera as PerspectiveCamera).fov +
            (command.view === "in" ? -10 : 10),
          35,
          95,
        );
      } else {
        position = camera.position
          .clone()
          .sub(c.target)
          .multiplyScalar(command.view === "in" ? 0.8 : 1.25)
          .clampLength(
            interior ? 6 : mode === "floor" ? 10 : 14,
            interior ? 32 : 150,
          )
          .add(c.target)
          .toArray() as Vec3;
        fov = (camera as PerspectiveCamera).fov;
      }
    }
    const next: Flight = {
      elapsed: 0,
      duration:
        reduced || !mounted.current
          ? 0
          : command.view === "apartment"
            ? motion.apartmentCamera
            : inRoom
              ? 1.1
              : motion.camera,
      from: camera.position.clone(),
      to: new Vector3(...position),
      fromTarget: c.target.clone(),
      toTarget: new Vector3(...target),
      fromFov: (camera as PerspectiveCamera).fov,
      toFov: fov,
    };
    if (
      inRoom &&
      previousRoom.current !== room &&
      previousRoom.current !== "overview" &&
      (previousRoom.current === "bedroom" || room === "bedroom")
    ) {
      const mirror = ["A2", "A4", "B2", "B4"].includes(code) ? -1 : 1;
      const points = [next.from];
      if (previousRoom.current === "bedroom")
        points.push(new Vector3(2.8 * mirror, 1.5, 2.85));
      points.push(new Vector3(0.3 * mirror, 1.5, 2.85));
      if (room === "bedroom") points.push(new Vector3(2.8 * mirror, 1.5, 2.85));
      points.push(next.to);
      next.curve = new CatmullRomCurve3(points, false, "centripetal");
    }
    previousRoom.current = room;
    mounted.current = true;
    flight.current = next;
    onMoving?.(next.duration > 0);
    invalidate();
  }, [
    command,
    get,
    size.width,
    size.height,
    interior,
    inRoom,
    room,
    code,
    mode,
    reduced,
    onMoving,
  ]);
  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    const { camera, invalidate } = get();
    const move = flight.current;
    c.enableDamping = !reduced && !move;
    c.minDistance = inRoom ? 0.02 : interior ? 5 : mode === "floor" ? 8 : 12;
    c.maxDistance = move ? Infinity : inRoom ? 0.12 : interior ? 35 : 150;
    c.maxPolarAngle = inRoom ? Math.PI - 0.02 : Math.PI * 0.49;
    if (!move) return;
    move.elapsed += dt;
    const progress =
      move.duration === 0 ? 1 : Math.min(1, move.elapsed / move.duration);
    const eased =
      progress * progress * progress * (progress * (progress * 6 - 15) + 10);
    if (move.curve) camera.position.copy(move.curve.getPoint(eased));
    else camera.position.lerpVectors(move.from, move.to, eased);
    c.target.lerpVectors(move.fromTarget, move.toTarget, eased);
    (camera as PerspectiveCamera).fov = MathUtils.lerp(
      move.fromFov,
      move.toFov,
      eased,
    );
    camera.updateProjectionMatrix();
    c.update();
    if (progress === 1) {
      flight.current = null;
      onMoving?.(false);
      onSettled?.();
    } else invalidate();
  });
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping={!reduced}
      dampingFactor={0.09}
      autoRotate={rotate && !inRoom}
      autoRotateSpeed={0.6}
      enableZoom={!inRoom}
      onStart={() => {
        flight.current = null;
        onMoving?.(false);
        onInteraction?.();
      }}
    />
  );
}
