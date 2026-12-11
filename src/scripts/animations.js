import { gsap } from "gsap";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealElements = document.querySelectorAll("[data-reveal]");

if (!reduceMotion && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const element = entry.target;
        observer.unobserve(element);
        gsap.to(element, {
          autoAlpha: 1,
          y: 0,
          clearProps: "transform,opacity,visibility",
          duration: 0.7,
          ease: "power2.out",
        });
      });
    },
    { threshold: 0.12 },
  );

  revealElements.forEach((element) => {
    gsap.set(element, { autoAlpha: 0, y: 22 });
    observer.observe(element);
  });
}