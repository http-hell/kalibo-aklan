import { gsap } from "gsap";

const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const reduceMotion = motionPreference.matches;
const revealElements = document.querySelectorAll("[data-reveal]");
const heroIntro = document.querySelector("[data-hero-intro]");
const heroVideo = document.querySelector<HTMLVideoElement>("[data-hero-video]");

if (heroVideo) {
  const setVideoPlayback = () => {
    if (motionPreference.matches) {
      heroVideo.autoplay = false;
      heroVideo.pause();
      heroVideo.classList.remove("is-playing");
      return;
    }

    heroVideo.muted = true;
    heroVideo.autoplay = true;
    heroVideo.play().catch((error) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.warn("Hero video could not autoplay; the still image remains visible.", error);
    });
  };

  heroVideo.addEventListener("playing", () => {
    heroVideo.classList.add("is-playing");
  });
  heroVideo.addEventListener("error", () => {
    console.warn("Hero video failed to load; the still image remains visible.");
  });
  motionPreference.addEventListener("change", setVideoPlayback);
  setVideoPlayback();
}

if (!reduceMotion && heroIntro) {
  gsap.fromTo(
    heroIntro.querySelectorAll("[data-hero-line]"),
    { autoAlpha: 0, y: 22 },
    {
      autoAlpha: 1,
      y: 0,
      clearProps: "transform,opacity,visibility",
      duration: 0.8,
      delay: 0.15,
      stagger: 0.12,
      ease: "power3.out",
    },
  );
}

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