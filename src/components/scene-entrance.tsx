"use client";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { gsap } from "gsap";

/** Fade the rendered canvas, never its geometry, scale, lighting or hit areas. */
export default function SceneEntrance() {
  const get = useThree((state) => state.get);
  useLayoutEffect(() => {
    const { gl, invalidate } = get();
    const canvas = gl.domElement;
    canvas.dataset.sceneReady = "true";
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const tween = gsap.fromTo(
        canvas,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 1.1,
          ease: "power2.out",
          clearProps: "opacity",
        },
      );
      return () => tween.revert();
    });
    invalidate();
    return () => {
      media.revert();
      delete canvas.dataset.sceneReady;
    };
  }, [get]);
  return null;
}
