"use client";
import { useEffect, useState } from "react";
const ids = ["home", "about", "explore", "apartments", "location", "contact"];
export function useActiveSection() {
  const [active, setActive] = useState("#home");
  useEffect(() => {
    let frame = 0;
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    const update = () => {
      frame = 0;
      const header =
        document.querySelector("header")?.getBoundingClientRect().height || 80;
      const line = header + Math.min(160, window.innerHeight * 0.18);
      let id = "home";
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) id = section.id;
      }
      setActive((previous) => (previous === `#${id}` ? previous : `#${id}`));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(schedule, {
      rootMargin: "-15% 0px -65% 0px",
      threshold: 0,
    });
    sections.forEach((section) => observer.observe(section));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return active;
}
