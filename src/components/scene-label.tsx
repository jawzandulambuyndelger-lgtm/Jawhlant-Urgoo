"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Group, Vector3 } from "three";
import type { Vec3 } from "@/lib/exploration";

/** A projected DOM label with its own disposable container. Deferring root
 * disposal avoids nested-root teardown races when a canvas closes in a dialog. */
export function SceneLabel({
  position,
  center = false,
  zIndexRange = [24, 20],
  children,
}: {
  position: Vec3;
  center?: boolean;
  zIndexRange?: [number, number];
  children: ReactNode;
}) {
  const group = useRef<Group>(null);
  const host = useRef<{ element: HTMLDivElement; root: Root } | null>(null);
  const point = useRef(new Vector3());
  const get = useThree((s) => s.get);
  useLayoutEffect(() => {
    const { gl, invalidate } = get();
    const element = document.createElement("div");
    element.style.cssText =
      "position:absolute;top:0;left:0;pointer-events:auto;";
    gl.domElement.parentElement?.appendChild(element);
    const root = createRoot(element);
    const current = { element, root };
    host.current = current;
    invalidate();
    return () => {
      if (host.current === current) host.current = null;
      element.remove();
      queueMicrotask(() => root.unmount());
    };
  }, [get]);
  useLayoutEffect(() => {
    host.current?.root.render(children);
    get().invalidate();
  }, [children, get]);
  useFrame(({ camera, size }) => {
    const object = group.current,
      element = host.current?.element;
    if (!object || !element) return;
    object.updateWorldMatrix(true, false);
    point.current.setFromMatrixPosition(object.matrixWorld);
    const distance = point.current.distanceTo(camera.position);
    point.current.project(camera);
    let visible = point.current.z >= -1 && point.current.z <= 1;
    for (let parent = object.parent; parent; parent = parent.parent)
      if (!parent.visible) visible = false;
    element.style.setProperty("display", visible ? "block" : "none");
    if (!visible) return;
    element.style.setProperty(
      "transform",
      `translate3d(${((point.current.x + 1) * size.width) / 2}px,${((1 - point.current.y) * size.height) / 2}px,0)${center ? " translate(-50%,-50%)" : ""}`,
    );
    element.style.setProperty(
      "z-index",
      String(
        Math.round(
          zIndexRange[0] -
            (zIndexRange[0] - zIndexRange[1]) * Math.min(1, distance / 180),
        ),
      ),
    );
  });
  return <group ref={group} position={position} />;
}
