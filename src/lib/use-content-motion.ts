"use client";
import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { motion } from "./motion";

/** Local, interruptible transitions for content changes; no scroll listeners. */
export function useContentMotion(
  ref: RefObject<HTMLElement | null>,
  key: string,
  selector: string,
) {
  useLayoutEffect(() => {
    if (!ref.current) return;
    const media = gsap.matchMedia();
    media.add(`(prefers-reduced-motion: no-preference)`, () => {
      const context = gsap.context(() => {
        gsap.fromTo(
          selector,
          { opacity: 0.45, "--motion-shift": "translateY(6px)" },
          {
            opacity: 1,
            "--motion-shift": "translateY(0px)",
            duration: motion.panel,
            ease: motion.ease,
            stagger: 0.035,
            clearProps: "opacity,--motion-shift",
            overwrite: "auto",
          },
        );
      }, ref.current!);
      return () => context.revert();
    });
    return () => media.revert();
  }, [ref, key, selector]);
}

export function animateDialog(element: HTMLDialogElement) {
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const context = gsap.context(() => {
      gsap.fromTo(
        ".dialog-top, .view-tabs, .apartment-info > *",
        { opacity: 0, "--motion-shift": "translateY(12px)" },
        {
          opacity: 1,
          "--motion-shift": "translateY(0px)",
          duration: 0.65,
          stagger: 0.055,
          ease: motion.ease,
          clearProps: "opacity,--motion-shift",
        },
      );
    }, element);
    return () => context.revert();
  });
  return () => media.revert();
}
