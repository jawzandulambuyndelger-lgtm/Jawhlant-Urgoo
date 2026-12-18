"use client";
import { useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

// Each content type has its own cadence. No transforms are applied to a canvas,
// its controls, plan hit areas, or the document's scrolling container.
const choreography = [
  [".project-strip", ":scope > div, :scope > a", "rise"],
  [
    ".section-heading",
    ":scope > div > .eyebrow, :scope > div > h2, :scope > p, :scope > .about-intro, :scope > .plan-context, :scope > svg",
    "rise",
  ],
  [
    ".about-content",
    ":scope > .eyebrow, :scope > h3, :scope > p, :scope > .text-link",
    "rise",
  ],
  [".about-numbers", ":scope > div", "rise"],
  [".experience-toolbar", ":scope > div, :scope > span", "fade"],
  [".scene-mode-nav", ":scope > button", "fade"],
  [".scene-layout", ":scope > .scene-stage, :scope > aside", "fade"],
  [".hotspot-list", ":scope > button", "rise"],
  [".site-details", ":scope > .hotspot-info", "rise"],
  [
    ".master-plan-wrap",
    ":scope > .drawing-label, :scope > .floor-plan, :scope > .plan-help",
    "fade",
  ],
  [
    ".unit-list",
    ":scope > .unit-list-heading, :scope > .filter-tabs, :scope > .unit-row, :scope > .source-note",
    "rise",
  ],
  [".quality-features", ":scope > div", "card"],
  [
    ".retail-copy",
    ":scope > .eyebrow, :scope > h3, :scope > p, :scope > .retail-tags",
    "rise",
  ],
  [
    ".calculator-inputs",
    ":scope > .field-label, :scope > .type-options, :scope > select, :scope > .payment-options, :scope > .calculator-note",
    "rise",
  ],
  [".calculator-layout", ":scope > .price-result", "card"],
  [".payment-terms", ":scope > div", "rise"],
  [".location-address", ":scope > svg, :scope > h3, :scope > p", "rise"],
  [".location-info", ":scope > .filter-tabs, :scope > .source-note", "fade"],
  [".nearby-list", ":scope > li", "rise"],
  [
    ".timeline",
    ":scope > div > .eyebrow, :scope > div > h2, :scope > div > p, :scope > .timeline-year",
    "rise",
  ],
  [".phone-list", ":scope > a", "rise"],
  [".contact-aside", ":scope > *", "rise"],
  [".footer", ":scope > *", "rise"],
] as const;

export default function ArchitecturalMotion() {
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    const body = document.body;
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("main > section, .footer"),
    );
    let active = true;
    let refreshFrame = 0;
    const scheduleRefresh = () => {
      if (!active || refreshFrame) return;
      refreshFrame = requestAnimationFrame(() => {
        refreshFrame = 0;
        ScrollTrigger.refresh();
      });
    };
    media.add(
      {
        reduced: "(prefers-reduced-motion: reduce)",
        normal: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const { reduced } = context.conditions!;
        body.dataset.motionSystem = reduced ? "reduced" : "full";
        if (reduced) {
          sections.forEach((section) => {
            section.dataset.motionSection = "visible";
            section.dataset.motionInView = "true";
          });
          return;
        }
        const timelines = new Map<Element, gsap.core.Timeline>();
        sections.forEach((section) => {
          section.dataset.motionSection = "ready";
          ScrollTrigger.create({
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => {
              section.dataset.motionInView = String(self.isActive);
              if (self.isActive) section.dataset.motionSection = "visible";
            },
          });
        });
        document
          .querySelectorAll<HTMLElement>(".scene-stage")
          .forEach((stage) => {
            stage.dataset.sceneInView = "false";
            ScrollTrigger.create({
              trigger: stage,
              start: "top bottom",
              end: "bottom top",
              onToggle: (self) => {
                stage.dataset.sceneInView = String(self.isActive);
              },
              onRefresh: (self) => {
                stage.dataset.sceneInView = String(self.isActive);
              },
            });
          });
        for (const [selector, children, kind] of choreography) {
          document.querySelectorAll<HTMLElement>(selector).forEach((group) => {
            const targets = Array.from(
              group.querySelectorAll<HTMLElement>(children),
            );
            if (!targets.length) return;
            group.dataset.motionGroup = kind;
            group.dataset.motionState = "ready";
            targets.forEach((target) => {
              target.dataset.motionItem = "";
            });
            const timeline = gsap.timeline({ paused: true });
            timeline.fromTo(
              targets,
              {
                opacity: 0,
                "--motion-shift": `translateY(${kind === "fade" ? 0 : kind === "card" ? 22 : 16}px)`,
              },
              {
                opacity: 1,
                "--motion-shift": "translateY(0px)",
                duration: motion.reveal,
                stagger: motion.stagger,
                ease: motion.ease,
                onStart: () => {
                  group.dataset.motionState = "entering";
                },
                onComplete: () => {
                  group.dataset.motionState = "visible";
                },
                clearProps: "opacity,--motion-shift",
              },
            );
            timelines.set(group, timeline);
            ScrollTrigger.create({
              trigger: group,
              start: "top 93%",
              once: true,
              onEnter: () => timeline.play(),
            });
          });
        }
        const hero = gsap.timeline({ defaults: { ease: motion.ease } });
        hero
          .fromTo(
            ".hero-visual",
            { opacity: 0 },
            { opacity: 1, duration: 1.25 },
            0,
          )
          .fromTo(
            ".hero-image",
            { "--image-reveal-scale": 1.065 },
            { "--image-reveal-scale": 1, duration: 1.9 },
            0,
          )
          .fromTo(
            ".hero-eyebrow, .hero-line, .hero-copy > p, .hero-actions, .hero-location, .hero-edition",
            { opacity: 0, "--motion-shift": "translateY(24px)" },
            {
              opacity: 1,
              "--motion-shift": "translateY(0px)",
              duration: 1,
              stagger: 0.1,
              clearProps: "opacity,--motion-shift",
            },
            0.12,
          )
          .fromTo(
            ".visual-topline, .hero-image-caption, .image-counter",
            { opacity: 0, "--motion-shift": "translateY(12px)" },
            {
              opacity: 1,
              "--motion-shift": "translateY(0px)",
              duration: 0.9,
              stagger: 0.13,
              clearProps: "opacity,--motion-shift",
            },
            0.55,
          )
          .fromTo(
            ".hero-atmosphere",
            { opacity: 0.35, x: -18 },
            { opacity: 0.8, x: 18, duration: 8, ease: "sine.inOut" },
            0,
          );
        document
          .querySelectorAll<HTMLElement>(
            ".about-image, .retail-image, .location-visual",
          )
          .forEach((frame) => {
            const image = frame.querySelector("img");
            if (!image) return;
            gsap.fromTo(
              image,
              { opacity: 0, "--image-reveal-scale": 1.065 },
              {
                opacity: 1,
                "--image-reveal-scale": 1,
                duration: 1.3,
                ease: motion.ease,
                scrollTrigger: { trigger: frame, start: "top 93%", once: true },
              },
            );
          });
        const parallax = gsap.matchMedia();
        parallax.add("(min-width: 1024px) and (hover: hover)", () => {
          document
            .querySelectorAll<HTMLElement>(
              ".hero-image, .about-image img, .retail-image img",
            )
            .forEach((image) => {
              gsap.set(image, { "--image-overscan": 1.045 });
              gsap.fromTo(
                image,
                { "--image-drift": "-10px" },
                {
                  "--image-drift": "10px",
                  ease: "none",
                  scrollTrigger: {
                    trigger: image.parentElement,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 0.6,
                  },
                },
              );
            });
        });
        const revealOnFocus = (event: FocusEvent) => {
          if (!(event.target instanceof Element)) return;
          const group = event.target.closest("[data-motion-group]");
          if (group) timelines.get(group)?.progress(1);
          if (event.target.closest(".hero")) hero.progress(1);
        };
        body.addEventListener("focusin", revealOnFocus);
        scheduleRefresh();
        return () => {
          parallax.revert();
          body.removeEventListener("focusin", revealOnFocus);
        };
      },
    );
    // One observer handles layout changes from apartment and location filters.
    // ScrollTrigger owns the shared scroll/resize scheduling; no per-card listeners.
    const resize = new ResizeObserver(scheduleRefresh);
    resize.observe(body);
    document.fonts.ready.then(scheduleRefresh);
    return () => {
      active = false;
      cancelAnimationFrame(refreshFrame);
      resize.disconnect();
      media.revert();
      delete body.dataset.motionSystem;
      document
        .querySelectorAll<HTMLElement>(".scene-stage")
        .forEach((stage) => {
          delete stage.dataset.sceneInView;
        });
      sections.forEach((section) => {
        delete section.dataset.motionSection;
        delete section.dataset.motionInView;
      });
      document
        .querySelectorAll<HTMLElement>(
          "[data-motion-group], [data-motion-item]",
        )
        .forEach((element) => {
          delete element.dataset.motionGroup;
          delete element.dataset.motionItem;
          delete element.dataset.motionState;
        });
    };
  }, []);
  return null;
}
