import { gsap } from "gsap";

const queries = {
  desktop: "(min-width: 761px)",
  mobile: "(max-width: 760px)",
  reducedMotion: "(prefers-reduced-motion: reduce)",
};

function initializeMotion() {
  const motionPreference = window.matchMedia(queries.reducedMotion);
  const heroVideo = document.querySelector("[data-hero-video]");
  const mediaContext = gsap.matchMedia();

  const handleVideoPlaying = () => heroVideo?.classList.add("is-playing");
  const handleVideoError = () =>
    console.warn("Hero video failed to load; the still image remains visible.");

  const setVideoPlayback = () => {
    if (!heroVideo) return;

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

  if (heroVideo) {
    heroVideo.addEventListener("playing", handleVideoPlaying);
    heroVideo.addEventListener("error", handleVideoError);
    motionPreference.addEventListener("change", setVideoPlayback);
    setVideoPlayback();
  }

  mediaContext.add(queries, (context) => {
    const { desktop, reducedMotion } = context.conditions;
    const heroIntro = document.querySelector("[data-hero-intro]");
    const pageHeader = document.querySelector(".page-hero-content");
    const revealElements = [...document.querySelectorAll(".reveal, [data-reveal]")].filter(
      (element) => element !== heroIntro && element !== pageHeader,
    );

    if (reducedMotion) return;

    if (heroIntro) {
      gsap.fromTo(
        heroIntro.querySelectorAll("[data-hero-line]"),
        { autoAlpha: 0, y: desktop ? 22 : 14 },
        {
          autoAlpha: 1,
          y: 0,
          clearProps: "transform,opacity,visibility",
          duration: desktop ? 0.8 : 0.58,
          delay: 0.12,
          stagger: desktop ? 0.12 : 0.08,
          ease: "power3.out",
        },
      );
    } else if (pageHeader) {
      gsap.fromTo(
        pageHeader,
        { autoAlpha: 0, y: desktop ? 18 : 12 },
        {
          autoAlpha: 1,
          y: 0,
          clearProps: "transform,opacity,visibility",
          duration: desktop ? 0.68 : 0.5,
          ease: "power3.out",
        },
      );
    }

    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          observer.unobserve(entry.target);
          gsap.to(entry.target, {
            autoAlpha: 1,
            y: 0,
            clearProps: "transform,opacity,visibility",
            duration: desktop ? 0.68 : 0.5,
            ease: "power2.out",
          });
        });
      },
      { threshold: 0.12 },
    );

    revealElements.forEach((element) => {
      gsap.set(element, { autoAlpha: 0, y: desktop ? 22 : 14 });
      observer.observe(element);
    });

    return () => observer.disconnect();
  });

  return () => {
    mediaContext.revert();
    motionPreference.removeEventListener("change", setVideoPlayback);
    heroVideo?.removeEventListener("playing", handleVideoPlaying);
    heroVideo?.removeEventListener("error", handleVideoError);
    heroVideo?.pause();
    heroVideo?.classList.remove("is-playing");
  };
}

let cleanupMotion = initializeMotion();

function handlePageHide() {
  cleanupMotion();
}

function handlePageShow(event) {
  if (event.persisted) cleanupMotion = initializeMotion();
}

window.addEventListener("pagehide", handlePageHide);
window.addEventListener("pageshow", handlePageShow);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    cleanupMotion();
    window.removeEventListener("pagehide", handlePageHide);
    window.removeEventListener("pageshow", handlePageShow);
  });
}