"use client";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, useTexture } from "@react-three/drei";
import { Component, Suspense, useEffect, useRef, type ReactNode } from "react";
import { PerspectiveCamera, SRGBColorSpace } from "three";
import { gsap } from "gsap";
import SceneEntrance from "./scene-entrance";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import type { CameraCommand } from "./scene";

function Panorama({ url, command }: { url: string; command: CameraCommand }) {
  const texture = useTexture(url, (t) => {
    t.colorSpace = SRGBColorSpace;
  });
  const getScene = useThree((state) => state.get);
  const reducedMotion = useReducedMotion();
  const last = useRef(command.id);
  useEffect(() => {
    const { camera, invalidate } = getScene();
    if (!(camera instanceof PerspectiveCamera)) return;
    if (command.id !== last.current) {
      const fov =
        command.view === "in"
          ? Math.max(30, camera.fov - 10)
          : command.view === "out"
            ? Math.min(100, camera.fov + 10)
            : 70;
      last.current = command.id;
      const tween = gsap.to(camera, {
        fov,
        duration: reducedMotion ? 0 : 0.55,
        ease: "power2.inOut",
        onUpdate: () => {
          camera.updateProjectionMatrix();
          invalidate();
        },
      });
      return () => {
        tween.kill();
      };
    }
  }, [getScene, command, reducedMotion]);
  return (
    <>
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[500, 48, 32]} />
        <meshBasicMaterial map={texture} />
      </mesh>
      <OrbitControls
        target={[0, 0, 0]}
        enablePan={false}
        enableZoom={false}
        enableDamping={!reducedMotion}
        minDistance={0.1}
        maxDistance={0.1}
        rotateSpeed={-0.3}
      />
    </>
  );
}
class PanoramaError extends Component<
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
export default function PanoramaViewer({
  url,
  command,
}: {
  url: string;
  command: CameraCommand;
}) {
  const fallback = (
    <div className="scene-fallback">
      Панорама ачаалах боломжгүй байна. «Эх 3D зураг» хэсгээс байртай танилцана
      уу.
    </div>
  );
  return (
    <PanoramaError key={url} fallback={fallback}>
      <Canvas
        frameloop="demand"
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 0.1], fov: 70, near: 0.01, far: 1000 }}
        fallback={fallback}
      >
        <Suspense fallback={null}>
          <SceneEntrance />
          <Panorama url={url} command={command} />
        </Suspense>
      </Canvas>
    </PanoramaError>
  );
}
