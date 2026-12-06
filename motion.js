import { initTransitions } from "./transitions.js";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
export function initMotion() {
  initTransitions();
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.from(".hero-copy > *, .headline > *", {
      y: 24,
      opacity: 0,
      duration: 1.1,
      stagger: 0.12,
      ease: "power3.out",
      clearProps: "all",
    });
    document
      .querySelectorAll(
        ".work-heading, .featured, .about-grid, .contact h2, .case-section > h2, .mood-grid",
      )
      .forEach((el) =>
        gsap.from(el, {
          y: 34,
          opacity: 0,
          duration: 0.9,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 93%", once: true },
          clearProps: "all",
        }),
      );
  });
}
